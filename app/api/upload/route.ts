import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import {
  destroyCloudinaryAsset,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from '@/lib/cloudinary';
import { requireDB } from '@/lib/mongodb';
import { sanitizeOptionalString, sanitizeString } from '@/lib/validators';
import { MediaAsset } from '@/models/MediaAsset';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment secrets.',
        code: 'CLOUDINARY_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  try {
    await requireDB();

    const formData = await req.formData();
    const file = formData.get('file');
    const alt = sanitizeOptionalString(formData.get('alt'), 200) || '';
    const folder = sanitizeString(formData.get('folder'), 60) || 'nexarena';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported image format. Allowed: JPEG, PNG, WebP, AVIF.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Image size must be between 1 byte and 8 MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadBufferToCloudinary(buffer, { folder });

    try {
      const asset = await MediaAsset.create({
        publicId: uploaded.publicId,
        secureUrl: uploaded.secureUrl,
        filename: sanitizeString(file.name, 160) || uploaded.publicId,
        format: uploaded.format,
        bytes: uploaded.bytes,
        width: uploaded.width,
        height: uploaded.height,
        alt,
      });

      return NextResponse.json({ asset }, { status: 201 });
    } catch (dbErr) {
      // Compensating rollback so orphaned images do not leak in Cloudinary
      try {
        await destroyCloudinaryAsset(uploaded.publicId);
      } catch {
        // Best-effort cleanup; still surface DB failure
      }
      throw dbErr;
    }
  } catch (err) {
    return handleApiError(err, 'Failed to upload image.');
  }
}
