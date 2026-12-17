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
