'use client';

import { useMemo, useState } from 'react';
import type { SmartphoneDTO, SmartphoneVariant, VariantAvailability } from '@/lib/types';

const AVAILABILITY_LABELS: Record<VariantAvailability, { label: string; tone: string }> = {
  in_stock: { label: 'In Stock', tone: 'text-emerald-700' },
  preorder: { label: 'Pre-order Open', tone: 'text-[#1D4ED8]' },
  out_of_stock: { label: 'Out of Stock', tone: 'text-amber-700' },
  discontinued: { label: 'Discontinued', tone: 'text-[#71717A]' },
};

function formatPrice(currency: string, amount: number): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'KRW' || currency === 'JPY' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function VariantPriceExplorer({ phone }: { phone: SmartphoneDTO }) {
  const variants = phone.variants || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(
    variants[0]?.color || phone.colorOptions[0]?.name || ''
  );

  const activeVariant: SmartphoneVariant | undefined = variants[selectedIdx] || variants[0];

  const allMarkets = useMemo(() => {
    if (!activeVariant?.prices) return [];
    return activeVariant.prices;
  }, [activeVariant]);

  const [marketIdx, setMarketIdx] = useState(0);
  const activePrice = allMarkets[marketIdx] || allMarkets[0];

  if (variants.length === 0) {
    return (
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-[#09090B]">Configurations & Pricing</h2>
        <p className="text-sm text-[#52525B] mt-2">
          Regional variant pricing has not yet been published for this model.
        </p>
        {(phone.ramOptions.length > 0 || phone.storageOptions.length > 0) && (
          <div className="mt-3 text-xs text-[#52525B] space-y-1">
            {phone.ramOptions.length > 0 && (
              <p>RAM options: {phone.ramOptions.join(', ')}</p>
            )}
            {phone.storageOptions.length > 0 && (
              <p>Storage options: {phone.storageOptions.join(', ')}</p>
            )}
          </div>
        )}
      </div>
    );
  }

  const avail = AVAILABILITY_LABELS[activeVariant.availability] || AVAILABILITY_LABELS.in_stock;

  return (
    <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E4E4E7] pb-4">
        <div>
          <span className="text-xs text-[#52525B] block">Selected Configuration</span>
          <p className="font-editorial text-xl font-semibold text-[#09090B] mt-0.5">
            {activeVariant.ram} RAM · {activeVariant.storage}
          </p>
        </div>
        <div className="text-right">
          <span className={`text-xs font-semibold block ${avail.tone}`}>{avail.label}</span>
          {activeVariant.sku && (
            <span className="tabular-spec text-xs text-[#71717A]">SKU {activeVariant.sku}</span>
          )}
        </div>
      </div>

      {/* Variant selector buttons */}
      <div>
        <label className="block text-xs font-semibold text-[#3F3F46] mb-2">
          Memory & Storage Configurations
        </label>
        <div className="flex flex-wrap gap-2">
          {variants.map((v, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <button
                key={v._id || `${v.ram}-${v.storage}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setMarketIdx(0);
                  if (v.color) setSelectedColor(v.color);
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-spec ${
                  isActive
                    ? 'bg-[#09090B] border-[#09090B] text-white'
                    : 'bg-[#FAF9F6] border-[#E4E4E7] text-[#09090B] hover:border-[#09090B]'
                }`}
              >
                {v.ram} / {v.storage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color options */}
      {phone.colorOptions.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-[#3F3F46] mb-2">
            Available Finishes{selectedColor ? ` — ${selectedColor}` : ''}
          </label>
          <div className="flex flex-wrap gap-2">
            {phone.colorOptions.map((c) => {
              const active = selectedColor === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#09090B] font-medium'
                      : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#09090B]'
                  }`}
                >
                  {c.hex && (
                    <span
                      className="w-3 h-3 rounded-sm border border-black/15 shrink-0"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Multi-market prices */}
      <div className="pt-4 border-t border-[#E4E4E7]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-[#3F3F46]">
            Regional Market Pricing
          </span>
          {activePrice?.lastUpdated && (
            <span className="text-[11px] text-[#71717A] tabular-spec">
              Updated {new Date(activePrice.lastUpdated).toISOString().slice(0, 10)}
            </span>
          )}
        </div>

        {allMarkets.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {allMarkets.map((price, pIdx) => {
              const isSelectedMarket = pIdx === marketIdx;
              return (
                <button
                  key={`${price.market}-${price.currency}-${pIdx}`}
                  type="button"
                  onClick={() => setMarketIdx(pIdx)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    isSelectedMarket
                      ? 'border-[#1D4ED8] bg-[#FAF9F6]'
                      : 'border-[#E4E4E7] bg-white hover:border-[#09090B]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#52525B]">{price.market}</span>
                    <span className="text-[11px] font-mono text-[#71717A]">
                      {price.currency}
                    </span>
                  </div>
                  <p className="tabular-spec text-base font-semibold text-[#09090B] mt-1">
                    {formatPrice(price.currency, price.amount)}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#71717A]">
            No regional price entries logged for this variant yet.
          </p>
        )}
      </div>
    </div>
  );
}
