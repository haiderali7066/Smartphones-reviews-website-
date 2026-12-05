import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CommentsSection } from '@/components/editorial/CommentsSection';
import { CompareButton } from '@/components/phones/CompareButton';
import { PhoneStartingPrice } from '@/components/phones/PhoneStartingPrice';
import { VariantPriceExplorer } from '@/components/phones/VariantPriceExplorer';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { PhoneDetailSkeleton } from '@/components/ui/PublicSkeletons';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  getApprovedComments,
  getPhoneBySlug,
  getPublishedNews,
  getPublishedReviews,
  getSiteSettings,
} from '@/lib/data-service';
import { SPEC_ROW_DEFINITIONS } from '@/lib/spec-rows';

export const dynamic = 'force-dynamic';

async function PhoneCommentsLoader({
  phoneId,
  phoneName,
  phoneSlug,
  commentsEnabled,
  publicRegistrationEnabled,
  dbConnected,
}: {
  phoneId: string;
  phoneName: string;
  phoneSlug: string;
  commentsEnabled: boolean;
  publicRegistrationEnabled: boolean;
  dbConnected: boolean;
}) {
  const comments = await getApprovedComments('phone', phoneId);
  return (
    <CommentsSection
      targetType="phone"
      targetId={phoneId}
      targetTitle={phoneName}
      targetSlug={phoneSlug}
      initialComments={comments}
      commentsEnabled={commentsEnabled}
      publicRegistrationEnabled={publicRegistrationEnabled}
      dbConnected={dbConnected}
    />
  );
}

async function PhoneDetailLoader({ slug }: { slug: string }) {
  const [{ phone, meta }, { reviews }, { articles }, { settings }] = await Promise.all([
    getPhoneBySlug(slug),
    getPublishedReviews(),
    getPublishedNews(),
    getSiteSettings(),
  ]);

  if (!phone) {
    notFound();
  }

  const relatedReview = reviews.find(
    (r) => r.smartphoneSlug === phone.slug || r.smartphoneId === phone._id
  );
  const relatedNews = articles.filter((a) =>
    (a.linkedPhones || []).some((lp) => lp.slug === phone.slug)
  );

  const specGroups = new Map<string, Array<{ label: string; value: string | null }>>();
  for (const def of SPEC_ROW_DEFINITIONS) {
    const val = def.getValue(phone);
    if (!specGroups.has(def.group)) specGroups.set(def.group, []);
    specGroups.get(def.group)!.push({ label: def.label, value: val });
  }

  return (
    <>
      <PreviewNoticeBanner meta={meta} />
      <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 space-y-12">
        <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563] flex items-center gap-2">
          <Link href="/" className="hover:text-[#111827]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/phones" className="hover:text-[#111827]">
            Phones
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#111827] font-medium">{phone.name}</span>
        </nav>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#E2E5EB] rounded-xl aspect-[4/3] p-6 overflow-hidden flex items-center justify-center">
              <SafeImage
                src={phone.thumbnailUrl}
                alt={phone.name}
                fallbackLabel={phone.name}
                className="w-full h-full object-contain"
              />
            </div>

            {phone.gallery && phone.gallery.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {phone.gallery.map((img, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E2E5EB] rounded-lg aspect-[4/3] p-2 overflow-hidden flex items-center justify-center"
                  >
                    <SafeImage
                      src={img.url}
                      alt={img.caption || `${phone.name} image ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563] mb-2">
                <span className="font-semibold text-[#0044CC] uppercase tracking-[0.3px]">
                  {phone.brandName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-spec">Released {phone.releasedAt || phone.releaseYear}</span>
                {phone.isPreviewSample && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Preview Sample</span>
                  </>
                )}
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#09090B] headline-balance">
                {phone.name}
              </h1>

              {phone.announcementSummary && (
                <p className="mt-3 text-base text-[#3F3F46] leading-relaxed max-w-2xl">
                  {phone.announcementSummary}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <CompareButton
                  slug={phone.slug}
                  name={phone.name}
                  brandName={phone.brandName}
                  thumbnailUrl={phone.thumbnailUrl}
                />
                {relatedReview && (
                  <Link
                    href={`/reviews/${relatedReview.slug}`}
                    className="px-4 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors"
                  >
                    Read Full Lab Review ({relatedReview.overallScore.toFixed(1)}/10)
                  </Link>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Display', value: phone.highlights?.display },
                { label: 'Processor', value: phone.highlights?.chipset },
                { label: 'Camera Array', value: phone.highlights?.camera },
                { label: 'Battery & Charge', value: phone.highlights?.battery },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white border border-[#E4E4E7] rounded-xl p-4"
                >
                  <span className="block text-[11px] font-semibold text-[#52525B] uppercase tracking-wider">
                    {item.label}
                  </span>
                  <p className="text-sm font-medium text-[#09090B] mt-1">
                    {item.value || 'Not specified'}
                  </p>
                </div>
              ))}
            </div>

            <VariantPriceExplorer phone={phone} />
          </div>
        </section>

        <section className="space-y-4">
          <div className="border-b border-[#E4E4E7] pb-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
              Full Technical Specifications
            </h2>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden divide-y divide-[#E4E4E7]">
            {Array.from(specGroups.entries()).map(([groupName, rows]) => {
              const populatedRows = rows.filter((r) => r.value !== null);
              if (populatedRows.length === 0) return null;
              return (
                <div key={groupName} className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-3 bg-[#FAF9F6] p-4 sm:p-5 border-b md:border-b-0 md:border-r border-[#E4E4E7]">
                    <h3 className="text-xs font-semibold text-[#09090B] uppercase tracking-wider">
                      {groupName}
                    </h3>
                  </div>
                  <dl className="md:col-span-9 divide-y divide-[#F4F4F5]">
                    {populatedRows.map((row) => (
                      <div
                        key={row.label}
                        className="px-4 sm:px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4"
                      >
                        <dt className="text-xs font-medium text-[#52525B]">{row.label}</dt>
                        <dd className="sm:col-span-2 text-sm text-[#09090B] tabular-spec">
                          {row.label === 'Starting Price' ? (
                            <PhoneStartingPrice phone={phone} />
                          ) : (
                            row.value
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
        </section>

        {relatedNews.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
              Related Coverage
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedNews.map((n) => (
                <Link
                  key={n._id}
                  href={`/news/${n.slug}`}
                  className="bg-white border border-[#E4E4E7] rounded-xl p-4 hover:border-[#1D4ED8] transition-colors"
                >
                  <span className="text-xs text-[#52525B]">{n.categoryName || 'News'}</span>
                  <h3 className="font-editorial text-base font-semibold text-[#09090B] mt-1">
                    {n.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        <Suspense
          fallback={
            <div className="h-32 bg-white border border-[#E2E5EB] rounded-xl animate-pulse" />
          }
        >
          <PhoneCommentsLoader
            phoneId={phone._id}
            phoneName={phone.name}
            phoneSlug={phone.slug}
            commentsEnabled={settings.commentsEnabled}
            publicRegistrationEnabled={settings.publicRegistrationEnabled}
            dbConnected={meta.dbConnected}
          />
        </Suspense>
      </div>
    </>
  );
}

export default async function PhoneDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<PhoneDetailSkeleton />}>
      <PhoneDetailLoader slug={slug} />
    </Suspense>
  );
}
