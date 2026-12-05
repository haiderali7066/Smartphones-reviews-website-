import { NextResponse } from 'next/server';
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
  recordRateLimitAttempt,
} from '@/lib/rate-limit';
import { createHumanChallenge, getRecaptchaConfig } from '@/lib/recaptcha';

const CHALLENGE_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxAttempts: 40,
  blockDurationMs: 5 * 60 * 1000,
};

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const key = `admin-challenge:ip:${ip}`;

  const currentStatus = await checkRateLimit(key, CHALLENGE_RATE_LIMIT);
  if (!currentStatus.allowed) {
    return NextResponse.json(
      {
        error: `Too many challenge requests. Please wait ${currentStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: currentStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...buildRateLimitHeaders(currentStatus),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const nextStatus = await recordRateLimitAttempt(key, CHALLENGE_RATE_LIMIT);
  const recaptcha = getRecaptchaConfig();

  return NextResponse.json(
    {
      recaptchaEnabled: recaptcha.enabled,
      challengeToken: recaptcha.enabled ? null : createHumanChallenge(),
    },
    {
      headers: {
        ...buildRateLimitHeaders(nextStatus),
        'Cache-Control': 'no-store',
      },
    }
  );
}
