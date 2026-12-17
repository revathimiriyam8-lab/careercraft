import React, { useEffect, useRef, useState } from 'react';
import { Download, Info, Lock, ShieldAlert, Trash2, Upload } from 'lucide-react';
import {
  changeLocalPassword,
  deleteAccountPermanently,
  updateUserProfile,
} from '../lib/auth';
import { getStorageDiagnostics } from '../lib/db';
import { exportWorkspaceBackup } from '../lib/exporters';
import { createEmptyWorkspace, createSampleWorkspace } from '../lib/seedData';
import { validateImportedWorkspace } from '../lib/validation';
import { SessionData, UserProfile, UserWorkspaceData } from '../types/career';

interface AccountSettingsViewProps {
  user: UserProfile;
  session: SessionData;
  workspace: UserWorkspaceData;
  onUserUpdated: (user: UserProfile) => void;
  onWorkspaceReplaced: (workspace: UserWorkspaceData, logAction?: string) => void;
  onAccountDeleted: () => void;
}

export const AccountSettingsView: React.FC<AccountSettingsViewProps> = ({
  user,
  session,
  workspace,
  onUserUpdated,
  onWorkspaceReplaced,
  onAccountDeleted,
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [targetRole, setTargetRole] = useState(user.targetRole);
  const [location, setLocation] = useState(user.location);
  const [profileStatus, setProfileStatus] = useState('');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMessage, setPassMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [diagnostics, setDiagnostics] = useState<{
    backend: string;
    workspaceBytes: number;
    localStorageKeys: number;
  } | null>(null);

  const [backupMessage, setBackupMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [pendingReset, setPendingReset] = useState<'sample' | 'empty' | null>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(user.fullName);
    setTargetRole(user.targetRole);
    setLocation(user.location);
  }, [user.id, user.fullName, user.targetRole, user.location]);

  useEffect(() => {
    getStorageDiagnostics(user.id).then(setDiagnostics).catch(() => setDiagnostics(null));
  }, [user.id, workspace.updatedAt]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setProfileStatus('Full name must be at least 2 characters.');
      return;
    }
    try {
      const updated = await updateUserProfile(user, {
        fullName: fullName.trim(),
        targetRole: targetRole.trim(),
        location: location.trim(),
      });
      onUserUpdated(updated);
      setProfileStatus('Account profile updated.');
    } catch (err) {
      setProfileStatus(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMessage(null);
    try {
      const updated = await changeLocalPassword(user, currPass, newPass);
      onUserUpdated(updated);
      setCurrPass('');
      setNewPass('');
      setPassMessage({ type: 'ok', text: 'Local password updated successfully.' });
    } catch (err) {
      setPassMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update password.',
      });
    }
  };

  const handlePrivacyToggle = async (
    patch: Partial<UserProfile['privacySettings']>
  ) => {
    try {
      const updated = await updateUserProfile(user, {
        privacySettings: {
          ...user.privacySettings,
          ...patch,
        },
      });
      onUserUpdated(updated);
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save privacy setting.',
      });
    }
  };

  const handleRestoreWorkspace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const res = validateImportedWorkspace(parsed, user.id);
        if (!res.valid) {
          setBackupMessage({ type: 'error', text: res.error });
          return;
        }
        onWorkspaceReplaced(res.workspace, 'Restored full workspace from JSON backup');
        setBackupMessage({ type: 'ok', text: 'Workspace restored from backup JSON.' });
      } catch {
        setBackupMessage({ type: 'error', text: 'Invalid JSON backup file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm.trim() !== 'DELETE') return;
    try {
      await deleteAccountPermanently(user.id);
      onAccountDeleted();
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete local account.',
      });
    }
  };

  return (
    <div className="space-y-6 max-w-[1040px]">
      {/* Profile & Session Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-editorial text-2xl font-semibold text-[#1F181A]">Account Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Target Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Registered Email (Local Key)</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3 py-2 text-sm bg-[#F3EDE2] border border-[#E5DDD0] rounded-lg text-[#5B4E51]"
              />
            </div>
          </div>

          {profileStatus && <p className="text-xs font-medium text-[#6B1D2F]">{profileStatus}</p>}

          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
          >
            Save Profile
          </button>
        </form>

        {/* Session & Local Storage Diagnostics */}
        <section className="lg:col-span-5 bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
          <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Session &amp; Storage</h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2 py-1.5 border-b border-[#E5DDD0]">
              <dt className="text-[#5B4E51]">Storage Engine</dt>
              <dd className="font-mono font-medium text-[#1F181A]">
                {diagnostics?.backend || 'IndexedDB + LocalStorage'}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-1.5 border-b border-[#E5DDD0]">
              <dt className="text-[#5B4E51]">Workspace Size</dt>
              <dd className="font-mono font-medium tabular-nums text-[#1F181A]">
                {diagnostics ? `${(diagnostics.workspaceBytes / 1024).toFixed(1)} KB` : '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-1.5 border-b border-[#E5DDD0]">
              <dt className="text-[#5B4E51]">Session Expires</dt>
              <dd className="font-mono tabular-nums text-[#1F181A]">
                {new Date(session.expiresAt).toLocaleDateString()}
              </dd>
            </div>
          </dl>

          <div className="p-3.5 bg-[#F3EDE2] border border-[#E5DDD0] rounded-lg space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F]">
              <Info className="w-3.5 h-3.5" />
              Local-Only Auth Limitations
            </div>
            <p className="text-[11px] text-[#5B4E51] leading-relaxed">
              This account is isolated to your current browser profile. Clearing site storage permanently removes your credentials and data, and no remote server holds a copy.
            </p>
          </div>
        </section>
      </div>

      {/* Privacy Controls & Password Update */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
          <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Privacy Controls</h3>

          <label className="flex items-start justify-between gap-4 py-2 border-b border-[#E5DDD0] cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#1F181A]">Include Contact Details in Resume PDF</div>
              <div className="text-xs text-[#5B4E51]">
                Toggle off to redact email, phone, and address when exporting anonymized PDFs.
              </div>
            </div>
            <input
              type="checkbox"
              checked={user.privacySettings.includeContactInExports}
              onChange={(e) => handlePrivacyToggle({ includeContactInExports: e.target.checked })}
              className="mt-1 accent-[#6B1D2F]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 py-2 border-b border-[#E5DDD0] cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#1F181A]">Display Activity History on Dashboard</div>
              <div className="text-xs text-[#5B4E51]">
                Hide recent studio actions from the dashboard overview when sharing your screen.
              </div>
            </div>
            <input
              type="checkbox"
              checked={user.privacySettings.showActivityHistory}
              onChange={(e) => handlePrivacyToggle({ showActivityHistory: e.target.checked })}
              className="mt-1 accent-[#6B1D2F]"
            />
          </label>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <div className="text-sm font-medium text-[#1F181A]">Inactivity Auto-Lock</div>
              <div className="text-xs text-[#5B4E51]">Automatically lock local session after idle time.</div>
            </div>
            <select
              value={user.privacySettings.autoLockMinutes}
              onChange={(e) => handlePrivacyToggle({ autoLockMinutes: Number(e.target.value) })}
              className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={0}>Disabled</option>
            </select>
          </div>
        </section>

        <form
          onSubmit={handlePasswordChange}
          className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#6B1D2F]" />
            <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Change Local Password</h3>
          </div>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
          />
          <input
            type="password"
            required
            placeholder="New Password (min 8 chars, letters + numbers)"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
          />
          {passMessage && (
            <p
              className={`text-xs font-medium ${
                passMessage.type === 'ok' ? 'text-emerald-800' : 'text-[#6B1D2F]'
              }`}
            >
              {passMessage.text}
            </p>
          )}
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Backup & Restore + Danger Zone */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E5DDD0] rounded-xl p-6 space-y-4">
          <h3 className="font-editorial text-xl font-semibold text-[#1F181A]">Backup &amp; Portability</h3>
          <p className="text-xs text-[#5B4E51] leading-relaxed">
            Download your entire CareerCraft workspace (resumes, portfolio, interview sessions, applications, and plans) as a portable JSON archive, or restore from an earlier backup.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                exportWorkspaceBackup(workspace);
                setBackupMessage({ type: 'ok', text: 'Full workspace backup exported.' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Full Backup
            </button>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreWorkspace}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Restore Backup JSON
            </button>
          </div>
          {backupMessage && (
            <p
              className={`text-xs font-medium ${
                backupMessage.type === 'ok' ? 'text-emerald-800' : 'text-[#6B1D2F]'
              }`}
            >
              {backupMessage.text}
            </p>
          )}
        </section>

        <section className="bg-white border border-[#6B1D2F]/30 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#6B1D2F]">
            <ShieldAlert className="w-4 h-4" />
            <h3 className="font-editorial text-xl font-semibold">Workspace Reset &amp; Data Wipe</h3>
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPendingReset('sample')}
                className="px-3 py-1.5 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#B6914D] rounded-lg cursor-pointer"
              >
                Load Sample Studio Data
              </button>
              <button
                type="button"
                onClick={() => setPendingReset('empty')}
                className="px-3 py-1.5 text-xs font-medium bg-[#FAF7F2] border border-[#E5DDD0] hover:border-[#6B1D2F] rounded-lg cursor-pointer"
              >
                Clear Workspace Items
              </button>
            </div>

            {pendingReset && (
              <div className="p-3 bg-[#FAF7F2] border border-[#B6914D] rounded-lg space-y-2">
                <p className="text-xs text-[#1F181A]">
                  {pendingReset === 'sample'
                    ? 'Replace your current workspace with the sample CareerCraft studio dataset? Export a backup first if needed.'
                    : 'Clear all resumes, portfolio projects, interview logs, and planning items to a blank slate?'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (pendingReset === 'sample') {
                        onWorkspaceReplaced(createSampleWorkspace(user.id), 'Loaded sample studio dataset');
                        setBackupMessage({ type: 'ok', text: 'Sample studio dataset loaded into your workspace.' });
                      } else {
                        onWorkspaceReplaced(createEmptyWorkspace(user), 'Cleared workspace to blank state');
                        setBackupMessage({ type: 'ok', text: 'Workspace cleared to a blank starter state.' });
                      }
                      setPendingReset(null);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#6B1D2F] rounded cursor-pointer"
                  >
                    Confirm Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingReset(null)}
                    className="px-3 py-1.5 text-xs text-[#5B4E51] bg-white border border-[#E5DDD0] rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#E5DDD0] space-y-2.5">
            <p className="text-xs text-[#5B4E51]">
              Permanently delete this local account and erase all IndexedDB &amp; LocalStorage records. Type{' '}
              <span className="font-mono font-semibold text-[#6B1D2F]">DELETE</span> to confirm.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type DELETE"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg"
              />
              <button
                type="button"
                disabled={deleteConfirm.trim() !== 'DELETE'}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#6B1D2F] rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Account
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
