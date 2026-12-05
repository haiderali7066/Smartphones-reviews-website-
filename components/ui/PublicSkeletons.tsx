export function HeroSectionSkeleton() {
  return (
    <section
      aria-label="Loading flagship spotlight"
      className="bg-white border-b border-[#E2E5EB]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-y-5 lg:gap-x-12 items-center animate-pulse">
          <div className="lg:col-start-1 lg:col-end-8 flex items-center justify-between gap-2">
            <div className="h-3.5 w-32 bg-[#EEF4FF] rounded" />
            <div className="h-3.5 w-24 bg-[#E2E5EB] rounded" />
          </div>

          <div className="lg:col-start-1 lg:col-end-8 space-y-2.5">
            <div className="h-8 md:h-10 w-5/6 bg-[#E2E5EB] rounded" />
            <div className="h-8 md:h-10 w-2/3 bg-[#E2E5EB] rounded" />
          </div>

          <div className="lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:row-end-6 bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg h-56 sm:h-72 lg:h-[360px]" />

          <div className="lg:col-start-1 lg:col-end-8 space-y-2">
            <div className="h-4 w-full bg-[#F3F4F6] rounded" />
            <div className="h-4 w-4/5 bg-[#F3F4F6] rounded" />
          </div>

          <div className="lg:col-start-1 lg:col-end-8 grid grid-cols-3 gap-2 py-2.5 border-y border-[#E2E5EB]">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="h-3 w-14 bg-[#F3F4F6] rounded" />
                <div className="h-4 w-24 bg-[#E2E5EB] rounded" />
              </div>
            ))}
          </div>

          <div className="lg:col-start-1 lg:col-end-8 flex flex-col sm:flex-row gap-2 pt-1">
            <div className="h-10 w-full sm:w-48 bg-[#0044CC]/20 rounded" />
            <div className="h-10 w-full sm:w-44 bg-[#F3F4F6] border border-[#E2E5EB] rounded" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function BrandsStripSkeleton() {
  return (
    <section
      aria-label="Loading popular brands"
      className="bg-[#F3F4F6] border-b border-[#E2E5EB]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-5 md:py-7 animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="h-5 w-32 bg-[#E2E5EB] rounded" />
          <div className="h-4 w-12 bg-[#E2E5EB] rounded" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 md:gap-3.5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E5EB] rounded-md px-3.5 py-2.5 min-h-[48px] flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-[#F3F4F6]" />
                <div className="h-4 w-16 bg-[#E2E5EB] rounded" />
              </div>
              <div className="h-3.5 w-5 bg-[#F3F4F6] rounded" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedPhonesSkeleton() {
  return (
    <section
      aria-label="Loading featured smartphones"
      className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 md:h-7 w-48 bg-[#E2E5EB] rounded animate-pulse" />
        <div className="h-4 w-20 bg-[#E2E5EB] rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5 animate-pulse">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="bg-[#F7F8FA] border-b border-[#E2E5EB] aspect-[4/5]" />
            <div className="p-3 sm:p-4 space-y-2.5">
              <div className="h-3 w-16 bg-[#EEF4FF] rounded" />
              <div className="h-4 w-3/4 bg-[#E2E5EB] rounded" />
              <div className="h-4 w-1/2 bg-[#E2E5EB] rounded" />
              <div className="pt-2 border-t border-[#E2E5EB] flex justify-between">
                <div className="h-3.5 w-16 bg-[#F3F4F6] rounded" />
                <div className="h-3.5 w-10 bg-[#F3F4F6] rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LatestAndPopularSkeleton() {
  return (
    <section
      aria-label="Loading latest releases and rankings"
      className="bg-white border-y border-[#E2E5EB]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-6 w-40 bg-[#E2E5EB] rounded" />
              <div className="h-4 w-16 bg-[#E2E5EB] rounded" />
            </div>
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="border border-[#E2E5EB] rounded p-3 flex items-center gap-3"
                >
                  <div className="w-16 h-16 bg-[#F7F8FA] rounded shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-20 bg-[#EEF4FF] rounded" />
                    <div className="h-4 w-48 bg-[#E2E5EB] rounded" />
                    <div className="h-3 w-64 max-w-full bg-[#F3F4F6] rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-6 w-44 bg-[#E2E5EB] rounded" />
              <div className="h-3.5 w-20 bg-[#E2E5EB] rounded" />
            </div>
            <div className="border border-[#E2E5EB] rounded divide-y divide-[#E2E5EB] bg-[#F7F8FA]">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="px-3 py-3 min-h-[44px] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-3.5 w-5 bg-[#E2E5EB] rounded" />
                    <div className="h-4 w-40 bg-[#E2E5EB] rounded" />
                  </div>
                  <div className="h-3.5 w-14 bg-[#E2E5EB] rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedReviewsSkeleton() {
  return (
    <section
      aria-label="Loading featured reviews"
      className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 md:h-7 w-44 bg-[#E2E5EB] rounded animate-pulse" />
        <div className="h-4 w-20 bg-[#E2E5EB] rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E5EB] rounded-md overflow-hidden"
          >
            <div className="h-44 bg-[#F3F4F6]" />
            <div className="p-3.5 space-y-2.5">
              <div className="h-3 w-20 bg-[#EEF4FF] rounded" />
              <div className="h-4 w-5/6 bg-[#E2E5EB] rounded" />
              <div className="h-3.5 w-36 bg-[#F3F4F6] rounded" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LatestNewsSkeleton() {
  return (
    <section
      aria-label="Loading latest tech news"
      className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 md:py-12 flex flex-col gap-5 animate-pulse"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 md:h-7 w-40 bg-[#E2E5EB] rounded" />
        <div className="h-4 w-20 bg-[#E2E5EB] rounded" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E2E5EB] rounded-md overflow-hidden">
          <div className="h-44 lg:h-64 bg-[#F3F4F6]" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 w-28 bg-[#EEF4FF] rounded" />
            <div className="h-5 w-4/5 bg-[#E2E5EB] rounded" />
            <div className="h-4 w-full bg-[#F3F4F6] rounded" />
          </div>
        </div>
        <div className="lg:col-span-6 flex flex-col gap-2.5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E5EB] rounded-md p-3 flex gap-3 items-center"
            >
              <div className="w-20 h-16 bg-[#F3F4F6] rounded shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 bg-[#EEF4FF] rounded" />
                <div className="h-4 w-5/6 bg-[#E2E5EB] rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PhonesDirectorySkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading smartphone catalog">
      <div className="bg-white border border-[#E2E5EB] rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 h-10 bg-[#F3F4F6] rounded-lg" />
          <div className="h-10 bg-[#F3F4F6] rounded-lg" />
          <div className="h-10 bg-[#F3F4F6] rounded-lg" />
          <div className="h-10 bg-[#F3F4F6] rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="bg-[#F7F8FA] border-b border-[#E2E5EB] aspect-[4/3]" />
            <div className="p-5 space-y-3">
              <div className="h-3 w-24 bg-[#EEF4FF] rounded" />
              <div className="h-5 w-3/4 bg-[#E2E5EB] rounded" />
              <div className="space-y-2 pt-2">
                <div className="h-3.5 w-full bg-[#F3F4F6] rounded" />
                <div className="h-3.5 w-5/6 bg-[#F3F4F6] rounded" />
                <div className="h-3.5 w-2/3 bg-[#F3F4F6] rounded" />
              </div>
              <div className="pt-3 border-t border-[#E2E5EB] flex justify-between items-center">
                <div className="h-5 w-24 bg-[#E2E5EB] rounded" />
                <div className="h-7 w-28 bg-[#F3F4F6] rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhoneDetailSkeleton() {
  return (
    <div
      className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 space-y-12 animate-pulse"
      aria-label="Loading smartphone specifications"
    >
      <div className="h-3.5 w-48 bg-[#E2E5EB] rounded" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E2E5EB] rounded-xl aspect-[4/3]" />
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-[#E2E5EB] rounded-lg aspect-[4/3]" />
            <div className="bg-white border border-[#E2E5EB] rounded-lg aspect-[4/3]" />
            <div className="bg-white border border-[#E2E5EB] rounded-lg aspect-[4/3]" />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="h-3.5 w-32 bg-[#EEF4FF] rounded" />
            <div className="h-9 w-2/3 bg-[#E2E5EB] rounded" />
            <div className="h-4 w-full max-w-xl bg-[#F3F4F6] rounded" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E2E5EB] rounded-xl p-4 space-y-2"
              >
                <div className="h-3 w-20 bg-[#F3F4F6] rounded" />
                <div className="h-4 w-40 bg-[#E2E5EB] rounded" />
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#E2E5EB] rounded-xl p-5 space-y-4">
            <div className="h-6 w-48 bg-[#E2E5EB] rounded" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-16 bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg" />
              <div className="h-16 bg-[#F7F8FA] border border-[#E2E5EB] rounded-lg" />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden divide-y divide-[#E2E5EB]">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-1 md:grid-cols-12 p-5 gap-4">
            <div className="md:col-span-3 h-4 w-28 bg-[#E2E5EB] rounded" />
            <div className="md:col-span-9 space-y-2.5">
              <div className="h-4 w-2/3 bg-[#F3F4F6] rounded" />
              <div className="h-4 w-1/2 bg-[#F3F4F6] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BrandsDirectorySkeleton() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-pulse"
      aria-label="Loading brands"
    >
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E2E5EB] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-28 bg-[#E2E5EB] rounded" />
              <div className="h-3 w-20 bg-[#F3F4F6] rounded" />
            </div>
            <div className="w-10 h-10 rounded border border-[#E2E5EB] bg-[#F7F8FA]" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full bg-[#F3F4F6] rounded" />
            <div className="h-3.5 w-4/5 bg-[#F3F4F6] rounded" />
          </div>
          <div className="pt-3 border-t border-[#F4F4F5] flex justify-between">
            <div className="h-3.5 w-24 bg-[#E2E5EB] rounded" />
            <div className="h-3.5 w-20 bg-[#EEF4FF] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EditorialFeedSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Loading editorial feed">
      <div className="bg-white border border-[#E2E5EB] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-8 w-24 bg-[#F3F4F6] rounded-lg" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden"
          >
            <div className="aspect-[16/10] bg-[#F3F4F6]" />
            <div className="p-5 space-y-3">
              <div className="h-3 w-28 bg-[#EEF4FF] rounded" />
              <div className="h-5 w-5/6 bg-[#E2E5EB] rounded" />
              <div className="h-3.5 w-full bg-[#F3F4F6] rounded" />
              <div className="h-3.5 w-2/3 bg-[#F3F4F6] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div
      className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-8 animate-pulse"
      aria-label="Loading article"
    >
      <div className="h-3.5 w-52 bg-[#E2E5EB] rounded" />
      <div className="space-y-4 border-b border-[#E2E5EB] pb-8 max-w-4xl">
        <div className="h-3.5 w-48 bg-[#EEF4FF] rounded" />
        <div className="h-10 w-5/6 bg-[#E2E5EB] rounded" />
        <div className="h-5 w-2/3 bg-[#F3F4F6] rounded" />
      </div>
      <div className="rounded-xl border border-[#E2E5EB] bg-[#F3F4F6] aspect-[16/9] max-w-5xl" />
      <div className="max-w-prose space-y-3 pt-4">
        <div className="h-4 w-full bg-[#F3F4F6] rounded" />
        <div className="h-4 w-11/12 bg-[#F3F4F6] rounded" />
        <div className="h-4 w-5/6 bg-[#F3F4F6] rounded" />
        <div className="h-4 w-full bg-[#F3F4F6] rounded" />
      </div>
    </div>
  );
}

export function CompareMatrixSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading comparison matrix">
      <div className="bg-white border border-[#E2E5EB] rounded-xl p-4 sm:p-5 flex justify-between items-center">
        <div className="h-5 w-48 bg-[#E2E5EB] rounded" />
        <div className="h-9 w-56 bg-[#F3F4F6] rounded-lg" />
      </div>
      <div className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden">
        <div className="grid grid-cols-4 border-b border-[#E2E5EB] bg-[#FAF9F6] p-4 gap-4">
          <div className="h-5 w-28 bg-[#E2E5EB] rounded self-end" />
          <div className="aspect-[4/3] max-w-[180px] bg-white border border-[#E2E5EB] rounded-lg" />
          <div className="aspect-[4/3] max-w-[180px] bg-white border border-[#E2E5EB] rounded-lg" />
          <div className="aspect-[4/3] max-w-[180px] bg-white border border-[#E2E5EB] rounded-lg" />
        </div>
        <div className="divide-y divide-[#E2E5EB]">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="grid grid-cols-4 p-4 gap-4">
              <div className="h-4 w-28 bg-[#E2E5EB] rounded" />
              <div className="h-4 w-3/4 bg-[#F3F4F6] rounded" />
              <div className="h-4 w-2/3 bg-[#F3F4F6] rounded" />
              <div className="h-4 w-3/4 bg-[#F3F4F6] rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-label="Searching index">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#E2E5EB] rounded-xl overflow-hidden"
          >
            <div className="aspect-[4/3] bg-[#F7F8FA] border-b border-[#E2E5EB]" />
            <div className="p-4 space-y-2.5">
              <div className="h-3 w-20 bg-[#EEF4FF] rounded" />
              <div className="h-4 w-3/4 bg-[#E2E5EB] rounded" />
              <div className="h-4 w-1/2 bg-[#F3F4F6] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
