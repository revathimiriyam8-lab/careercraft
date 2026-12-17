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
      kind: 'auth',
      mode: 'register',
      canonicalPath: '/register',
      redirected: false,
    });
  });

  it('redirects unauthenticated visitors from protected routes to /login with intendedPath', () => {
    const res = resolveRouteAccess('/resumes', false);
    expect(res.kind).toBe('auth');
    if (res.kind === 'auth') {
      expect(res.canonicalPath).toBe('/login');
      expect(res.redirected).toBe(true);
      expect(res.intendedPath).toBe('/resumes');
      expect(res.authNotice).toBeTruthy();
    }

    const dash = resolveRouteAccess('/dashboard', false);
    expect(dash.kind).toBe('auth');
    if (dash.kind === 'auth') {
      expect(dash.redirected).toBe(true);
      expect(dash.intendedPath).toBe('/dashboard');
    }
  });

  it('redirects authenticated visitors away from public/auth routes to /dashboard and preserves workspace routes', () => {
    expect(resolveRouteAccess('/', true)).toEqual({
      kind: 'workspace',
      tab: 'dashboard',
      canonicalPath: '/dashboard',
      redirected: true,
    });
    expect(resolveRouteAccess('/login', true)).toEqual({
      kind: 'workspace',
      tab: 'dashboard',
      canonicalPath: '/dashboard',
      redirected: true,
    });
    expect(resolveRouteAccess('/portfolio', true)).toEqual({
      kind: 'workspace',
      tab: 'portfolio',
      canonicalPath: '/portfolio',
      redirected: false,
    });
  });
});

describe('CareerCraft Resume & Portfolio Calculations & Imports', () => {
  it('computes 100% completion for populated sample resume and low completion for empty resume', () => {
    const sample = createSampleWorkspace('u1');
    const empty = createEmptyWorkspace({
      id: 'u2',
      fullName: 'Test User',
      email: 'test@example.com',
      targetRole: 'Engineer',
      location: 'Austin',
    });

    expect(computeResumeCompletion(sample.resumes[0]).percentage).toBe(100);
    expect(computeResumeCompletion(empty.resumes[0]).percentage).toBeLessThan(30);
  });

  it('validates and normalizes imported resume, portfolio, and workspace JSON deeply', () => {
    const sample = createSampleWorkspace('u1');
    const resCheck = validateImportedResume(sample.resumes[0]);
    expect(resCheck.valid).toBe(true);

    const invalidRes = validateImportedResume({ foo: 'bar' });
    expect(invalidRes.valid).toBe(false);

    const portCheck = validateImportedPortfolio(sample.portfolio);
    expect(portCheck.valid).toBe(true);

    const wsCheck = validateImportedWorkspace(sample, 'u_target');
    expect(wsCheck.valid).toBe(true);
    if (wsCheck.valid) {
      expect(wsCheck.workspace.userId).toBe('u_target');
      expect(wsCheck.workspace.activeResumeId).toBe(sample.activeResumeId);
    }

    const corruptWs = validateImportedWorkspace(
      { ...sample, resumes: [{ invalid: true }] },
      'u_target'
    );
    expect(corruptWs.valid).toBe(false);
  });
});

describe('CareerCraft Local Authentication, Expiry & Persistence Lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('registers, prevents duplicates, logs in, persists edits, changes password, and deletes account', async () => {
    const reg = await registerLocalUser({
      fullName: 'Alex Rivera',
      email: 'alex@studio.test',
      password: 'Password123',
      targetRole: 'Staff Engineer',
      location: 'Seattle, WA',
    });

    expect(reg.user.email).toBe('alex@studio.test');
    expect(getActiveSession()?.userId).toBe(reg.user.id);

    // Persist workspace changes and reload
    const updatedWs = {
      ...reg.workspace,
      portfolio: { ...reg.workspace.portfolio, website: 'https://alexrivera.dev' },
    };
    await saveWorkspace(updatedWs);
    const reloaded = await getWorkspace(reg.user.id);
    expect(reloaded?.portfolio.website).toBe('https://alexrivera.dev');

    await expect(
      registerLocalUser({
        fullName: 'Alex Duplicate',
        email: 'alex@studio.test',
        password: 'Password123',
        targetRole: '',
        location: '',
      })
    ).rejects.toThrow();

    clearSession();
    expect(getActiveSession()).toBeNull();

    await expect(
      loginLocalUser({ email: 'alex@studio.test', password: 'WrongPassword1' })
    ).rejects.toThrow();

    const loggedIn = await loginLocalUser({
      email: 'alex@studio.test',
      password: 'Password123',
    });
    expect(loggedIn.user.id).toBe(reg.user.id);

    const updatedUser = await changeLocalPassword(loggedIn.user, 'Password123', 'NewPass456');
    clearSession();

    const reLogged = await loginLocalUser({
      email: 'alex@studio.test',
      password: 'NewPass456',
    });
    expect(reLogged.user.id).toBe(updatedUser.id);

    await deleteAccountPermanently(reLogged.user.id);
    expect(getActiveSession()).toBeNull();
    await expect(
      loginLocalUser({ email: 'alex@studio.test', password: 'NewPass456' })
    ).rejects.toThrow();
  });

  it('invalidates expired sessions cleanly', () => {
    localStorage.setItem(
      'careercraft_active_session',
      JSON.stringify({
        userId: 'usr_expired',
        email: 'expired@studio.test',
        fullName: 'Expired User',
        token: 'tok',
        issuedAt: new Date(Date.now() - 86400000).toISOString(),
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      })
    );
    expect(getActiveSession()).toBeNull();
    expect(localStorage.getItem('careercraft_active_session')).toBeNull();
  });

  it('provisions pre-populated sample studio on demo login', async () => {
    const demo = await loginDemoStudio();
    expect(demo.user.fullName).toBe('Elena Vance');
    expect(demo.workspace.resumes.length).toBeGreaterThanOrEqual(2);
    expect(demo.workspace.portfolio.projects.length).toBeGreaterThanOrEqual(2);
    expect(demo.workspace.interviewSessions.length).toBeGreaterThanOrEqual(2);
    expect(demo.workspace.applications.length).toBeGreaterThanOrEqual(3);
  });
});
