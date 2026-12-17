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
