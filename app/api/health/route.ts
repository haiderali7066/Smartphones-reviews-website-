import { NextResponse } from 'next/server';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { isMongoConfigured, tryConnectDB } from '@/lib/mongodb';

export async function GET() {
  const dbConfigured = isMongoConfigured();
  const dbAttempt = await tryConnectDB();
  const cloudinaryConfigured = isCloudinaryConfigured();

  return NextResponse.json({
    ok: dbAttempt.ok,
    dbConfigured,
    dbConnected: dbAttempt.ok,
    dbError: dbAttempt.ok ? null : dbAttempt.error,
    cloudinaryConfigured,
  });
}
