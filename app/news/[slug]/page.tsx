import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CommentsSection } from '@/components/editorial/CommentsSection';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { ArticleDetailSkeleton } from '@/components/ui/PublicSkeletons';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  getApprovedComments,
  getNewsBySlug,
  getSiteSettings,
} from '@/lib/data-service';

export const dynamic = 'force-dynamic';

async function NewsCommentsLoader({
  articleId,
  articleTitle,
  articleSlug,
  commentsEnabled,
  publicRegistrationEnabled,
  dbConnected,
}: {
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  commentsEnabled: boolean;
  publicRegistrationEnabled: boolean;
  dbConnected: boolean;
}) {
  const comments = await getApprovedComments('news', articleId);
  return (
    <CommentsSection
      targetType="news"
      targetId={articleId}
      targetTitle={articleTitle}
      targetSlug={articleSlug}
      initialComments={comments}
      commentsEnabled={commentsEnabled}
      publicRegistrationEnabled={publicRegistrationEnabled}
      dbConnected={dbConnected}
    />
  );
}

async function NewsDetailLoader({ slug }: { slug: string }) {
  const [{ article, meta }, { settings }] = await Promise.all([
    getNewsBySlug(slug),
    getSiteSettings(),
  ]);

  if (!article) {
    notFound();
  }

  const dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Published';

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <article className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563] flex items-center gap-2 mb-6">
          <Link href="/" className="hover:text-[#111827]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/news" className="hover:text-[#111827]">
            News
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#111827] font-medium truncate">{article.title}</span>
        </nav>

        <header className="space-y-4 border-b border-[#E2E5EB] pb-6 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
            {article.categorySlug ? (
              <Link
                href={`/categories/${article.categorySlug}`}
                className="font-medium text-[#0044CC] hover:underline"
              >
                {article.categoryName}
              </Link>
            ) : (
              <span>Dispatch</span>
            )}
            <span aria-hidden="true">·</span>
            <span>{article.authorName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{dateStr}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{article.readTimeMinutes} min read</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#111827] headline-balance leading-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
            {article.excerpt}
          </p>
        </header>

        <div className="mt-8 rounded-xl overflow-hidden border border-[#E2E5EB] bg-[#F3F4F6] aspect-[16/9] max-w-5xl">
          <SafeImage
            src={article.coverImageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-8 max-w-prose text-base text-[#374151] leading-[1.8] whitespace-pre-line">
          {article.body}
        </div>

        {article.linkedPhones && article.linkedPhones.length > 0 && (
          <section className="mt-10 pt-6 border-t border-[#E4E4E7]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-3">
              Mentioned Smartphones
            </h2>
            <div className="flex flex-wrap gap-3">
              {article.linkedPhones.map((lp) => (
                <Link
                  key={lp._id}
                  href={`/phones/${lp.slug}`}
                  className="px-4 py-2 text-xs font-medium bg-white border border-[#E4E4E7] rounded-lg hover:border-[#1D4ED8] text-[#09090B]"
                >
                  {lp.name} Specs →
                </Link>
              ))}
            </div>
          </section>
        )}

        {article.tags && article.tags.length > 0 && (
          <div className="mt-8 pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center gap-3 text-xs text-[#52525B]">
            <span className="font-semibold text-[#09090B]">Tags:</span>
            {article.tags.map((tag, idx) => (
              <span key={tag._id} className="inline-flex items-center gap-3">
                <Link href={`/tags/${tag.slug}`} className="text-[#1D4ED8] hover:underline">
                  {tag.name}
                </Link>
                {idx < (article.tags?.length || 0) - 1 && (
                  <span aria-hidden="true">·</span>
                )}
              </span>
            ))}
          </div>
        )}

        <Suspense
          fallback={
            <div className="mt-10 h-32 bg-white border border-[#E2E5EB] rounded-xl animate-pulse" />
          }
        >
          <NewsCommentsLoader
            articleId={article._id}
            articleTitle={article.title}
            articleSlug={article.slug}
            commentsEnabled={settings.commentsEnabled}
            publicRegistrationEnabled={settings.publicRegistrationEnabled}
            dbConnected={meta.dbConnected}
          />
        </Suspense>
      </article>
    </>
  );
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<ArticleDetailSkeleton />}>
      <NewsDetailLoader slug={slug} />
    </Suspense>
  );
}
