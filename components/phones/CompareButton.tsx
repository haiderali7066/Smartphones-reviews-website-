'use client';

import { Check, GitCompareArrows, PlusCircle } from 'lucide-react';
import { useCompare } from './CompareContext';

interface CompareButtonProps {
  slug: string;
  name: string;
  brandName?: string;
  thumbnailUrl?: string;
  compact?: boolean;
  variant?: 'outline' | 'inline';
}

export function CompareButton({
  slug,
  name,
  brandName,
  thumbnailUrl,
  compact = false,
  variant = 'outline',
}: CompareButtonProps) {
  const { addOrTogglePhone, isSelected } = useCompare();
  const selected = isSelected(slug);

  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={() => addOrTogglePhone({ slug, name, brandName, thumbnailUrl })}
        className={`inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
          selected
            ? 'text-[#0044CC] font-semibold'
            : 'text-[#4B5563] hover:text-[#111827]'
        }`}
        aria-pressed={selected}
      >
        {selected ? (
          <>
            <Check className="w-4 h-4 text-[#0044CC]" aria-hidden="true" />
            <span>In Compare</span>
          </>
        ) : (
          <>
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Compare</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => addOrTogglePhone({ slug, name, brandName, thumbnailUrl })}
      className={`inline-flex items-center justify-center gap-1.5 rounded border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
        compact ? 'px-3 py-1.5' : 'px-4 py-2'
      } ${
        selected
          ? 'bg-[#0044CC] border-[#0044CC] text-white hover:bg-[#003399]'
          : 'bg-white border-[#E2E5EB] text-[#111827] hover:border-[#0044CC]'
      }`}
      aria-pressed={selected}
    >
      {selected ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>In Compare</span>
        </>
      ) : (
        <>
          <GitCompareArrows className="w-3.5 h-3.5" />
          <span>Compare</span>
        </>
      )}
    </button>
  );
}
