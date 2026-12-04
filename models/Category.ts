import mongoose, { Schema, type Model } from 'mongoose';

export interface ICategory {
  name: string;
  slug: string;
  description?: string;
  scope: 'review' | 'news' | 'both';
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    description: { type: String, trim: true, default: '' },
    scope: {
      type: String,
      enum: ['review', 'news', 'both'],
      default: 'both',
    },
  },
  { timestamps: true }
);

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);
