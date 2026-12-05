import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import {
  computeOverallScore,
  isValidObjectId,
  sanitizeOptionalString,
  sanitizeSafeUrl,
  sanitizeScores,
  sanitizeString,
  sanitizeStringArray,
  slugify,
} from '@/lib/validators';
import { Review } from '@/models/Review';

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid review ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const title = sanitizeString(body.title, 180);
    const excerpt = sanitizeString(body.excerpt, 600);
    const verdict = sanitizeString(body.verdict, 1500);
    const coverImageUrl = sanitizeSafeUrl(body.coverImageUrl);

    if (!title || !excerpt || !verdict || !coverImageUrl) {
      return NextResponse.json(
        { error: 'Title, excerpt, verdict, and a valid cover image are required.' },
        { status: 400 }
      );
    }

    const slug = slugify(sanitizeString(body.slug, 200) || title);
    const scores = sanitizeScores(body.scores);
    const overallScore = computeOverallScore(scores);

    const sectionsRaw = Array.isArray(body.sections) ? body.sections : [];
    const sections = sectionsRaw
      .map((s) => {
        if (!s || typeof s !== 'object') return null;
        const sec = s as Record<string, unknown>;
        const heading = sanitizeString(sec.heading, 160);
        const content = sanitizeString(sec.content, 20000);
        if (!heading || !content) return null;
        return { heading, content };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const tagIds = Array.isArray(body.tagIds)
      ? body.tagIds.filter((tid): tid is string => isValidObjectId(tid))
      : [];

    const updated = await Review.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        subtitle: sanitizeOptionalString(body.subtitle, 280) || '',
        smartphoneId: isValidObjectId(body.smartphoneId) ? body.smartphoneId : null,
        categoryId: isValidObjectId(body.categoryId) ? body.categoryId : null,
        tagIds,
        authorName: sanitizeString(body.authorName, 80) || 'NEXARENA Lab',
        readTimeMinutes: Math.max(1, Math.min(60, Number(body.readTimeMinutes) || 8)),
        coverImageUrl,
        coverImagePublicId: sanitizeOptionalString(body.coverImagePublicId, 200) || '',
        excerpt,
        sections,
        scores,
        overallScore,
        pros: sanitizeStringArray(body.pros, 20, 220),
        cons: sanitizeStringArray(body.cons, 20, 220),
        verdict,
        featured: Boolean(body.featured),
        status: body.status === 'draft' ? 'draft' : 'published',
        ...(body.status !== 'draft' ? { publishedAt: new Date() } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ review: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update review.');
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid review ID.' }, { status: 400 });
    }

    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete review.');
  }
}
