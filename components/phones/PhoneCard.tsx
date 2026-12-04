import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatStartingPrice } from '@/lib/spec-rows';
import type { SmartphoneDTO } from '@/lib/types';
import { CompareButton } from './CompareButton';

export function PhoneCard({ phone }: { phone: SmartphoneDTO }) {
  const startingPrice = formatStartingPrice(phone);

  return (
    <article className="group bg-white border border-[#E4E4E7] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link href={`/phones/${phone.slug}`} className="block bg-[#F4F4F5] aspect-[4/3] overflow-hidden">
        <SafeImage
          src={phone.thumbnailUrl}
          alt={phone.name}
          fallbackLabel={phone.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#52525B] mb-1.5">
            <span>{phone.brandName || 'Manufacturer'}</span>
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
            <h3 className="font-editorial text-lg font-semibold text-[#09090B] group-hover:text-[#1D4ED8] transition-colors leading-snug">
              {phone.name}
            </h3>
          </Link>

          <dl className="mt-3 space-y-1 text-xs text-[#52525B]">
            {phone.highlights?.display && (
              <div className="flex justify-between gap-2 border-t border-[#F4F4F5] pt-1">
                <dt className="text-[#71717A] shrink-0">Display</dt>
                <dd className="text-right text-[#09090B] truncate">{phone.highlights.display}</dd>
              </div>
            )}
            {phone.highlights?.chipset && (
              <div className="flex justify-between gap-2 border-t border-[#F4F4F5] pt-1">
                <dt className="text-[#71717A] shrink-0">Silicon</dt>
                <dd className="text-right text-[#09090B] truncate">{phone.highlights.chipset}</dd>
              </div>
            )}
            {phone.highlights?.battery && (
              <div className="flex justify-between gap-2 border-t border-[#F4F4F5] pt-1">
                <dt className="text-[#71717A] shrink-0">Power</dt>
                <dd className="text-right text-[#09090B] truncate">{phone.highlights.battery}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[11px] text-[#71717A]">From</span>
            <span className="tabular-spec text-sm font-semibold text-[#09090B]">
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
              className="px-3 py-1.5 text-xs font-medium text-[#09090B] bg-[#F4F4F5] rounded-lg hover:bg-[#E4E4E7] transition-colors whitespace-nowrap shrink-0"
            >
              Specs
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
