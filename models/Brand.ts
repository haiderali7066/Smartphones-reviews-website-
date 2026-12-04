import mongoose, { Schema, type Model } from 'mongoose';

export interface IBrand {
  name: string;
  slug: string;
  country?: string;
  description?: string;
  logoUrl?: string;
  logoPublicId?: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BrandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    country: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    logoUrl: { type: String, trim: true, default: '' },
    logoPublicId: { type: String, trim: true, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Brand: Model<IBrand> =
  mongoose.models.Brand || mongoose.model<IBrand>('Brand', BrandSchema);
