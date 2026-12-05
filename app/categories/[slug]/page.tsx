import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { NewsCard } from '@/components/editorial/NewsCard';
import { ReviewCard } from '@/components/editorial/ReviewCard';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { EditorialFeedSkeleton } from '@/components/ui/PublicSkeletons';
import {
  getPublicCategories,
  getPublishedNews,
  getPublishedReviews,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

async function CategoryArchiveLoader({ slug }: { slug: string }) {
  const [{ categories, meta }, { reviews }, { articles }] = await Promise.all([
    getPublicCategories(),
    getPublishedReviews(),
    getPublishedNews(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  const catReviews = reviews.filter((r) => r.categorySlug === slug);
  const catNews = articles.filter((a) => a.categorySlug === slug);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-10">
        <div className="border-b border-[#E4E4E7] pb-6">
          <Link href="/reviews" className="text-xs text-[#1D4ED8] hover:underline">
            ← All Editorial Coverage
          </Link>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-2">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-sm text-[#52525B] mt-2 max-w-2xl">{category.description}</p>
          )}
        </div>

        {catReviews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
              Reviews in {category.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {catReviews.map((r) => (
                <ReviewCard key={r._id} review={r} />
              ))}
            </div>
          </section>
        )}

        {catNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
              News in {category.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {catNews.map((a) => (
                <NewsCard key={a._id} article={a} />
              ))}
            </div>
          </section>
        )}

        {catReviews.length === 0 && catNews.length === 0 && (
          <div className="bg-white border border-[#E4E4E7] rounded-xl p-10 text-center text-sm text-[#52525B]">
            No published reviews or news articles are assigned to this category yet.
          </div>
        )}
      </div>
    </>
  );
}

export default async function CategoryArchivePage({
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
      <CategoryArchiveLoader slug={slug} />
    </Suspense>
  );
}
