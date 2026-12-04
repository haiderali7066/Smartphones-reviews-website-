import Link from 'next/link';
import { tryConnectDB } from '@/lib/mongodb';
import { Brand } from '@/models/Brand';
import { Category } from '@/models/Category';
import { Comment } from '@/models/Comment';
import { MediaAsset } from '@/models/MediaAsset';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';
import { Smartphone } from '@/models/Smartphone';
import { Tag } from '@/models/Tag';
import { User } from '@/models/User';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const db = await tryConnectDB();

  let counts = {
    phones: 0,
    reviews: 0,
    news: 0,
    brands: 0,
    categories: 0,
    tags: 0,
    media: 0,
    users: 0,
    pendingComments: 0,
  };

  if (db.ok) {
    const [
      phones,
      reviews,
      news,
      brands,
      categories,
      tags,
      media,
      users,
      pendingComments,
    ] = await Promise.all([
      Smartphone.countDocuments(),
      Review.countDocuments(),
      NewsArticle.countDocuments(),
      Brand.countDocuments(),
      Category.countDocuments(),
      Tag.countDocuments(),
      MediaAsset.countDocuments(),
      User.countDocuments(),
      Comment.countDocuments({ status: 'pending' }),
    ]);
    counts = {
      phones,
      reviews,
      news,
      brands,
      categories,
      tags,
      media,
      users,
      pendingComments,
    };
  }

  const cards = [
    { label: 'Smartphones', value: counts.phones, href: '/admin/phones' },
    { label: 'Reviews', value: counts.reviews, href: '/admin/reviews' },
    { label: 'News Articles', value: counts.news, href: '/admin/news' },
    { label: 'Brands', value: counts.brands, href: '/admin/brands' },
    {
      label: 'Categories & Tags',
      value: counts.categories + counts.tags,
      href: '/admin/taxonomy',
    },
    { label: 'Media Assets', value: counts.media, href: '/admin/media' },
    { label: 'Registered Users', value: counts.users, href: '/admin/users' },
    {
      label: 'Pending Comments',
      value: counts.pendingComments,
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
            <span className="tabular-spec text-3xl font-semibold text-[#09090B] mt-2 block">
              {db.ok ? card.value : '—'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
