import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession, requireAdminApi } from '@/lib/auth';
import { getPublishedNews } from '@/lib/data-service';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import {
  isValidObjectId,
  sanitizeOptionalString,
  sanitizeSafeUrl,
  sanitizeString,
  slugify,
} from '@/lib/validators';
import { NewsArticle } from '@/models/NewsArticle';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('scope') === 'admin') {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    try {
      await requireDB();
      const rows = await NewsArticle.find()
        .populate('categoryId', 'name slug')
        .populate('tagIds', 'name slug')
        .populate('linkedPhoneIds', 'name slug')
        .sort({ updatedAt: -1 })
        .lean();
      return NextResponse.json({ articles: JSON.parse(JSON.stringify(rows)) });
    } catch (err) {
      return handleApiError(err, 'Failed to load news articles.');
    }
  }

  const { articles, meta } = await getPublishedNews();
  return NextResponse.json({ articles, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const body = (await req.json()) as Record<string, unknown>;
    const title = sanitizeString(body.title, 180);
    const excerpt = sanitizeString(body.excerpt, 600);
    const content = sanitizeString(body.body, 40000);
    const rawCover = sanitizeString(body.coverImageUrl, 1000);
    const coverImageUrl = rawCover ? sanitizeSafeUrl(rawCover) : '';

    if (!title || !excerpt || !content || (rawCover && !coverImageUrl)) {
      return NextResponse.json(
        { error: 'Headline, excerpt, and article body are required, and any cover image URL must be valid.' },
        { status: 400 }
      );
    }

    const slug = slugify(sanitizeString(body.slug, 200) || title);
    const tagIds = Array.isArray(body.tagIds)
      ? body.tagIds.filter((tid): tid is string => isValidObjectId(tid))
      : [];
    const linkedPhoneIds = Array.isArray(body.linkedPhoneIds)
      ? body.linkedPhoneIds.filter((pid): pid is string => isValidObjectId(pid))
      : [];

    const created = await NewsArticle.create({
      title,
      slug,
      ...(isValidObjectId(body.categoryId) ? { categoryId: body.categoryId } : {}),
      tagIds,
      linkedPhoneIds,
      authorName: sanitizeString(body.authorName, 80) || auth.session.name || 'NEXARENA Desk',
      readTimeMinutes: Math.max(1, Math.min(45, Number(body.readTimeMinutes) || 4)),
      coverImageUrl,
      coverImagePublicId: sanitizeOptionalString(body.coverImagePublicId, 200) || '',
      excerpt,
      body: content,
      featured: Boolean(body.featured),
      status: body.status === 'draft' ? 'draft' : 'published',
      publishedAt: body.status === 'draft' ? undefined : new Date(),
    });

    invalidatePublicCache();
    return NextResponse.json({ article: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create news article.');
  }
}
