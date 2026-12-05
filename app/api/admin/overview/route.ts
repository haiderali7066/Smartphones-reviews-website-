import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { tryConnectDB } from '@/lib/mongodb';
import { Brand } from '@/models/Brand';
import { Category } from '@/models/Category';
import { Comment } from '@/models/Comment';
import { MediaAsset } from '@/models/MediaAsset';
import { NewsArticle } from '@/models/NewsArticle';
import { Review } from '@/models/Review';
import { Smartphone } from '@/models/Smartphone';
import { Tag } from '@/models/Tag';
import { User } from '@/models/User';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const cloudinaryConfigured = isCloudinaryConfigured();
  const db = await tryConnectDB();

  if (!db.ok) {
    return NextResponse.json({
      dbConnected: false,
      dbError: db.error || 'MongoDB is not connected.',
      cloudinaryConfigured,
      counts: null,
    });
  }

  const [
    phones,
    reviews,
    news,
    brands,
    categories,
    tags,
    media,
    users,
    pendingComments,
  ] = await Promise.all([
    Smartphone.countDocuments(),
    Review.countDocuments(),
    NewsArticle.countDocuments(),
    Brand.countDocuments(),
    Category.countDocuments(),
    Tag.countDocuments(),
    MediaAsset.countDocuments(),
    User.countDocuments(),
    Comment.countDocuments({ status: 'pending' }),
  ]);

  return NextResponse.json({
    dbConnected: true,
    cloudinaryConfigured,
    counts: {
      phones,
      reviews,
      news,
      brands,
      categories,
      tags,
      media,
      users,
      pendingComments,
    },
  });
}
