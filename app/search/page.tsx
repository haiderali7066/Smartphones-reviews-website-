'use client';

import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { NewsCard } from '@/components/editorial/NewsCard';
import { ReviewCard } from '@/components/editorial/ReviewCard';
import { PhoneCard } from '@/components/phones/PhoneCard';
import { SearchResultsSkeleton } from '@/components/ui/PublicSkeletons';
import type { NewsArticleDTO, ReviewDTO, SmartphoneDTO } from '@/lib/types';

function SearchClient() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialParam);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<{
    phones: SmartphoneDTO[];
    reviews: ReviewDTO[];
    articles: NewsArticleDTO[];
  }>({ phones: [], reviews: [], articles: [] });

  useEffect(() => {
    setQuery(initialParam);
  }, [initialParam]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((data) => {
          setResults({
            phones: data.phones || [],
            reviews: data.reviews || [],
            articles: data.articles || [],
          });
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const total =
    results.phones.length + results.reviews.length + results.articles.length;

  return (
    <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8">
      <div className="border-b border-[#E2E5EB] pb-6 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#111827]">
          Search NEXARENA
        </h1>
        <div className="relative max-w-2xl">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search smartphones, chipsets, reviews, or news..."
            aria-label="Global search"
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#E2E5EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0044CC]"
          />
        </div>
        <p className="text-xs text-[#4B5563] tabular-spec">
          {loading ? 'Searching index...' : `${total} matching entries`}
        </p>
      </div>

      {loading ? (
        <SearchResultsSkeleton />
      ) : total === 0 ? (
        <div className="bg-white border border-[#E2E5EB] rounded-lg p-12 text-center">
          <h2 className="text-xl font-semibold text-[#111827]">
            No matching results
          </h2>
          <p className="text-sm text-[#4B5563] mt-2">
            Try searching for another phone model, processor, or editorial keyword.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {results.phones.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-[#111827]">
                Smartphones ({results.phones.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {results.phones.map((p) => (
                  <PhoneCard key={p._id} phone={p} />
                ))}
              </div>
            </section>
          )}

          {results.reviews.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-[#111827]">
                Reviews ({results.reviews.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.reviews.map((r) => (
                  <ReviewCard key={r._id} review={r} />
                ))}
              </div>
            </section>
          )}

          {results.articles.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-[#111827]">
                News ({results.articles.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.articles.map((a) => (
                  <NewsCard key={a._id} article={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8">
          <div className="border-b border-[#E2E5EB] pb-6 space-y-4 animate-pulse">
            <div className="h-8 w-52 bg-[#E2E5EB] rounded" />
            <div className="h-11 max-w-2xl bg-white border border-[#E2E5EB] rounded-lg" />
          </div>
          <SearchResultsSkeleton />
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
