import { GitCompareArrows } from 'lucide-react';
import Link from 'next/link';
import { CompareButton } from '@/components/phones/CompareButton';
import { PreviewNoticeBanner } from '@/components/ui/PreviewNoticeBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import {
  getPublishedBrands,
  getPublishedNews,
  getPublishedPhones,
  getPublishedReviews,
  getSiteSettings,
} from '@/lib/data-service';
import { formatStartingPrice } from '@/lib/spec-rows';
import type { NewsArticleDTO, SmartphoneDTO } from '@/lib/types';

export const dynamic = 'force-dynamic';

function formatDeviceTitle(phone: SmartphoneDTO): string {
  const brand = phone.brandName?.trim();
  if (brand && !phone.name.toLowerCase().startsWith(brand.toLowerCase())) {
    return `${brand} ${phone.name}`;
  }
  return phone.name;
}

function formatCompactPrice(phone: SmartphoneDTO): string {
  const formatted = formatStartingPrice(phone);
  return formatted === 'Price unannounced' ? 'Price TBD' : formatted;
}

function formatHighlightLine(phone: SmartphoneDTO): string {
  const parts = [
    phone.highlights?.display || phone.specs?.display?.size,
    phone.highlights?.chipset || phone.specs?.platform?.chipset,
    phone.highlights?.camera ||
      (phone.specs?.battery?.capacityMah
        ? `${phone.specs.battery.capacityMah.toLocaleString()} mAh`
        : undefined),
  ]
    .map((item) => item?.trim())
    .filter((item): item is string => Boolean(item));

  return parts.slice(0, 3).join(' · ') || `${phone.releaseYear} Release`;
}

function formatReleaseDateBadge(phone: SmartphoneDTO): string {
  const raw = phone.releasedAt || phone.specs?.launch?.released;
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      });
    }
    return raw;
  }
  return String(phone.releaseYear);
}

function formatViewCount(views?: number): string | null {
  if (!views || views <= 0) return null;
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}k`;
  }
  return String(views);
}

function formatNewsDate(article: NewsArticleDTO): string {
  if (!article.publishedAt) return `${article.readTimeMinutes}m read`;
  const parsed = new Date(article.publishedAt);
  if (Number.isNaN(parsed.getTime())) return `${article.readTimeMinutes}m read`;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default async function HomePage() {
  const [{ reviews, meta }, { articles }, { phones }, { brands }, { settings }] =
    await Promise.all([
      getPublishedReviews(),
      getPublishedNews(),
      getPublishedPhones(),
      getPublishedBrands(),
      getSiteSettings(),
    ]);

  // Resolve hero flagship device and matching editorial review from DB
  const heroPhone =
    (settings.featuredPhoneSlug
      ? phones.find((p) => p.slug === settings.featuredPhoneSlug)
      : undefined) ||
    phones.find((p) => p.featured) ||
    phones[0];

  const heroReview =
    (settings.featuredReviewSlug
      ? reviews.find((r) => r.slug === settings.featuredReviewSlug)
      : undefined) ||
    (heroPhone
      ? reviews.find(
          (r) =>
            r.smartphoneSlug === heroPhone.slug ||
            (r.smartphoneId && r.smartphoneId === heroPhone._id)
        )
      : undefined) ||
    reviews[0];

  const heroTitle = heroReview
    ? heroReview.title
    : heroPhone
      ? formatDeviceTitle(heroPhone)
      : 'Independent Smartphone Specifications & Lab Reviews';

  const heroSummary =
    heroReview?.excerpt ||
    heroPhone?.announcementSummary ||
    'Verified hardware specifications, variant market pricing, and independent camera & display evaluations.';

  const heroImageUrl = heroReview?.coverImageUrl || heroPhone?.thumbnailUrl || '';
  const heroFallbackLabel = heroPhone ? formatDeviceTitle(heroPhone) : heroTitle;

  const heroDisplaySpec =
    heroPhone?.highlights?.display ||
    heroPhone?.specs?.display?.size ||
    heroPhone?.specs?.display?.type ||
    '—';
  const heroChipsetSpec =
    heroPhone?.highlights?.chipset || heroPhone?.specs?.platform?.chipset || '—';
  const heroBatterySpec =
    heroPhone?.highlights?.battery ||
    (heroPhone?.specs?.battery?.capacityMah
      ? `${heroPhone.specs.battery.capacityMah.toLocaleString()} mAh`
      : '—');

  const heroPrimaryHref = heroReview
    ? `/reviews/${heroReview.slug}`
    : heroPhone
      ? `/phones/${heroPhone.slug}`
      : '/phones';
  const heroPrimaryLabel = heroReview
    ? 'Read Full Specs & Review'
    : 'Read Full Specifications';
  const heroCompareHref = heroPhone
    ? `/compare?phones=${encodeURIComponent(heroPhone.slug)}`
    : '/compare';

  // Featured smartphones (featured first, fill up to 4)
  const featuredList = phones.filter((p) => p.featured);
  const remainingForFeatured = phones.filter((p) => !p.featured);
  const featuredPhones = [...featuredList, ...remainingForFeatured].slice(0, 4);

  // Latest releases sorted by release date/year descending
  const latestPhones = [...phones]
    .sort((a, b) => {
      const timeA = a.releasedAt ? Date.parse(a.releasedAt) : 0;
      const timeB = b.releasedAt ? Date.parse(b.releasedAt) : 0;
      if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
        return timeB - timeA;
      }
      if (b.releaseYear !== a.releaseYear) {
        return b.releaseYear - a.releaseYear;
      }
      return (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0);
    })
    .slice(0, 3);

  // Popular smartphones sorted by views descending
  const popularPhones = [...phones]
    .sort((a, b) => {
      const viewsDiff = (b.viewCount || 0) - (a.viewCount || 0);
      if (viewsDiff !== 0) return viewsDiff;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    })
    .slice(0, 4);

  const featuredReviews = reviews.slice(0, 3);
  const leadNews = articles[0];
  const secondaryNews = articles.slice(1, 5);

  return (
    <>
      <PreviewNoticeBanner meta={meta} />

      {/* 1. Hero Section — Flagship Spotlight */}
      <section className="bg-white border-b border-[#E2E5EB]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-y-5 lg:gap-x-12 items-center">
            {/* Eyebrow & Score */}
            <div className="lg:col-start-1 lg:col-end-8 flex items-center justify-between gap-2">
              <span className="inline-flex items-center text-[11px] leading-[14px] font-semibold text-[#0044CC] uppercase tracking-[0.6px]">
                Flagship Spotlight
              </span>
              {heroReview ? (
                <span className="tabular-spec text-[12px] leading-[16px] font-medium text-[#4B5563]">
                  LAB SCORE {heroReview.overallScore.toFixed(1)} / 10
                </span>
              ) : heroPhone ? (
                <span className="tabular-spec text-[12px] leading-[16px] font-medium text-[#4B5563] uppercase">
                  {heroPhone.brandName ? `${heroPhone.brandName} · ` : ''}
                  {heroPhone.releaseYear}
                </span>
              ) : null}
            </div>

            {/* Headline */}
            <h1 className="lg:col-start-1 lg:col-end-8 text-[28px] leading-[34px] md:text-[38px] md:leading-[46px] lg:text-[42px] lg:leading-[50px] font-semibold tracking-[-0.25px] md:tracking-[-0.5px] text-[#111827] headline-balance">
              {heroTitle}
            </h1>

            {/* Hero Showcase Image (between Headline & Copy on mobile; Right column on Desktop) */}
            <div className="lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:row-end-6 bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg p-4 sm:p-6 flex items-center justify-center h-56 sm:h-72 lg:h-[360px] overflow-hidden">
              <SafeImage
                src={heroImageUrl}
                alt={heroTitle}
                fallbackLabel={heroFallbackLabel}
                className="w-full h-full object-contain rounded"
              />
            </div>

            {/* Summary */}
            <p className="lg:col-start-1 lg:col-end-8 text-[14px] leading-[20px] md:text-[15px] md:leading-[24px] text-[#4B5563]">
              {heroSummary}
            </p>

            {/* Key Spec Strip */}
            <div className="lg:col-start-1 lg:col-end-8 grid grid-cols-3 gap-2 py-2.5 border-y border-[#E2E5EB]">
              <div className="min-w-0">
                <p className="text-[11px] leading-[14px] font-medium text-[#4B5563] uppercase tracking-[0.3px]">
                  Display
                </p>
                <p className="text-[13px] leading-[18px] font-semibold text-[#111827] tabular-nums truncate mt-0.5">
                  {heroDisplaySpec}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] leading-[14px] font-medium text-[#4B5563] uppercase tracking-[0.3px]">
                  Chipset
                </p>
                <p className="text-[13px] leading-[18px] font-semibold text-[#111827] truncate mt-0.5">
                  {heroChipsetSpec}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] leading-[14px] font-medium text-[#4B5563] uppercase tracking-[0.3px]">
                  Battery
                </p>
                <p className="text-[13px] leading-[18px] font-semibold text-[#111827] tabular-nums truncate mt-0.5">
                  {heroBatterySpec}
                </p>
              </div>
            </div>

            {/* Dual CTAs */}
            <div className="lg:col-start-1 lg:col-end-8 flex flex-col sm:flex-row gap-2 pt-1">
              <Link
                href={heroPrimaryHref}
                className="w-full sm:w-auto px-5 py-2.5 rounded bg-[#0044CC] hover:bg-[#003399] text-white text-[14px] leading-[20px] font-medium text-center transition-colors"
              >
                {heroPrimaryLabel}
              </Link>
              <Link
                href={heroCompareHref}
                className="w-full sm:w-auto px-5 py-2.5 rounded bg-white hover:bg-[#F3F4F6] text-[#111827] border border-[#E2E5EB] text-[14px] leading-[20px] font-medium text-center transition-colors"
              >
                Compare With Rivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Brands */}
      {brands.length > 0 && (
        <section
          id="popular-brands"
          className="bg-[#F3F4F6] border-b border-[#E2E5EB]"
        >
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-5 md:py-7">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] leading-[20px] font-semibold text-[#111827]">
                Popular Brands
              </h2>
              <Link
                href="/brands"
                className="text-[12px] leading-[16px] font-medium text-[#0044CC] hover:underline"
              >
                All {brands.length}
              </Link>
            </div>

            <div
              className={`grid grid-cols-2 sm:grid-cols-3 ${
                brands.slice(0, 6).length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-6'
              } gap-2.5 md:gap-3.5`}
            >
              {brands.slice(0, 6).map((brand) => (
                <Link
                  key={brand._id}
                  href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
                  className="bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-md px-3.5 py-2.5 min-h-[48px] flex items-center justify-between gap-2.5 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {brand.logoUrl && (
                      <SafeImage
                        src={brand.logoUrl}
                        alt=""
                        compact
                        className="w-5 h-5 object-contain shrink-0"
                      />
                    )}
                    <span className="text-[13px] leading-[18px] font-semibold text-[#111827] truncate">
                      {brand.name}
                    </span>
                  </div>
                  <span className="tabular-spec text-[12px] leading-[16px] font-medium text-[#4B5563] shrink-0">
                    {brand.phoneCount ?? 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Featured Smartphones */}
      <section className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.1px] text-[#111827]">
            Featured Smartphones
          </h2>
          <Link
            href="/phones"
            className="text-[12px] leading-[16px] md:text-[13px] font-medium text-[#0044CC] hover:underline"
          >
            Browse All
          </Link>
        </div>

        {featuredPhones.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredPhones.map((phone) => (
              <article
                key={phone._id}
                className="bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-lg p-3.5 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Link
                    href={`/phones/${phone.slug}`}
                    className="w-20 h-20 bg-[#F7F8FA] border border-[#E2E5EB] rounded-md p-1.5 shrink-0 overflow-hidden block"
                  >
                    <SafeImage
                      src={phone.thumbnailUrl}
                      alt={formatDeviceTitle(phone)}
                      fallbackLabel={phone.name}
                      compact
                      className="w-full h-full object-contain rounded-sm"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] leading-[14px] font-medium text-[#0044CC] uppercase tracking-[0.3px] truncate">
                        {phone.brandName || 'Smartphone'}
                      </span>
                      <span className="text-[13px] leading-[18px] font-semibold text-[#111827] tabular-nums shrink-0">
                        {formatCompactPrice(phone)}
                      </span>
                    </div>
                    <Link href={`/phones/${phone.slug}`}>
                      <h3 className="text-[15px] leading-[20px] font-semibold text-[#111827] hover:text-[#0044CC] truncate mt-0.5 transition-colors">
                        {phone.name}
                      </h3>
                    </Link>
                    <p className="text-[12px] leading-[18px] text-[#4B5563] truncate mt-0.5">
                      {formatHighlightLine(phone)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E5EB] flex items-center justify-between gap-2">
                  <CompareButton
                    slug={phone.slug}
                    name={phone.name}
                    brandName={phone.brandName}
                    thumbnailUrl={phone.thumbnailUrl}
                    variant="inline"
                  />
                  <Link
                    href={`/phones/${phone.slug}`}
                    className="text-[12px] leading-[16px] font-medium text-[#0044CC] hover:underline whitespace-nowrap shrink-0"
                  >
                    View Specs
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E5EB] rounded-md p-6 text-sm text-[#4B5563]">
            No published smartphones available yet.
          </div>
        )}
      </section>

      {/* 4. Latest Releases & Popular Smartphones */}
      <section className="bg-white border-y border-[#E2E5EB]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Latest Releases */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.1px] text-[#111827]">
                  Latest Releases
                </h2>
                <Link
                  href="/phones"
                  className="text-[12px] leading-[16px] md:text-[13px] font-medium text-[#0044CC] hover:underline"
                >
                  All Devices
                </Link>
              </div>

              {latestPhones.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {latestPhones.map((phone) => (
                    <Link
                      key={phone._id}
                      href={`/phones/${phone.slug}`}
                      className="border border-[#E2E5EB] hover:border-[#0044CC] rounded p-3 flex items-center gap-3 transition-colors"
                    >
                      <div className="w-16 h-16 bg-[#F7F8FA] rounded p-1 shrink-0 overflow-hidden">
                        <SafeImage
                          src={phone.thumbnailUrl}
                          alt={formatDeviceTitle(phone)}
                          fallbackLabel={phone.name}
                          compact
                          className="w-full h-full object-contain rounded-sm"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] leading-[14px] font-medium text-[#0044CC] uppercase tracking-[0.3px]">
                          {formatReleaseDateBadge(phone)}
                        </span>
                        <h3 className="text-[13px] leading-[18px] font-semibold text-[#111827] truncate mt-0.5">
                          {formatDeviceTitle(phone)}
                        </h3>
                        <p className="text-[12px] leading-[18px] text-[#4B5563] truncate tabular-nums">
                          {formatHighlightLine(phone)} · {formatCompactPrice(phone)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="border border-[#E2E5EB] rounded p-4 text-xs text-[#4B5563]">
                  Recent releases will appear once published.
                </div>
              )}
            </div>

            {/* Popular Smartphones Ranked */}
            <div className="lg:col-span-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.1px] text-[#111827]">
                  Popular Smartphones
                </h2>
                <span className="text-[11px] leading-[14px] font-medium text-[#4B5563] uppercase tracking-[0.3px]">
                  Most Viewed
                </span>
              </div>

              {popularPhones.length > 0 ? (
                <div className="border border-[#E2E5EB] rounded divide-y divide-[#E2E5EB] bg-[#F7F8FA]">
                  {popularPhones.map((phone, idx) => {
                    const rank = String(idx + 1).padStart(2, '0');
                    const viewsLabel = formatViewCount(phone.viewCount);
                    const rightMetric = viewsLabel || formatCompactPrice(phone);
                    return (
                      <Link
                        key={phone._id}
                        href={`/phones/${phone.slug}`}
                        className="px-3 py-2.5 min-h-[44px] flex items-center justify-between gap-3 hover:bg-[#EEF4FF]/60 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`tabular-spec text-[12px] leading-[16px] font-medium shrink-0 ${
                              idx < 3 ? 'text-[#0044CC]' : 'text-[#4B5563]'
                            }`}
                          >
                            {rank}
                          </span>
                          <span className="text-[13px] leading-[18px] font-semibold text-[#111827] truncate">
                            {formatDeviceTitle(phone)}
                          </span>
                        </div>
                        <span className="tabular-spec text-[12px] leading-[16px] font-medium text-[#4B5563] shrink-0">
                          {rightMetric}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-[#E2E5EB] rounded p-4 text-xs text-[#4B5563] bg-[#F7F8FA]">
                  Popular device rankings will appear here.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Reviews */}
      <section
        id="featured-reviews"
        className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.1px] text-[#111827]">
            Featured Reviews
          </h2>
          <Link
            href="/reviews"
            className="text-[12px] leading-[16px] md:text-[13px] font-medium text-[#0044CC] hover:underline"
          >
            All Reviews
          </Link>
        </div>

        {featuredReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredReviews.map((review) => (
              <Link
                key={review._id}
                href={`/reviews/${review.slug}`}
                className="group bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-md overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative h-44 bg-[#F3F4F6] overflow-hidden">
                  <SafeImage
                    src={review.coverImageUrl}
                    alt={review.title}
                    fallbackLabel={review.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-[#0044CC] text-white text-[11px] leading-[14px] font-medium tabular-nums">
                    {review.overallScore.toFixed(1)} / 10
                  </span>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] leading-[14px] font-medium text-[#0044CC] uppercase tracking-[0.3px]">
                      {review.categoryName || 'Full Review'}
                    </span>
                    <h3 className="text-[15px] leading-[20px] font-semibold text-[#111827] group-hover:text-[#0044CC] mt-1 line-clamp-2 transition-colors">
                      {review.title}
                    </h3>
                  </div>
                  <p className="text-[12px] leading-[18px] text-[#4B5563] mt-2">
                    By {review.authorName} · {review.readTimeMinutes} min read
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E5EB] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] leading-[20px] font-semibold text-[#111827]">
                No lab reviews published yet
              </h3>
              <p className="text-[13px] leading-[18px] text-[#4B5563] mt-1">
                Browse full smartphone spec sheets now or publish lab reviews from the editorial admin.
              </p>
            </div>
            <Link
              href="/phones"
              className="px-4 py-2 rounded border border-[#E2E5EB] bg-[#F7F8FA] hover:border-[#0044CC] text-[12px] font-medium text-[#111827] whitespace-nowrap shrink-0 text-center"
            >
              Explore Smartphones
            </Link>
          </div>
        )}
      </section>

      {/* 6. Comparison Promo */}
      <section className="bg-[#EEF4FF] border-y border-[#0044CC]/20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-7 md:py-9 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-[11px] leading-[14px] font-medium text-[#003399] uppercase tracking-[0.3px]">
              Spec Engine
            </span>
            <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold text-[#111827] mt-1">
              Compare Up to 3 Smartphones Side-by-Side
            </h2>
            <p className="text-[12px] leading-[18px] md:text-[14px] md:leading-[20px] text-[#4B5563] mt-1">
              Highlight objective hardware differences across displays, chipsets, cameras, and regional variant pricing.
            </p>
          </div>
          <Link
            href="/compare"
            className="w-full md:w-auto px-5 py-2.5 rounded bg-[#0044CC] hover:bg-[#003399] text-white text-[14px] leading-[20px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
            <span>Launch Comparison Tool</span>
          </Link>
        </div>
      </section>

      {/* 7. Latest Tech News */}
      <section
        id="latest-news"
        className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] leading-[24px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.1px] text-[#111827]">
            Latest Tech News
          </h2>
          <Link
            href="/news"
            className="text-[12px] leading-[16px] md:text-[13px] font-medium text-[#0044CC] hover:underline"
          >
            More News
          </Link>
        </div>

        {leadNews ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <Link
              href={`/news/${leadNews.slug}`}
              className="group lg:col-span-6 bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-md overflow-hidden flex flex-col transition-colors"
            >
              <div className="h-44 lg:h-64 bg-[#F3F4F6] overflow-hidden">
                <SafeImage
                  src={leadNews.coverImageUrl}
                  alt={leadNews.title}
                  fallbackLabel={leadNews.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 md:p-4">
                <span className="text-[11px] leading-[14px] font-medium text-[#0044CC] uppercase tracking-[0.3px]">
                  {leadNews.categoryName || 'News'} · {formatNewsDate(leadNews)}
                </span>
                <h3 className="text-[15px] leading-[20px] md:text-[18px] md:leading-[24px] font-semibold text-[#111827] group-hover:text-[#0044CC] mt-1 transition-colors">
                  {leadNews.title}
                </h3>
                <p className="hidden sm:block text-[13px] leading-[20px] text-[#4B5563] mt-1.5 line-clamp-2">
                  {leadNews.excerpt}
                </p>
              </div>
            </Link>

            {secondaryNews.length > 0 && (
              <div className="lg:col-span-6 flex flex-col gap-2.5">
                {secondaryNews.map((article) => (
                  <Link
                    key={article._id}
                    href={`/news/${article.slug}`}
                    className="group bg-white border border-[#E2E5EB] hover:border-[#0044CC] rounded-md p-3 flex gap-3 items-center transition-colors"
                  >
                    <div className="w-20 h-16 bg-[#F3F4F6] rounded shrink-0 overflow-hidden">
                      <SafeImage
                        src={article.coverImageUrl}
                        alt={article.title}
                        fallbackLabel={article.title}
                        compact
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] leading-[14px] font-medium text-[#0044CC] uppercase tracking-[0.3px]">
                        {article.categoryName || 'News'} · {formatNewsDate(article)}
                      </span>
                      <h3 className="text-[13px] leading-[18px] font-semibold text-[#111827] group-hover:text-[#0044CC] mt-0.5 line-clamp-2 transition-colors">
                        {article.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-[#E2E5EB] rounded-md p-6 text-sm text-[#4B5563]">
            No news articles published yet.
          </div>
        )}
      </section>
    </>
  );
}
