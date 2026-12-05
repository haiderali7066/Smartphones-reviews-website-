import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession, requireAdminApi } from '@/lib/auth';
import { getPublishedPhones } from '@/lib/data-service';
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

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope');

  if (scope === 'admin') {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    try {
      await requireDB();
      const rows = await Smartphone.find()
        .populate('brandId', 'name slug')
        .sort({ updatedAt: -1 })
        .lean();
      const phones = rows.map((p) => {
        const brandObj =
          p.brandId && typeof p.brandId === 'object' && 'name' in p.brandId
            ? (p.brandId as unknown as { _id: string; name: string; slug: string })
            : null;
        return {
          ...JSON.parse(JSON.stringify(p)),
          brandId: brandObj ? String(brandObj._id) : String(p.brandId),
          brandName: brandObj?.name || 'Unknown Brand',
          brandSlug: brandObj?.slug || '',
        };
      });
      return NextResponse.json({ phones });
    } catch (err) {
      return handleApiError(err, 'Unable to load smartphones.');
    }
  }

  const { phones, meta } = await getPublishedPhones();
  return NextResponse.json({ phones, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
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

    const variants = sanitizeVariants(body.variants);

    const validAvailabilityStatuses = [
      'available',
      'upcoming',
      'rumored',
      'discontinued',
    ] as const;
    type PhoneAvailability = (typeof validAvailabilityStatuses)[number];
    const rawAvail = String(body.availabilityStatus);
    const availabilityStatus: PhoneAvailability = validAvailabilityStatuses.includes(
      rawAvail as PhoneAvailability
    )
      ? (rawAvail as PhoneAvailability)
      : 'available';

    const created = await Smartphone.create({
      name,
      slug,
      brandId,
      releaseYear: Number(body.releaseYear) || new Date().getFullYear(),
      releasedAt: sanitizeOptionalString(body.releasedAt, 40) || '',
      announcementSummary: sanitizeOptionalString(body.announcementSummary, 1000) || '',
      availabilityStatus,
      thumbnailUrl,
      thumbnailPublicId: sanitizeOptionalString(body.thumbnailPublicId, 200) || '',
      gallery,
      ramOptions: sanitizeStringArray(body.ramOptions, 15, 40),
      storageOptions: sanitizeStringArray(body.storageOptions, 15, 40),
      colorOptions,
      variants,
      specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
      highlights:
        body.highlights && typeof body.highlights === 'object' ? body.highlights : {},
      featured: Boolean(body.featured),
      status: body.status === 'draft' ? 'draft' : 'published',
    });

    invalidatePublicCache();
    return NextResponse.json({ phone: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create smartphone.');
  }
}
