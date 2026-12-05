import { EditorialFeedSkeleton } from '@/components/ui/PublicSkeletons';

export default function ReviewsLoading() {
  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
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

      <EditorialFeedSkeleton />
    </div>
  );
}
