import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { isMongoConfigured, tryConnectDB } from '@/lib/mongodb';
import { AdminUser } from '@/models/AdminUser';

export async function GET() {
  const session = await getAdminSession();
  const envPasscodeConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const dbConfigured = isMongoConfigured();
  const dbAttempt = await tryConnectDB();

  let adminCount = 0;
  if (dbAttempt.ok) {
    adminCount = await AdminUser.countDocuments();
  }

  const setupRequired = !envPasscodeConfigured && dbAttempt.ok && adminCount === 0;

  return NextResponse.json({
    authenticated: Boolean(session),
    session: session
      ? { email: session.email, name: session.name, role: session.role }
      : null,
    setupRequired,
    envPasscodeConfigured,
    dbConfigured,
    dbConnected: dbAttempt.ok,
    dbError: dbAttempt.ok ? null : dbAttempt.error,
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
}
