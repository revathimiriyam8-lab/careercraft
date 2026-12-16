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
