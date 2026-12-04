import { Brand } from '@/models/Brand';
import { Category } from '@/models/Category';
import { Comment } from '@/models/Comment';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';
import { SiteSettings } from '@/models/SiteSettings';
import { Smartphone } from '@/models/Smartphone';
import { Tag } from '@/models/Tag';
import { isCloudinaryConfigured } from './cloudinary';
import { isMongoConfigured, tryConnectDB } from './mongodb';
import {
  PREVIEW_BRANDS,
  PREVIEW_CATEGORIES,
  PREVIEW_NEWS,
  PREVIEW_PHONES,
  PREVIEW_REVIEWS,
  PREVIEW_SETTINGS,
  PREVIEW_TAGS,
} from './preview-data';
import type {
  BrandDTO,
  CategoryDTO,
  CommentDTO,
  DataMeta,
  NewsArticleDTO,
  ReviewDTO,
  SiteSettingsDTO,
  SmartphoneDTO,
  TagDTO,
} from './types';

function serializeDoc<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function getDataMeta(): Promise<DataMeta> {
  const configured = isMongoConfigured();
  const attempt = await tryConnectDB();
  return {
    source: attempt.ok ? 'mongodb' : 'preview',
    dbConfigured: configured,
    dbConnected: attempt.ok,
    cloudinaryConfigured: isCloudinaryConfigured(),
    ...(attempt.ok ? {} : { message: attempt.error }),
  };
}

export async function getSiteSettings(): Promise<{
  settings: SiteSettingsDTO;
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { settings: PREVIEW_SETTINGS, meta };
  }

  const doc = await SiteSettings.findOne({ key: 'global' }).lean();
  if (!doc) {
    return { settings: PREVIEW_SETTINGS, meta };
  }

  return {
    settings: {
      siteTitle: doc.siteTitle || 'NEXARENA',
      tagline: doc.tagline || PREVIEW_SETTINGS.tagline,
      featuredPhoneSlug: doc.featuredPhoneSlug || '',
      featuredReviewSlug: doc.featuredReviewSlug || '',
      publicRegistrationEnabled: Boolean(doc.publicRegistrationEnabled),
      commentsEnabled: Boolean(doc.commentsEnabled),
      requireCommentModeration: doc.requireCommentModeration ?? true,
    },
    meta,
  };
}

export async function getPublishedBrands(): Promise<{
  brands: BrandDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { brands: PREVIEW_BRANDS, meta };
  }

  const [brandsRaw, counts] = await Promise.all([
    Brand.find().sort({ featured: -1, name: 1 }).lean(),
    Smartphone.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$brandId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of counts) {
    countMap.set(String(row._id), row.count);
  }

  const brands: BrandDTO[] = brandsRaw.map((b) => ({
    ...serializeDoc<BrandDTO>(b),
    phoneCount: countMap.get(String(b._id)) || 0,
  }));

  return { brands, meta };
}

export async function getPublicCategories(): Promise<{
  categories: CategoryDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { categories: PREVIEW_CATEGORIES, meta };
  }

  const [catsRaw, revCounts, newsCounts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Review.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]),
    NewsArticle.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]),
  ]);

  const revMap = new Map<string, number>();
  for (const r of revCounts) revMap.set(String(r._id), r.count);
  const newsMap = new Map<string, number>();
  for (const n of newsCounts) newsMap.set(String(n._id), n.count);

  const categories: CategoryDTO[] = catsRaw.map((c) => ({
    ...serializeDoc<CategoryDTO>(c),
    reviewCount: revMap.get(String(c._id)) || 0,
    newsCount: newsMap.get(String(c._id)) || 0,
  }));

  return { categories, meta };
}

export async function getPublicTags(): Promise<{
  tags: TagDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { tags: PREVIEW_TAGS, meta };
  }

  const tagsRaw = await Tag.find().sort({ name: 1 }).lean();
  return { tags: serializeDoc<TagDTO[]>(tagsRaw), meta };
}

export async function getPublishedPhones(): Promise<{
  phones: SmartphoneDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { phones: PREVIEW_PHONES, meta };
  }

  const phonesRaw = await Smartphone.find({ status: 'published' })
    .populate('brandId', 'name slug')
    .sort({ featured: -1, releaseYear: -1, createdAt: -1 })
    .lean();

  const phones: SmartphoneDTO[] = phonesRaw.map((p) => {
    const brandObj =
      p.brandId && typeof p.brandId === 'object' && 'name' in p.brandId
        ? (p.brandId as unknown as { _id: string; name: string; slug: string })
        : null;
    const base = serializeDoc<SmartphoneDTO>(p);
    return {
      ...base,
      brandId: brandObj ? String(brandObj._id) : String(p.brandId),
      brandName: brandObj?.name || 'Unknown Brand',
      brandSlug: brandObj?.slug || '',
      isPreviewSample: false,
    };
  });

  return { phones, meta };
}

export async function getPhoneBySlug(slug: string): Promise<{
  phone: SmartphoneDTO | null;
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    const found = PREVIEW_PHONES.find((p) => p.slug === slug) || null;
    return { phone: found, meta };
  }

  const p = await Smartphone.findOne({ slug, status: 'published' })
    .populate('brandId', 'name slug')
    .lean();
  if (!p) return { phone: null, meta };

  const brandObj =
    p.brandId && typeof p.brandId === 'object' && 'name' in p.brandId
      ? (p.brandId as unknown as { _id: string; name: string; slug: string })
      : null;

  const base = serializeDoc<SmartphoneDTO>(p);
  return {
    phone: {
      ...base,
      brandId: brandObj ? String(brandObj._id) : String(p.brandId),
      brandName: brandObj?.name || 'Unknown Brand',
      brandSlug: brandObj?.slug || '',
      isPreviewSample: false,
    },
    meta,
  };
}

export async function getPhonesBySlugs(slugs: string[]): Promise<{
  phones: SmartphoneDTO[];
  meta: DataMeta;
}> {
  const cleanSlugs = slugs.slice(0, 3).filter(Boolean);
  const meta = await getDataMeta();
  if (cleanSlugs.length === 0) return { phones: [], meta };

  if (!meta.dbConnected) {
    const map = new Map(PREVIEW_PHONES.map((p) => [p.slug, p]));
    return {
      phones: cleanSlugs.map((s) => map.get(s)).filter((x): x is SmartphoneDTO => Boolean(x)),
      meta,
    };
  }

  const docs = await Smartphone.find({
    slug: { $in: cleanSlugs },
    status: 'published',
  })
    .populate('brandId', 'name slug')
    .lean();

  const map = new Map<string, SmartphoneDTO>();
  for (const p of docs) {
    const brandObj =
      p.brandId && typeof p.brandId === 'object' && 'name' in p.brandId
        ? (p.brandId as unknown as { _id: string; name: string; slug: string })
        : null;
    const base = serializeDoc<SmartphoneDTO>(p);
    map.set(base.slug, {
      ...base,
      brandId: brandObj ? String(brandObj._id) : String(p.brandId),
      brandName: brandObj?.name || 'Unknown Brand',
      brandSlug: brandObj?.slug || '',
      isPreviewSample: false,
    });
  }

  return {
    phones: cleanSlugs.map((s) => map.get(s)).filter((x): x is SmartphoneDTO => Boolean(x)),
    meta,
  };
}

export async function getPublishedReviews(): Promise<{
  reviews: ReviewDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { reviews: PREVIEW_REVIEWS, meta };
  }

  const docs = await Review.find({ status: 'published' })
    .populate('smartphoneId', 'name slug')
    .populate('categoryId', 'name slug')
    .populate('tagIds', 'name slug')
    .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
    .lean();

  const reviews: ReviewDTO[] = docs.map((r) => {
    const phoneObj =
      r.smartphoneId && typeof r.smartphoneId === 'object' && 'name' in r.smartphoneId
        ? (r.smartphoneId as unknown as { _id: string; name: string; slug: string })
        : null;
    const catObj =
      r.categoryId && typeof r.categoryId === 'object' && 'name' in r.categoryId
        ? (r.categoryId as unknown as { _id: string; name: string; slug: string })
        : null;
    const tagsArr = Array.isArray(r.tagIds)
      ? (r.tagIds as unknown as Array<{ _id: string; name: string; slug: string }>).filter(
          (t) => t && typeof t === 'object' && 'name' in t
        )
      : [];

    const base = serializeDoc<ReviewDTO>(r);
    return {
      ...base,
      smartphoneId: phoneObj ? String(phoneObj._id) : r.smartphoneId ? String(r.smartphoneId) : undefined,
      smartphoneName: phoneObj?.name,
      smartphoneSlug: phoneObj?.slug,
      categoryId: catObj ? String(catObj._id) : r.categoryId ? String(r.categoryId) : undefined,
      categoryName: catObj?.name,
      categorySlug: catObj?.slug,
      tagIds: tagsArr.map((t) => String(t._id)),
      tags: tagsArr.map((t) => ({ _id: String(t._id), name: t.name, slug: t.slug })),
      isPreviewSample: false,
    };
  });

  return { reviews, meta };
}

export async function getReviewBySlug(slug: string): Promise<{
  review: ReviewDTO | null;
  meta: DataMeta;
}> {
  const { reviews, meta } = await getPublishedReviews();
  return { review: reviews.find((r) => r.slug === slug) || null, meta };
}

export async function getPublishedNews(): Promise<{
  articles: NewsArticleDTO[];
  meta: DataMeta;
}> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) {
    return { articles: PREVIEW_NEWS, meta };
  }

  const docs = await NewsArticle.find({ status: 'published' })
    .populate('categoryId', 'name slug')
    .populate('tagIds', 'name slug')
    .populate('linkedPhoneIds', 'name slug')
    .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
    .lean();

  const articles: NewsArticleDTO[] = docs.map((n) => {
    const catObj =
      n.categoryId && typeof n.categoryId === 'object' && 'name' in n.categoryId
        ? (n.categoryId as unknown as { _id: string; name: string; slug: string })
        : null;
    const tagsArr = Array.isArray(n.tagIds)
      ? (n.tagIds as unknown as Array<{ _id: string; name: string; slug: string }>).filter(
          (t) => t && typeof t === 'object' && 'name' in t
        )
      : [];
    const phonesArr = Array.isArray(n.linkedPhoneIds)
      ? (n.linkedPhoneIds as unknown as Array<{ _id: string; name: string; slug: string }>).filter(
          (p) => p && typeof p === 'object' && 'name' in p
        )
      : [];

    const base = serializeDoc<NewsArticleDTO>(n);
    return {
      ...base,
      categoryId: catObj ? String(catObj._id) : n.categoryId ? String(n.categoryId) : undefined,
      categoryName: catObj?.name,
      categorySlug: catObj?.slug,
      tagIds: tagsArr.map((t) => String(t._id)),
      tags: tagsArr.map((t) => ({ _id: String(t._id), name: t.name, slug: t.slug })),
      linkedPhoneIds: phonesArr.map((p) => String(p._id)),
      linkedPhones: phonesArr.map((p) => ({ _id: String(p._id), name: p.name, slug: p.slug })),
      isPreviewSample: false,
    };
  });

  return { articles, meta };
}

export async function getNewsBySlug(slug: string): Promise<{
  article: NewsArticleDTO | null;
  meta: DataMeta;
}> {
  const { articles, meta } = await getPublishedNews();
  return { article: articles.find((a) => a.slug === slug) || null, meta };
}

export async function getApprovedComments(
  targetType: 'review' | 'news' | 'phone',
  targetId: string
): Promise<CommentDTO[]> {
  const meta = await getDataMeta();
  if (!meta.dbConnected) return [];

  const rows = await Comment.find({
    targetType,
    targetId,
    status: 'approved',
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return serializeDoc<CommentDTO[]>(rows);
}

export async function getTrendingHeadline(): Promise<{
  title: string;
  href: string;
} | null> {
  try {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      if (PREVIEW_REVIEWS[0]) {
        return {
          title: PREVIEW_REVIEWS[0].title,
          href: `/reviews/${PREVIEW_REVIEWS[0].slug}`,
        };
      }
      if (PREVIEW_NEWS[0]) {
        return {
          title: PREVIEW_NEWS[0].title,
          href: `/news/${PREVIEW_NEWS[0].slug}`,
        };
      }
      if (PREVIEW_PHONES[0]) {
        return {
          title: PREVIEW_PHONES[0].name,
          href: `/phones/${PREVIEW_PHONES[0].slug}`,
        };
      }
      return null;
    }

    const [topArticle, topReview, topPhone] = await Promise.all([
      NewsArticle.findOne({ status: 'published' })
        .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
        .select('title slug')
        .lean(),
      Review.findOne({ status: 'published' })
        .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
        .select('title slug')
        .lean(),
      Smartphone.findOne({ status: 'published' })
        .sort({ featured: -1, viewCount: -1, releaseYear: -1 })
        .select('name slug')
        .lean(),
    ]);

    if (topReview) {
      return {
        title: topReview.title,
        href: `/reviews/${topReview.slug}`,
      };
    }
    if (topArticle) {
      return {
        title: topArticle.title,
        href: `/news/${topArticle.slug}`,
      };
    }
    if (topPhone) {
      return {
        title: `${topPhone.name} Full Specifications & Variant Pricing`,
        href: `/phones/${topPhone.slug}`,
      };
    }
    return null;
  } catch {
    return null;
  }
}
