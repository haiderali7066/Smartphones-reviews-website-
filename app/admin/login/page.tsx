'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/admin');
          return;
        }
        setSetupRequired(Boolean(data.setupRequired));
        setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
        setDbConnected(Boolean(data.dbConnected));
        setDbError(data.dbError || null);
      })
      .catch(() => setError('Unable to check authentication status.'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = setupRequired ? '/api/auth/setup' : '/api/auth/login';
      const payload = setupRequired ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E4E4E7] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E4E4E7] pb-4 flex items-baseline justify-between">
          <div>
            <Link href="/" className="font-editorial text-xl font-bold text-[#09090B]">
              NEXARENA
            </Link>
            <h1 className="text-sm font-semibold text-[#3F3F46] mt-1">
              {setupRequired
                ? 'First-Run Administrator Setup'
                : 'Editorial Admin Sign In'}
            </h1>
          </div>
          <Link href="/" className="text-xs text-[#1D4ED8] hover:underline">
            Public Site
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-[#52525B]">Checking authentication configuration...</p>
        ) : (
          <>
            {!dbConnected && !envPasscodeConfigured && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-900 space-y-1.5">
                <p className="font-semibold">Configuration Required</p>
                <p className="leading-relaxed">
                  {dbError || 'MONGODB_URI is not configured.'} To sign in to the admin
                  studio, configure <code className="font-mono">MONGODB_URI</code> (for
                  first-run admin setup) or <code className="font-mono">ADMIN_PASSWORD</code>{' '}
                  in your environment secrets.
                </p>
              </div>
            )}

            {setupRequired && (
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg p-3.5 text-xs text-[#1E3A8A] leading-relaxed">
                No administrator account exists in MongoDB yet. Create the initial
                administrator below; this setup route locks permanently once completed.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {setupRequired && (
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Administrator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Chief Editor"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              )}

              {(!envPasscodeConfigured || setupRequired) && (
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required={!envPasscodeConfigured}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="editor@nexarena.io"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                  {envPasscodeConfigured && !setupRequired
                    ? 'Admin Passcode (ADMIN_PASSWORD)'
                    : 'Password (min 8 characters)'}
                </label>
                <input
                  type="password"
                  required
                  minLength={setupRequired ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              {error && <p className="text-xs font-medium text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting || (!dbConnected && !envPasscodeConfigured)}
                className="w-full py-2.5 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors disabled:opacity-50"
              >
                {submitting
                  ? 'Authenticating...'
                  : setupRequired
                  ? 'Create Initial Administrator'
                  : 'Sign In to Admin Studio'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
