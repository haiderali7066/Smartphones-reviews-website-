import crypto from 'crypto';

declare global {
  var __nexarenaChallengeSecret: string | undefined;
}

function getChallengeSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  const seed = [
    process.env.ADMIN_PASSWORD?.trim(),
    process.env.MONGODB_URI?.trim(),
    process.env.VERCEL_PROJECT_ID?.trim(),
  ]
    .filter(Boolean)
    .join('|');

  if (seed) {
    return crypto
      .createHmac('sha256', 'nexarena-human-challenge-v1')
      .update(seed)
      .digest('hex');
  }

  if (!globalThis.__nexarenaChallengeSecret) {
    globalThis.__nexarenaChallengeSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__nexarenaChallengeSecret;
}

export function getRecaptchaConfig(): {
  siteKey: string;
  secretKey: string;
  enabled: boolean;
} {
  const siteKey = (
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
    process.env.RECAPTCHA_SITE_KEY ||
    ''
  ).trim();
  const secretKey = (process.env.RECAPTCHA_SECRET_KEY || '').trim();
  return {
    siteKey,
    secretKey,
    enabled: Boolean(siteKey && secretKey),
  };
}

export async function verifyGoogleRecaptcha(
  token: string,
  remoteIp?: string
): Promise<{ ok: boolean; error?: string }> {
  const { secretKey, enabled } = getRecaptchaConfig();
  if (!enabled) {
    return { ok: false, error: 'Google reCAPTCHA is not configured on the server.' };
  }

  if (!token || typeof token !== 'string' || token.length > 4096) {
    return { ok: false, error: 'Please complete the "Are you human?" reCAPTCHA check.' };
  }

  try {
    const body = new URLSearchParams();
    body.set('secret', secretKey);
    body.set('response', token);
    if (remoteIp && remoteIp !== 'unknown') {
      body.set('remoteip', remoteIp);
    }

    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      cache: 'no-store',
    });

    if (!res.ok) {
      return { ok: false, error: 'Unable to verify reCAPTCHA response. Please try again.' };
    }

    const data = (await res.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (!data.success) {
      return {
        ok: false,
        error: 'reCAPTCHA verification failed or expired. Please check the box again.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Network error while verifying reCAPTCHA. Please try again.',
    };
  }
}

export function createHumanChallenge(): string {
  const payload = {
    nonce: crypto.randomBytes(16).toString('hex'),
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 10, // 10 minutes
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getChallengeSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyHumanChallenge(
  token: string,
  checked: boolean
): { ok: boolean; error?: string } {
  if (!checked) {
    return { ok: false, error: 'Please confirm the "Are you human?" checkbox.' };
  }
  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'Missing human verification challenge. Please refresh and try again.' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid human verification token.' };
  }
  const [encoded, sig] = parts;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getChallengeSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return { ok: false, error: 'Invalid human verification signature.' };
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { iat: number; exp: number };

    const now = Date.now();
    if (!decoded.exp || now > decoded.exp) {
      return { ok: false, error: 'Human verification check expired. Please try again.' };
    }
    if (!decoded.iat || now - decoded.iat < 300) {
      return { ok: false, error: 'Please pause and complete the human verification check.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Invalid human verification token.' };
  }
}
