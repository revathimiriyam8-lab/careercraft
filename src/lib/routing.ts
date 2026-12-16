export type WorkspaceTab =
  | 'dashboard'
  | 'resume'
  | 'portfolio'
  | 'interview'
  | 'planning'
  | 'settings';

export type AppRoute =
  | '/'
  | '/login'
  | '/register'
  | '/dashboard'
  | '/resumes'
  | '/portfolio'
  | '/interviews'
  | '/planning'
  | '/settings';

export const TAB_TO_ROUTE: Record<WorkspaceTab, AppRoute> = {
  dashboard: '/dashboard',
  resume: '/resumes',
  portfolio: '/portfolio',
  interview: '/interviews',
  planning: '/planning',
  settings: '/settings',
};

const ROUTE_TO_TAB: Record<string, WorkspaceTab> = {
  '/dashboard': 'dashboard',
  '/resumes': 'resume',
  '/resume': 'resume',
  '/portfolio': 'portfolio',
  '/interviews': 'interview',
  '/interview': 'interview',
  '/planning': 'planning',
  '/settings': 'settings',
};

export function normalizePathname(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].trim().toLowerCase();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

export type RouteResolution =
  | {
      kind: 'landing';
      canonicalPath: '/';
      redirected: boolean;
    }
  | {
      kind: 'auth';
      mode: 'login' | 'register';
      canonicalPath: '/login' | '/register';
      redirected: boolean;
      authNotice?: string;
      intendedPath?: AppRoute;
    }
  | {
      kind: 'workspace';
      tab: WorkspaceTab;
      canonicalPath: AppRoute;
      redirected: boolean;
    };

export function resolveRouteAccess(pathname: string, isAuthenticated: boolean): RouteResolution {
  const normalized = normalizePathname(pathname);

  if (isAuthenticated) {
    const matchedTab = ROUTE_TO_TAB[normalized];
    if (matchedTab) {
      const canonical = TAB_TO_ROUTE[matchedTab];
      return {
        kind: 'workspace',
        tab: matchedTab,
        canonicalPath: canonical,
        redirected: normalized !== canonical,
      };
    }
    return {
      kind: 'workspace',
      tab: 'dashboard',
      canonicalPath: '/dashboard',
      redirected: true,
    };
  }

  if (normalized === '/') {
    return {
      kind: 'landing',
      canonicalPath: '/',
      redirected: pathname !== '/',
    };
  }

  if (normalized === '/login') {
    return {
      kind: 'auth',
      mode: 'login',
      canonicalPath: '/login',
      redirected: false,
    };
  }

  if (normalized === '/register') {
    return {
      kind: 'auth',
      mode: 'register',
      canonicalPath: '/register',
      redirected: false,
    };
  }

  const requestedTab = ROUTE_TO_TAB[normalized];
  const intendedPath: AppRoute = requestedTab ? TAB_TO_ROUTE[requestedTab] : '/dashboard';

  return {
    kind: 'auth',
    mode: 'login',
    canonicalPath: '/login',
    redirected: true,
    authNotice: 'Please sign in to access your CareerCraft studio.',
    intendedPath,
  };
}
