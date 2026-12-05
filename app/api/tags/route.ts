import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { getPublicTags } from '@/lib/data-service';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { sanitizeOptionalString, sanitizeString, slugify } from '@/lib/validators';
import { Tag } from '@/models/Tag';

export async function GET() {
  const { tags, meta } = await getPublicTags();
  return NextResponse.json({ tags, meta });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 60);
    if (!name) {
      return NextResponse.json({ error: 'Tag name is required.' }, { status: 400 });
    }

    const slug = slugify(sanitizeString(body.slug, 80) || name);
    const created = await Tag.create({
      name,
      slug,
      description: sanitizeOptionalString(body.description, 300) || '',
    });

    invalidatePublicCache();
    return NextResponse.json({ tag: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create tag.');
  }
}
