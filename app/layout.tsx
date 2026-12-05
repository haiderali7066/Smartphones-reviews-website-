import type { Metadata } from 'next';
import { Poppins, Source_Code_Pro } from 'next/font/google';
import type { ReactNode } from 'react';
import { CurrencyProvider } from '@/components/currency/CurrencyContext';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { CompareProvider } from '@/components/phones/CompareContext';
import { getPublishedBrands, getTrendingHeadline } from '@/lib/data-service';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  variable: '--font-source-code-pro',
  display: 'swap',
  weight: ['500', '600'],
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'NEXARENA — Smartphone Reviews, News & Specifications',
    template: '%s · NEXARENA',
  },
  description:
    'Independent smartphone reviews, mobile hardware news, and precision technical specifications.',
  openGraph: {
    title: 'NEXARENA',
    description:
      'Independent smartphone reviews, mobile hardware news, and precision technical specifications.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXARENA',
    description:
      'Independent smartphone reviews, mobile hardware news, and precision technical specifications.',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [trending, brandsResult] = await Promise.all([
    getTrendingHeadline().catch(() => null),
    getPublishedBrands().catch(() => ({ brands: [] })),
  ]);

  const navBrands = brandsResult.brands.slice(0, 8).map((b) => ({
    name: b.name,
    slug: b.slug,
    phoneCount: b.phoneCount ?? 0,
  }));

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${sourceCodePro.variable}`}
    >
      <body className="bg-[#F7F8FA] text-[#111827] antialiased">
        <CurrencyProvider>
          <CompareProvider>
            <SiteChrome trending={trending} brands={navBrands}>
              {children}
            </SiteChrome>
          </CompareProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
