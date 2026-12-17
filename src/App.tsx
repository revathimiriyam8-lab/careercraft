import { useCallback, useEffect, useState } from 'react';
import { AccountSettingsView } from './components/AccountSettingsView';
import { AppShell } from './components/AppShell';
import { AuthView } from './components/AuthView';
import { CareerPlanningView } from './components/CareerPlanningView';
import { DashboardView } from './components/DashboardView';
import { InterviewPrepView } from './components/InterviewPrepView';
import { LandingPage } from './components/LandingPage';
import { PortfolioBuilderView } from './components/PortfolioBuilderView';
import { ResumeBuilderView } from './components/ResumeBuilderView';
import { clearSession, getActiveSession, loginDemoStudio, restoreSession } from './lib/auth';
import { saveWorkspace } from './lib/db';
import { AppRoute, resolveRouteAccess, TAB_TO_ROUTE, WorkspaceTab } from './lib/routing';
import { SessionData, UserProfile, UserWorkspaceData } from './types/career';

function pushUrl(path: AppRoute, replace = false) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === path) return;
  if (replace) {
    window.history.replaceState(null, '', path);
  } else {
    window.history.pushState(null, '', path);
  }
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [publicView, setPublicView] = useState<'landing' | 'auth'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authNotice, setAuthNotice] = useState<string>('');
  const [intendedPath, setIntendedPath] = useState<AppRoute | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<SessionData | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceData | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [lastSavedAt, setLastSavedAt] = useState<string>('');
  const [storageWarning, setStorageWarning] = useState<string>('');

  const applyRoute = useCallback((pathname: string, isAuthed: boolean, replaceHistory = false) => {
    const resolved = resolveRouteAccess(pathname, isAuthed);
    if (resolved.kind === 'workspace') {
      setActiveTab(resolved.tab);
      setAuthNotice('');
      if (resolved.redirected || replaceHistory) {
        pushUrl(resolved.canonicalPath, true);
      }
      return;
    }

    if (resolved.kind === 'auth') {
      setPublicView('auth');
      setAuthMode(resolved.mode);
      if (resolved.authNotice) {
        setAuthNotice(resolved.authNotice);
      }
      if (resolved.intendedPath) {
        setIntendedPath(resolved.intendedPath);
      }
      if (resolved.redirected || replaceHistory) {
        pushUrl(resolved.canonicalPath, true);
      }
      return;
    }

    setPublicView('landing');
    setAuthNotice('');
    if (resolved.redirected || replaceHistory) {
      pushUrl('/', true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((restored) => {
        if (!active) return;
        const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
        if (restored) {
          setUser(restored.user);
          setSession(restored.session);
          setWorkspace(restored.workspace);
          setLastSavedAt(restored.workspace.updatedAt);
          applyRoute(currentPath, true, true);
        } else {
          applyRoute(currentPath, false, true);
        }
      })
      .catch(() => {
        if (!active) return;
        applyRoute('/', false, true);
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    return () => {
      active = false;
    };
  }, [applyRoute]);

  const isAuthenticated = Boolean(user && session && workspace);

  useEffect(() => {
    if (booting) return;
    const onPopState = () => {
      applyRoute(window.location.pathname, isAuthenticated, true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [booting, isAuthenticated, applyRoute]);

  const handleLogout = useCallback(
    (reason?: string) => {
      clearSession();
      setUser(null);
      setSession(null);
      setWorkspace(null);
      setActiveTab('dashboard');
      setIntendedPath(null);
      if (reason) {
        setAuthNotice(reason);
        setAuthMode('login');
        setPublicView('auth');
        pushUrl('/login', true);
      } else {
        setAuthNotice('');
        setPublicView('landing');
        pushUrl('/', false);
      }
    },
    []
  );

  // Enforce session expiration (expiresAt timestamp) on focus, visibility change, and interval
  useEffect(() => {
    if (!session) return;
    const verifySessionExpiry = () => {
      const active = getActiveSession();
      if (!active || active.userId !== session.userId) {
        handleLogout('Your local session expired. Please sign in again.');
      }
    };
    const interval = window.setInterval(verifySessionExpiry, 30000);
    window.addEventListener('focus', verifySessionExpiry);
    const onVis = () => {
      if (document.visibilityState === 'visible') verifySessionExpiry();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', verifySessionExpiry);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [session, handleLogout]);

  // Enforce inactivity auto-lock from user privacy settings
  useEffect(() => {
    if (!user || !user.privacySettings.autoLockMinutes) return;
    const timeoutMs = user.privacySettings.autoLockMinutes * 60 * 1000;
    let timer = window.setTimeout(
      () => handleLogout('Locked automatically after inactivity.'),
      timeoutMs
    );

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => handleLogout('Locked automatically after inactivity.'),
        timeoutMs
      );
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user, handleLogout]);

  const handleSelectTab = useCallback((tab: WorkspaceTab) => {
    setActiveTab(tab);
    pushUrl(TAB_TO_ROUTE[tab], false);
  }, []);

  const persistWorkspaceSafely = useCallback((data: UserWorkspaceData) => {
    saveWorkspace(data)
      .then(() => {
        setStorageWarning('');
      })
      .catch((err) => {
        setStorageWarning(
          err instanceof Error
            ? err.message
            : 'Could not save changes to browser storage. Export a JSON backup to prevent data loss.'
        );
      });
  }, []);

  const handleUpdateWorkspace = useCallback(
    (updater: (prev: UserWorkspaceData) => UserWorkspaceData, logAction?: string) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const nextBase = updater(prev);
        const now = new Date().toISOString();
        const area: UserWorkspaceData['activityHistory'][number]['area'] =
          activeTab === 'resume'
            ? 'Resume'
            : activeTab === 'portfolio'
            ? 'Portfolio'
            : activeTab === 'interview'
            ? 'Interview'
            : activeTab === 'planning'
            ? 'Planning'
            : 'Account';

        const activityHistory = logAction
          ? [
              { id: `act_${Date.now()}`, area, action: logAction, timestamp: now },
              ...nextBase.activityHistory,
            ].slice(0, 40)
          : nextBase.activityHistory;

        const next: UserWorkspaceData = {
          ...nextBase,
          activityHistory,
          updatedAt: now,
        };
        setLastSavedAt(now);
        persistWorkspaceSafely(next);
        return next;
      });
    },
    [activeTab, persistWorkspaceSafely]
  );

  const handleReplaceWorkspace = useCallback(
    (nextWorkspace: UserWorkspaceData, logAction?: string) => {
      const now = new Date().toISOString();
      const stamped: UserWorkspaceData = {
        ...nextWorkspace,
        activityHistory: logAction
          ? [
              { id: `act_${Date.now()}`, area: 'Account' as const, action: logAction, timestamp: now },
              ...nextWorkspace.activityHistory,
            ].slice(0, 40)
          : nextWorkspace.activityHistory,
        updatedAt: now,
      };
      setWorkspace(stamped);
      setLastSavedAt(now);
      persistWorkspaceSafely(stamped);
    },
    [persistWorkspaceSafely]
  );

  const handleAuthenticatedSuccess = useCallback(
    (payload: { user: UserProfile; session: SessionData; workspace: UserWorkspaceData }) => {
      setUser(payload.user);
      setSession(payload.session);
      setWorkspace(payload.workspace);
      setLastSavedAt(payload.workspace.updatedAt);
      setAuthNotice('');
      const target = intendedPath || '/dashboard';
      setIntendedPath(null);
      applyRoute(target, true, true);
    },
    [intendedPath, applyRoute]
  );

  const handleOpenQuickDemo = async () => {
    try {
      const res = await loginDemoStudio();
      handleAuthenticatedSuccess(res);
    } catch (err) {
      setAuthNotice(err instanceof Error ? err.message : 'Unable to launch sample studio.');
      setAuthMode('login');
      setPublicView('auth');
      pushUrl('/login', false);
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-sm text-[#5B4E51]">
        Loading CareerCraft Studio...
      </div>
    );
  }

  // Protected Route Gate: Unauthenticated visitors cannot view personal career workspace
  if (!user || !session || !workspace) {
    if (publicView === 'auth') {
      return (
        <AuthView
          initialMode={authMode}
          notice={authNotice}
          onModeChange={(nextMode) => {
            setAuthMode(nextMode);
            setAuthNotice('');
            pushUrl(nextMode === 'login' ? '/login' : '/register', true);
          }}
          onBack={() => {
            setAuthNotice('');
            setPublicView('landing');
            pushUrl('/', false);
          }}
          onAuthenticated={handleAuthenticatedSuccess}
        />
      );
    }

    return (
      <LandingPage
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setAuthNotice('');
          setPublicView('auth');
          pushUrl(mode === 'login' ? '/login' : '/register', false);
        }}
        onQuickDemo={handleOpenQuickDemo}
      />
    );
  }

  return (
    <AppShell
      user={user}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onLogout={() => handleLogout()}
      lastSavedAt={lastSavedAt}
    >
      {storageWarning && (
        <div
          role="alert"
          className="mb-5 px-4 py-3 rounded-lg bg-[#6B1D2F]/10 border border-[#6B1D2F]/35 text-xs font-medium text-[#6B1D2F] flex items-center justify-between gap-3"
        >
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={() => setStorageWarning('')}
            className="underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <DashboardView user={user} workspace={workspace} onNavigate={handleSelectTab} />
      )}
      {activeTab === 'resume' && (
        <ResumeBuilderView
          workspace={workspace}
          includeContactInExports={user.privacySettings.includeContactInExports}
          onUpdateWorkspace={handleUpdateWorkspace}
        />
      )}
      {activeTab === 'portfolio' && (
        <PortfolioBuilderView workspace={workspace} onUpdateWorkspace={handleUpdateWorkspace} />
      )}
      {activeTab === 'interview' && (
        <InterviewPrepView workspace={workspace} onUpdateWorkspace={handleUpdateWorkspace} />
      )}
      {activeTab === 'planning' && (
        <CareerPlanningView workspace={workspace} onUpdateWorkspace={handleUpdateWorkspace} />
      )}
      {activeTab === 'settings' && (
        <AccountSettingsView
          user={user}
          session={session}
          workspace={workspace}
          onUserUpdated={setUser}
          onWorkspaceReplaced={handleReplaceWorkspace}
          onAccountDeleted={() => handleLogout()}
        />
      )}
    </AppShell>
  );
}
