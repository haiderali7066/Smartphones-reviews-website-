import mongoose, { Schema, type Model, type Types } from 'mongoose';
import type { SmartphoneSpecs, VariantAvailability } from '@/lib/types';

export interface IVariantPrice {
  _id?: Types.ObjectId;
  market: string;
  currency: string;
  amount: number;
  url?: string;
  lastUpdated: Date;
}

export interface ISmartphoneVariant {
  _id?: Types.ObjectId;
  sku?: string;
  ram: string;
  storage: string;
  color?: string;
  availability: VariantAvailability;
  prices: IVariantPrice[];
  updatedAt: Date;
}

export interface ISmartphone {
  name: string;
  slug: string;
  brandId: Types.ObjectId;
  releaseYear: number;
  releasedAt?: string;
  announcementSummary?: string;
  availabilityStatus: 'available' | 'upcoming' | 'rumored' | 'discontinued';
  thumbnailUrl: string;
  thumbnailPublicId?: string;
  gallery: Array<{ url: string; publicId?: string; caption?: string }>;
  ramOptions: string[];
  storageOptions: string[];
  colorOptions: Array<{ name: string; hex?: string; imageUrl?: string }>;
  variants: ISmartphoneVariant[];
  specs: SmartphoneSpecs;
  highlights: {
    display?: string;
    chipset?: string;
    camera?: string;
    battery?: string;
  };
  featured: boolean;
  status: 'published' | 'draft';
  viewCount: number;
  compareCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const VariantPriceSchema = new Schema<IVariantPrice>(
  {
    market: { type: String, required: true, trim: true },
    currency: { type: String, required: true, trim: true, uppercase: true },
    amount: { type: Number, required: true, min: 0 },
    url: { type: String, trim: true, default: '' },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: true }
);

const VariantSchema = new Schema<ISmartphoneVariant>(
  {
    sku: { type: String, trim: true, default: '' },
    ram: { type: String, required: true, trim: true },
    storage: { type: String, required: true, trim: true },
    color: { type: String, trim: true, default: '' },
    availability: {
      type: String,
      enum: ['in_stock', 'out_of_stock', 'preorder', 'discontinued'],
      default: 'in_stock',
    },
    prices: { type: [VariantPriceSchema], default: [] },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const SmartphoneSchema = new Schema<ISmartphone>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    releaseYear: { type: Number, required: true, default: 2026 },
    releasedAt: { type: String, trim: true, default: '' },
    announcementSummary: { type: String, trim: true, default: '' },
    availabilityStatus: {
      type: String,
      enum: ['available', 'upcoming', 'rumored', 'discontinued'],
      default: 'available',
    },
    thumbnailUrl: { type: String, trim: true, default: '' },
    thumbnailPublicId: { type: String, trim: true, default: '' },
    gallery: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, default: '' },
          caption: { type: String, default: '' },
        },
      ],
      default: [],
    },
    ramOptions: { type: [String], default: [] },
    storageOptions: { type: [String], default: [] },
    colorOptions: {
      type: [
        {
          name: { type: String, required: true },
          hex: { type: String, default: '' },
          imageUrl: { type: String, default: '' },
        },
      ],
      default: [],
    },
    variants: { type: [VariantSchema], default: [] },
    specs: { type: Schema.Types.Mixed, default: {} },
    highlights: {
      display: { type: String, default: '' },
      chipset: { type: String, default: '' },
      camera: { type: String, default: '' },
      battery: { type: String, default: '' },
    },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    viewCount: { type: Number, default: 0 },
    compareCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Smartphone: Model<ISmartphone> =
  mongoose.models.Smartphone || mongoose.model<ISmartphone>('Smartphone', SmartphoneSchema);
