import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  ADMIN_SESSION_COOKIE,
  attachSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySameOrigin,
} from '@/lib/auth';
import { isMongoConfigured, tryConnectDB } from '@/lib/mongodb';
import {
  buildRateLimitHeaders,
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordRateLimitAttempt,
} from '@/lib/rate-limit';
import {
  getRecaptchaConfig,
  verifyGoogleRecaptcha,
  verifyHumanChallenge,
} from '@/lib/recaptcha';
import { sanitizeString } from '@/lib/validators';
import { AdminUser } from '@/models/AdminUser';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const IP_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxAttempts: 15,
  blockDurationMs: 15 * 60 * 1000,
};

const IP_EMAIL_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxAttempts: 5,
  blockDurationMs: 15 * 60 * 1000,
};

const EMAIL_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  blockDurationMs: 15 * 60 * 1000,
};

// Precomputed dummy scrypt hash to prevent user-enumeration timing leaks
const DUMMY_PASSWORD_HASH =
  '00112233445566778899aabbccddeeff:' + '00'.repeat(64);

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashIdentifier(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex').slice(0, 32);
}

function noStoreJson(
  payload: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(payload, {
    status,
    headers: {
      ...(extraHeaders || {}),
      'Cache-Control': 'no-store',
    },
  });
}

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return noStoreJson({ error: originCheck.error || 'Origin verification failed.' }, 403);
  }

  const ip = getClientIp(req);
  const ipKey = `admin-login:ip:${ip}`;

  const preIpStatus = await checkRateLimit(ipKey, IP_RATE_LIMIT);
  if (!preIpStatus.allowed) {
    return noStoreJson(
      {
        error: `Too many login attempts from this network. Please try again in ${preIpStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: preIpStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(preIpStatus)
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return noStoreJson({ error: 'Invalid request payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return noStoreJson({ error: 'Malformed JSON request body.' }, 400);
  }

  const email = sanitizeString(body.email, 120).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const recaptchaToken =
    typeof body.recaptchaToken === 'string' ? body.recaptchaToken : '';
  const humanChallengeToken =
    typeof body.humanChallengeToken === 'string' ? body.humanChallengeToken : '';
  const humanChecked = body.humanChecked === true;

  if (!email || !EMAIL_PATTERN.test(email)) {
    return noStoreJson({ error: 'Valid administrator email is required.' }, 400);
  }

  if (!password || password.length > 128) {
    return noStoreJson({ error: 'Administrator password is required.' }, 400);
  }

  const emailDigest = hashIdentifier(email);
  const ipEmailKey = `admin-login:ip-email:${ip}:${emailDigest}`;
  const emailKey = `admin-login:email:${emailDigest}`;

  const [preIpEmailStatus, preEmailStatus] = await Promise.all([
    checkRateLimit(ipEmailKey, IP_EMAIL_RATE_LIMIT),
    checkRateLimit(emailKey, EMAIL_RATE_LIMIT),
  ]);

  if (!preIpEmailStatus.allowed) {
    return noStoreJson(
      {
        error: `Account sign-in temporarily locked due to failed attempts. Try again in ${preIpEmailStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: preIpEmailStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(preIpEmailStatus)
    );
  }

  if (!preEmailStatus.allowed) {
    return noStoreJson(
      {
        error: `Too many failed attempts for this account. Try again in ${preEmailStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: preEmailStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(preEmailStatus)
    );
  }

  const ipStatus = await recordRateLimitAttempt(ipKey, IP_RATE_LIMIT);
  if (!ipStatus.allowed) {
    return noStoreJson(
      {
        error: `Too many login attempts from this network. Please try again in ${ipStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: ipStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(ipStatus)
    );
  }

  try {
    const recaptcha = getRecaptchaConfig();
    const humanResult = recaptcha.enabled
      ? await verifyGoogleRecaptcha(recaptchaToken, ip)
      : verifyHumanChallenge(humanChallengeToken, humanChecked);

    if (!humanResult.ok) {
      const nextIpEmail = await recordRateLimitAttempt(ipEmailKey, IP_EMAIL_RATE_LIMIT);
      if (!nextIpEmail.allowed) {
        return noStoreJson(
          {
            error: `Too many failed verification attempts. Try again in ${nextIpEmail.retryAfterSeconds} seconds.`,
            retryAfterSeconds: nextIpEmail.retryAfterSeconds,
          },
          429,
          buildRateLimitHeaders(nextIpEmail)
        );
      }
      return noStoreJson(
        { error: humanResult.error || 'Please verify that you are human.' },
        400,
        buildRateLimitHeaders(nextIpEmail)
      );
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (envPass) {
      const passwordMatches = timingSafeCompareStrings(password, envPass);
      const emailMatches = envEmail ? timingSafeCompareStrings(email, envEmail) : true;

      if (!passwordMatches || !emailMatches) {
        const [nextIpEmail, nextEmail] = await Promise.all([
          recordRateLimitAttempt(ipEmailKey, IP_EMAIL_RATE_LIMIT),
          recordRateLimitAttempt(emailKey, EMAIL_RATE_LIMIT),
        ]);
        const blocked = !nextIpEmail.allowed ? nextIpEmail : !nextEmail.allowed ? nextEmail : null;
        if (blocked) {
          return noStoreJson(
            {
              error: `Too many failed login attempts. Account locked for ${blocked.retryAfterSeconds} seconds.`,
              retryAfterSeconds: blocked.retryAfterSeconds,
            },
            429,
            buildRateLimitHeaders(blocked)
          );
        }
        return noStoreJson(
          { error: 'Invalid administrator email or password.' },
          401,
          buildRateLimitHeaders(nextIpEmail)
        );
      }

      await Promise.all([clearRateLimit(ipEmailKey), clearRateLimit(emailKey)]);

      const token = signSessionToken({
        sub: 'env-admin',
        email,
        name: 'NEXARENA Admin',
        role: 'admin',
      });
      const res = noStoreJson(
        {
          user: {
            id: 'env-admin',
            name: 'NEXARENA Admin',
            email,
            role: 'superadmin',
          },
        },
        200,
        buildRateLimitHeaders(ipStatus)
      );
      attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
      return res;
    }

    if (!isMongoConfigured()) {
      return noStoreJson(
        {
          error:
            'MONGODB_URI is not configured and ADMIN_PASSWORD is unset. Configure environment secrets to sign in.',
        },
        503
      );
    }

    const dbAttempt = await tryConnectDB();
    if (!dbAttempt.ok) {
      return noStoreJson({ error: dbAttempt.error }, 503);
    }

    const admin = await AdminUser.findOne({ email });
    const passwordValid = admin
      ? verifyPassword(password, admin.passwordHash)
      : verifyPassword(password, DUMMY_PASSWORD_HASH) && false;

    if (!admin || !passwordValid) {
      const [nextIpEmail, nextEmail] = await Promise.all([
        recordRateLimitAttempt(ipEmailKey, IP_EMAIL_RATE_LIMIT),
        recordRateLimitAttempt(emailKey, EMAIL_RATE_LIMIT),
      ]);
      const blocked = !nextIpEmail.allowed ? nextIpEmail : !nextEmail.allowed ? nextEmail : null;
      if (blocked) {
        return noStoreJson(
          {
            error: `Too many failed login attempts. Account locked for ${blocked.retryAfterSeconds} seconds.`,
            retryAfterSeconds: blocked.retryAfterSeconds,
          },
          429,
          buildRateLimitHeaders(blocked)
        );
      }
      return noStoreJson(
        { error: 'Invalid administrator email or password.' },
        401,
        buildRateLimitHeaders(nextIpEmail)
      );
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    await Promise.all([clearRateLimit(ipEmailKey), clearRateLimit(emailKey)]);

    const token = signSessionToken({
      sub: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: 'admin',
    });

    const res = noStoreJson(
      {
        user: {
          id: String(admin._id),
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      200,
      buildRateLimitHeaders(ipStatus)
    );
    attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Authentication failed.');
  }
}
