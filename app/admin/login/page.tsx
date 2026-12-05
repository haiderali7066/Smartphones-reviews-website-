'use client';

import {
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

interface GrecaptchaInstance {
  render: (
    container: HTMLElement,
    params: {
      sitekey: string;
      theme?: 'light' | 'dark';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ) => number;
  reset: (widgetId?: number) => void;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaInstance;
    onNexarenaRecaptchaLoad?: () => void;
  }
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [recaptchaEnabled, setRecaptchaEnabled] = useState(false);
  const [recaptchaSiteKey, setRecaptchaSiteKey] = useState<string | null>(null);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaLoading, setRecaptchaLoading] = useState(false);

  const [humanChallengeToken, setHumanChallengeToken] = useState('');
  const [humanChecked, setHumanChecked] = useState(false);
  const [challengeLoading, setChallengeLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const recaptchaWidgetIdRef = useRef<number | null>(null);

  const loadFallbackChallenge = useCallback(async () => {
    setChallengeLoading(true);
    try {
      const res = await fetch('/api/auth/challenge', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.challengeToken) {
        setHumanChallengeToken(data.challengeToken);
        setHumanChecked(false);
      } else if (res.status === 429 && typeof data.retryAfterSeconds === 'number') {
        setLockoutSeconds(data.retryAfterSeconds);
        setError(data.error || 'Too many requests. Please wait.');
      }
    } catch {
      // Challenge can be retried by user
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/admin');
          return;
        }
        const isRecaptcha = Boolean(data.recaptchaEnabled && data.recaptchaSiteKey);
        setSetupRequired(Boolean(data.setupRequired));
        setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
        setDbConnected(Boolean(data.dbConnected));
        setDbError(data.dbError || null);
        setRecaptchaEnabled(isRecaptcha);
        setRecaptchaSiteKey(data.recaptchaSiteKey || null);

        if (!isRecaptcha) {
          void loadFallbackChallenge();
        }
      })
      .catch(() => setError('Unable to check authentication status.'))
      .finally(() => setLoading(false));
  }, [router, loadFallbackChallenge]);

  // Countdown timer for rate-limit lockouts
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  // Load and render official Google reCAPTCHA v2 Checkbox when configured
  useEffect(() => {
    if (!recaptchaEnabled || !recaptchaSiteKey || loading) return;

    const renderWidget = () => {
      const container = recaptchaContainerRef.current;
      if (!container || !window.grecaptcha) return;
      if (recaptchaWidgetIdRef.current !== null) return;

      container.innerHTML = '';
      try {
        recaptchaWidgetIdRef.current = window.grecaptcha.render(container, {
          sitekey: recaptchaSiteKey,
          theme: 'light',
          callback: (token: string) => {
            setRecaptchaToken(token);
            setError(null);
          },
          'expired-callback': () => {
            setRecaptchaToken('');
          },
          'error-callback': () => {
            setRecaptchaToken('');
            setError('reCAPTCHA failed to load. Please refresh the page.');
          },
        });
      } catch {
        setError('Unable to initialize Google reCAPTCHA widget.');
      } finally {
        setRecaptchaLoading(false);
      }
    };

    if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
      renderWidget();
      return;
    }

    setRecaptchaLoading(true);
    window.onNexarenaRecaptchaLoad = () => {
      renderWidget();
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-nexarena-recaptcha="true"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src =
        'https://www.google.com/recaptcha/api.js?onload=onNexarenaRecaptchaLoad&render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.nexarenaRecaptcha = 'true';
      script.onerror = () => {
        setRecaptchaLoading(false);
        setError('Unable to load Google reCAPTCHA script. Check network access.');
      };
      document.head.appendChild(script);
    }

    return () => {
      window.onNexarenaRecaptchaLoad = undefined;
    };
  }, [recaptchaEnabled, recaptchaSiteKey, loading]);

  const resetHumanVerification = () => {
    if (recaptchaEnabled) {
      setRecaptchaToken('');
      if (window.grecaptcha && recaptchaWidgetIdRef.current !== null) {
        try {
          window.grecaptcha.reset(recaptchaWidgetIdRef.current);
        } catch {
          // Ignore reset errors
        }
      }
    } else {
      setHumanChecked(false);
      void loadFallbackChallenge();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your administrator password.');
      return;
    }
    if (recaptchaEnabled && !recaptchaToken) {
      setError('Please complete the Google reCAPTCHA "Are you human?" verification.');
      return;
    }
    if (!recaptchaEnabled && !humanChecked) {
      setError('Please confirm the "Are you human?" checkbox before signing in.');
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = setupRequired ? '/api/auth/setup' : '/api/auth/login';
      const payload = setupRequired
        ? {
            name,
            email: trimmedEmail,
            password,
            recaptchaToken,
            humanChallengeToken,
            humanChecked,
          }
        : {
            email: trimmedEmail,
            password,
            recaptchaToken,
            humanChallengeToken,
            humanChecked,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 && typeof data.retryAfterSeconds === 'number') {
          setLockoutSeconds(data.retryAfterSeconds);
        }
        setError(data.error || 'Authentication failed.');
        resetHumanVerification();
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Network error during sign-in.');
      resetHumanVerification();
    } finally {
      setSubmitting(false);
    }
  };

  const isConfigured = dbConnected || envPasscodeConfigured;

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-md bg-white border border-[#E2E5EB] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="border-b border-[#E2E5EB] pb-4 flex items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="font-editorial text-xl font-extrabold tracking-tight text-[#111827]"
            >
              NEX<span className="text-[#0044CC]">ARENA</span>
            </Link>
            <h1 className="text-sm font-semibold text-[#4B5563] mt-1">
              {setupRequired
                ? 'First-Run Administrator Setup'
                : 'Editorial Admin Sign In'}
            </h1>
          </div>
          <Link
            href="/"
            className="text-xs font-medium text-[#0044CC] hover:underline shrink-0"
          >
            Public Site
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center space-y-2">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0044CC]">
              <ShieldCheck className="w-4 h-4 animate-pulse" />
            </div>
            <p className="text-sm text-[#4B5563]">
              Checking security and session configuration...
            </p>
          </div>
        ) : (
          <>
            {!isConfigured && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Configuration Required
                </p>
                <p className="leading-relaxed">
                  {dbError || 'MONGODB_URI is not configured.'} To sign in to the admin
                  studio, configure <code className="font-mono">MONGODB_URI</code> (for
                  first-run admin setup) or <code className="font-mono">ADMIN_PASSWORD</code>{' '}
                  in your environment secrets.
                </p>
              </div>
            )}

            {setupRequired && (
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-3.5 text-xs text-[#1E3A8A] leading-relaxed">
                No administrator account exists in MongoDB yet. Create the initial
                administrator below; this setup route locks permanently once completed.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {setupRequired && (
                <div>
                  <label
                    htmlFor="admin-name"
                    className="block text-xs font-semibold text-[#111827] mb-1.5"
                  >
                    Administrator Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Chief Editor"
                    autoComplete="name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0044CC] focus:bg-white transition-colors"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="editor@nexarena.io"
                    autoComplete="email"
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0044CC] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#111827] mb-1.5"
                >
                  {setupRequired ? 'Password (minimum 8 characters)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={setupRequired ? 8 : 1}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={setupRequired ? 'new-password' : 'current-password'}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0044CC] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#111827]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Human Verification / Google reCAPTCHA */}
              <div className="rounded-xl border border-[#E2E5EB] bg-[#F7F8FA] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0044CC]" />
                    Human Verification
                  </span>
                  <span className="text-[11px] font-medium text-[#6B7280]">
                    {recaptchaEnabled ? 'Google reCAPTCHA v2' : 'Protected Sign-In'}
                  </span>
                </div>

                {recaptchaEnabled ? (
                  <div className="pt-1">
                    {recaptchaLoading && (
                      <p className="text-xs text-[#6B7280] pb-2">
                        Loading Google reCAPTCHA...
                      </p>
                    )}
                    <div
                      ref={recaptchaContainerRef}
                      className="min-h-[78px] overflow-x-auto"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3 bg-white border border-[#E2E5EB] rounded-lg px-3.5 py-2.5">
                      <label className="flex items-center gap-3 cursor-pointer select-none flex-1">
                        <input
                          type="checkbox"
                          checked={humanChecked}
                          disabled={challengeLoading || !humanChallengeToken}
                          onChange={(e) => {
                            setHumanChecked(e.target.checked);
                            if (e.target.checked) setError(null);
                          }}
                          className="h-4 w-4 rounded border-[#CBD5E1] text-[#0044CC] focus:ring-[#0044CC]"
                        />
                        <span className="text-sm font-medium text-[#111827]">
                          Are you human?
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => void loadFallbackChallenge()}
                        disabled={challengeLoading}
                        title="Refresh verification challenge"
                        aria-label="Refresh verification challenge"
                        className="p-1.5 text-[#6B7280] hover:text-[#0044CC] rounded transition-colors disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${challengeLoading ? 'animate-spin' : ''}`}
                        />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#6B7280] leading-snug">
                      Server-signed human verification active. Set{' '}
                      <code className="font-mono">NEXT_PUBLIC_RECAPTCHA_SITE_KEY</code> &amp;{' '}
                      <code className="font-mono">RECAPTCHA_SECRET_KEY</code> to switch to
                      Google reCAPTCHA v2.
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                  {lockoutSeconds > 0 && (
                    <span className="block mt-1 font-semibold">
                      Retry available in {lockoutSeconds}s.
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !isConfigured || lockoutSeconds > 0}
                className="w-full py-2.5 px-4 text-sm font-semibold bg-[#0044CC] text-white rounded-lg hover:bg-[#003399] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {lockoutSeconds > 0
                  ? `Locked (${lockoutSeconds}s)`
                  : submitting
                  ? 'Verifying & Signing In...'
                  : setupRequired
                  ? 'Create Initial Administrator'
                  : 'Sign In to Admin Studio'}
              </button>
            </form>

            <p className="text-[11px] text-center text-[#6B7280]">
              Protected by rate limiting, encrypted HTTP-only sessions, and human verification.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
