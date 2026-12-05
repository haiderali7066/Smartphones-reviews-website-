import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { NewsCard } from '@/components/editorial/NewsCard';
import { ReviewCard } from '@/components/editorial/ReviewCard';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { EditorialFeedSkeleton } from '@/components/ui/PublicSkeletons';
import {
  getPublicTags,
  getPublishedNews,
  getPublishedReviews,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

async function TagArchiveLoader({ slug }: { slug: string }) {
  const [{ tags, meta }, { reviews }, { articles }] = await Promise.all([
    getPublicTags(),
    getPublishedReviews(),
    getPublishedNews(),
  ]);

  const tag = tags.find((t) => t.slug === slug);
  if (!tag) {
    notFound();
  }

  const taggedReviews = reviews.filter((r) =>
    (r.tags || []).some((t) => t.slug === slug)
  );
  const taggedNews = articles.filter((a) =>
    (a.tags || []).some((t) => t.slug === slug)
  );

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-10">
        <div className="border-b border-[#E4E4E7] pb-6">
          <Link href="/reviews" className="text-xs text-[#1D4ED8] hover:underline">
            ← Browse Reviews & News
          </Link>
          <p className="text-xs text-[#52525B] uppercase tracking-wide mt-3">Topic Tag</p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1">
            {tag.name}
          </h1>
          {tag.description && (
            <p className="text-sm text-[#52525B] mt-2 max-w-2xl">{tag.description}</p>
          )}
        </div>

        {taggedReviews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
              Reviews Tagged {tag.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {taggedReviews.map((r) => (
                <ReviewCard key={r._id} review={r} />
              ))}
            </div>
          </section>
        )}

        {taggedNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
              News Tagged {tag.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {taggedNews.map((a) => (
                <NewsCard key={a._id} article={a} />
              ))}
            </div>
          </section>
        )}

        {taggedReviews.length === 0 && taggedNews.length === 0 && (
          <div className="bg-white border border-[#E4E4E7] rounded-xl p-10 text-center text-sm text-[#52525B]">
            No published articles carry this tag yet.
          </div>
        )}
      </div>
    </>
  );
}

export default async function TagArchivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-10">
          <div className="border-b border-[#E4E4E7] pb-6 space-y-3 animate-pulse">
            <div className="h-3.5 w-36 bg-[#EEF4FF] rounded" />
            <div className="h-9 w-64 bg-[#E2E5EB] rounded" />
          </div>
          <EditorialFeedSkeleton />
        </div>
      }
    >
      <TagArchiveLoader slug={slug} />
    </Suspense>
  );
}
