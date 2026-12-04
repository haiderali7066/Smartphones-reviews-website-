import mongoose, { Schema, type Model, type Types } from 'mongoose';

export interface IComment {
  targetType: 'review' | 'news' | 'phone';
  targetId: string;
  targetTitle?: string;
  targetSlug?: string;
  userId?: Types.ObjectId;
  authorName: string;
  authorEmail?: string;
  body: string;
  status: 'pending' | 'approved' | 'rejected' | 'spam';
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    targetType: {
      type: String,
      enum: ['review', 'news', 'phone'],
      required: true,
      index: true,
    },
    targetId: { type: String, required: true, index: true },
    targetTitle: { type: String, trim: true, default: '' },
    targetSlug: { type: String, trim: true, default: '' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, trim: true, lowercase: true, default: '' },
    body: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'spam'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

export const Comment: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
