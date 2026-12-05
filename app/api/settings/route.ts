import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { getSiteSettings } from '@/lib/data-service';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { sanitizeOptionalString, sanitizeString } from '@/lib/validators';
import { SiteSettings } from '@/models/SiteSettings';

export async function GET() {
  const { settings, meta } = await getSiteSettings();
  return NextResponse.json({ settings, meta });
}

export async function PUT(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const body = (await req.json()) as Record<string, unknown>;
    const siteTitle = sanitizeString(body.siteTitle, 80) || 'NEXARENA';
    const tagline =
      sanitizeString(body.tagline, 300) ||
      'Independent smartphone reviews, mobile silicon news, and laboratory specifications.';

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      {
        key: 'global',
        siteTitle,
        tagline,
        featuredPhoneSlug: sanitizeOptionalString(body.featuredPhoneSlug, 160) || '',
        featuredReviewSlug: sanitizeOptionalString(body.featuredReviewSlug, 160) || '',
        publicRegistrationEnabled: Boolean(body.publicRegistrationEnabled),
        commentsEnabled: Boolean(body.commentsEnabled),
        requireCommentModeration: Boolean(body.requireCommentModeration),
      },
      { upsert: true, new: true }
    ).lean();

    invalidatePublicCache();
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to save site settings.');
  }
}
