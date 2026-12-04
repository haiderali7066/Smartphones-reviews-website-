import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { destroyCloudinaryAsset, isCloudinaryConfigured } from '@/lib/cloudinary';
import { findMediaReferences } from '@/lib/media-references';
import { requireDB } from '@/lib/mongodb';
import { isValidObjectId } from '@/lib/validators';
import { MediaAsset } from '@/models/MediaAsset';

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
      return NextResponse.json({ error: 'Invalid media asset ID.' }, { status: 400 });
    }

    const asset = await MediaAsset.findById(id);
    if (!asset) {
      return NextResponse.json({ error: 'Media asset not found.' }, { status: 404 });
    }

    const references = await findMediaReferences(asset.publicId, asset.secureUrl);
    if (references.length > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete media asset while it is still used by ${references.length} item(s). Replace or unlink it first.`,
          references,
        },
        { status: 409 }
      );
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            'Cloudinary credentials are missing; cannot safely delete remote Cloudinary asset.',
        },
        { status: 503 }
      );
    }

    await destroyCloudinaryAsset(asset.publicId);
    await MediaAsset.findByIdAndDelete(id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete media asset.');
  }
}
