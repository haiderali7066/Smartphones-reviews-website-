import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { NewsArticleDTO } from '@/lib/types';

export function NewsCard({ article }: { article: NewsArticleDTO }) {
  const dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent';

  return (
    <article className="group bg-white border border-[#E4E4E7] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link href={`/news/${article.slug}`} className="block bg-[#F4F4F5] aspect-[16/10] overflow-hidden">
        <SafeImage
          src={article.coverImageUrl}
          alt={article.title}
          fallbackLabel={article.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] mb-2">
            <span>{article.categoryName || 'News'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{dateStr}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{article.readTimeMinutes} min</span>
          </div>

          <Link href={`/news/${article.slug}`}>
            <h3 className="font-editorial text-lg font-semibold text-[#09090B] group-hover:text-[#1D4ED8] transition-colors leading-snug headline-balance">
              {article.title}
            </h3>
          </Link>

          <p className="mt-2 text-sm text-[#52525B] leading-relaxed line-clamp-3">
            {article.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F4F4F5] flex items-center justify-between gap-3 text-xs text-[#52525B]">
          <span>{article.authorName}</span>
          <Link
            href={`/news/${article.slug}`}
            className="font-medium text-[#09090B] group-hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            Read Dispatch →
          </Link>
        </div>
      </div>
    </article>
  );
}
