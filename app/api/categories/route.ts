import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { getPublicCategories } from '@/lib/data-service';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { sanitizeOptionalString, sanitizeString, slugify } from '@/lib/validators';
import { Category } from '@/models/Category';

const VALID_SCOPES = ['review', 'news', 'both'] as const;
type CategoryScope = (typeof VALID_SCOPES)[number];

export async function GET() {
  const { categories, meta } = await getPublicCategories();
  return NextResponse.json({ categories, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 100) || name);
    const rawScope = String(body.scope);
    const scope: CategoryScope = VALID_SCOPES.includes(rawScope as CategoryScope)
      ? (rawScope as CategoryScope)
      : 'both';

    const created = await Category.create({
      name,
      slug,
      description: sanitizeOptionalString(body.description, 500) || '',
      scope,
    });

    invalidatePublicCache();
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create category.');
  }
}
