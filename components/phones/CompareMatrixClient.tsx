'use client';

import { Check, Copy, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import { SPEC_ROW_DEFINITIONS } from '@/lib/spec-rows';
import type { SmartphoneDTO } from '@/lib/types';
import { useCompare } from './CompareContext';

interface CompareMatrixClientProps {
  initialPhones: SmartphoneDTO[];
  catalog: SmartphoneDTO[];
}

export function CompareMatrixClient({
  initialPhones,
  catalog,
}: CompareMatrixClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, addOrTogglePhone, removePhone, replacePhone } = useCompare();

  const [diffOnly, setDiffOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [replacingSlug, setReplacingSlug] = useState<string | null>(null);

  const urlSlugs = useMemo(() => {
    const raw = searchParams.get('phones') || '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [searchParams]);

  // Resolve active phones: URL slugs take precedence when present, else CompareContext items
  const activePhones = useMemo(() => {
    const slugsToUse = urlSlugs.length > 0 ? urlSlugs : items.map((i) => i.slug);
    const catalogMap = new Map(catalog.map((p) => [p.slug, p]));
    const initialMap = new Map(initialPhones.map((p) => [p.slug, p]));
    return slugsToUse
      .map((s) => catalogMap.get(s) || initialMap.get(s))
      .filter((x): x is SmartphoneDTO => Boolean(x))
      .slice(0, 3);
  }, [urlSlugs, items, catalog, initialPhones]);

  // Keep URL synced when user changes selection on /compare
  const syncUrl = (nextSlugs: string[]) => {
    if (nextSlugs.length === 0) {
      router.replace('/compare');
    } else {
      router.replace(`/compare?phones=${nextSlugs.map(encodeURIComponent).join(',')}`);
    }
  };

  useEffect(() => {
    if (urlSlugs.length === 0 && items.length > 0) {
      router.replace(`/compare?phones=${items.map((i) => encodeURIComponent(i.slug)).join(',')}`);
    }
  }, [urlSlugs.length, items, router]);

  const handleAddDevice = (slug: string) => {
    const target = catalog.find((p) => p.slug === slug);
    if (!target) return;

    if (replacingSlug) {
      replacePhone(replacingSlug, {
        slug: target.slug,
        name: target.name,
        brandName: target.brandName,
        thumbnailUrl: target.thumbnailUrl,
      });
      const next = activePhones.map((p) => (p.slug === replacingSlug ? target.slug : p.slug));
      setReplacingSlug(null);
      syncUrl(next);
      return;
    }

    if (activePhones.some((p) => p.slug === slug) || activePhones.length >= 3) return;
    addOrTogglePhone({
      slug: target.slug,
      name: target.name,
      brandName: target.brandName,
      thumbnailUrl: target.thumbnailUrl,
    });
    syncUrl([...activePhones.map((p) => p.slug), target.slug]);
  };

  const handleRemoveDevice = (slug: string) => {
    removePhone(slug);
    syncUrl(activePhones.filter((p) => p.slug !== slug).map((p) => p.slug));
  };

  const handleCopyShareUrl = async () => {
    const shareUrl = `${window.location.origin}/compare?phones=${activePhones
      .map((p) => encodeURIComponent(p.slug))
      .join(',')}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback noop
    }
  };

  const groupedRows = useMemo(() => {
    const groups = new Map<
      string,
      Array<{ label: string; values: Array<string | null>; differs: boolean }>
    >();

    for (const def of SPEC_ROW_DEFINITIONS) {
      const values = activePhones.map((phone) => def.getValue(phone));
      const nonEmpty = values.filter((v): v is string => v !== null);
      if (nonEmpty.length === 0 && activePhones.length > 0) {
        // Skip rows where every selected phone lacks that spec entirely, OR keep if at least one has it
        // Wait: requirement says "Compare all available technical specifications. Handle missing specifications without inventing values."
        // Showing rows where at least one device has data (or keeping core specs) and rendering "Not specified" for missing devices is super clean!
      }
      const uniqueNormalized = new Set(values.map((v) => (v ?? 'Not specified').toLowerCase()));
      const differs = activePhones.length > 1 && uniqueNormalized.size > 1;

      if (diffOnly && !differs) continue;
      if (activePhones.length > 0 && nonEmpty.length === 0) continue;

      if (!groups.has(def.group)) groups.set(def.group, []);
      groups.get(def.group)!.push({ label: def.label, values, differs });
    }

    return Array.from(groups.entries());
  }, [activePhones, diffOnly]);

  const availableToAdd = catalog.filter(
    (c) => !activePhones.some((p) => p.slug === c.slug)
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#09090B] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={diffOnly}
              onChange={(e) => setDiffOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1D4ED8] rounded"
            />
            <span>Differences only</span>
          </label>
          <span className="text-xs text-[#52525B] tabular-spec">
            ({activePhones.length}/3 devices selected)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableToAdd.length > 0 && (activePhones.length < 3 || replacingSlug) && (
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) handleAddDevice(e.target.value);
              }}
              aria-label={replacingSlug ? 'Select replacement smartphone' : 'Add smartphone to compare'}
              className="px-3 py-2 text-xs font-medium bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B] focus:outline-none focus:border-[#1D4ED8]"
            >
              <option value="">
                {replacingSlug
                  ? `Choose replacement for ${
                      activePhones.find((p) => p.slug === replacingSlug)?.name || 'device'
                    }...`
                  : '+ Add smartphone to compare...'}
              </option>
              {availableToAdd.map((p) => (
                <option key={p._id} value={p.slug}>
                  {p.brandName ? `${p.brandName} · ` : ''}
                  {p.name}
                </option>
              ))}
            </select>
          )}

          {replacingSlug && (
            <button
              type="button"
              onClick={() => setReplacingSlug(null)}
              className="px-3 py-2 text-xs font-medium text-[#52525B] hover:text-[#09090B]"
            >
              Cancel Swap
            </button>
          )}

          {activePhones.length > 0 && (
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied' : 'Share Comparison URL'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {activePhones.length === 0 ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-12 text-center">
          <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Select up to 3 smartphones to compare
          </h2>
          <p className="text-sm text-[#52525B] mt-2 max-w-lg mx-auto">
            Pick devices from the dropdown above or browse the smartphone catalog to compare
            displays, silicon, camera sensors, battery density, and regional pricing side by side.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {catalog.slice(0, 3).map((phone) => (
              <button
                key={phone._id}
                type="button"
                onClick={() => handleAddDevice(phone.slug)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg hover:border-[#1D4ED8] text-[#09090B]"
              >
                <Plus className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Add {phone.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#FAF9F6]">
                  <th className="w-48 p-4 text-left align-bottom text-xs font-semibold text-[#52525B] uppercase tracking-wider">
                    Specification
                  </th>
                  {activePhones.map((phone) => (
                    <th key={phone.slug} className="p-4 text-left align-top border-l border-[#E4E4E7]">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="text-xs text-[#52525B] font-normal">
                          {phone.brandName} · {phone.releaseYear}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setReplacingSlug(
                                replacingSlug === phone.slug ? null : phone.slug
                              )
                            }
                            className="text-[11px] font-medium text-[#1D4ED8] hover:underline"
                          >
                            {replacingSlug === phone.slug ? 'Swapping...' : 'Swap'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveDevice(phone.slug)}
                            className="p-1 text-[#71717A] hover:text-[#09090B]"
                            aria-label={`Remove ${phone.name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <Link href={`/phones/${phone.slug}`} className="block group">
                        <div className="aspect-[4/3] w-full max-w-[200px] rounded-lg overflow-hidden bg-white border border-[#E2E5EB] p-2.5 mb-3 flex items-center justify-center">
                          <SafeImage
                            src={phone.thumbnailUrl}
                            alt={phone.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="font-editorial text-base font-semibold text-[#09090B] group-hover:text-[#1D4ED8] block">
                          {phone.name}
                        </span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {groupedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activePhones.length + 1}
                      className="p-8 text-center text-sm text-[#52525B]"
                    >
                      All displayed technical specifications match across the selected devices.
                    </td>
                  </tr>
                ) : (
                  groupedRows.map(([groupName, rows]) => (
                    <FragmentGroup
                      key={groupName}
                      groupName={groupName}
                      rows={rows}
                      colSpan={activePhones.length + 1}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FragmentGroup({
  groupName,
  rows,
  colSpan,
}: {
  groupName: string;
  rows: Array<{ label: string; values: Array<string | null>; differs: boolean }>;
  colSpan: number;
}) {
  return (
    <>
      <tr className="bg-[#F4F4F5] border-y border-[#E4E4E7]">
        <th
          colSpan={colSpan}
          className="px-4 py-2 text-left text-xs font-semibold text-[#09090B] tracking-wide uppercase"
        >
          {groupName}
        </th>
      </tr>
      {rows.map((row) => (
        <tr
          key={`${groupName}-${row.label}`}
          className={`border-b border-[#E4E4E7] ${
            row.differs ? 'bg-[#EFF6FF]/40' : 'bg-white'
          }`}
        >
          <th className="px-4 py-3 text-left align-top text-xs font-medium text-[#52525B]">
            {row.label}
          </th>
          {row.values.map((val, idx) => (
            <td
              key={idx}
              className="px-4 py-3 align-top text-xs sm:text-sm text-[#09090B] border-l border-[#E4E4E7] tabular-spec leading-relaxed"
            >
              {val ?? <span className="text-[#71717A] italic font-sans">Not specified</span>}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
