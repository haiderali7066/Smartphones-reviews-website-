import { GitCompareArrows } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  HomeBrandsSection,
  HomeFeaturedPhonesSection,
  HomeFeaturedReviewsSection,
  HomeHeroSection,
  HomeLatestAndPopularSection,
  HomeLatestNewsSection,
} from '@/components/home/HomeSections';
import {
  BrandsStripSkeleton,
  FeaturedPhonesSkeleton,
  FeaturedReviewsSkeleton,
  HeroSectionSkeleton,
  LatestAndPopularSkeleton,
  LatestNewsSkeleton,
} from '@/components/ui/PublicSkeletons';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroSectionSkeleton />}>
        <HomeHeroSection />
      </Suspense>

      <Suspense fallback={<BrandsStripSkeleton />}>
        <HomeBrandsSection />
      </Suspense>

      <Suspense fallback={<FeaturedPhonesSkeleton />}>
        <HomeFeaturedPhonesSection />
      </Suspense>

      <Suspense fallback={<LatestAndPopularSkeleton />}>
        <HomeLatestAndPopularSection />
      </Suspense>

      <Suspense fallback={<FeaturedReviewsSkeleton />}>
        <HomeFeaturedReviewsSection />
      </Suspense>

      {/* Comparison Promo renders immediately with zero DB wait */}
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

      <Suspense fallback={<LatestNewsSkeleton />}>
        <HomeLatestNewsSection />
      </Suspense>
    </>
  );
}
