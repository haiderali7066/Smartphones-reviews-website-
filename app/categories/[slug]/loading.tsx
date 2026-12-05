import { EditorialFeedSkeleton } from '@/components/ui/PublicSkeletons';

export default function CategoryArchiveLoading() {
  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-10">
      <div className="border-b border-[#E4E4E7] pb-6 space-y-3 animate-pulse">
        <div className="h-3.5 w-36 bg-[#EEF4FF] rounded" />
        <div className="h-9 w-64 bg-[#E2E5EB] rounded" />
      </div>
      <EditorialFeedSkeleton />
    </div>
  );
}
