import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { isValidObjectId, sanitizeOptionalString, sanitizeString, slugify } from '@/lib/validators';
import { Category } from '@/models/Category';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';

const VALID_SCOPES = new Set(['review', 'news', 'both']);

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
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 100) || name);
    const scope = VALID_SCOPES.has(String(body.scope)) ? String(body.scope) : 'both';

    const updated = await Category.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        description: sanitizeOptionalString(body.description, 500) || '',
        scope,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ category: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update category.');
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
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
    }

    const [reviewCount, newsCount] = await Promise.all([
      Review.countDocuments({ categoryId: id }),
      NewsArticle.countDocuments({ categoryId: id }),
    ]);

    if (reviewCount > 0 || newsCount > 0) {
      return NextResponse.json(
        {
          error: `Category is assigned to ${reviewCount} review(s) and ${newsCount} news article(s). Reassign them before deleting.`,
        },
        { status: 409 }
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete category.');
  }
}
