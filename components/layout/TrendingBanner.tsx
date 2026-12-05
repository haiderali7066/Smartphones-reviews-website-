import Link from 'next/link';
import { getTrendingHeadline } from '@/lib/data-service';

export function TrendingBarSkeleton() {
  return (
    <div className="bg-[#111827] text-[#F9FAFB] border-b border-[#E2E5EB]/20">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-1.5 flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-[#0044CC] text-white text-[11px] leading-[14px] font-medium tracking-[0.3px] shrink-0">
          TRENDING
        </span>
        <span className="h-3.5 w-64 max-w-[60vw] rounded bg-white/15 animate-pulse" />
      </div>
    </div>
  );
}

export async function TrendingBanner() {
  const trending = await getTrendingHeadline().catch(() => null);
  if (!trending) return null;

  return (
    <div className="bg-[#111827] text-[#F9FAFB] border-b border-[#E2E5EB]/20">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-1.5 flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm bg-[#0044CC] text-white text-[11px] leading-[14px] font-medium tracking-[0.3px] shrink-0">
          TRENDING
        </span>
        <Link
          href={trending.href}
          className="text-[12px] leading-[18px] text-[#F9FAFB] hover:text-[#EEF4FF] truncate transition-colors"
        >
          {trending.title}
        </Link>
      </div>
    </div>
  );
}
