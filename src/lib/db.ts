import { UserProfile, UserWorkspaceData } from '../types/career';

const DB_NAME = 'CareerCraftStudioDB';
const DB_VERSION = 1;
const STORE_USERS = 'users';
const STORE_WORKSPACES = 'workspaces';

const LS_USERS_KEY = 'careercraft_users_fallback';
const LS_WORKSPACE_PREFIX = 'careercraft_workspace_';

function isIndexedDBAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_USERS)) {
        const userStore = db.createObjectStore(STORE_USERS, { keyPath: 'id' });
        userStore.createIndex('email', 'email', { unique: true });
      }
      if (!db.objectStoreNames.contains(STORE_WORKSPACES)) {
        db.createObjectStore(STORE_WORKSPACES, { keyPath: 'userId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function readLocalUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(LS_USERS_KEY);
    return raw ? (JSON.parse(raw) as UserProfile[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: UserProfile[]): void {
  try {
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota errors on secondary mirror
  }
}

export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const db = await openDB();
    return await new Promise<UserProfile[]>((resolve, reject) => {
      const tx = db.transaction(STORE_USERS, 'readonly');
      const store = tx.objectStore(STORE_USERS);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as UserProfile[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalUsers();
  }
}

export async function getUserByEmail(email: string): Promise<UserProfile | null> {
  const normalized = email.trim().toLowerCase();
  const users = await getAllUsers();
  return users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  try {
    const db = await openDB();
    return await new Promise<UserProfile | null>((resolve, reject) => {
      const tx = db.transaction(STORE_USERS, 'readonly');
      const req = tx.objectStore(STORE_USERS).get(id);
      req.onsuccess = () => resolve((req.result as UserProfile) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalUsers().find((u) => u.id === id) || null;
  }
}

export async function saveUser(user: UserProfile): Promise<void> {
  let lsSaved = false;
  try {
    const users = readLocalUsers().filter((u) => u.id !== user.id);
    users.push(user);
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
    lsSaved = true;
  } catch {
    lsSaved = false;
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_USERS, 'readwrite');
      tx.objectStore(STORE_USERS).put(user);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    if (!lsSaved) {
      throw err instanceof Error ? err : new Error('Failed to save account to browser storage.');
    }
  }
}

export async function deleteUserAndWorkspace(userId: string): Promise<void> {
  const users = readLocalUsers().filter((u) => u.id !== userId);
  writeLocalUsers(users);
  try {
    localStorage.removeItem(`${LS_WORKSPACE_PREFIX}${userId}`);
  } catch {
    // ignore
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_USERS, STORE_WORKSPACES], 'readwrite');
      tx.objectStore(STORE_USERS).delete(userId);
      tx.objectStore(STORE_WORKSPACES).delete(userId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function getWorkspace(userId: string): Promise<UserWorkspaceData | null> {
  try {
    const db = await openDB();
    const record = await new Promise<UserWorkspaceData | null>((resolve, reject) => {
      const tx = db.transaction(STORE_WORKSPACES, 'readonly');
      const req = tx.objectStore(STORE_WORKSPACES).get(userId);
      req.onsuccess = () => resolve((req.result as UserWorkspaceData) || null);
      req.onerror = () => reject(req.error);
    });
    if (record) return record;
  } catch {
    // fall through to localStorage
  }

  try {
    const raw = localStorage.getItem(`${LS_WORKSPACE_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as UserWorkspaceData) : null;
  } catch {
    return null;
  }
}

export async function saveWorkspace(workspace: UserWorkspaceData): Promise<void> {
  const stamped: UserWorkspaceData = {
    ...workspace,
    updatedAt: new Date().toISOString(),
  };

  let lsSaved = false;
  try {
    localStorage.setItem(`${LS_WORKSPACE_PREFIX}${stamped.userId}`, JSON.stringify(stamped));
    lsSaved = true;
  } catch {
    lsSaved = false;
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_WORKSPACES, 'readwrite');
      tx.objectStore(STORE_WORKSPACES).put(stamped);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    if (!lsSaved) {
      throw new Error(
        err instanceof Error
          ? `Storage quota or database write failed: ${err.message}`
          : 'Unable to save workspace to browser storage.'
      );
    }
  }
}

export async function getStorageDiagnostics(userId: string): Promise<{
  backend: 'IndexedDB + LocalStorage' | 'LocalStorage Only';
  workspaceBytes: number;
  localStorageKeys: number;
}> {
  const ws = await getWorkspace(userId);
  const serialized = ws ? JSON.stringify(ws) : '';
  const bytes = new Blob([serialized]).size;
  return {
    backend: isIndexedDBAvailable() ? 'IndexedDB + LocalStorage' : 'LocalStorage Only',
    workspaceBytes: bytes,
    localStorageKeys: typeof localStorage !== 'undefined' ? localStorage.length : 0,
  };
}
