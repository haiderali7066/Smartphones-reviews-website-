import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CompareMatrixClient } from '@/components/phones/CompareMatrixClient';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { CompareMatrixSkeleton } from '@/components/ui/PublicSkeletons';
import { getPhonesBySlugs, getPublishedPhoneCards } from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Compare Smartphones Side by Side',
  description:
    'Compare up to three smartphones side by side across display, silicon, camera optics, battery, and regional variant pricing.',
};

async function CompareDataLoader({ slugs }: { slugs: string[] }) {
  const [{ phones: initialPhones }, { phones: catalog, meta }] = await Promise.all([
    getPhonesBySlugs(slugs),
    getPublishedPhoneCards(),
  ]);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <CompareMatrixClient initialPhones={initialPhones} catalog={catalog} />
    </>
  );
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ phones?: string }>;
}) {
  const sp = await searchParams;
  const slugs = (sp.phones || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <p className="text-xs font-medium text-[#52525B] uppercase tracking-wide">
          Specification Matrix
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1.5">
          Side-by-Side Smartphone Comparator
        </h1>
        <p className="text-sm text-[#52525B] mt-2 max-w-2xl leading-relaxed">
          Compare up to three handsets simultaneously, isolate differing specifications, and
          copy a shareable comparison link.
        </p>
      </div>

      <Suspense fallback={<CompareMatrixSkeleton />}>
        <CompareDataLoader slugs={slugs} />
      </Suspense>
    </div>
  );
}
