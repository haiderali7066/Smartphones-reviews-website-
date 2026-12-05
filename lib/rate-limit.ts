import { tryConnectDB } from '@/lib/mongodb';
import { AuthRateLimit } from '@/models/AuthRateLimit';

interface MemoryBucket {
  count: number;
  windowStart: number;
  blockedUntil: number | null;
  expiresAt: number;
}

declare global {
  var __nexarenaRateLimitStore: Map<string, MemoryBucket> | undefined;
}

function getMemoryStore(): Map<string, MemoryBucket> {
  if (!globalThis.__nexarenaRateLimitStore) {
    globalThis.__nexarenaRateLimitStore = new Map();
  }
  return globalThis.__nexarenaRateLimitStore;
}

export interface RateLimitConfig {
  windowMs: number;
  maxAttempts: number;
  blockDurationMs: number;
}

export interface RateLimitStatus {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetAtUnix: number;
}

export function getClientIp(req: Request): string {
  const realIp = req.headers.get('x-real-ip')?.trim();
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  const raw = cfIp || realIp || forwarded || 'unknown';
  return raw.replace(/[^a-zA-Z0-9.:_-]/g, '').slice(0, 64) || 'unknown';
}

function checkMemoryBucket(key: string, config: RateLimitConfig): RateLimitStatus {
  const store = getMemoryStore();
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.expiresAt <= now) {
    return {
      allowed: true,
      limit: config.maxAttempts,
      remaining: config.maxAttempts,
      retryAfterSeconds: 0,
      resetAtUnix: Math.ceil((now + config.windowMs) / 1000),
    };
  }

  if (existing.blockedUntil && existing.blockedUntil > now) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.blockedUntil - now) / 1000));
    return {
      allowed: false,
      limit: config.maxAttempts,
      remaining: 0,
      retryAfterSeconds,
      resetAtUnix: Math.ceil(existing.blockedUntil / 1000),
    };
  }

  if (now - existing.windowStart >= config.windowMs) {
    store.delete(key);
    return {
      allowed: true,
      limit: config.maxAttempts,
      remaining: config.maxAttempts,
      retryAfterSeconds: 0,
      resetAtUnix: Math.ceil((now + config.windowMs) / 1000),
    };
  }

  const remaining = Math.max(0, config.maxAttempts - existing.count);
  const allowed = existing.count < config.maxAttempts;
  const resetMs = existing.windowStart + config.windowMs;
  return {
    allowed,
    limit: config.maxAttempts,
    remaining,
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((resetMs - now) / 1000)),
    resetAtUnix: Math.ceil(resetMs / 1000),
  };
}

function incrementMemoryBucket(key: string, config: RateLimitConfig): RateLimitStatus {
  const store = getMemoryStore();
  const now = Date.now();
  let bucket = store.get(key);

  if (!bucket || bucket.expiresAt <= now || now - bucket.windowStart >= config.windowMs) {
    if (!(bucket && bucket.blockedUntil && bucket.blockedUntil > now)) {
      bucket = {
        count: 0,
        windowStart: now,
        blockedUntil: null,
        expiresAt: now + Math.max(config.windowMs, config.blockDurationMs),
      };
    }
  }

  if (bucket.blockedUntil && bucket.blockedUntil > now) {
    return checkMemoryBucket(key, config);
  }

  bucket.count += 1;
  if (bucket.count >= config.maxAttempts) {
    bucket.blockedUntil = now + config.blockDurationMs;
  }
  bucket.expiresAt = Math.max(
    bucket.windowStart + config.windowMs,
    bucket.blockedUntil || 0
  );
  store.set(key, bucket);

  return checkMemoryBucket(key, config);
}

export async function checkRateLimit(
  key: string,
  config: RateLimitConfig
): Promise<RateLimitStatus> {
  const dbAttempt = await tryConnectDB();
  if (!dbAttempt.ok) {
    return checkMemoryBucket(key, config);
  }

  try {
    const now = Date.now();
    const doc = await AuthRateLimit.findOne({ key }).lean();
    if (!doc) {
      return {
        allowed: true,
        limit: config.maxAttempts,
        remaining: config.maxAttempts,
        retryAfterSeconds: 0,
        resetAtUnix: Math.ceil((now + config.windowMs) / 1000),
      };
    }

    if (doc.blockedUntil && doc.blockedUntil.getTime() > now) {
      const blockedMs = doc.blockedUntil.getTime();
      return {
        allowed: false,
        limit: config.maxAttempts,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((blockedMs - now) / 1000)),
        resetAtUnix: Math.ceil(blockedMs / 1000),
      };
    }

    const windowStartMs = doc.windowStart.getTime();
    if (now - windowStartMs >= config.windowMs) {
      return {
        allowed: true,
        limit: config.maxAttempts,
        remaining: config.maxAttempts,
        retryAfterSeconds: 0,
        resetAtUnix: Math.ceil((now + config.windowMs) / 1000),
      };
    }

    const allowed = doc.count < config.maxAttempts;
    const resetMs = windowStartMs + config.windowMs;
    return {
      allowed,
      limit: config.maxAttempts,
      remaining: Math.max(0, config.maxAttempts - doc.count),
      retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((resetMs - now) / 1000)),
      resetAtUnix: Math.ceil(resetMs / 1000),
    };
  } catch {
    return checkMemoryBucket(key, config);
  }
}

export async function recordRateLimitAttempt(
  key: string,
  config: RateLimitConfig
): Promise<RateLimitStatus> {
  const dbAttempt = await tryConnectDB();
  if (!dbAttempt.ok) {
    return incrementMemoryBucket(key, config);
  }

  try {
    const now = new Date();
    const nowMs = now.getTime();
    const existing = await AuthRateLimit.findOne({ key });

    if (!existing) {
      const blockedUntil =
        config.maxAttempts <= 1 ? new Date(nowMs + config.blockDurationMs) : null;
      const expiresAt = new Date(
        nowMs + Math.max(config.windowMs, config.blockDurationMs)
      );
      await AuthRateLimit.create({
        key,
        count: 1,
        windowStart: now,
        blockedUntil,
        expiresAt,
      });
      return checkRateLimit(key, config);
    }

    if (existing.blockedUntil && existing.blockedUntil.getTime() > nowMs) {
      return checkRateLimit(key, config);
    }

    if (nowMs - existing.windowStart.getTime() >= config.windowMs) {
      existing.count = 1;
      existing.windowStart = now;
      existing.blockedUntil =
        config.maxAttempts <= 1 ? new Date(nowMs + config.blockDurationMs) : null;
      existing.expiresAt = new Date(
        nowMs + Math.max(config.windowMs, config.blockDurationMs)
      );
      await existing.save();
      return checkRateLimit(key, config);
    }

    existing.count += 1;
    if (existing.count >= config.maxAttempts) {
      existing.blockedUntil = new Date(nowMs + config.blockDurationMs);
    }
    existing.expiresAt = new Date(
      Math.max(
        existing.windowStart.getTime() + config.windowMs,
        existing.blockedUntil?.getTime() || 0
      )
    );
    await existing.save();
    return checkRateLimit(key, config);
  } catch {
    return incrementMemoryBucket(key, config);
  }
}

export async function clearRateLimit(key: string): Promise<void> {
  getMemoryStore().delete(key);
  const dbAttempt = await tryConnectDB();
  if (!dbAttempt.ok) return;
  try {
    await AuthRateLimit.deleteOne({ key });
  } catch {
    // Ignore cleanup errors
  }
}

export function buildRateLimitHeaders(status: RateLimitStatus): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(status.limit),
    'X-RateLimit-Remaining': String(status.remaining),
    'X-RateLimit-Reset': String(status.resetAtUnix),
  };
  if (!status.allowed && status.retryAfterSeconds > 0) {
    headers['Retry-After'] = String(status.retryAfterSeconds);
  }
  return headers;
}
