import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  ADMIN_SESSION_COOKIE,
  attachSessionCookie,
  hashPassword,
  signSessionToken,
  verifySameOrigin,
} from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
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

const SETUP_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxAttempts: 5,
  blockDurationMs: 15 * 60 * 1000,
};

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
  const ipKey = `admin-setup:ip:${ip}`;
  const currentStatus = await checkRateLimit(ipKey, SETUP_RATE_LIMIT);
  if (!currentStatus.allowed) {
    return noStoreJson(
      {
        error: `Too many setup attempts. Try again in ${currentStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: currentStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(currentStatus)
    );
  }

  if (process.env.ADMIN_PASSWORD?.trim()) {
    return noStoreJson(
      {
        error:
          'First-run setup is disabled because ADMIN_PASSWORD is configured in environment variables.',
      },
      403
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

  const attemptStatus = await recordRateLimitAttempt(ipKey, SETUP_RATE_LIMIT);
  if (!attemptStatus.allowed) {
    return noStoreJson(
      {
        error: `Too many setup attempts. Try again in ${attemptStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: attemptStatus.retryAfterSeconds,
      },
      429,
      buildRateLimitHeaders(attemptStatus)
    );
  }

  try {
    const recaptchaToken =
      typeof body.recaptchaToken === 'string' ? body.recaptchaToken : '';
    const humanChallengeToken =
      typeof body.humanChallengeToken === 'string' ? body.humanChallengeToken : '';
    const humanChecked = body.humanChecked === true;

    const recaptcha = getRecaptchaConfig();
    const humanResult = recaptcha.enabled
      ? await verifyGoogleRecaptcha(recaptchaToken, ip)
      : verifyHumanChallenge(humanChallengeToken, humanChecked);

    if (!humanResult.ok) {
      return noStoreJson(
        { error: humanResult.error || 'Please verify that you are human.' },
        400,
        buildRateLimitHeaders(attemptStatus)
      );
    }

    await requireDB();

    const existingCount = await AdminUser.countDocuments();
    if (existingCount > 0) {
      return noStoreJson(
        { error: 'Initial administrator already exists. First-run setup is permanently locked.' },
        403
      );
    }

    const name = sanitizeString(body.name, 80);
    const email = sanitizeString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || !EMAIL_PATTERN.test(email)) {
      return noStoreJson(
        { error: 'Valid administrator name and email are required.' },
        400
      );
    }
    if (password.length < 8 || password.length > 128) {
      return noStoreJson(
        { error: 'Password must be between 8 and 128 characters.' },
        400
      );
    }

    // Re-check count right before creation to prevent duplicate concurrent setup
    const recheckCount = await AdminUser.countDocuments();
    if (recheckCount > 0) {
      return noStoreJson(
        { error: 'Initial administrator already exists. First-run setup is permanently locked.' },
        403
      );
    }

    const created = await AdminUser.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'superadmin',
      lastLoginAt: new Date(),
    });

    await clearRateLimit(ipKey);

    const token = signSessionToken({
      sub: String(created._id),
      email: created.email,
      name: created.name,
      role: 'admin',
    });

    const res = noStoreJson(
      {
        user: {
          id: String(created._id),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      201
    );
    attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Unable to complete administrator setup.');
  }
}
