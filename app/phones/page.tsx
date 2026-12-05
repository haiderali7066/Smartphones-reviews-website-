import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PhonesDirectoryClient } from '@/components/phones/PhonesDirectoryClient';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { PhonesDirectorySkeleton } from '@/components/ui/PublicSkeletons';
import { getPublishedBrands, getPublishedPhoneCards } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Smartphone Specifications Database',
  description:
    'Search, filter, and compare smartphone displays, processors, cameras, batteries, and multi-market variant pricing.',
};

async function PhonesDirectoryLoader({ initialBrandSlug }: { initialBrandSlug: string }) {
  const [{ phones, meta }, { brands }] = await Promise.all([
    getPublishedPhoneCards(),
    getPublishedBrands(),
  ]);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <PhonesDirectoryClient
        phones={phones}
        brands={brands}
        initialBrandSlug={initialBrandSlug}
      />
    </>
  );
}

export default async function PhonesPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <p className="text-xs font-medium text-[#52525B] uppercase tracking-wide">
          Hardware Catalog
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1.5">
          Smartphone Specifications Database
        </h1>
        <p className="text-sm text-[#52525B] mt-2 max-w-2xl leading-relaxed">
          Filter verified technical sheets by manufacturer, memory configuration, and battery
          capacity, or pin up to three handsets into the comparison tray.
        </p>
      </div>

      <Suspense fallback={<PhonesDirectorySkeleton />}>
        <PhonesDirectoryLoader initialBrandSlug={sp.brand || 'all'} />
      </Suspense>
    </div>
  );
}
