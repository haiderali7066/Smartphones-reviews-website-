import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CommentsSection } from '@/components/editorial/CommentsSection';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { ArticleDetailSkeleton } from '@/components/ui/PublicSkeletons';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  getApprovedComments,
  getReviewBySlug,
  getSiteSettings,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

async function ReviewCommentsLoader({
  reviewId,
  reviewTitle,
  reviewSlug,
  commentsEnabled,
  publicRegistrationEnabled,
  dbConnected,
}: {
  reviewId: string;
  reviewTitle: string;
  reviewSlug: string;
  commentsEnabled: boolean;
  publicRegistrationEnabled: boolean;
  dbConnected: boolean;
}) {
  const comments = await getApprovedComments('review', reviewId);
  return (
    <CommentsSection
      targetType="review"
      targetId={reviewId}
      targetTitle={reviewTitle}
      targetSlug={reviewSlug}
      initialComments={comments}
      commentsEnabled={commentsEnabled}
      publicRegistrationEnabled={publicRegistrationEnabled}
      dbConnected={dbConnected}
    />
  );
}

async function ReviewDetailLoader({ slug }: { slug: string }) {
  const [{ review, meta }, { settings }] = await Promise.all([
    getReviewBySlug(slug),
    getSiteSettings(),
  ]);

  if (!review) {
    notFound();
  }

  const dateStr = review.publishedAt
    ? new Date(review.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Published';

  const scoreAxes = [
    { label: 'Display', value: review.scores.display },
    { label: 'Performance', value: review.scores.performance },
    { label: 'Camera', value: review.scores.camera },
    { label: 'Battery', value: review.scores.battery },
    { label: 'Design', value: review.scores.design },
    { label: 'Software', value: review.scores.software },
  ];

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <article className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563] flex items-center gap-2 mb-6">
          <Link href="/" className="hover:text-[#111827]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/reviews" className="hover:text-[#111827]">
            Reviews
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#111827] font-medium truncate">{review.title}</span>
        </nav>

        <header className="space-y-4 border-b border-[#E2E5EB] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
            {review.categorySlug ? (
              <Link
                href={`/categories/${review.categorySlug}`}
                className="font-medium text-[#0044CC] hover:underline"
              >
                {review.categoryName}
              </Link>
            ) : (
              <span>Review</span>
            )}
            <span aria-hidden="true">·</span>
            <span>By {review.authorName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{dateStr}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{review.readTimeMinutes} min read</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#111827] headline-balance leading-tight max-w-4xl">
            {review.title}
          </h1>

          {review.subtitle && (
            <p className="text-lg text-[#4B5563] leading-relaxed max-w-3xl">
              {review.subtitle}
            </p>
          )}

          {review.smartphoneSlug && (
            <div className="pt-2">
              <Link
                href={`/phones/${review.smartphoneSlug}`}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-[#E2E5EB] rounded-lg hover:border-[#0044CC] text-[#111827]"
              >
                <span>View Full {review.smartphoneName} Spec Sheet →</span>
              </Link>
            </div>
          )}
        </header>

        <div className="mt-8 rounded-xl overflow-hidden border border-[#E2E5EB] bg-[#F3F4F6] aspect-[16/9]">
          <SafeImage
            src={review.coverImageUrl}
            alt={review.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Editorial Reading Column (65-75ch) */}
          <div className="lg:col-span-8 space-y-8 max-w-prose">
            <p className="text-base sm:text-lg text-[#09090B] leading-relaxed font-medium first-letter:text-5xl first-letter:font-editorial first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1">
              {review.excerpt}
            </p>

            {review.sections.map((section, idx) => (
              <section key={idx} className="space-y-3 pt-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
                  {section.heading}
                </h2>
                <div className="text-base text-[#3F3F46] leading-[1.75] whitespace-pre-line">
                  {section.content}
                </div>
              </section>
            ))}

            {/* Pros & Cons */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E4E4E7]">
              <div className="bg-white border border-[#E4E4E7] rounded-xl p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3">
                  Strengths
                </h3>
                <ul className="space-y-2 text-sm text-[#09090B]">
                  {review.pros.map((pro, idx) => (
                    <li key={idx} className="leading-relaxed">
                      + {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white border border-[#E4E4E7] rounded-xl p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-3">
                  Trade-Offs
                </h3>
                <ul className="space-y-2 text-sm text-[#09090B]">
                  {review.cons.map((con, idx) => (
                    <li key={idx} className="leading-relaxed">
                      − {con}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Final Verdict */}
            <section className="bg-white border border-[#E4E4E7] rounded-xl p-6">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#F4F4F5] pb-3 mb-3">
                <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                  NEXARENA Verdict
                </h2>
                <span className="tabular-spec text-2xl font-semibold text-[#1D4ED8]">
                  {review.overallScore.toFixed(1)} / 10
                </span>
              </div>
              <p className="text-base text-[#3F3F46] leading-relaxed">{review.verdict}</p>
            </section>

            {review.tags && review.tags.length > 0 && (
              <div className="pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center gap-3 text-xs text-[#52525B]">
                <span className="font-semibold text-[#09090B]">Topics:</span>
                {review.tags.map((tag, idx) => (
                  <span key={tag._id} className="inline-flex items-center gap-3">
                    <Link
                      href={`/tags/${tag.slug}`}
                      className="text-[#1D4ED8] hover:underline"
                    >
                      {tag.name}
                    </Link>
                    {idx < (review.tags?.length || 0) - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Score Breakdown Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 sticky top-24 space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#E4E4E7] pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Lab Score
                </span>
                <span className="tabular-spec text-3xl font-semibold text-[#1D4ED8]">
                  {review.overallScore.toFixed(1)}
                </span>
              </div>

              <dl className="space-y-3">
                {scoreAxes.map((axis) => (
                  <div key={axis.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <dt className="font-medium text-[#3F3F46]">{axis.label}</dt>
                      <dd className="tabular-spec font-semibold text-[#09090B]">
                        {axis.value.toFixed(1)}
                      </dd>
                    </div>
                    <div className="h-1.5 bg-[#F4F4F5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${Math.min(100, axis.value * 10)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>

        <Suspense
          fallback={
            <div className="mt-10 h-32 bg-white border border-[#E2E5EB] rounded-xl animate-pulse" />
          }
        >
          <ReviewCommentsLoader
            reviewId={review._id}
            reviewTitle={review.title}
            reviewSlug={review.slug}
            commentsEnabled={settings.commentsEnabled}
            publicRegistrationEnabled={settings.publicRegistrationEnabled}
            dbConnected={meta.dbConnected}
          />
        </Suspense>
      </article>
    </>
  );
}

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<ArticleDetailSkeleton />}>
      <ReviewDetailLoader slug={slug} />
    </Suspense>
  );
}
