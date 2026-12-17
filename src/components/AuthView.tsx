import React, { useEffect, useState } from 'react';
import { ArrowLeft, Info, Lock, UserPlus } from 'lucide-react';
import { loginDemoStudio, loginLocalUser, registerLocalUser } from '../lib/auth';
import { DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_PASSWORD } from '../lib/seedData';
import { SessionData, UserProfile, UserWorkspaceData } from '../types/career';

interface AuthViewProps {
  initialMode: 'login' | 'register';
  notice?: string;
  onModeChange?: (mode: 'login' | 'register') => void;
  onBack: () => void;
  onAuthenticated: (payload: {
    user: UserProfile;
    session: SessionData;
    workspace: UserWorkspaceData;
  }) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  initialMode,
  notice,
  onModeChange,
  onBack,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [location, setLocation] = useState('');
  const [rememberDays, setRememberDays] = useState(7);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        const result = await registerLocalUser({
          fullName,
          email,
          password,
          targetRole,
          location,
        });
        onAuthenticated(result);
      } else {
        const result = await loginLocalUser({
          email,
          password,
          rememberDays,
        });
        onAuthenticated(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setBusy(true);
    try {
      const result = await loginDemoStudio();
      onAuthenticated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open sample studio.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F181A] flex flex-col">
      <header className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
        <div className="max-w-[1120px] mx-auto px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5B4E51] hover:text-[#1F181A] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to CareerCraft
          </button>
          <span className="font-editorial text-lg font-bold text-[#6B1D2F]">CareerCraft</span>
        </div>
      </header>

      <main className="flex-1 max-w-[1040px] w-full mx-auto px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
