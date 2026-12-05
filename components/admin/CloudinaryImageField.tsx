'use client';

import { FolderOpen, ImageIcon, Info, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import type { MediaAssetDTO } from '@/lib/types';

interface CloudinaryImageFieldProps {
  label: string;
  value: string;
  publicId?: string;
  onChange: (next: { url: string; publicId?: string }) => void;
  folder?: string;
  recommendedSize?: string;
  aspectRatio?: '4:3' | '16:9' | '1:1';
  imageFit?: 'cover' | 'contain';
}

const ASPECT_CLASSES: Record<'4:3' | '16:9' | '1:1', string> = {
  '4:3': 'aspect-[4/3] w-full sm:w-52',
  '16:9': 'aspect-[16/9] w-full sm:w-64',
  '1:1': 'aspect-square w-28 sm:w-32',
};

const DEFAULT_GUIDES: Record<'4:3' | '16:9' | '1:1', string> = {
  '4:3': 'Recommended: 800 × 600 px (4:3) · Max 8 MB (WebP, PNG, JPEG, AVIF)',
  '16:9': 'Recommended: 1600 × 900 px (16:9 widescreen) · Max 8 MB (WebP, PNG, JPEG, AVIF)',
  '1:1': 'Recommended: 400 × 400 px (1:1 square logo) · Max 8 MB (PNG, WebP, SVG, JPEG)',
};

export function CloudinaryImageField({
  label,
  value,
  publicId,
  onChange,
  folder = 'nexarena',
  recommendedSize,
  aspectRatio = '4:3',
  imageFit = 'cover',
}: CloudinaryImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<MediaAssetDTO[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setDims(null);
  }, [value, localPreviewUrl]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const previewSrc = localPreviewUrl || value.trim();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!allowed.includes(file.type)) {
      setError('Invalid image format. Please choose JPEG, PNG, WebP, or AVIF.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image exceeds the 8 MB upload limit.');
      return;
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(objectUrl);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    formData.append('alt', label);

    setUploading(true);
    setProgress(5);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        const pct = Math.min(95, Math.round((evt.loaded / evt.total) * 95));
        setProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploading(false);
      URL.revokeObjectURL(objectUrl);
      setLocalPreviewUrl(null);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.asset) {
          setProgress(100);
          onChange({ url: data.asset.secureUrl, publicId: data.asset.publicId });
        } else {
          setError(data.error || 'Cloudinary upload failed.');
          setProgress(0);
        }
      } catch {
        setError('Unexpected response from upload endpoint.');
        setProgress(0);
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      URL.revokeObjectURL(objectUrl);
      setLocalPreviewUrl(null);
      setProgress(0);
      setError('Network error during upload.');
    };

    xhr.send(formData);
  };

  const openLibrary = async () => {
    setPickerOpen(true);
    setLoadingLibrary(true);
    setError(null);
    try {
      const res = await fetch('/api/media');
      const data = await res.json();
      if (res.ok) {
        setLibraryAssets(data.assets || []);
      } else {
        setError(data.error || 'Unable to load media library.');
      }
    } catch {
      setError('Network error loading media library.');
    } finally {
      setLoadingLibrary(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#3F3F46]">{label}</label>
        {dims && dims.width > 0 && (
          <span className="tabular-spec text-[11px] font-medium text-[#52525B]">
            Detected: {dims.width} × {dims.height} px
          </span>
        )}
      </div>

      <div className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-xl p-3.5 flex flex-col sm:flex-row gap-4 items-start">
        {/* Live Preview Box */}
        <div className="shrink-0 space-y-1.5 w-full sm:w-auto">
          <div
            className={`${ASPECT_CLASSES[aspectRatio]} rounded-lg overflow-hidden border border-[#E4E4E7] bg-white flex items-center justify-center relative`}
          >
            {previewSrc ? (
              <SafeImage
                src={previewSrc}
                alt={label}
                onDimensionsLoad={(d) => setDims(d)}
                className={`w-full h-full ${
                  imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                }`}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-3 text-[#71717A]">
                <ImageIcon className="w-6 h-6 mb-1.5 text-[#A1A1AA]" strokeWidth={1.5} />
                <span className="text-[11px] font-medium text-[#52525B]">Image Preview</span>
                <span className="text-[10px] text-[#71717A] mt-0.5">{aspectRatio} frame</span>
              </div>
            )}
          </div>
          {previewSrc && !uploading && (
            <button
              type="button"
              onClick={() => {
                setDims(null);
                onChange({ url: '', publicId: '' });
              }}
              className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline"
            >
              <Trash2 className="w-3 h-3" />
              <span>Remove image</span>
            </button>
          )}
        </div>

        {/* URL Input + Actions + Recommended Size Guidance */}
        <div className="flex-1 w-full space-y-2.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange({ url: e.target.value, publicId: '' })}
            placeholder="Paste image URL (https://...) or upload below"
            className="w-full px-3 py-2 text-xs bg-white border border-[#E4E4E7] rounded-lg text-[#09090B] focus:outline-none focus:border-[#1D4ED8]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? `Uploading ${progress}%` : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={openLibrary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E4E4E7] text-[#09090B] rounded-lg hover:border-[#09090B]"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Media Library</span>
            </button>

            {publicId && (
              <span className="text-[11px] font-mono text-[#52525B] truncate max-w-[200px]">
                ID: {publicId}
              </span>
            )}
          </div>

          <div className="flex items-start gap-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg px-2.5 py-2 text-[11px] text-[#1E3A8A] leading-relaxed">
            <Info className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{recommendedSize || DEFAULT_GUIDES[aspectRatio]}</span>
          </div>

          {uploading && (
            <div className="h-1.5 w-full bg-[#E4E4E7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
        </div>
      </div>

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <h3 className="font-editorial text-lg font-semibold text-[#09090B]">
                Select Cloudinary Media Asset
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-xs font-medium text-[#52525B] hover:text-[#09090B]"
              >
                Close
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loadingLibrary ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-pulse">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="border border-[#E4E4E7] rounded-lg overflow-hidden">
                      <div className="aspect-[4/3] bg-[#F4F4F5]" />
                      <div className="p-2.5">
                        <div className="h-3 w-3/4 bg-[#E4E4E7] rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : libraryAssets.length === 0 ? (
                <p className="text-sm text-[#52525B]">
                  No uploaded Cloudinary assets found in MongoDB yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {libraryAssets.map((asset) => (
                    <button
                      key={asset._id}
                      type="button"
                      onClick={() => {
                        onChange({ url: asset.secureUrl, publicId: asset.publicId });
                        setPickerOpen(false);
                      }}
                      className="border border-[#E4E4E7] rounded-lg overflow-hidden hover:border-[#1D4ED8] text-left"
                    >
                      <div className="aspect-[4/3] bg-[#F4F4F5] p-1.5 flex items-center justify-center">
                        <SafeImage
                          src={asset.secureUrl}
                          alt={asset.alt || asset.filename}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <p className="p-2 text-[11px] text-[#3F3F46] truncate">
                        {asset.filename}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
