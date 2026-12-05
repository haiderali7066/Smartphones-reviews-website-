import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { BrandsDirectorySkeleton } from '@/components/ui/PublicSkeletons';
import { SafeImage } from '@/components/ui/SafeImage';
import { getPublishedBrands } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Smartphone Manufacturers',
  description: 'Browse smartphone brands tracked in the NEXARENA hardware database.',
};

async function BrandsListLoader() {
  const { brands, meta } = await getPublishedBrands();

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      {brands.length === 0 ? (
        <div className="bg-white border border-[#E2E5EB] rounded-xl p-12 text-center text-sm text-[#4B5563]">
          No brands added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {brands.map((brand) => (
            <Link
              key={brand._id}
              href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
              className="bg-white border border-[#E2E5EB] rounded-xl p-6 hover:border-[#0044CC] transition-colors flex flex-col justify-between gap-4"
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
    </>
  );
}

export default function BrandsPage() {
  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
      <div className="border-b border-[#E2E5EB] pb-6">
        <p className="text-xs font-semibold text-[#0044CC] uppercase tracking-[0.4px]">
          Directory
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#111827] mt-1.5">
          Smartphone Manufacturers
        </h1>
        <p className="text-sm text-[#4B5563] mt-2 max-w-2xl">
          Browse hardware manufacturers indexed in the NEXARENA specification database.
        </p>
      </div>

      <Suspense fallback={<BrandsDirectorySkeleton />}>
        <BrandsListLoader />
      </Suspense>
    </div>
  );
}
