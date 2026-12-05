import {
  BrandsStripSkeleton,
  FeaturedPhonesSkeleton,
  HeroSectionSkeleton,
  LatestAndPopularSkeleton,
} from '@/components/ui/PublicSkeletons';

export default function HomeLoading() {
  return (
    <>
      <HeroSectionSkeleton />
      <BrandsStripSkeleton />
      <FeaturedPhonesSkeleton />
      <LatestAndPopularSkeleton />
    </>
  );
}
