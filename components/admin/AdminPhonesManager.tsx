'use client';

import { Edit3, Layers, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import { convertCurrencyAmount } from '@/lib/currency';
import type {
  BrandDTO,
  SmartphoneDTO,
  SmartphoneVariant,
  SmartphoneVariantPrice,
  VariantAvailability,
} from '@/lib/types';
import { CloudinaryImageField } from './CloudinaryImageField';

interface PhoneFormState {
  _id?: string;
  name: string;
  slug: string;
  brandId: string;
  releaseYear: number;
  releasedAt: string;
  announcementSummary: string;
  availabilityStatus: 'available' | 'upcoming' | 'rumored' | 'discontinued';
  thumbnailUrl: string;
  thumbnailPublicId: string;
  ramOptionsText: string;
  storageOptionsText: string;
  colorsText: string;
  displayHighlight: string;
  chipsetHighlight: string;
  cameraHighlight: string;
  batteryHighlight: string;
  displayType: string;
  displaySize: string;
  displayResolution: string;
  displayRefreshRate: string;
  displayBrightness: string;
  os: string;
  chipset: string;
  cpu: string;
  gpu: string;
  mainCameraModules: string;
  mainCameraVideo: string;
  selfieCameraModules: string;
  batteryType: string;
  batteryCapacityMah: number;
  batteryCharging: string;
  bodyDimensions: string;
  bodyWeight: string;
  bodyProtection: string;
  network5g: string;
  featured: boolean;
  status: 'published' | 'draft';
}

const EMPTY_FORM: PhoneFormState = {
  name: '',
  slug: '',
  brandId: '',
  releaseYear: 2026,
  releasedAt: '',
  announcementSummary: '',
  availabilityStatus: 'available',
  thumbnailUrl: '',
  thumbnailPublicId: '',
  ramOptionsText: '12 GB, 16 GB',
  storageOptionsText: '256 GB, 512 GB',
  colorsText: 'Natural Titanium:#B9B4AA, Obsidian:#27272A',
  displayHighlight: '',
  chipsetHighlight: '',
  cameraHighlight: '',
  batteryHighlight: '',
  displayType: '',
  displaySize: '',
  displayResolution: '',
  displayRefreshRate: '120 Hz',
  displayBrightness: '',
  os: '',
  chipset: '',
  cpu: '',
  gpu: '',
  mainCameraModules: '',
  mainCameraVideo: '',
  selfieCameraModules: '',
  batteryType: '',
  batteryCapacityMah: 5000,
  batteryCharging: '',
  bodyDimensions: '',
  bodyWeight: '',
  bodyProtection: '',
  network5g: '',
  featured: false,
  status: 'published',
};

function createEmptyVariant(): SmartphoneVariant {
  return {
    sku: '',
    ram: '12 GB',
    storage: '256 GB',
    color: '',
    availability: 'in_stock',
    prices: [
      {
        market: 'Pakistan',
        currency: 'PKR',
        amount: 249999,
        lastUpdated: new Date().toISOString().slice(0, 10),
      },
    ],
  };
}

export function AdminPhonesManager() {
  const [phones, setPhones] = useState<SmartphoneDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<PhoneFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Independent Variant Manager state
  const [variantTargetPhone, setVariantTargetPhone] = useState<SmartphoneDTO | null>(null);
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
  const [variantDraft, setVariantDraft] = useState<SmartphoneVariant>(createEmptyVariant());
  const [savingVariant, setSavingVariant] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [phonesRes, brandsRes] = await Promise.all([
        fetch('/api/phones?scope=admin'),
        fetch('/api/brands'),
      ]);
      const phonesData = await phonesRes.json();
      const brandsData = await brandsRes.json();

      if (!phonesRes.ok) {
        setError(phonesData.error || 'Failed to load smartphones from MongoDB.');
        setPhones([]);
      } else {
        setPhones(phonesData.phones || []);
      }

      if (brandsRes.ok) {
        setBrands(brandsData.brands || []);
      }
    } catch {
      setError('Network error while loading smartphones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreate = () => {
    setNotice(null);
    setError(null);
    setForm({
      ...EMPTY_FORM,
      brandId: brands[0]?._id && !brands[0]._id.startsWith('preview-') ? brands[0]._id : '',
    });
    setEditorOpen(true);
  };

  const openEdit = (p: SmartphoneDTO) => {
    setNotice(null);
    setError(null);
    setForm({
      _id: p._id,
      name: p.name,
      slug: p.slug,
      brandId: p.brandId,
      releaseYear: p.releaseYear || 2026,
      releasedAt: p.releasedAt || '',
      announcementSummary: p.announcementSummary || '',
      availabilityStatus: p.availabilityStatus || 'available',
      thumbnailUrl: p.thumbnailUrl,
      thumbnailPublicId: p.thumbnailPublicId || '',
      ramOptionsText: (p.ramOptions || []).join(', '),
      storageOptionsText: (p.storageOptions || []).join(', '),
      colorsText: (p.colorOptions || [])
        .map((c) => (c.hex ? `${c.name}:${c.hex}` : c.name))
        .join(', '),
      displayHighlight: p.highlights?.display || '',
      chipsetHighlight: p.highlights?.chipset || '',
      cameraHighlight: p.highlights?.camera || '',
      batteryHighlight: p.highlights?.battery || '',
      displayType: p.specs?.display?.type || '',
      displaySize: p.specs?.display?.size || '',
      displayResolution: p.specs?.display?.resolution || '',
      displayRefreshRate: p.specs?.display?.refreshRate || '',
      displayBrightness: p.specs?.display?.brightness || '',
      os: p.specs?.platform?.os || '',
      chipset: p.specs?.platform?.chipset || '',
      cpu: p.specs?.platform?.cpu || '',
      gpu: p.specs?.platform?.gpu || '',
      mainCameraModules: p.specs?.mainCamera?.modules || '',
      mainCameraVideo: p.specs?.mainCamera?.video || '',
      selfieCameraModules: p.specs?.selfieCamera?.modules || '',
      batteryType: p.specs?.battery?.type || '',
      batteryCapacityMah: p.specs?.battery?.capacityMah || 0,
      batteryCharging: p.specs?.battery?.charging || '',
      bodyDimensions: p.specs?.body?.dimensions || '',
      bodyWeight: p.specs?.body?.weight || '',
      bodyProtection: p.specs?.body?.protection || '',
      network5g: p.specs?.network?.bands5g || '',
      featured: Boolean(p.featured),
      status: p.status || 'published',
    });
    setEditorOpen(true);
  };

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const ramOptions = form.ramOptionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const storageOptions = form.storageOptionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const colorOptions = form.colorsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((entry) => {
        const [name, hex] = entry.split(':').map((s) => s.trim());
        return { name, ...(hex ? { hex } : {}) };
      });

    const payload = {
      name: form.name,
      slug: form.slug,
      brandId: form.brandId,
      releaseYear: Number(form.releaseYear),
      releasedAt: form.releasedAt,
      announcementSummary: form.announcementSummary,
      availabilityStatus: form.availabilityStatus,
      thumbnailUrl: form.thumbnailUrl,
      thumbnailPublicId: form.thumbnailPublicId,
      ramOptions,
      storageOptions,
      colorOptions,
      highlights: {
        display: form.displayHighlight,
        chipset: form.chipsetHighlight,
        camera: form.cameraHighlight,
        battery: form.batteryHighlight,
      },
      specs: {
        network: { bands5g: form.network5g },
        launch: { released: form.releasedAt },
        body: {
          dimensions: form.bodyDimensions,
          weight: form.bodyWeight,
          protection: form.bodyProtection,
        },
        display: {
          type: form.displayType,
          size: form.displaySize,
          resolution: form.displayResolution,
          refreshRate: form.displayRefreshRate,
          brightness: form.displayBrightness,
        },
        platform: {
          os: form.os,
          chipset: form.chipset,
          cpu: form.cpu,
          gpu: form.gpu,
        },
        mainCamera: {
          modules: form.mainCameraModules,
          video: form.mainCameraVideo,
        },
        selfieCamera: {
          modules: form.selfieCameraModules,
        },
        battery: {
          type: form.batteryType,
          capacityMah: Number(form.batteryCapacityMah) || undefined,
          charging: form.batteryCharging,
        },
      },
      featured: form.featured,
      status: form.status,
    };

    try {
      const url = form._id ? `/api/phones/${form._id}` : '/api/phones';
      const method = form._id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save smartphone.');
      } else {
        setEditorOpen(false);
        setNotice(form._id ? 'Smartphone updated in MongoDB.' : 'Smartphone created in MongoDB.');
        await loadAll();
      }
    } catch {
      setError('Network error saving smartphone.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePhone = async (phone: SmartphoneDTO) => {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/phones/${phone._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not delete smartphone.');
      } else {
        setNotice(`Deleted ${phone.name}.`);
        await loadAll();
      }
    } catch {
      setError('Network error deleting smartphone.');
    }
  };

  const openVariantManager = (phone: SmartphoneDTO) => {
    setVariantTargetPhone(phone);
    setEditingVariantId(null);
    setVariantDraft(createEmptyVariant());
    setError(null);
  };

  const startEditVariant = (v: SmartphoneVariant) => {
    setEditingVariantId(v._id || null);
    setVariantDraft({
      _id: v._id,
      sku: v.sku || '',
      ram: v.ram,
      storage: v.storage,
      color: v.color || '',
      availability: v.availability,
      prices: (v.prices || []).map((p) => {
        const upper = (p.currency || 'PKR').toUpperCase();
        const isForeign = upper !== 'PKR';
        const pkrAmount = isForeign
          ? Math.round(convertCurrencyAmount(p.amount, upper, 'PKR'))
          : p.amount;
        const normalizedMarket =
          isForeign &&
          ['United States', 'European Union', 'Singapore', 'United Kingdom'].includes(p.market)
            ? 'Pakistan'
            : p.market || 'Pakistan';
        return {
          ...p,
          market: normalizedMarket,
          currency: 'PKR',
          amount: pkrAmount,
          lastUpdated: p.lastUpdated
            ? new Date(p.lastUpdated).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10),
        };
      }),
    });
  };

  const addMarketPriceRow = () => {
    setVariantDraft((prev) => ({
      ...prev,
      prices: [
        ...prev.prices,
        {
          market: 'Pakistan (Official)',
          currency: 'PKR',
          amount: 249999,
          lastUpdated: new Date().toISOString().slice(0, 10),
        },
      ],
    }));
  };

  const updatePriceRow = (
    idx: number,
    patch: Partial<SmartphoneVariantPrice>
  ) => {
    setVariantDraft((prev) => ({
      ...prev,
      prices: prev.prices.map((p, i) =>
        i === idx ? { ...p, ...patch, currency: 'PKR' } : p
      ),
    }));
  };

  const removePriceRow = (idx: number) => {
    setVariantDraft((prev) => ({
      ...prev,
      prices: prev.prices.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantTargetPhone) return;
    setSavingVariant(true);
    setError(null);

    const pkrPrices = (variantDraft.prices || []).map((pr) => ({
      ...pr,
      market: pr.market.trim() || 'Pakistan',
      currency: 'PKR',
      amount: Math.max(0, Math.round(Number(pr.amount) || 0)),
    }));

    try {
      const method = editingVariantId ? 'PATCH' : 'POST';
      const res = await fetch(`/api/phones/${variantTargetPhone._id}/variants`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...variantDraft,
          prices: pkrPrices,
          ...(editingVariantId ? { variantId: editingVariantId } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save variant.');
      } else {
        setNotice(
          editingVariantId
            ? 'Variant updated without recreating smartphone.'
            : 'Variant added to smartphone.'
        );
        setEditingVariantId(null);
        setVariantDraft(createEmptyVariant());
        await loadAll();
        setVariantTargetPhone((prev) =>
          prev ? { ...prev, variants: data.variants || [] } : null
        );
      }
    } catch {
      setError('Network error saving variant.');
    } finally {
      setSavingVariant(false);
    }
  };

  const handleDeleteVariant = async (variantId: string) => {
    if (!variantTargetPhone) return;
    setError(null);
    try {
      const res = await fetch(
        `/api/phones/${variantTargetPhone._id}/variants?variantId=${encodeURIComponent(
          variantId
        )}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not delete variant.');
      } else {
        setNotice('Variant removed.');
        await loadAll();
        setVariantTargetPhone((prev) =>
          prev ? { ...prev, variants: data.variants || [] } : null
        );
      }
    } catch {
      setError('Network error deleting variant.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Smartphones & Variant Pricing
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Create smartphone specification sheets and manage RAM, storage, color, and
            multi-market variant prices independently.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Smartphone</span>
        </button>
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

      {/* Smartphones Table */}
      <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading smartphones">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-[#F4F4F5] shrink-0" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-40 bg-[#E4E4E7] rounded" />
                    <div className="h-2.5 w-28 bg-[#F4F4F5] rounded" />
                  </div>
                </div>
                <div className="hidden sm:block h-3 w-20 bg-[#F4F4F5] rounded" />
                <div className="h-7 w-28 bg-[#F4F4F5] rounded" />
              </div>
            ))}
          </div>
        ) : phones.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#09090B]">
              No smartphones saved in MongoDB yet
            </p>
            <p className="text-xs text-[#52525B]">
              Create a brand first under Brands if needed, then add your first smartphone.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
                  <th className="p-3.5">Device</th>
                  <th className="p-3.5">Brand</th>
                  <th className="p-3.5">Variants</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] text-sm">
                {phones.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FAF9F6]">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={p.thumbnailUrl}
                          alt={p.name}
                          className="w-10 h-10 rounded object-cover border border-[#E4E4E7] shrink-0"
                        />
                        <div>
                          <p className="font-medium text-[#09090B]">{p.name}</p>
                          <p className="text-xs text-[#52525B] tabular-spec">
                            {p.releaseYear} · {p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-[#3F3F46]">{p.brandName}</td>
                    <td className="p-3.5 text-xs tabular-spec text-[#3F3F46]">
                      {(p.variants || []).length} configured
                    </td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={
                          p.status === 'published'
                            ? 'text-emerald-700 font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openVariantManager(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#EFF6FF] text-[#1D4ED8] rounded-md hover:bg-[#DBEAFE]"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Variants</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-md hover:border-[#09090B]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePhone(p)}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Smartphone Create / Edit Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                {form._id ? `Edit ${form.name}` : 'Create Smartphone'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-[#52525B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePhone} className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Model Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    URL Slug (auto if blank)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Brand
                  </label>
                  <select
                    required
                    value={form.brandId}
                    onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  >
                    <option value="">Select Brand...</option>
                    {brands
                      .filter((b) => !b._id.startsWith('preview-'))
                      .map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                      Release Year
                    </label>
                    <input
                      type="number"
                      value={form.releaseYear}
                      onChange={(e) =>
                        setForm({ ...form, releaseYear: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                      Publish Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as 'published' | 'draft',
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              </div>

              <CloudinaryImageField
                label="Primary Thumbnail Image"
                value={form.thumbnailUrl}
                publicId={form.thumbnailPublicId}
                folder="nexarena/phones"
                aspectRatio="4:3"
                imageFit="contain"
                recommendedSize="Recommended: 800 × 600 px (4:3 ratio) — clean studio product photo on neutral/transparent backdrop; min 600 × 450 px. Used in Homepage Spotlight, Phone Cards & Spec Sheet."
                onChange={({ url, publicId }) =>
                  setForm({
                    ...form,
                    thumbnailUrl: url,
                    thumbnailPublicId: publicId || '',
                  })
                }
              />

              <div>
                <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                  Summary
                </label>
                <textarea
                  rows={2}
                  value={form.announcementSummary}
                  onChange={(e) =>
                    setForm({ ...form, announcementSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    RAM Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.ramOptionsText}
                    onChange={(e) => setForm({ ...form, ramOptionsText: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Storage Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.storageOptionsText}
                    onChange={(e) =>
                      setForm({ ...form, storageOptionsText: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Colors (Name:#HEX, ...)
                  </label>
                  <input
                    type="text"
                    value={form.colorsText}
                    onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E4E4E7] pt-4">
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Display Highlight
                  </label>
                  <input
                    type="text"
                    value={form.displayHighlight}
                    onChange={(e) =>
                      setForm({ ...form, displayHighlight: e.target.value })
                    }
                    placeholder='6.8" LTPO AMOLED · 120Hz'
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Chipset Highlight
                  </label>
                  <input
                    type="text"
                    value={form.chipsetHighlight}
                    onChange={(e) =>
                      setForm({ ...form, chipsetHighlight: e.target.value })
                    }
                    placeholder="Snapdragon 8 Elite Gen 2"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Camera Highlight
                  </label>
                  <input
                    type="text"
                    value={form.cameraHighlight}
                    onChange={(e) => setForm({ ...form, cameraHighlight: e.target.value })}
                    placeholder="50MP Main + 200MP 5x Periscope"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Battery Highlight
                  </label>
                  <input
                    type="text"
                    value={form.batteryHighlight}
                    onChange={(e) =>
                      setForm({ ...form, batteryHighlight: e.target.value })
                    }
                    placeholder="5800 mAh · 80W Wired"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#E4E4E7] pt-4">
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Display Type
                  </label>
                  <input
                    type="text"
                    value={form.displayType}
                    onChange={(e) => setForm({ ...form, displayType: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Display Size
                  </label>
                  <input
                    type="text"
                    value={form.displaySize}
                    onChange={(e) => setForm({ ...form, displaySize: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Resolution
                  </label>
                  <input
                    type="text"
                    value={form.displayResolution}
                    onChange={(e) =>
                      setForm({ ...form, displayResolution: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    OS
                  </label>
                  <input
                    type="text"
                    value={form.os}
                    onChange={(e) => setForm({ ...form, os: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Chipset
                  </label>
                  <input
                    type="text"
                    value={form.chipset}
                    onChange={(e) => setForm({ ...form, chipset: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Battery (mAh)
                  </label>
                  <input
                    type="number"
                    value={form.batteryCapacityMah}
                    onChange={(e) =>
                      setForm({ ...form, batteryCapacityMah: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Main Camera Modules
                  </label>
                  <input
                    type="text"
                    value={form.mainCameraModules}
                    onChange={(e) =>
                      setForm({ ...form, mainCameraModules: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Charging
                  </label>
                  <input
                    type="text"
                    value={form.batteryCharging}
                    onChange={(e) =>
                      setForm({ ...form, batteryCharging: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#09090B]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-[#1D4ED8]"
                />
                <span>Feature on Homepage Spotlight</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E4E4E7]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#52525B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Smartphone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Independent Variant & Multi-Market Pricing Drawer */}
      {variantTargetPhone && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                  Variants & Pricing — {variantTargetPhone.name}
                </h2>
                <p className="text-xs text-[#52525B]">
                  Add, edit, or delete individual RAM/storage/color variants and market prices.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVariantTargetPhone(null)}
                className="p-1.5 text-[#52525B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Existing Variants */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Configured Variants ({variantTargetPhone.variants.length})
                </h3>
                {variantTargetPhone.variants.length === 0 ? (
                  <p className="text-xs text-[#71717A]">
                    No variants added yet. Use the form below to create the first variant.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-lg">
                    {variantTargetPhone.variants.map((v) => (
                      <div
                        key={v._id}
                        className="p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#09090B] tabular-spec">
                            {v.ram} / {v.storage}
                            {v.color ? ` · ${v.color}` : ''}
                            {v.sku ? ` (${v.sku})` : ''}
                          </p>
                          <p className="text-[#52525B] mt-0.5 tabular-spec">
                            {(v.prices || [])
                              .map((pr) => {
                                const pkr =
                                  (pr.currency || 'PKR').toUpperCase() === 'PKR'
                                    ? pr.amount
                                    : Math.round(
                                        convertCurrencyAmount(
                                          pr.amount,
                                          pr.currency,
                                          'PKR'
                                        )
                                      );
                                return `${pr.market}: PKR ${Number(pkr).toLocaleString('en-US')}`;
                              })
                              .join(' | ') || 'No price added yet'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditVariant(v)}
                            className="px-2.5 py-1 border border-[#E4E4E7] rounded hover:border-[#09090B]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => v._id && handleDeleteVariant(v._id)}
                            className="px-2.5 py-1 text-red-700 border border-red-200 rounded hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add / Edit Single Variant Form */}
              <form
                onSubmit={handleSaveVariant}
                className="bg-[#FAF9F6] border border-[#E4E4E7] rounded-xl p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#09090B]">
                    {editingVariantId ? 'Edit Variant' : 'Add New Variant'}
                  </h3>
                  {editingVariantId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVariantId(null);
                        setVariantDraft(createEmptyVariant());
                      }}
                      className="text-xs text-[#1D4ED8] hover:underline"
                    >
                      Switch to New Variant
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                      RAM
                    </label>
                    <input
                      type="text"
                      required
                      value={variantDraft.ram}
                      onChange={(e) =>
                        setVariantDraft({ ...variantDraft, ram: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E4E7] rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                      Storage
                    </label>
                    <input
                      type="text"
                      required
                      value={variantDraft.storage}
                      onChange={(e) =>
                        setVariantDraft({ ...variantDraft, storage: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E4E7] rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                      Color
                    </label>
                    <input
                      type="text"
                      value={variantDraft.color || ''}
                      onChange={(e) =>
                        setVariantDraft({ ...variantDraft, color: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E4E7] rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={variantDraft.sku || ''}
                      onChange={(e) =>
                        setVariantDraft({ ...variantDraft, sku: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E4E7] rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#3F3F46] mb-1">
                      Availability
                    </label>
                    <select
                      value={variantDraft.availability}
                      onChange={(e) =>
                        setVariantDraft({
                          ...variantDraft,
                          availability: e.target.value as VariantAvailability,
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E4E4E7] rounded"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="preorder">Pre-order</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="discontinued">Discontinued</option>
                    </select>
                  </div>
                </div>

                {/* PKR Only Prices */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-[#3F3F46] block">
                        Pricing (PKR Only)
                      </span>
                      <span className="text-[11px] text-[#6B7280]">
                        Enter prices in Pakistani Rupees (PKR). Visitors can switch display currencies in the site header.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={addMarketPriceRow}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline"
                    >
                      + Add PKR Price
                    </button>
                  </div>

                  {variantDraft.prices.map((pr, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded border border-[#E4E4E7]"
                    >
                      <input
                        type="text"
                        placeholder="Market (e.g. Pakistan)"
                        value={pr.market}
                        onChange={(e) => updatePriceRow(idx, { market: e.target.value })}
                        className="col-span-4 px-2 py-1 text-xs border border-[#E4E4E7] rounded"
                      />
                      <span
                        title="Admin pricing is fixed to PKR"
                        className="col-span-2 px-2 py-1 text-xs font-semibold text-center bg-[#EEF4FF] text-[#0044CC] border border-[#0044CC]/20 rounded select-none"
                      >
                        PKR
                      </span>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        placeholder="Amount in PKR"
                        value={pr.amount}
                        onChange={(e) =>
                          updatePriceRow(idx, { amount: Number(e.target.value) })
                        }
                        className="col-span-3 px-2 py-1 text-xs border border-[#E4E4E7] rounded tabular-spec"
                      />
                      <input
                        type="date"
                        value={pr.lastUpdated.slice(0, 10)}
                        onChange={(e) =>
                          updatePriceRow(idx, { lastUpdated: e.target.value })
                        }
                        className="col-span-2 px-1.5 py-1 text-[11px] border border-[#E4E4E7] rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removePriceRow(idx)}
                        className="col-span-1 text-red-700 text-xs flex justify-center"
                        aria-label="Remove price entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingVariant}
                    className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
                  >
                    {savingVariant
                      ? 'Saving Variant...'
                      : editingVariantId
                      ? 'Update Variant'
                      : 'Add Variant'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
