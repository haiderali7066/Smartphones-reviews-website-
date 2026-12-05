import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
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
      return NextResponse.json({ error: 'Invalid article ID.' }, { status: 400 });
    }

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

    const updated = await NewsArticle.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        categoryId: isValidObjectId(body.categoryId) ? body.categoryId : null,
        tagIds,
        linkedPhoneIds,
        authorName: sanitizeString(body.authorName, 80) || 'NEXARENA Desk',
        readTimeMinutes: Math.max(1, Math.min(45, Number(body.readTimeMinutes) || 4)),
        coverImageUrl,
        coverImagePublicId: sanitizeOptionalString(body.coverImagePublicId, 200) || '',
        excerpt,
        body: content,
        featured: Boolean(body.featured),
        status: body.status === 'draft' ? 'draft' : 'published',
        ...(body.status !== 'draft' ? { publishedAt: new Date() } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ article: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update news article.');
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
      return NextResponse.json({ error: 'Invalid article ID.' }, { status: 400 });
    }

    const deleted = await NewsArticle.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete news article.');
  }
}
