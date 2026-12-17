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
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A692E]">
              Protected Studio Access
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#1F181A]">
              {mode === 'login' ? 'Sign in to your career studio' : 'Create a local studio account'}
            </h1>
            <p className="text-sm text-[#5B4E51] leading-relaxed">
              Your resumes, portfolio projects, interview recordings, and job applications are gated behind your local account session.
            </p>
          </div>

          {/* Explicit Local Authentication Limitations Disclosure */}
          <div className="bg-[#F3EDE2] border border-[#E5DDD0] rounded-xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B1D2F]">
              <Info className="w-4 h-4 shrink-0" />
              Local Authentication Disclosure
            </div>
            <ul className="text-xs text-[#5B4E51] space-y-1.5 leading-relaxed list-disc pl-4">
              <li>Credentials are hashed client-side using Web Crypto SHA-256 and stored only in this browser&apos;s IndexedDB and LocalStorage.</li>
              <li>There is no cloud backend: accounts do not sync across devices or browsers.</li>
              <li>Forgotten passwords cannot be recovered via email. Clearing browser site data erases all local records—use JSON Backup in Account Settings regularly.</li>
            </ul>
          </div>

          <div className="bg-white border border-[#E5DDD0] rounded-xl p-5 space-y-3">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[#1F181A]">Explore with Pre-Populated Sample Studio</div>
              <p className="text-xs text-[#5B4E51]">
                Sign in as <span className="font-medium text-[#1F181A]">Elena Vance</span> ({DEMO_ACCOUNT_EMAIL} /{' '}
                <span className="font-mono">{DEMO_ACCOUNT_PASSWORD}</span>) with complete resumes, portfolio projects, interview logs, and job applications.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleDemoLogin}
              className="w-full px-4 py-2.5 text-sm font-semibold text-[#6B1D2F] bg-[#FAF7F2] border border-[#B6914D] hover:bg-[#F3EDE2] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              Open Sample Studio (Elena Vance)
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white border border-[#E5DDD0] rounded-xl p-6 md:p-8 space-y-6">
            <div className="flex gap-1 p-1 bg-[#F3EDE2] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  onModeChange?.('login');
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51] hover:text-[#1F181A]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  onModeChange?.('register');
                }}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-white text-[#1F181A] shadow-sm' : 'text-[#5B4E51] hover:text-[#1F181A]'
                }`}
              >
                Create Account
              </button>
            </div>

            {notice && !error && (
              <div role="status" className="p-3.5 rounded-lg bg-[#FAF7F2] border border-[#B6914D] text-xs font-medium text-[#6B1D2F]">
                {notice}
              </div>
            )}

            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-[#6B1D2F]/8 border border-[#6B1D2F]/30 text-sm text-[#6B1D2F]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#1F181A] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Jordan Mercer"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-role" className="block text-xs font-semibold text-[#1F181A] mb-1.5">
                      Target Role
                    </label>
                    <input
                      id="auth-role"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Senior Product Engineer"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-location" className="block text-xs font-semibold text-[#1F181A] mb-1.5">
                      Location
                    </label>
                    <input
                      id="auth-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Chicago, IL"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#1F181A] mb-1.5">
                  Email Address *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#1F181A] mb-1.5">
                  Password *
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 chars, include letters & numbers' : 'Enter your local password'}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#6B1D2F]"
                />
              </div>

              {mode === 'login' && (
                <div className="flex items-center justify-between pt-1">
                  <label htmlFor="session-duration" className="text-xs text-[#5B4E51]">
                    Keep local session active for
                  </label>
                  <select
                    id="session-duration"
                    value={rememberDays}
                    onChange={(e) => setRememberDays(Number(e.target.value))}
                    className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E5DDD0] rounded-md text-[#1F181A]"
                  >
                    <option value={1}>24 hours</option>
                    <option value={7}>7 days</option>
                    <option value={30}>30 days</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FAF7F2] bg-[#6B1D2F] hover:bg-[#4A111F] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {mode === 'login' ? <Lock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {busy ? 'Authenticating...' : mode === 'login' ? 'Sign In to Studio' : 'Create Local Account'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
