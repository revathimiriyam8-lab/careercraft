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
