'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CategoryDTO, NewsArticleDTO, ReviewDTO, TagDTO } from '@/lib/types';
import { NewsCard } from './NewsCard';
import { ReviewCard } from './ReviewCard';

interface EditorialFilterFeedProps {
  mode: 'reviews' | 'news';
  reviews?: ReviewDTO[];
  articles?: NewsArticleDTO[];
  categories: CategoryDTO[];
  tags: TagDTO[];
}

export function EditorialFilterFeed({
  mode,
  reviews = [],
  articles = [],
  categories,
  tags,
}: EditorialFilterFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');

  const relevantCategories = useMemo(
    () =>
      categories.filter((c) =>
        mode === 'reviews'
          ? c.scope === 'review' || c.scope === 'both'
          : c.scope === 'news' || c.scope === 'both'
      ),
    [categories, mode]
  );

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (selectedCategory !== 'all' && r.categorySlug !== selectedCategory) return false;
      if (
        selectedTag !== 'all' &&
        !(r.tags || []).some((t) => t.slug === selectedTag)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, selectedCategory, selectedTag]);

  const filteredNews = useMemo(() => {
    return articles.filter((a) => {
      if (selectedCategory !== 'all' && a.categorySlug !== selectedCategory) return false;
      if (
        selectedTag !== 'all' &&
        !(a.tags || []).some((t) => t.slug === selectedTag)
      ) {
        return false;
      }
      return true;
    });
  }, [articles, selectedCategory, selectedTag]);

  const count = mode === 'reviews' ? filteredReviews.length : filteredNews.length;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#52525B] mr-2">Category:</span>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#09090B] text-white'
                : 'bg-[#F4F4F5] text-[#3F3F46] hover:text-[#09090B]'
            }`}
          >
            All
          </button>
          {relevantCategories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.slug
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#F4F4F5] text-[#3F3F46] hover:text-[#09090B]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F4F4F5]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#52525B] mr-1">Tag:</span>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                aria-label="Filter by tag"
                className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg text-[#09090B]"
              >
                <option value="all">All Tags</option>
                {tags.map((t) => (
                  <option key={t._id} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>

              {selectedTag !== 'all' && (
                <Link
                  href={`/tags/${selectedTag}`}
                  className="text-xs text-[#1D4ED8] hover:underline font-medium"
                >
                  Open Tag Archive →
                </Link>
              )}
            </div>

            <span className="text-xs text-[#52525B] tabular-spec">
              {count} {count === 1 ? 'entry' : 'entries'}
            </span>
          </div>
        )}
      </div>

      {count === 0 ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-12 text-center">
          <h3 className="font-editorial text-xl font-semibold text-[#09090B]">
            No articles match this filter
          </h3>
          <p className="text-sm text-[#52525B] mt-2">
            Reset category or tag filters to browse all published coverage.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedTag('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : mode === 'reviews' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <ReviewCard key={review._id} review={review} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((article) => (
            <NewsCard key={article._id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
