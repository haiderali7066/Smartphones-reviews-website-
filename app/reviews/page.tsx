import type { Metadata } from 'next';
import { EditorialFilterFeed } from '@/components/editorial/EditorialFilterFeed';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import {
  getPublicCategories,
  getPublicTags,
  getPublishedReviews,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Smartphone Reviews',
  description:
    'Long-form smartphone reviews with optical bench tests, display measurements, battery endurance logs, and final verdicts.',
};

export default async function ReviewsPage() {
  const [{ reviews, meta }, { categories }, { tags }] = await Promise.all([
    getPublishedReviews(),
    getPublicCategories(),
    getPublicTags(),
  ]);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
        <div className="border-b border-[#E4E4E7] pb-6">
          <p className="text-xs font-medium text-[#52525B] uppercase tracking-wide">
            Editorial Evaluations
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] mt-1.5">
            In-Depth Smartphone Reviews
          </h1>
          <p className="text-sm text-[#52525B] mt-2 max-w-2xl leading-relaxed">
            Every handset is evaluated across six weighted hardware criteria after sustained daily
            carry and optical laboratory bench runs.
          </p>
        </div>

        <EditorialFilterFeed
          mode="reviews"
          reviews={reviews}
          categories={categories}
          tags={tags}
        />
      </div>
    </>
  );
}
