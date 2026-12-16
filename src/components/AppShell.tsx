import React, { useState } from 'react';
import {
  Briefcase,
  Compass,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Settings,
  X,
} from 'lucide-react';
import { UserProfile } from '../types/career';
import type { WorkspaceTab } from '../lib/routing';

export type { WorkspaceTab };

interface AppShellProps {
  user: UserProfile;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onLogout: () => void;
  lastSavedAt: string;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Career Dashboard', icon: LayoutDashboard },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'portfolio', label: 'Portfolio Builder', icon: FolderKanban },
  { id: 'interview', label: 'Interview Prep', icon: Mic },
  { id: 'planning', label: 'Career Planning', icon: Compass },
  { id: 'settings', label: 'Account & Privacy', icon: Settings },
];

const TAB_TITLES: Record<WorkspaceTab, string> = {
  dashboard: 'Career Dashboard',
  resume: 'Resume Builder',
  portfolio: 'Portfolio Builder',
  interview: 'Interview Preparation',
  planning: 'Career Planning',
  settings: 'Account & Privacy Settings',
};

export const AppShell: React.FC<AppShellProps> = ({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  lastSavedAt,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const formattedSaved = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  const handleNav = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#3E111C] text-[#FAF7F2]">
      <div className="px-6 h-16 flex items-center justify-between border-b border-[#D6B97D]/20">
        <span className="font-editorial text-xl font-bold tracking-tight text-[#FAF7F2] whitespace-nowrap">
          CareerCraft
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-[#FAF7F2]/80 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#6B1D2F] text-[#FAF7F2] border border-[#D6B97D]/45'
                  : 'text-[#FAF7F2]/78 hover:text-[#FAF7F2] hover:bg-[#4A111F]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#D6B97D]' : 'text-[#FAF7F2]/70'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#D6B97D]/20 space-y-3">
        <div className="px-2 space-y-0.5">
          <div className="text-sm font-semibold text-[#FAF7F2] truncate">{user.fullName}</div>
          <div className="text-xs text-[#D6B97D] truncate">{user.targetRole || 'Career Studio Member'}</div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#FAF7F2] bg-[#4A111F] hover:bg-[#6B1D2F] border border-[#D6B97D]/25 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F181A] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-[#E5DDD0] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[270px] h-full shadow-xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Header */}
        <header className="sticky top-0 z-20 h-16 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DDD0] px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-[#1F181A] hover:bg-[#F3EDE2] rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#5B4E51] whitespace-nowrap">Studio</span>
              <span className="hidden sm:inline text-[#B6914D]" aria-hidden="true">/</span>
              <h1 className="font-editorial text-lg md:text-xl font-semibold text-[#1F181A] truncate">
                {TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline font-mono text-xs text-[#5B4E51] tabular-nums whitespace-nowrap">
              Saved locally · {formattedSaved}
            </span>
            <button
              type="button"
              onClick={() => onSelectTab('planning')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6B1D2F] bg-white border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              Applications
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
