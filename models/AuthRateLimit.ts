import mongoose, { Schema, type Model } from 'mongoose';

export interface IAuthRateLimit {
  key: string;
  count: number;
  windowStart: Date;
  blockedUntil?: Date | null;
  expiresAt: Date;
}

const AuthRateLimitSchema = new Schema<IAuthRateLimit>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    count: { type: Number, required: true, default: 0 },
    windowStart: { type: Date, required: true, default: () => new Date() },
    blockedUntil: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: false }
);

AuthRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AuthRateLimit: Model<IAuthRateLimit> =
  mongoose.models.AuthRateLimit ||
  mongoose.model<IAuthRateLimit>('AuthRateLimit', AuthRateLimitSchema);
