'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { CompareTray } from '@/components/phones/CompareTray';
import { SiteFooter } from './SiteFooter';
import { type NavBrandItem, SiteHeader } from './SiteHeader';

interface SiteChromeProps {
  children: ReactNode;
  trending?: { title: string; href: string } | null;
  brands?: NavBrandItem[];
}

export function SiteChrome({ children, trending, brands = [] }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      {trending && (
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
      )}
      <SiteHeader brands={brands} />
      <main className="flex-1 flex flex-col">{children}</main>
      <CompareTray />
      <SiteFooter />
    </div>
  );
}
