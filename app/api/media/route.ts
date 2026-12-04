import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { findMediaReferences } from '@/lib/media-references';
import { requireDB } from '@/lib/mongodb';
import { MediaAsset } from '@/models/MediaAsset';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    await requireDB();
    const assets = await MediaAsset.find().sort({ createdAt: -1 }).lean();

    const enriched = await Promise.all(
      assets.map(async (asset) => {
        const references = await findMediaReferences(asset.publicId, asset.secureUrl);
        return {
          ...JSON.parse(JSON.stringify(asset)),
          references,
        };
      })
    );

    return NextResponse.json({
      assets: enriched,
      cloudinaryConfigured: isCloudinaryConfigured(),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load media library.');
  }
}
