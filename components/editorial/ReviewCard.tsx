import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { ReviewDTO } from '@/lib/types';

export function ReviewCard({
  review,
  featured = false,
}: {
  review: ReviewDTO;
  featured?: boolean;
}) {
  return (
    <article
      className={`group bg-white border border-[#E4E4E7] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 ${
        featured ? 'md:grid md:grid-cols-12 md:items-stretch' : ''
      }`}
    >
      <Link
        href={`/reviews/${review.slug}`}
        className={`block bg-[#F4F4F5] overflow-hidden ${
          featured ? 'md:col-span-7 aspect-[16/10] md:aspect-auto' : 'aspect-[16/10]'
        }`}
      >
        <SafeImage
          src={review.coverImageUrl}
          alt={review.title}
          fallbackLabel={review.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div
        className={`p-5 sm:p-6 flex flex-col justify-between gap-4 ${
          featured ? 'md:col-span-5' : 'flex-1'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] mb-2">
            <span>{review.categoryName || 'Review'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec">{review.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-spec font-semibold text-[#1D4ED8]">
              {review.overallScore.toFixed(1)}/10
            </span>
          </div>

          <Link href={`/reviews/${review.slug}`}>
            <h3
              className={`font-editorial font-semibold text-[#09090B] group-hover:text-[#1D4ED8] transition-colors headline-balance ${
                featured ? 'text-2xl lg:text-3xl leading-tight' : 'text-lg leading-snug'
              }`}
            >
              {review.title}
            </h3>
          </Link>

          <p className="mt-2.5 text-sm text-[#52525B] leading-relaxed line-clamp-3">
            {review.excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F4F4F5] flex items-center justify-between gap-3 text-xs text-[#52525B]">
          <span>By {review.authorName}</span>
          <Link
            href={`/reviews/${review.slug}`}
            className="font-medium text-[#09090B] group-hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            Read Review →
          </Link>
        </div>
      </div>
    </article>
  );
}
