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
  sanitizeStringArray,
  sanitizeVariants,
  slugify,
} from '@/lib/validators';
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
      return NextResponse.json({ error: 'Invalid smartphone ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 140);
    const brandId = sanitizeString(body.brandId, 40);
    if (!name || !isValidObjectId(brandId)) {
      return NextResponse.json(
        { error: 'Smartphone name and valid brand are required.' },
        { status: 400 }
      );
    }

    const slug = slugify(sanitizeString(body.slug, 160) || name);
    const rawThumb = sanitizeString(body.thumbnailUrl, 1000);
    const thumbnailUrl = rawThumb ? sanitizeSafeUrl(rawThumb) : '';
    if (rawThumb && !thumbnailUrl) {
      return NextResponse.json(
        { error: 'Provided thumbnail image URL is invalid.' },
        { status: 400 }
      );
    }

    const galleryRaw = Array.isArray(body.gallery) ? body.gallery : [];
    const gallery = galleryRaw
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const g = item as Record<string, unknown>;
        const url = sanitizeSafeUrl(g.url);
        if (!url) return null;
        return {
          url,
          publicId: sanitizeOptionalString(g.publicId, 200) || '',
          caption: sanitizeOptionalString(g.caption, 200) || '',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const colorOptionsRaw = Array.isArray(body.colorOptions) ? body.colorOptions : [];
    const colorOptions = colorOptionsRaw
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const c = item as Record<string, unknown>;
        const cName = sanitizeString(c.name, 60);
        if (!cName) return null;
        const imgUrl = sanitizeSafeUrl(c.imageUrl);
        return {
          name: cName,
          hex: sanitizeOptionalString(c.hex, 20) || '',
          ...(imgUrl ? { imageUrl: imgUrl } : {}),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const updatePayload: Record<string, unknown> = {
      name,
      slug,
      brandId,
      releaseYear: Number(body.releaseYear) || new Date().getFullYear(),
      releasedAt: sanitizeOptionalString(body.releasedAt, 40) || '',
      announcementSummary: sanitizeOptionalString(body.announcementSummary, 1000) || '',
      availabilityStatus: ['available', 'upcoming', 'rumored', 'discontinued'].includes(
        String(body.availabilityStatus)
      )
        ? String(body.availabilityStatus)
        : 'available',
      thumbnailUrl,
      thumbnailPublicId: sanitizeOptionalString(body.thumbnailPublicId, 200) || '',
      gallery,
      ramOptions: sanitizeStringArray(body.ramOptions, 15, 40),
      storageOptions: sanitizeStringArray(body.storageOptions, 15, 40),
      colorOptions,
      specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
      highlights:
        body.highlights && typeof body.highlights === 'object' ? body.highlights : {},
      featured: Boolean(body.featured),
      status: body.status === 'draft' ? 'draft' : 'published',
    };

    if (Array.isArray(body.variants)) {
      updatePayload.variants = sanitizeVariants(body.variants);
    }

    const updated = await Smartphone.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Smartphone not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ phone: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update smartphone.');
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
      return NextResponse.json({ error: 'Invalid smartphone ID.' }, { status: 400 });
    }

    const deleted = await Smartphone.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Smartphone not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete smartphone.');
  }
}
