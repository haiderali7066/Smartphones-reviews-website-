export type PublishStatus = 'published' | 'draft';

export type VariantAvailability =
  | 'in_stock'
  | 'out_of_stock'
  | 'preorder'
  | 'discontinued';

export interface SmartphoneVariantPrice {
  _id?: string;
  market: string;
  currency: string;
  amount: number;
  url?: string;
  lastUpdated: string;
}

export interface SmartphoneVariant {
  _id?: string;
  sku?: string;
  ram: string;
  storage: string;
  color?: string;
  availability: VariantAvailability;
  prices: SmartphoneVariantPrice[];
  updatedAt?: string;
}

export interface SmartphoneColorOption {
  name: string;
  hex?: string;
  imageUrl?: string;
}

export interface SmartphoneSpecs {
  network?: {
    technology?: string;
    bands2g?: string;
    bands3g?: string;
    bands4g?: string;
    bands5g?: string;
    speed?: string;
  };
  launch?: {
    announced?: string;
    released?: string;
  };
  body?: {
    dimensions?: string;
    weight?: string;
    build?: string;
    sim?: string;
    protection?: string;
  };
  display?: {
    type?: string;
    size?: string;
    resolution?: string;
    refreshRate?: string;
    brightness?: string;
    protection?: string;
  };
  platform?: {
    os?: string;
    chipset?: string;
    cpu?: string;
    gpu?: string;
  };
  memory?: {
    cardSlot?: string;
    internalSummary?: string;
    storageType?: string;
  };
  mainCamera?: {
    modules?: string;
    features?: string;
    video?: string;
  };
  selfieCamera?: {
    modules?: string;
    features?: string;
    video?: string;
  };
  sound?: {
    loudspeaker?: string;
    jack35mm?: string;
  };
  comms?: {
    wlan?: string;
    bluetooth?: string;
    positioning?: string;
    nfc?: string;
    usb?: string;
  };
  features?: {
    sensors?: string;
    extra?: string;
  };
  battery?: {
    type?: string;
    capacityMah?: number;
    charging?: string;
  };
  misc?: {
    models?: string;
    sar?: string;
  };
}

export interface BrandDTO {
  _id: string;
  name: string;
  slug: string;
  country?: string;
  description?: string;
  logoUrl?: string;
  logoPublicId?: string;
  featured?: boolean;
  phoneCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SmartphoneDTO {
  _id: string;
  name: string;
  slug: string;
  brandId: string;
  brandName?: string;
  brandSlug?: string;
  releaseYear: number;
  releasedAt?: string;
  announcementSummary?: string;
  availabilityStatus: 'available' | 'upcoming' | 'rumored' | 'discontinued';
  thumbnailUrl: string;
  thumbnailPublicId?: string;
  gallery: Array<{ url: string; publicId?: string; caption?: string }>;
  ramOptions: string[];
  storageOptions: string[];
  colorOptions: SmartphoneColorOption[];
  variants: SmartphoneVariant[];
  specs: SmartphoneSpecs;
  highlights: {
    display?: string;
    chipset?: string;
    camera?: string;
    battery?: string;
  };
  featured?: boolean;
  status: PublishStatus;
  viewCount?: number;
  compareCount?: number;
  isPreviewSample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  scope: 'review' | 'news' | 'both';
  reviewCount?: number;
  newsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TagDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewScores {
  display: number;
  performance: number;
  camera: number;
  battery: number;
  design: number;
  software: number;
}

export interface ReviewSection {
  heading: string;
  content: string;
}

export interface ReviewDTO {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  smartphoneId?: string;
  smartphoneName?: string;
  smartphoneSlug?: string;
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  tagIds: string[];
  tags?: Array<{ _id: string; name: string; slug: string }>;
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId?: string;
  gallery?: Array<{ url: string; publicId?: string; caption?: string }>;
  excerpt: string;
  sections: ReviewSection[];
  scores: ReviewScores;
  overallScore: number;
  pros: string[];
  cons: string[];
  verdict: string;
  featured?: boolean;
  status: PublishStatus;
  publishedAt?: string;
  isPreviewSample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsArticleDTO {
  _id: string;
  title: string;
  slug: string;
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  tagIds: string[];
  tags?: Array<{ _id: string; name: string; slug: string }>;
  linkedPhoneIds: string[];
  linkedPhones?: Array<{ _id: string; name: string; slug: string }>;
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId?: string;
  excerpt: string;
  body: string;
  featured?: boolean;
  status: PublishStatus;
  publishedAt?: string;
  isPreviewSample?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MediaReferenceInfo {
  model: 'Smartphone' | 'Review' | 'NewsArticle' | 'Brand';
  id: string;
  title: string;
  slug?: string;
}

export interface MediaAssetDTO {
  _id: string;
  publicId: string;
  secureUrl: string;
  filename: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  alt?: string;
  references?: MediaReferenceInfo[];
  createdAt?: string;
}

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  role: 'reader' | 'contributor';
  status: 'active' | 'suspended' | 'banned';
  lastLoginAt?: string;
  createdAt?: string;
}

export interface CommentDTO {
  _id: string;
  targetType: 'review' | 'news' | 'phone';
  targetId: string;
  targetTitle?: string;
  targetSlug?: string;
  userId?: string;
  authorName: string;
  authorEmail?: string;
  body: string;
  status: 'pending' | 'approved' | 'rejected' | 'spam';
  createdAt?: string;
}

export interface SiteSettingsDTO {
  siteTitle: string;
  tagline: string;
  featuredPhoneSlug?: string;
  featuredReviewSlug?: string;
  publicRegistrationEnabled: boolean;
  commentsEnabled: boolean;
  requireCommentModeration: boolean;
}

export interface DataMeta {
  source: 'mongodb' | 'preview';
  dbConfigured: boolean;
  dbConnected: boolean;
  cloudinaryConfigured: boolean;
  message?: string;
}
