import { Brand } from '@/models/Brand';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';
import { Smartphone } from '@/models/Smartphone';
import type { MediaReferenceInfo } from './types';

export async function findMediaReferences(
  publicId: string,
  secureUrl?: string
): Promise<MediaReferenceInfo[]> {
  const refs: MediaReferenceInfo[] = [];

  const urlMatch = secureUrl ? [{ secureUrl }] : [];
  const orPublicOrUrl = (publicField: string, urlField: string) => {
    const clauses: Record<string, unknown>[] = [{ [publicField]: publicId }];
    if (secureUrl) {
      clauses.push({ [urlField]: secureUrl });
    }
    return clauses;
  };

  const [phones, reviews, news, brands] = await Promise.all([
    Smartphone.find({
      $or: [
        ...orPublicOrUrl('thumbnailPublicId', 'thumbnailUrl'),
        { 'gallery.publicId': publicId },
        ...(urlMatch.length ? [{ 'gallery.url': secureUrl }] : []),
        ...(urlMatch.length ? [{ 'colorOptions.imageUrl': secureUrl }] : []),
      ],
    })
      .select('_id name slug')
      .lean(),
    Review.find({
      $or: [
        ...orPublicOrUrl('coverImagePublicId', 'coverImageUrl'),
        { 'gallery.publicId': publicId },
        ...(urlMatch.length ? [{ 'gallery.url': secureUrl }] : []),
      ],
    })
      .select('_id title slug')
      .lean(),
    NewsArticle.find({
      $or: orPublicOrUrl('coverImagePublicId', 'coverImageUrl'),
    })
      .select('_id title slug')
      .lean(),
    Brand.find({
      $or: orPublicOrUrl('logoPublicId', 'logoUrl'),
    })
      .select('_id name slug')
      .lean(),
  ]);

  for (const p of phones) {
    refs.push({
      model: 'Smartphone',
      id: String(p._id),
      title: p.name,
      slug: p.slug,
    });
  }
  for (const r of reviews) {
    refs.push({
      model: 'Review',
      id: String(r._id),
      title: r.title,
      slug: r.slug,
    });
  }
  for (const n of news) {
    refs.push({
      model: 'NewsArticle',
      id: String(n._id),
      title: n.title,
      slug: n.slug,
    });
  }
  for (const b of brands) {
    refs.push({
      model: 'Brand',
      id: String(b._id),
      title: b.name,
      slug: b.slug,
    });
  }

  return refs;
}
