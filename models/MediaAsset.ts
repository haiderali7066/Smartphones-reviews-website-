import mongoose, { Schema, type Model } from 'mongoose';

export interface IMediaAsset {
  publicId: string;
  secureUrl: string;
  filename: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  alt?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    publicId: { type: String, required: true, unique: true, trim: true },
    secureUrl: { type: String, required: true, trim: true },
    filename: { type: String, required: true, trim: true },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    alt: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset || mongoose.model<IMediaAsset>('MediaAsset', MediaAssetSchema);
