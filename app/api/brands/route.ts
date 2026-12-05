import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { getPublishedBrands } from '@/lib/data-service';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import {
  sanitizeOptionalString,
  sanitizeSafeUrl,
  sanitizeString,
  slugify,
} from '@/lib/validators';
import { Brand } from '@/models/Brand';

export async function GET() {
  const { brands, meta } = await getPublishedBrands();
  return NextResponse.json({ brands, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 100) || name);
    if (!slug) {
      return NextResponse.json({ error: 'Valid brand slug is required.' }, { status: 400 });
    }

    const logoUrl = sanitizeSafeUrl(body.logoUrl);
    const created = await Brand.create({
      name,
      slug,
      country: sanitizeOptionalString(body.country, 80) || '',
      description: sanitizeOptionalString(body.description, 1000) || '',
      logoUrl,
      logoPublicId: sanitizeOptionalString(body.logoPublicId, 200) || '',
      featured: Boolean(body.featured),
    });

    invalidatePublicCache();
    return NextResponse.json({ brand: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create brand.');
  }
}
