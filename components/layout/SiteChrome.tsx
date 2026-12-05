'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { CompareTray } from '@/components/phones/CompareTray';
import { SiteFooter } from './SiteFooter';
import { type NavBrandItem, SiteHeader } from './SiteHeader';

interface SiteChromeProps {
  children: ReactNode;
  trendingSlot?: ReactNode;
  brands?: NavBrandItem[];
}

export function SiteChrome({ children, trendingSlot, brands = [] }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      {trendingSlot}
      <SiteHeader initialBrands={brands} />
      <main className="flex-1 flex flex-col">{children}</main>
      <CompareTray />
      <SiteFooter />
    </div>
  );
}
