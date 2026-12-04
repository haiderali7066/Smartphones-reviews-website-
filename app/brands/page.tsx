import type { Metadata } from 'next';
import Link from 'next/link';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { getPublishedBrands } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Smartphone Manufacturers',
  description: 'Browse smartphone brands tracked in the NEXARENA hardware database.',
};

export default async function BrandsPage() {
  const { brands, meta } = await getPublishedBrands();

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <div className="border-b border-[#E4E4E7] pb-6">
          <p className="text-xs font-medium text-[#52525B] uppercase tracking-wide">
            Directory
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1.5">
            Smartphone Manufacturers
          </h1>
          <p className="text-sm text-[#52525B] mt-2 max-w-2xl">
            Browse hardware manufacturers indexed in the NEXARENA specification database.
          </p>
        </div>

        {brands.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] rounded-xl p-12 text-center text-sm text-[#52525B]">
            No brands added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {brands.map((brand) => (
              <Link
                key={brand._id}
                href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
                className="bg-white border border-[#E4E4E7] rounded-xl p-6 hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                      {brand.name}
                    </h2>
                    <p className="text-xs text-[#52525B] mt-1">
                      {brand.country || 'International'}
                    </p>
                  </div>
                  {brand.logoUrl && (
                    <SafeImage
                      src={brand.logoUrl}
                      alt={`${brand.name} logo`}
                      className="w-10 h-10 object-contain rounded border border-[#E4E4E7] bg-[#FAF9F6] p-1"
                    />
                  )}
                </div>

                {brand.description && (
                  <p className="text-sm text-[#52525B] leading-relaxed">
                    {brand.description}
                  </p>
                )}

                <div className="pt-3 border-t border-[#F4F4F5] flex items-center justify-between text-xs">
                  <span className="tabular-spec font-medium text-[#09090B]">
                    {brand.phoneCount ?? 0} tracked models
                  </span>
                  <span className="text-[#1D4ED8] font-medium">View Phones →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
