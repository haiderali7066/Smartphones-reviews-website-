'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ReaderAccountPage() {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(
    null
  );
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );

  const loadSession = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reader/session');
      const data = await res.json();
      setEnabled(Boolean(data.publicRegistrationEnabled));
      setDbConnected(Boolean(data.dbConnected));
      setUser(data.authenticated ? data.user : null);
    } catch {
      // Ignore network hiccup
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const endpoint =
        mode === 'register' ? '/api/reader/register' : '/api/reader/login';
      const payload =
        mode === 'register' ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: data.error || 'Authentication failed.' });
      } else {
        setUser(data.user);
        setPassword('');
        setMessage({
          type: 'ok',
          text:
            mode === 'register'
              ? 'Reader account created and signed in.'
              : 'Signed in successfully.',
        });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error during authentication.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/reader/logout', { method: 'POST' });
    setUser(null);
    setMessage({ type: 'ok', text: 'Signed out.' });
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E4E4E7] pb-4">
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            NEXARENA Reader Account
          </h1>
          <p className="text-sm text-[#52525B] mt-1">
            Participate in moderated hardware discussions when enabled by editorial settings.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse" aria-label="Checking account status">
            <div className="h-10 bg-[#F4F4F5] rounded-lg" />
            <div className="h-10 bg-[#F4F4F5] rounded-lg" />
            <div className="h-10 bg-[#1D4ED8]/20 rounded-lg" />
          </div>
        ) : !dbConnected ? (
          <div className="bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg p-4 text-sm text-[#3F3F46]">
            Reader accounts require a configured MongoDB connection. Currently running in
            preview sample mode.
          </div>
        ) : !enabled ? (
          <div className="bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium text-[#09090B]">
              Public Registration Disabled
            </p>
            <p className="text-xs text-[#52525B] leading-relaxed">
              Public reader sign-ups are currently turned off in Site Settings. Administrators
              can enable reader accounts and commenting from the Admin Console.
            </p>
            <Link
              href="/admin/settings"
              className="inline-block text-xs font-medium text-[#1D4ED8] hover:underline pt-1"
            >
              Manage in Admin Settings →
            </Link>
          </div>
        ) : user ? (
          <div className="space-y-4">
            <div className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg p-4">
              <p className="text-xs text-[#52525B]">Signed in as</p>
              <p className="text-base font-semibold text-[#09090B] mt-0.5">{user.name}</p>
              <p className="text-xs text-[#52525B]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8]"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex gap-1 p-1 bg-[#F4F4F5] rounded-lg">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md ${
                  mode === 'login' ? 'bg-white text-[#09090B] shadow-sm' : 'text-[#52525B]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md ${
                  mode === 'register'
                    ? 'bg-white text-[#09090B] shadow-sm'
                    : 'text-[#52525B]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              {message && (
                <p
                  className={`text-xs font-medium ${
                    message.type === 'error' ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {message.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {submitting
                  ? 'Processing...'
                  : mode === 'register'
                  ? 'Create Reader Account'
                  : 'Sign In'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
