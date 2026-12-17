import { beforeEach, describe, expect, it } from 'vitest';
import {
  changeLocalPassword,
  clearSession,
  deleteAccountPermanently,
  getActiveSession,
  loginDemoStudio,
  loginLocalUser,
  registerLocalUser,
} from '../auth';
import { getWorkspace, saveWorkspace } from '../db';
import { resolveRouteAccess } from '../routing';
import { createEmptyWorkspace, createSampleWorkspace } from '../seedData';
import {
  computeResumeCompletion,
  isValidEmail,
  isValidSafeUrlOrEmpty,
  sanitizeExternalUrl,
  sanitizeImageSrc,
  validateImportedPortfolio,
  validateImportedResume,
  validateImportedWorkspace,
  validatePasswordStrength,
} from '../validation';

// Lightweight localStorage polyfill for Node Vitest environment
const memoryStore = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => memoryStore.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryStore.set(key, value);
  },
  removeItem: (key: string) => {
    memoryStore.delete(key);
  },
  clear: () => {
    memoryStore.clear();
  },
  get length() {
    return memoryStore.size;
  },
  key: (i: number) => Array.from(memoryStore.keys())[i] ?? null,
};

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('CareerCraft Validation & Security Rules', () => {
  it('validates email addresses accurately', () => {
    expect(isValidEmail('elena.vance@careercraft.local')).toBe(true);
    expect(isValidEmail('bad-email')).toBe(false);
    expect(isValidEmail('missing@domain')).toBe(false);
  });

  it('enforces password strength rules', () => {
    expect(validatePasswordStrength('short1').valid).toBe(false);
    expect(validatePasswordStrength('onlyletters').valid).toBe(false);
    expect(validatePasswordStrength('Career2026').valid).toBe(true);
  });

  it('sanitizes external URLs and image sources while blocking unsafe schemes', () => {
    expect(sanitizeExternalUrl('elenavance.studio')).toBe('https://elenavance.studio');
    expect(sanitizeExternalUrl('https://example.com/work')).toBe('https://example.com/work');
    expect(isValidSafeUrlOrEmpty('javascript:alert(1)')).toBe(false);
    expect(isValidSafeUrlOrEmpty('')).toBe(true);

    expect(sanitizeImageSrc('data:image/png;base64,abc123')).toBe('data:image/png;base64,abc123');
    expect(sanitizeImageSrc('/src/assets/images/sample.jpg')).toBe('/src/assets/images/sample.jpg');
    expect(sanitizeImageSrc('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeImageSrc('javascript:alert(1)')).toBe('');
  });
});

describe('CareerCraft Protected Routing & Redirect Rules', () => {
  it('allows public landing, login, and register routes when unauthenticated', () => {
    expect(resolveRouteAccess('/', false)).toEqual({
      kind: 'landing',
      canonicalPath: '/',
      redirected: false,
    });
    expect(resolveRouteAccess('/login', false)).toEqual({
      kind: 'auth',
      mode: 'login',
      canonicalPath: '/login',
      redirected: false,
    });
    expect(resolveRouteAccess('/register', false)).toEqual({
