import mongoose from 'mongoose';
import type {
  ReviewScores,
  SmartphoneVariant,
  VariantAvailability,
} from './types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function sanitizeString(val: unknown, maxLen = 5000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function sanitizeOptionalString(val: unknown, maxLen = 2000): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function sanitizeStringArray(val: unknown, maxItems = 50, maxLen = 200): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    if (typeof item !== 'string') continue;
    const clean = item.trim().slice(0, maxLen);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

export function isSafeImageOrHttpUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/images/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSafeUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (isSafeImageOrHttpUrl(trimmed)) return trimmed;
  return '';
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

const VALID_AVAILABILITIES = new Set<VariantAvailability>([
  'in_stock',
  'out_of_stock',
  'preorder',
  'discontinued',
]);

export function sanitizeVariants(raw: unknown): SmartphoneVariant[] {
  if (!Array.isArray(raw)) return [];
  const out: SmartphoneVariant[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const v = item as Record<string, unknown>;
    const ram = sanitizeString(v.ram, 40);
    const storage = sanitizeString(v.storage, 40);
    if (!ram || !storage) continue;

    const availability: VariantAvailability = VALID_AVAILABILITIES.has(
      v.availability as VariantAvailability
    )
      ? (v.availability as VariantAvailability)
      : 'in_stock';

    const pricesRaw = Array.isArray(v.prices) ? v.prices : [];
    const prices = pricesRaw
      .map((p) => {
        if (!p || typeof p !== 'object') return null;
        const pr = p as Record<string, unknown>;
        const market = sanitizeString(pr.market, 60);
        const currency = sanitizeString(pr.currency, 10).toUpperCase();
        const amount = Number(pr.amount);
        if (!market || !currency || !Number.isFinite(amount) || amount < 0) {
          return null;
        }
        const safeUrl = sanitizeSafeUrl(pr.url);
        const lastUpdatedDate =
          typeof pr.lastUpdated === 'string' && !Number.isNaN(Date.parse(pr.lastUpdated))
            ? new Date(pr.lastUpdated).toISOString()
            : new Date().toISOString();

        return {
          market,
          currency,
          amount: Math.round(amount * 100) / 100,
          ...(safeUrl ? { url: safeUrl } : {}),
          lastUpdated: lastUpdatedDate,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    out.push({
      ...(typeof v._id === 'string' && isValidObjectId(v._id) ? { _id: v._id } : {}),
      ...(sanitizeOptionalString(v.sku, 60) ? { sku: sanitizeOptionalString(v.sku, 60) } : {}),
      ram,
      storage,
      ...(sanitizeOptionalString(v.color, 60)
        ? { color: sanitizeOptionalString(v.color, 60) }
        : {}),
      availability,
      prices,
      updatedAt: new Date().toISOString(),
    });
  }
  return out;
}

export function computeOverallScore(scores: ReviewScores): number {
  const vals = [
    scores.display,
    scores.performance,
    scores.camera,
    scores.battery,
    scores.design,
    scores.software,
  ].map((n) => Math.min(10, Math.max(0, Number(n) || 0)));
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(avg * 10) / 10;
}

export function sanitizeScores(raw: unknown): ReviewScores {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clamp = (val: unknown) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return 8.0;
    return Math.round(Math.min(10, Math.max(1, n)) * 10) / 10;
  };
  return {
    display: clamp(s.display),
    performance: clamp(s.performance),
    camera: clamp(s.camera),
    battery: clamp(s.battery),
    design: clamp(s.design),
    software: clamp(s.software),
  };
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
