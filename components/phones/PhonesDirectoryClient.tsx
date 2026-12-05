'use client';

import { RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BrandDTO, SmartphoneDTO } from '@/lib/types';
import { PhoneCard } from './PhoneCard';

interface PhonesDirectoryClientProps {
  phones: SmartphoneDTO[];
  brands: BrandDTO[];
  initialBrandSlug?: string;
}

export function PhonesDirectoryClient({
  phones,
  brands,
  initialBrandSlug = 'all',
}: PhonesDirectoryClientProps) {
  const [query, setQuery] = useState('');
  const [brandSlug, setBrandSlug] = useState(initialBrandSlug);
  const [ramFilter, setRamFilter] = useState('all');
  const [minBattery, setMinBattery] = useState(0);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'battery'>('featured');

  const allRamValues = useMemo(() => {
    const set = new Set<string>();
    for (const p of phones) {
      for (const r of p.ramOptions || []) {
        set.add(r);
      }
    }
    return Array.from(set);
  }, [phones]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = phones.filter((p) => {
      if (brandSlug !== 'all' && p.brandSlug !== brandSlug) return false;
      if (ramFilter !== 'all' && !(p.ramOptions || []).includes(ramFilter)) return false;
      const cap = p.specs?.battery?.capacityMah || 0;
      if (minBattery > 0 && cap < minBattery) return false;
      if (q) {
        const hay = `${p.name} ${p.brandName || ''} ${p.specs?.platform?.chipset || ''} ${p.highlights?.camera || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return (b.releaseYear || 0) - (a.releaseYear || 0);
      if (sortBy === 'battery') {
        return (b.specs?.battery?.capacityMah || 0) - (a.specs?.battery?.capacityMah || 0);
      }
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [phones, query, brandSlug, ramFilter, minBattery, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setBrandSlug('all');
    setRamFilter('all');
    setMinBattery(0);
    setSortBy('featured');
  };

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search model, brand, chipset, or sensor..."
              aria-label="Search smartphones"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B] placeholder:text-[#71717A] focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <select
            value={brandSlug}
            onChange={(e) => setBrandSlug(e.target.value)}
            aria-label="Filter by brand"
            className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B] focus:outline-none focus:border-[#1D4ED8]"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b._id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={ramFilter}
            onChange={(e) => setRamFilter(e.target.value)}
            aria-label="Filter by RAM capacity"
            className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B] focus:outline-none focus:border-[#1D4ED8]"
          >
            <option value="all">Any RAM</option>
            {allRamValues.map((r) => (
              <option key={r} value={r}>
                {r} RAM
              </option>
            ))}
          </select>

          <select
            value={String(minBattery)}
            onChange={(e) => setMinBattery(Number(e.target.value))}
            aria-label="Minimum battery capacity"
            className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B] focus:outline-none focus:border-[#1D4ED8]"
          >
            <option value="0">Any Battery</option>
            <option value="5000">5,000+ mAh</option>
            <option value="5500">5,500+ mAh</option>
            <option value="6000">6,000+ mAh</option>
          </select>
        </div>

        <div className="mt-4 pt-3 border-t border-[#F4F4F5] flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525B]">
          <p className="tabular-spec">
            Showing <span className="font-semibold text-[#09090B]">{filtered.length}</span> of{' '}
            {phones.length} smartphones
          </p>

          <div className="flex items-center gap-3">
            <label htmlFor="phone-sort" className="text-[#71717A]">
              Sort by
            </label>
            <select
              id="phone-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'newest' | 'battery')
              }
              className="px-2.5 py-1 bg-[#FAF9F6] border border-[#E4E4E7] rounded-md text-[#09090B]"
            >
              <option value="featured">Featured First</option>
              <option value="newest">Release Year</option>
              <option value="battery">Largest Battery</option>
            </select>

            {(query || brandSlug !== 'all' || ramFilter !== 'all' || minBattery > 0) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-12 text-center">
          <h3 className="font-editorial text-xl font-semibold text-[#09090B]">
            No matching smartphones found
          </h3>
          <p className="text-sm text-[#52525B] mt-2 max-w-md mx-auto">
            No devices match your current filter combination. Clear filters to view the full
            NEXARENA specification database.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-4 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((phone) => (
            <PhoneCard key={phone._id} phone={phone} />
          ))}
        </div>
      )}
    </div>
  );
}
