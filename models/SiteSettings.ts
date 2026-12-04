import mongoose, { Schema, type Model } from 'mongoose';

export interface ISiteSettings {
  key: string;
  siteTitle: string;
  tagline: string;
  featuredPhoneSlug?: string;
  featuredReviewSlug?: string;
  publicRegistrationEnabled: boolean;
  commentsEnabled: boolean;
  requireCommentModeration: boolean;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    siteTitle: { type: String, default: 'NEXARENA' },
    tagline: {
      type: String,
      default: 'Independent smartphone reviews, mobile silicon news, and laboratory specifications.',
    },
    featuredPhoneSlug: { type: String, default: '' },
    featuredReviewSlug: { type: String, default: '' },
    publicRegistrationEnabled: { type: Boolean, default: false },
    commentsEnabled: { type: Boolean, default: false },
    requireCommentModeration: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
