'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface OverviewCounts {
  phones: number;
  reviews: number;
  news: number;
  brands: number;
  categories: number;
  tags: number;
  media: number;
  users: number;
  pendingComments: number;
}

export function AdminOverviewClient() {
  const [counts, setCounts] = useState<OverviewCounts | null>(null);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/overview')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setDbConnected(Boolean(data.dbConnected));
        if (data.counts) {
          setCounts(data.counts);
        }
      })
      .catch(() => {
        if (active) setDbConnected(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Smartphones', value: counts?.phones ?? 0, href: '/admin/phones' },
    { label: 'Reviews', value: counts?.reviews ?? 0, href: '/admin/reviews' },
    { label: 'News Articles', value: counts?.news ?? 0, href: '/admin/news' },
    { label: 'Brands', value: counts?.brands ?? 0, href: '/admin/brands' },
    {
      label: 'Categories & Tags',
      value: (counts?.categories ?? 0) + (counts?.tags ?? 0),
      href: '/admin/taxonomy',
    },
    { label: 'Media Assets', value: counts?.media ?? 0, href: '/admin/media' },
    { label: 'Registered Users', value: counts?.users ?? 0, href: '/admin/users' },
    {
      label: 'Pending Comments',
      value: counts?.pendingComments ?? 0,
      href: '/admin/comments',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E4E4E7] pb-5 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#09090B]">
            Admin Overview
          </h1>
          <p className="text-sm text-[#52525B] mt-1">
            Manage smartphones, multi-variant pricing, editorial coverage, taxonomy, media, and
            community moderation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/phones"
            className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF]"
          >
            Manage Smartphones
          </Link>
          <Link
            href="/admin/reviews"
            className="px-4 py-2 text-xs font-medium bg-white border border-[#E4E4E7] text-[#09090B] rounded-lg hover:border-[#09090B]"
          >
            Write Review
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white border border-[#E4E4E7] rounded-xl p-5 hover:border-[#1D4ED8] transition-colors"
          >
            <span className="text-xs font-medium text-[#52525B] block">{card.label}</span>
            {loading ? (
              <span
                aria-label={`Loading ${card.label}`}
                className="mt-2.5 block h-8 w-14 rounded bg-[#F4F4F5] animate-pulse"
              />
            ) : (
              <span className="tabular-spec text-3xl font-semibold text-[#09090B] mt-2 block">
                {dbConnected && counts ? card.value : '—'}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
