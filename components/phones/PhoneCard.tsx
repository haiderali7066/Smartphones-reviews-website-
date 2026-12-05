import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatStartingPrice } from '@/lib/spec-rows';
import type { SmartphoneDTO } from '@/lib/types';
import { CompareButton } from './CompareButton';

export function PhoneCard({ phone }: { phone: SmartphoneDTO }) {
  const startingPrice = formatStartingPrice(phone);

  return (
    <article className="group bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-xl overflow-hidden flex flex-col transition-colors">
      <Link
        href={`/phones/${phone.slug}`}
        className="block bg-[#F7F8FA] border-b border-[#E2E5EB] aspect-[4/3] p-4 overflow-hidden flex items-center justify-center"
      >
        <SafeImage
          src={phone.thumbnailUrl}
          alt={phone.name}
          fallbackLabel={phone.name}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#4B5563] mb-1.5">
            <span className="font-semibold text-[#0044CC] uppercase tracking-[0.3px]">
              {phone.brandName || 'Manufacturer'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{phone.releaseYear}</span>
            {phone.isPreviewSample && (
              <>
                <span aria-hidden="true">·</span>
                <span>Sample</span>
              </>
            )}
          </div>

          <Link href={`/phones/${phone.slug}`}>
            <h3 className="font-editorial text-lg font-semibold text-[#111827] group-hover:text-[#0044CC] transition-colors leading-snug">
              {phone.name}
            </h3>
          </Link>

          <dl className="mt-3 space-y-1.5 text-xs text-[#4B5563]">
            {phone.highlights?.display && (
              <div className="flex justify-between gap-2 border-t border-[#F3F4F6] pt-1.5">
                <dt className="text-[#6B7280] shrink-0">Display</dt>
                <dd className="text-right text-[#111827] truncate">{phone.highlights.display}</dd>
              </div>
            )}
            {phone.highlights?.chipset && (
              <div className="flex justify-between gap-2 border-t border-[#F3F4F6] pt-1.5">
                <dt className="text-[#6B7280] shrink-0">Silicon</dt>
                <dd className="text-right text-[#111827] truncate">{phone.highlights.chipset}</dd>
              </div>
            )}
            {phone.highlights?.battery && (
              <div className="flex justify-between gap-2 border-t border-[#F3F4F6] pt-1.5">
                <dt className="text-[#6B7280] shrink-0">Power</dt>
                <dd className="text-right text-[#111827] truncate">{phone.highlights.battery}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="pt-3 border-t border-[#E2E5EB] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[11px] text-[#6B7280]">From</span>
            <span className="tabular-spec text-sm font-semibold text-[#111827]">
              {startingPrice}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <CompareButton
              slug={phone.slug}
              name={phone.name}
              brandName={phone.brandName}
              thumbnailUrl={phone.thumbnailUrl}
              compact
            />
            <Link
              href={`/phones/${phone.slug}`}
              className="px-3 py-1.5 text-xs font-medium text-[#111827] bg-[#F3F4F6] rounded-lg hover:bg-[#E2E5EB] transition-colors whitespace-nowrap shrink-0"
            >
              Specs
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
