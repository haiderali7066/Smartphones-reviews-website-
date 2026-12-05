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
import { Brand } from '@/models/Brand';
import { Smartphone } from '@/models/Smartphone';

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
      return NextResponse.json({ error: 'Invalid brand ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 100) || name);
    const logoUrl = sanitizeSafeUrl(body.logoUrl);

    const updated = await Brand.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        country: sanitizeOptionalString(body.country, 80) || '',
        description: sanitizeOptionalString(body.description, 1000) || '',
        logoUrl,
        logoPublicId: sanitizeOptionalString(body.logoPublicId, 200) || '',
        featured: Boolean(body.featured),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Brand not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ brand: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update brand.');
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
      return NextResponse.json({ error: 'Invalid brand ID.' }, { status: 400 });
    }

    const phoneCount = await Smartphone.countDocuments({ brandId: id });
    if (phoneCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete brand while ${phoneCount} smartphone(s) reference it. Reassign or remove those devices first.`,
        },
        { status: 409 }
      );
    }

    const deleted = await Brand.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Brand not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete brand.');
  }
}
