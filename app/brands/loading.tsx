import { BrandsDirectorySkeleton } from '@/components/ui/PublicSkeletons';

export default function BrandsLoading() {
  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8">
      <div className="border-b border-[#E2E5EB] pb-6">
        <p className="text-xs font-semibold text-[#0044CC] uppercase tracking-[0.4px]">
          Directory
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#111827] mt-1.5">
          Smartphone Manufacturers
        </h1>
        <p className="text-sm text-[#4B5563] mt-2 max-w-2xl">
          Browse hardware manufacturers indexed in the NEXARENA specification database.
        </p>
      </div>
      <BrandsDirectorySkeleton />
    </div>
  );
}
