'use client';

import { Check, Copy, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import type { MediaAssetDTO } from '@/lib/types';

export function AdminMediaManager() {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [cloudinaryReady, setCloudinaryReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load Cloudinary media library.');
        setAssets([]);
      } else {
        setAssets(data.assets || []);
        setCloudinaryReady(Boolean(data.cloudinaryConfigured));
      }
    } catch {
      setError('Network error loading media library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setNotice(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'nexarena/library');
    formData.append('alt', file.name);

    setUploading(true);
    setProgress(10);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 95)));
      }
    };
    xhr.onload = async () => {
      setUploading(false);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          setProgress(100);
          setNotice('Uploaded image to Cloudinary and recorded in MongoDB.');
          await loadMedia();
        } else {
          setProgress(0);
          setError(data.error || 'Upload failed.');
        }
      } catch {
        setProgress(0);
        setError('Invalid response from upload route.');
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      setProgress(0);
      setError('Network error during upload.');
    };
    xhr.send(formData);
  };

  const handleDelete = async (asset: MediaAssetDTO) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/media/${asset._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        if (Array.isArray(data.references) && data.references.length > 0) {
          const refSummary = data.references
            .map((r: { model: string; title: string }) => `${r.model}: ${r.title}`)
            .join(', ');
          setError(`${data.error} Referenced by: ${refSummary}`);
        } else {
          setError(data.error || 'Could not delete asset.');
        }
      } else {
        setNotice(`Deleted ${asset.filename} from Cloudinary and MongoDB.`);
        await loadMedia();
      }
    } catch {
      setError('Network error deleting asset.');
    }
  };

  const handleCopy = async (asset: MediaAssetDTO) => {
    try {
      await navigator.clipboard.writeText(asset.secureUrl);
      setCopiedId(asset._id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Cloudinary Media Library
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Upload, inspect cross-model asset references, and safely delete unused media.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? `Uploading ${progress}%` : 'Upload Image'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="bg-white border border-[#E4E4E7] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg p-3">
          <p className="font-semibold text-[#09090B]">Smartphones (4:3 Studio)</p>
          <p className="text-[#52525B] mt-0.5 tabular-spec">800 × 600 px · Clean product cutout</p>
        </div>
        <div className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg p-3">
          <p className="font-semibold text-[#09090B]">Reviews & News (16:9 Cover)</p>
          <p className="text-[#52525B] mt-0.5 tabular-spec">1600 × 900 px · Hero & article cards</p>
        </div>
        <div className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg p-3">
          <p className="font-semibold text-[#09090B]">Brand Logos (1:1 Square)</p>
          <p className="text-[#52525B] mt-0.5 tabular-spec">400 × 400 px · Transparent PNG/SVG</p>
        </div>
      </div>

      {uploading && (
        <div className="h-2 bg-[#F4F4F5] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1D4ED8] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {!loading && !cloudinaryReady && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
          Cloudinary credentials are missing. Uploads and remote asset deletion require{' '}
          <code className="font-mono">CLOUDINARY_CLOUD_NAME</code>,{' '}
          <code className="font-mono">CLOUDINARY_API_KEY</code>, and{' '}
          <code className="font-mono">CLOUDINARY_API_SECRET</code>.
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse"
          aria-label="Loading media assets"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#F4F4F5]" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-2/3 bg-[#E4E4E7] rounded" />
                <div className="h-3 w-1/2 bg-[#F4F4F5] rounded" />
                <div className="h-3 w-3/4 bg-[#F4F4F5] rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-10 text-center text-sm text-[#52525B]">
          No Cloudinary media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((asset) => {
            const refCount = asset.references?.length || 0;
            return (
              <div
                key={asset._id}
                className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F4F4F5]">
                  <SafeImage
                    src={asset.secureUrl}
                    alt={asset.alt || asset.filename}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#09090B] truncate">
                      {asset.filename}
                    </p>
                    <p className="text-[11px] font-mono text-[#52525B] truncate mt-0.5">
                      {asset.publicId}
                    </p>
                    <p className="text-xs text-[#52525B] tabular-spec mt-1">
                      {asset.width || 0}×{asset.height || 0} ·{' '}
                      {Math.round((asset.bytes || 0) / 1024)} KB ·{' '}
                      {refCount > 0 ? `Used in ${refCount} item(s)` : 'Unused'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F4F4F5]">
                    <button
                      type="button"
                      onClick={() => handleCopy(asset)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                    >
                      {copiedId === asset._id ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === asset._id ? 'Copied' : 'Copy URL'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded ${
                        refCount > 0
                          ? 'text-[#71717A] bg-[#F4F4F5] hover:bg-[#E4E4E7]'
                          : 'text-red-700 hover:bg-red-50'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
