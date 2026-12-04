import mongoose, { Schema, type Model, type Types } from 'mongoose';

export interface INewsArticle {
  title: string;
  slug: string;
  categoryId?: Types.ObjectId;
  tagIds: Types.ObjectId[];
  linkedPhoneIds: Types.ObjectId[];
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId?: string;
  excerpt: string;
  body: string;
  featured: boolean;
  status: 'published' | 'draft';
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NewsArticleSchema = new Schema<INewsArticle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    tagIds: [{ type: Schema.Types.ObjectId, ref: 'Tag', index: true }],
    linkedPhoneIds: [{ type: Schema.Types.ObjectId, ref: 'Smartphone' }],
    authorName: { type: String, required: true, trim: true, default: 'NEXARENA Desk' },
    readTimeMinutes: { type: Number, default: 4, min: 1 },
    coverImageUrl: { type: String, trim: true, default: '' },
    coverImagePublicId: { type: String, trim: true, default: '' },
    excerpt: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const NewsArticle: Model<INewsArticle> =
  mongoose.models.NewsArticle ||
  mongoose.model<INewsArticle>('NewsArticle', NewsArticleSchema);
