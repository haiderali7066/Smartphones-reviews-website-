import { v2 as cloudinary } from 'cloudinary';

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
    api_key: process.env.CLOUDINARY_API_KEY!.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET!.trim(),
    secure: true,
  });

  return cloudinary;
}

export interface CloudinaryUploadResult {
  publicId: string;
  secureUrl: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: { folder?: string; publicIdPrefix?: string } = {}
): Promise<CloudinaryUploadResult> {
  const client = configureCloudinary();
  const folder = options.folder || 'nexarena';

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        use_filename: false,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new Error(error?.message || 'Cloudinary upload did not return a valid asset.')
          );
          return;
        }
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          format: result.format || 'jpg',
          bytes: result.bytes || buffer.byteLength,
          width: result.width || 0,
          height: result.height || 0,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function destroyCloudinaryAsset(
  publicId: string
): Promise<{ ok: boolean; result: string }> {
  const client = configureCloudinary();
  const res = await client.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true,
  });

  const outcome = res?.result || 'unknown';
  if (outcome === 'ok' || outcome === 'not found') {
    return { ok: true, result: outcome };
  }

  throw new Error(`Cloudinary deletion failed with status: ${outcome}`);
}
