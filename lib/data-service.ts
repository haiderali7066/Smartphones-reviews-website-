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
import { getCachedOrFetch } from './public-cache';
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
  return getCachedOrFetch(
    'meta:status',
    async () => {
      const configured = isMongoConfigured();
      const attempt = await tryConnectDB();
      const meta: DataMeta = {
        source: attempt.ok ? 'mongodb' : 'preview',
        dbConfigured: configured,
        dbConnected: attempt.ok,
        cloudinaryConfigured: isCloudinaryConfigured(),
        ...(attempt.ok ? {} : { message: attempt.error }),
      };
      return { value: meta, cacheable: attempt.ok };
    },
    10_000
  );
}

export async function getSiteSettings(): Promise<{
  settings: SiteSettingsDTO;
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:settings', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { settings: PREVIEW_SETTINGS, meta }, cacheable: false };
    }

    const doc = await SiteSettings.findOne({ key: 'global' }).lean();
    if (!doc) {
      return { value: { settings: PREVIEW_SETTINGS, meta }, cacheable: true };
    }

    return {
      value: {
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
      },
      cacheable: true,
    };
  });
}

export async function getPublishedBrands(): Promise<{
  brands: BrandDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:brands', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { brands: PREVIEW_BRANDS, meta }, cacheable: false };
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

    return { value: { brands, meta }, cacheable: true };
  });
}

export async function getPublicCategories(): Promise<{
  categories: CategoryDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:categories', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { categories: PREVIEW_CATEGORIES, meta }, cacheable: false };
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

    return { value: { categories, meta }, cacheable: true };
  });
}

export async function getPublicTags(): Promise<{
  tags: TagDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:tags', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { tags: PREVIEW_TAGS, meta }, cacheable: false };
    }

    const tagsRaw = await Tag.find().sort({ name: 1 }).lean();
    return { value: { tags: serializeDoc<TagDTO[]>(tagsRaw), meta }, cacheable: true };
  });
}

function mapPhoneDoc(p: Record<string, unknown>): SmartphoneDTO {
  const brandObj =
    p.brandId && typeof p.brandId === 'object' && 'name' in p.brandId
      ? (p.brandId as { _id: unknown; name: string; slug: string })
      : null;
  const base = serializeDoc<SmartphoneDTO>(p);
  return {
    ...base,
    brandId: brandObj ? String(brandObj._id) : String(p.brandId),
    brandName: brandObj?.name || 'Unknown Brand',
    brandSlug: brandObj?.slug || '',
    isPreviewSample: false,
  };
}

export async function getPublishedPhones(): Promise<{
  phones: SmartphoneDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:phones:all', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { phones: PREVIEW_PHONES, meta }, cacheable: false };
    }

    const phonesRaw = await Smartphone.find({ status: 'published' })
      .populate('brandId', 'name slug')
      .sort({ featured: -1, releaseYear: -1, createdAt: -1 })
      .lean();

    const phones: SmartphoneDTO[] = phonesRaw.map((p) =>
      mapPhoneDoc(p as unknown as Record<string, unknown>)
    );

    return { value: { phones, meta }, cacheable: true };
  });
}

/**
 * Lightweight phone catalog projection for home cards, directory, and compare picker.
 * Omits deeply nested sub-specs while keeping card & price metadata intact.
 */
export async function getPublishedPhoneCards(): Promise<{
  phones: SmartphoneDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:phones:cards', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { phones: PREVIEW_PHONES, meta }, cacheable: false };
    }

    const phonesRaw = await Smartphone.find({ status: 'published' })
      .select(
        'name slug brandId releaseYear releasedAt announcementSummary thumbnailUrl ramOptions storageOptions colorOptions variants.ram variants.storage variants.prices highlights specs.display.size specs.display.type specs.platform.chipset specs.battery.capacityMah specs.launch.released featured status viewCount compareCount createdAt'
      )
      .populate('brandId', 'name slug')
      .sort({ featured: -1, releaseYear: -1, createdAt: -1 })
      .lean();

    const phones: SmartphoneDTO[] = phonesRaw.map((p) =>
      mapPhoneDoc(p as unknown as Record<string, unknown>)
    );

    return { value: { phones, meta }, cacheable: true };
  });
}

export async function getPhoneBySlug(slug: string): Promise<{
  phone: SmartphoneDTO | null;
  meta: DataMeta;
}> {
  return getCachedOrFetch(`public:phone:${slug}`, async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      const found = PREVIEW_PHONES.find((p) => p.slug === slug) || null;
      return { value: { phone: found, meta }, cacheable: false };
    }

    const p = await Smartphone.findOne({ slug, status: 'published' })
      .populate('brandId', 'name slug')
      .lean();
    if (!p) return { value: { phone: null, meta }, cacheable: true };

    return {
      value: {
        phone: mapPhoneDoc(p as unknown as Record<string, unknown>),
        meta,
      },
      cacheable: true,
    };
  });
}

export async function getPhonesBySlugs(slugs: string[]): Promise<{
  phones: SmartphoneDTO[];
  meta: DataMeta;
}> {
  const cleanSlugs = slugs.slice(0, 3).filter(Boolean);
  const key = `public:phones:slugs:${cleanSlugs.join(',')}`;
  return getCachedOrFetch(key, async () => {
    const meta = await getDataMeta();
    if (cleanSlugs.length === 0) {
      return { value: { phones: [], meta }, cacheable: false };
    }

    if (!meta.dbConnected) {
      const map = new Map(PREVIEW_PHONES.map((p) => [p.slug, p]));
      return {
        value: {
          phones: cleanSlugs.map((s) => map.get(s)).filter((x): x is SmartphoneDTO => Boolean(x)),
          meta,
        },
        cacheable: false,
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
      const dto = mapPhoneDoc(p as unknown as Record<string, unknown>);
      map.set(dto.slug, dto);
    }

    return {
      value: {
        phones: cleanSlugs.map((s) => map.get(s)).filter((x): x is SmartphoneDTO => Boolean(x)),
        meta,
      },
      cacheable: true,
    };
  });
}

function mapReviewDoc(r: Record<string, unknown>): ReviewDTO {
  const phoneObj =
    r.smartphoneId && typeof r.smartphoneId === 'object' && 'name' in r.smartphoneId
      ? (r.smartphoneId as { _id: unknown; name: string; slug: string })
      : null;
  const catObj =
    r.categoryId && typeof r.categoryId === 'object' && 'name' in r.categoryId
      ? (r.categoryId as { _id: unknown; name: string; slug: string })
      : null;
  const tagsArr = Array.isArray(r.tagIds)
    ? (r.tagIds as Array<{ _id: unknown; name: string; slug: string }>).filter(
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
}

export async function getPublishedReviews(): Promise<{
  reviews: ReviewDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:reviews:list', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { reviews: PREVIEW_REVIEWS, meta }, cacheable: false };
    }

    const docs = await Review.find({ status: 'published' })
      .select('-sections')
      .populate('smartphoneId', 'name slug')
      .populate('categoryId', 'name slug')
      .populate('tagIds', 'name slug')
      .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
      .lean();

    const reviews = docs.map((r) => mapReviewDoc(r as unknown as Record<string, unknown>));
    return { value: { reviews, meta }, cacheable: true };
  });
}

export async function getReviewBySlug(slug: string): Promise<{
  review: ReviewDTO | null;
  meta: DataMeta;
}> {
  return getCachedOrFetch(`public:review:${slug}`, async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return {
        value: { review: PREVIEW_REVIEWS.find((r) => r.slug === slug) || null, meta },
        cacheable: false,
      };
    }

    const doc = await Review.findOne({ slug, status: 'published' })
      .populate('smartphoneId', 'name slug')
      .populate('categoryId', 'name slug')
      .populate('tagIds', 'name slug')
      .lean();

    if (!doc) return { value: { review: null, meta }, cacheable: true };
    return {
      value: { review: mapReviewDoc(doc as unknown as Record<string, unknown>), meta },
      cacheable: true,
    };
  });
}

function mapNewsDoc(n: Record<string, unknown>): NewsArticleDTO {
  const catObj =
    n.categoryId && typeof n.categoryId === 'object' && 'name' in n.categoryId
      ? (n.categoryId as { _id: unknown; name: string; slug: string })
      : null;
  const tagsArr = Array.isArray(n.tagIds)
    ? (n.tagIds as Array<{ _id: unknown; name: string; slug: string }>).filter(
        (t) => t && typeof t === 'object' && 'name' in t
      )
    : [];
  const phonesArr = Array.isArray(n.linkedPhoneIds)
    ? (n.linkedPhoneIds as Array<{ _id: unknown; name: string; slug: string }>).filter(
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
}

export async function getPublishedNews(): Promise<{
  articles: NewsArticleDTO[];
  meta: DataMeta;
}> {
  return getCachedOrFetch('public:news:list', async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return { value: { articles: PREVIEW_NEWS, meta }, cacheable: false };
    }

    const docs = await NewsArticle.find({ status: 'published' })
      .select('-body')
      .populate('categoryId', 'name slug')
      .populate('tagIds', 'name slug')
      .populate('linkedPhoneIds', 'name slug')
      .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
      .lean();

    const articles = docs.map((n) => mapNewsDoc(n as unknown as Record<string, unknown>));
    return { value: { articles, meta }, cacheable: true };
  });
}

export async function getNewsBySlug(slug: string): Promise<{
  article: NewsArticleDTO | null;
  meta: DataMeta;
}> {
  return getCachedOrFetch(`public:news-item:${slug}`, async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) {
      return {
        value: { article: PREVIEW_NEWS.find((a) => a.slug === slug) || null, meta },
        cacheable: false,
      };
    }

    const doc = await NewsArticle.findOne({ slug, status: 'published' })
      .populate('categoryId', 'name slug')
      .populate('tagIds', 'name slug')
      .populate('linkedPhoneIds', 'name slug')
      .lean();

    if (!doc) return { value: { article: null, meta }, cacheable: true };
    return {
      value: { article: mapNewsDoc(doc as unknown as Record<string, unknown>), meta },
      cacheable: true,
    };
  });
}

export async function getApprovedComments(
  targetType: 'review' | 'news' | 'phone',
  targetId: string
): Promise<CommentDTO[]> {
  return getCachedOrFetch(`public:comments:${targetType}:${targetId}`, async () => {
    const meta = await getDataMeta();
    if (!meta.dbConnected) return { value: [], cacheable: false };

    const rows = await Comment.find({
      targetType,
      targetId,
      status: 'approved',
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return { value: serializeDoc<CommentDTO[]>(rows), cacheable: true };
  });
}

export async function getTrendingHeadline(): Promise<{
  title: string;
  href: string;
} | null> {
  return getCachedOrFetch('public:trending', async () => {
    try {
      const meta = await getDataMeta();
      if (!meta.dbConnected) {
        if (PREVIEW_REVIEWS[0]) {
          return {
            value: {
              title: PREVIEW_REVIEWS[0].title,
              href: `/reviews/${PREVIEW_REVIEWS[0].slug}`,
            },
            cacheable: false,
          };
        }
        if (PREVIEW_NEWS[0]) {
          return {
            value: {
              title: PREVIEW_NEWS[0].title,
              href: `/news/${PREVIEW_NEWS[0].slug}`,
            },
            cacheable: false,
          };
        }
        if (PREVIEW_PHONES[0]) {
          return {
            value: {
              title: PREVIEW_PHONES[0].name,
              href: `/phones/${PREVIEW_PHONES[0].slug}`,
            },
            cacheable: false,
          };
        }
        return { value: null, cacheable: false };
      }

      const [topReview, topArticle, topPhone] = await Promise.all([
        Review.findOne({ status: 'published' })
          .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
          .select('title slug')
          .lean(),
        NewsArticle.findOne({ status: 'published' })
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
          value: {
            title: topReview.title,
            href: `/reviews/${topReview.slug}`,
          },
          cacheable: true,
        };
      }
      if (topArticle) {
        return {
          value: {
            title: topArticle.title,
            href: `/news/${topArticle.slug}`,
          },
          cacheable: true,
        };
      }
      if (topPhone) {
        return {
          value: {
            title: `${topPhone.name} Full Specifications & Variant Pricing`,
            href: `/phones/${topPhone.slug}`,
          },
          cacheable: true,
        };
      }
      return { value: null, cacheable: true };
    } catch {
      return { value: null, cacheable: false };
    }
  });
}
