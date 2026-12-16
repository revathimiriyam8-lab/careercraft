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
