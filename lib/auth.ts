import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'nexarena_admin_session';
export const READER_SESSION_COOKIE = 'nexarena_reader_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

declare global {
  var __nexarenaEphemeralSecret: string | undefined;
}

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  // Deterministic cross-lambda fallback on Vercel/serverless when persistent env vars exist
  const seedMaterial = [
    process.env.ADMIN_PASSWORD?.trim(),
    process.env.MONGODB_URI?.trim(),
    process.env.CLOUDINARY_API_SECRET?.trim(),
    process.env.VERCEL_PROJECT_ID?.trim(),
  ]
    .filter(Boolean)
    .join('|');

  if (seedMaterial) {
    return crypto
      .createHmac('sha256', 'nexarena-session-fallback-v1')
      .update(seedMaterial)
      .digest('hex');
  }

  if (!globalThis.__nexarenaEphemeralSecret) {
    globalThis.__nexarenaEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__nexarenaEphemeralSecret;
}

function getCookieFlags(req?: Request): {
  secure: boolean;
  sameSite: 'none' | 'lax';
  partitioned?: boolean;
} {
  const rawProto = req?.headers.get('x-forwarded-proto') || '';
  const proto = rawProto.split(',')[0].trim().toLowerCase();
  const rawHost = req?.headers.get('x-forwarded-host') || req?.headers.get('host') || '';
  const host = rawHost.split(',')[0].trim().toLowerCase();
  const secFetchDest = (req?.headers.get('sec-fetch-dest') || '').toLowerCase();

  const isHttps =
    proto === 'https' ||
    (req?.url ? req.url.startsWith('https://') : false) ||
    process.env.VERCEL === '1';

  const isEmbeddedIframe =
    secFetchDest === 'iframe' || host.includes('.run.app');

  if (isHttps && isEmbeddedIframe) {
    return {
      secure: true,
      sameSite: 'none',
      partitioned: true,
    };
  }

  if (isHttps) {
    return {
      secure: true,
      sameSite: 'lax',
    };
  }

  return {
    secure: false,
    sameSite: 'lax',
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'reader';
  exp: number;
}

export function signSessionToken(
  payload: Omit<SessionPayload, 'exp'>,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;

    if (!decoded || typeof decoded.exp !== 'number') return null;
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function attachSessionCookie(
  res: NextResponse,
  cookieName: string,
  token: string,
  req?: Request,
  ttlSeconds = SESSION_TTL_SECONDS
) {
  const flags = getCookieFlags(req);
  res.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: flags.secure,
    sameSite: flags.sameSite,
    ...(flags.partitioned ? { partitioned: true } : {}),
    path: '/',
    maxAge: ttlSeconds,
  });
}

export function clearSessionCookie(res: NextResponse, cookieName: string, req?: Request) {
  const flags = getCookieFlags(req);
  res.cookies.set(cookieName, '', {
    httpOnly: true,
    secure: flags.secure,
    sameSite: flags.sameSite,
    ...(flags.partitioned ? { partitioned: true } : {}),
    path: '/',
    maxAge: 0,
  });
}

export function verifySameOrigin(req: Request): { ok: boolean; error?: string } {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return { ok: true };
  }

  const origin = req.headers.get('origin');
  const forwardedHost = req.headers.get('x-forwarded-host');
  const rawHost = forwardedHost || req.headers.get('host') || '';
  const host = rawHost.split(',')[0].trim();

  if (!origin) {
    const referer = req.headers.get('referer');
    if (referer && host) {
      try {
        const refHost = new URL(referer).host;
        if (refHost === host) return { ok: true };
      } catch {
        return { ok: false, error: 'Invalid request origin.' };
      }
    }
    if (req.headers.get('x-requested-with') === 'XMLHttpRequest') {
      return { ok: true };
    }
    return { ok: false, error: 'Missing Origin header for state-changing request.' };
  }

  if (!host) {
    return { ok: false, error: 'Missing Host header.' };
  }

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return { ok: false, error: 'Cross-origin mutation rejected.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Malformed Origin header.' };
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'admin') return null;
  return payload;
}

export async function getReaderSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(READER_SESSION_COOKIE)?.value;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'reader') return null;
  return payload;
}

export async function requireAdminApi(req: Request): Promise<
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse }
> {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: originCheck.error || 'Origin verification failed.' },
        { status: 403 }
      ),
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Administrator authentication required.' },
        { status: 401 }
      ),
    };
  }

  return { ok: true, session };
}
