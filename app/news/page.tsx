import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EditorialFilterFeed } from '@/components/editorial/EditorialFilterFeed';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { EditorialFeedSkeleton } from '@/components/ui/PublicSkeletons';
import {
  getPublicCategories,
  getPublicTags,
  getPublishedNews,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mobile Hardware & Silicon News',
  description:
    'Latest smartphone launches, semiconductor node breakdowns, camera engineering updates, and software rollout dispatches.',
};

async function NewsFeedLoader() {
  const [{ articles, meta }, { categories }, { tags }] = await Promise.all([
    getPublishedNews(),
    getPublicCategories(),
    getPublicTags(),
  ]);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <EditorialFilterFeed
        mode="news"
        articles={articles}
        categories={categories}
        tags={tags}
      />
    </>
  );
}

export default function NewsPage() {
  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <p className="text-xs font-medium text-[#52525B] uppercase tracking-wide">
          Industry & Silicon Desk
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1.5">
          Smartphone & Hardware News
        </h1>
        <p className="text-sm text-[#52525B] mt-2 max-w-2xl leading-relaxed">
          Verified hardware announcements, mobile SoC architecture reports, and sensor supply
          chain updates.
        </p>
      </div>

      <Suspense fallback={<EditorialFeedSkeleton />}>
        <NewsFeedLoader />
      </Suspense>
    </div>
  );
}
