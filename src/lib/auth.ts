import { SessionData, UserProfile, UserWorkspaceData } from '../types/career';
import {
  deleteUserAndWorkspace,
  getUserByEmail,
  getUserById,
  getWorkspace,
  saveUser,
  saveWorkspace,
} from './db';
import {
  createEmptyWorkspace,
  createSampleWorkspace,
  DEMO_ACCOUNT_EMAIL,
  DEMO_ACCOUNT_PASSWORD,
} from './seedData';
import { isValidEmail, validatePasswordStrength } from './validation';

const SESSION_STORAGE_KEY = 'careercraft_active_session';

function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for non-secure test contexts without SubtleCrypto
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getActiveSession(): SessionData | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as SessionData;
    if (!session.userId || !session.expiresAt) return null;
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function persistSession(user: UserProfile, rememberDays = 7): SessionData {
  const now = Date.now();
  const session: SessionData = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    token: randomHex(24),
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + rememberDays * 86400000).toISOString(),
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  return session;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function registerLocalUser(params: {
  fullName: string;
  email: string;
  password: string;
  targetRole: string;
  location: string;
}): Promise<{ user: UserProfile; session: SessionData; workspace: UserWorkspaceData }> {
  const fullName = params.fullName.trim();
  const email = params.email.trim().toLowerCase();

  if (fullName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  const strength = validatePasswordStrength(params.password);
  if (!strength.valid) {
    throw new Error(strength.message || 'Password does not meet requirements.');
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    throw new Error('A local account with this email already exists in this browser.');
  }

  const salt = randomHex(12);
  const passwordHash = await hashPassword(params.password, salt);
  const now = new Date().toISOString();

  const user: UserProfile = {
    id: `usr_${randomHex(8)}`,
    fullName,
    email,
    passwordHash,
    salt,
    targetRole: params.targetRole.trim() || 'Product & Strategy Professional',
    location: params.location.trim() || '',
    createdAt: now,
    updatedAt: now,
    privacySettings: {
      autoLockMinutes: 60,
      includeContactInExports: true,
      showActivityHistory: true,
    },
  };

  const workspace = createEmptyWorkspace(user);
  await saveUser(user);
  await saveWorkspace(workspace);
  const session = persistSession(user);

  return { user, session, workspace };
}

export async function loginLocalUser(params: {
  email: string;
  password: string;
  rememberDays?: number;
}): Promise<{ user: UserProfile; session: SessionData; workspace: UserWorkspaceData }> {
  const email = params.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!params.password) {
    throw new Error('Please enter your password.');
  }

  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error('No local account matches that email in this browser.');
  }

  const candidateHash = await hashPassword(params.password, user.salt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Incorrect password. Local accounts cannot be recovered via email.');
  }

  let workspace = await getWorkspace(user.id);
  if (!workspace) {
    workspace = createEmptyWorkspace(user);
    await saveWorkspace(workspace);
  }

  const session = persistSession(user, params.rememberDays ?? 7);
  return { user, session, workspace };
}

export async function loginDemoStudio(): Promise<{
  user: UserProfile;
  session: SessionData;
  workspace: UserWorkspaceData;
}> {
  let user = await getUserByEmail(DEMO_ACCOUNT_EMAIL);
  if (!user) {
    const salt = randomHex(12);
    const passwordHash = await hashPassword(DEMO_ACCOUNT_PASSWORD, salt);
    const now = new Date().toISOString();
    user = {
      id: 'usr_demo_elena_vance',
      fullName: 'Elena Vance',
      email: DEMO_ACCOUNT_EMAIL,
      passwordHash,
      salt,
      targetRole: 'Principal Product Strategist & Design Systems Lead',
      location: 'San Francisco, CA',
      createdAt: now,
      updatedAt: now,
      privacySettings: {
        autoLockMinutes: 60,
        includeContactInExports: true,
        showActivityHistory: true,
      },
    };
    const workspace = createSampleWorkspace(user.id);
    await saveUser(user);
    await saveWorkspace(workspace);
  }

  let workspace = await getWorkspace(user.id);
  if (!workspace) {
    workspace = createSampleWorkspace(user.id);
    await saveWorkspace(workspace);
  }

  const session = persistSession(user, 7);
  return { user, session, workspace };
}

export async function restoreSession(): Promise<{
  user: UserProfile;
  session: SessionData;
  workspace: UserWorkspaceData;
} | null> {
  const session = getActiveSession();
  if (!session) return null;

  const user = await getUserById(session.userId);
  if (!user) {
    clearSession();
    return null;
  }

  let workspace = await getWorkspace(user.id);
  if (!workspace) {
    workspace = createEmptyWorkspace(user);
    await saveWorkspace(workspace);
  }

  return { user, session, workspace };
}

export async function updateUserProfile(
  user: UserProfile,
  updates: Partial<Pick<UserProfile, 'fullName' | 'targetRole' | 'location' | 'privacySettings'>>
): Promise<UserProfile> {
  const updated: UserProfile = {
    ...user,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await saveUser(updated);
  const currentSession = getActiveSession();
  if (currentSession && currentSession.userId === updated.id) {
    persistSession(updated);
  }
  return updated;
}

export async function changeLocalPassword(
  user: UserProfile,
  currentPassword: string,
  newPassword: string
): Promise<UserProfile> {
  const currentHash = await hashPassword(currentPassword, user.salt);
  if (currentHash !== user.passwordHash) {
    throw new Error('Current password is incorrect.');
  }
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new Error(strength.message || 'New password is not strong enough.');
  }
  const newSalt = randomHex(12);
  const newHash = await hashPassword(newPassword, newSalt);
  const updated: UserProfile = {
    ...user,
    salt: newSalt,
    passwordHash: newHash,
    updatedAt: new Date().toISOString(),
  };
  await saveUser(updated);
  return updated;
}

export async function deleteAccountPermanently(userId: string): Promise<void> {
  await deleteUserAndWorkspace(userId);
  clearSession();
}
