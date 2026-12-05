'use client';

import { Edit3, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import type { BrandDTO } from '@/lib/types';
import { CloudinaryImageField } from './CloudinaryImageField';

export function AdminBrandsManager() {
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [country, setCountry] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoPublicId, setLogoPublicId] = useState('');
  const [featured, setFeatured] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/brands');
      const data = await res.json();
      if (!data.meta?.dbConnected) {
        setBrands([]);
      } else {
        setBrands(data.brands || []);
      }
    } catch {
      setError('Failed to load brands.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setEditId(null);
    setName('');
    setSlug('');
    setCountry('');
    setDescription('');
    setLogoUrl('');
    setLogoPublicId('');
    setFeatured(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const url = editId ? `/api/brands/${editId}` : '/api/brands';
    const res = await fetch(url, {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        slug,
        country,
        description,
        logoUrl,
        logoPublicId,
        featured,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not save brand.');
    } else {
      setNotice(editId ? 'Brand updated.' : 'Brand created.');
      resetForm();
      await loadAll();
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/brands/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Failed to delete brand.');
    else {
      setNotice('Brand deleted.');
      await loadAll();
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E4E4E7] pb-4">
        <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
          Smartphone Brands
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Create and manage manufacturers before linking smartphones.
        </p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white border border-[#E4E4E7] rounded-xl p-5 space-y-4 h-fit"
        >
          <h2 className="font-editorial text-lg font-semibold text-[#09090B]">
            {editId ? 'Edit Brand' : 'New Brand'}
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#3F3F46] mb-1">
              Brand Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#3F3F46] mb-1">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3F3F46] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
          </div>
          <CloudinaryImageField
            label="Brand Logo (Optional)"
            value={logoUrl}
            publicId={logoPublicId}
            folder="nexarena/brands"
            aspectRatio="1:1"
            imageFit="contain"
            recommendedSize="Recommended: 400 × 400 px (1:1 square transparent PNG, SVG, or WebP) · Min 200 × 200 px. Used in Popular Brands & Directory."
            onChange={({ url, publicId }) => {
              setLogoUrl(url);
              setLogoPublicId(publicId || '');
            }}
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#09090B]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-[#1D4ED8]"
            />
            <span>Featured Manufacturer</span>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg"
            >
              {editId ? 'Update Brand' : 'Create Brand'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 text-xs text-[#52525B]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-xl divide-y divide-[#E4E4E7]">
          {loading ? (
            <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading brands">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-[#F4F4F5] shrink-0" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-28 bg-[#E4E4E7] rounded" />
                      <div className="h-2.5 w-36 bg-[#F4F4F5] rounded" />
                    </div>
                  </div>
                  <div className="h-6 w-14 bg-[#F4F4F5] rounded" />
                </div>
              ))}
            </div>
          ) : brands.length === 0 ? (
            <p className="p-6 text-sm text-[#52525B]">No brands saved in MongoDB yet.</p>
          ) : (
            brands.map((b) => (
              <div key={b._id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {b.logoUrl && (
                    <SafeImage
                      src={b.logoUrl}
                      alt={b.name}
                      className="w-10 h-10 object-contain rounded border border-[#E4E4E7] p-1"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#09090B]">{b.name}</p>
                    <p className="text-xs text-[#52525B] tabular-spec">
                      {b.country || 'Global'} · {b.phoneCount ?? 0} models
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(b._id);
                      setName(b.name);
                      setSlug(b.slug);
                      setCountry(b.country || '');
                      setDescription(b.description || '');
                      setLogoUrl(b.logoUrl || '');
                      setLogoPublicId(b.logoPublicId || '');
                      setFeatured(Boolean(b.featured));
                    }}
                    className="p-1.5 text-[#52525B] hover:text-[#09090B]"
                    aria-label={`Edit ${b.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                    aria-label={`Delete ${b.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
