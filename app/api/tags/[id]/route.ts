import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { isValidObjectId, sanitizeOptionalString, sanitizeString, slugify } from '@/lib/validators';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';
import { Tag } from '@/models/Tag';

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
      return NextResponse.json({ error: 'Invalid tag ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 60);
    if (!name) {
      return NextResponse.json({ error: 'Tag name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 80) || name);
    const updated = await Tag.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        description: sanitizeOptionalString(body.description, 300) || '',
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Tag not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ tag: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update tag.');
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
      return NextResponse.json({ error: 'Invalid tag ID.' }, { status: 400 });
    }

    const deleted = await Tag.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Tag not found.' }, { status: 404 });
    }

    // Unlink tag cleanly from any referencing reviews and news articles
    await Promise.all([
      Review.updateMany({ tagIds: id }, { $pull: { tagIds: id } }),
      NewsArticle.updateMany({ tagIds: id }, { $pull: { tagIds: id } }),
    ]);

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete tag.');
  }
}
