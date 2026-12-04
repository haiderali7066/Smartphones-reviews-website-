import mongoose, { Schema, type Model, type Types } from 'mongoose';
import type { ReviewScores, ReviewSection } from '@/lib/types';

export interface IReview {
  title: string;
  slug: string;
  subtitle?: string;
  smartphoneId?: Types.ObjectId;
  categoryId?: Types.ObjectId;
  tagIds: Types.ObjectId[];
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId?: string;
  gallery: Array<{ url: string; publicId?: string; caption?: string }>;
  excerpt: string;
  sections: ReviewSection[];
  scores: ReviewScores;
  overallScore: number;
  pros: string[];
  cons: string[];
  verdict: string;
  featured: boolean;
  status: 'published' | 'draft';
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    subtitle: { type: String, trim: true, default: '' },
    smartphoneId: { type: Schema.Types.ObjectId, ref: 'Smartphone', index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    tagIds: [{ type: Schema.Types.ObjectId, ref: 'Tag', index: true }],
    authorName: { type: String, required: true, trim: true, default: 'NEXARENA Lab' },
    readTimeMinutes: { type: Number, default: 8, min: 1 },
    coverImageUrl: { type: String, required: true, trim: true },
    coverImagePublicId: { type: String, trim: true, default: '' },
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
    excerpt: { type: String, required: true, trim: true },
    sections: {
      type: [
        {
          heading: { type: String, required: true },
          content: { type: String, required: true },
        },
      ],
      default: [],
    },
    scores: {
      display: { type: Number, default: 8.5, min: 1, max: 10 },
      performance: { type: Number, default: 8.5, min: 1, max: 10 },
      camera: { type: Number, default: 8.5, min: 1, max: 10 },
      battery: { type: Number, default: 8.5, min: 1, max: 10 },
      design: { type: Number, default: 8.5, min: 1, max: 10 },
      software: { type: Number, default: 8.5, min: 1, max: 10 },
    },
    overallScore: { type: Number, default: 8.5, min: 1, max: 10 },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
    verdict: { type: String, required: true, trim: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
