import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession, requireAdminApi } from '@/lib/auth';
import { getPublishedReviews } from '@/lib/data-service';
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

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('scope') === 'admin') {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    try {
      await requireDB();
      const rows = await Review.find()
        .populate('smartphoneId', 'name slug')
        .populate('categoryId', 'name slug')
        .populate('tagIds', 'name slug')
        .sort({ updatedAt: -1 })
        .lean();
      return NextResponse.json({ reviews: JSON.parse(JSON.stringify(rows)) });
    } catch (err) {
      return handleApiError(err, 'Failed to load reviews.');
    }
  }

  const { reviews, meta } = await getPublishedReviews();
  return NextResponse.json({ reviews, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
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
      ? body.tagIds.filter((id): id is string => isValidObjectId(id))
      : [];

    const created = await Review.create({
      title,
      slug,
      subtitle: sanitizeOptionalString(body.subtitle, 280) || '',
      ...(isValidObjectId(body.smartphoneId) ? { smartphoneId: body.smartphoneId } : {}),
      ...(isValidObjectId(body.categoryId) ? { categoryId: body.categoryId } : {}),
      tagIds,
      authorName: sanitizeString(body.authorName, 80) || auth.session.name || 'NEXARENA Lab',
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
      publishedAt: body.status === 'draft' ? undefined : new Date(),
    });

    invalidatePublicCache();
    return NextResponse.json({ review: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create review.');
  }
}
