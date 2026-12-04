'use client';

import { ArrowRight, GitCompareArrows, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SafeImage } from '@/components/ui/SafeImage';
import { useCompare } from './CompareContext';

export function CompareTray() {
  const pathname = usePathname();
  const {
    items,
    pendingReplacement,
    removePhone,
    replacePhone,
    dismissReplacement,
    clearCompare,
  } = useCompare();

  if (pathname?.startsWith('/admin')) return null;

  const compareHref = `/compare?phones=${items.map((i) => encodeURIComponent(i.slug)).join(',')}`;

  return (
    <>
      {pendingReplacement && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="replace-compare-title"
        >
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2
                  id="replace-compare-title"
                  className="font-editorial text-xl font-semibold text-[#09090B]"
                >
                  Comparison limit reached (3 devices)
                </h2>
                <p className="text-sm text-[#52525B] mt-1">
                  Select a device to replace with{' '}
                  <span className="font-medium text-[#09090B]">
                    {pendingReplacement.name}
                  </span>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={dismissReplacement}
                className="p-1.5 text-[#52525B] hover:text-[#09090B] rounded-md"
                aria-label="Close replacement dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 mt-4">
              {items.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => replacePhone(item.slug, pendingReplacement)}
                  className="w-full flex items-center justify-between gap-3 p-3 border border-[#E4E4E7] rounded-lg hover:border-[#1D4ED8] hover:bg-[#F4F4F5] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={item.thumbnailUrl}
                      alt={item.name}
                      className="w-10 h-10 object-cover rounded border border-[#E4E4E7] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#09090B] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#52525B] truncate">
                        {item.brandName || 'Smartphone'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#1D4ED8] whitespace-nowrap shrink-0">
                    Replace
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={dismissReplacement}
                className="px-4 py-2 text-sm font-medium text-[#3F3F46] hover:text-[#09090B]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {items.length > 0 && pathname !== '/compare' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl bg-white border border-[#E2E5EB] rounded-lg shadow-md px-3 py-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#111827] whitespace-nowrap shrink-0">
                <GitCompareArrows className="w-4 h-4 text-[#0044CC]" />
                <span className="tabular-spec">{items.length}/3</span>
              </div>

              {items.map((item) => (
                <div
                  key={item.slug}
                  className="flex items-center gap-2 bg-[#F3F4F6] border border-[#E2E5EB] rounded px-2.5 py-1.5 shrink-0 max-w-[165px]"
                >
                  <span className="text-xs font-medium text-[#111827] truncate">
                    {item.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePhone(item.slug)}
                    className="text-[#4B5563] hover:text-[#111827] shrink-0"
                    aria-label={`Remove ${item.name} from comparison`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={clearCompare}
                className="hidden sm:inline-flex px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] whitespace-nowrap shrink-0"
              >
                Clear
              </button>
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#0044CC] text-white rounded hover:bg-[#003399] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Compare</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
