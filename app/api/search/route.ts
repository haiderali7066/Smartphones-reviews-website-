import { NextResponse } from 'next/server';
import {
  getPublishedBrands,
  getPublishedNews,
  getPublishedPhoneCards,
  getPublishedReviews,
} from '@/lib/data-service';
import { sanitizeString } from '@/lib/validators';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = sanitizeString(searchParams.get('q'), 120).toLowerCase();

  const [{ phones, meta }, { reviews }, { articles }, { brands }] = await Promise.all([
    getPublishedPhoneCards(),
    getPublishedReviews(),
    getPublishedNews(),
    getPublishedBrands(),
  ]);

  if (!q) {
    return NextResponse.json({
      phones: phones.slice(0, 8),
      reviews: reviews.slice(0, 6),
      articles: articles.slice(0, 6),
      brands,
      meta,
    });
  }

  return NextResponse.json({
    phones: phones.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brandName || '').toLowerCase().includes(q) ||
        (p.highlights?.chipset || '').toLowerCase().includes(q)
    ),
    reviews: reviews.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.excerpt.toLowerCase().includes(q) ||
        (r.smartphoneName || '').toLowerCase().includes(q)
    ),
    articles: articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q)
    ),
    brands: brands.filter((b) => b.name.toLowerCase().includes(q)),
    meta,
  });
}
