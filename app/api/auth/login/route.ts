import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  ADMIN_SESSION_COOKIE,
  attachSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySameOrigin,
} from '@/lib/auth';
import { isMongoConfigured, tryConnectDB } from '@/lib/mongodb';
import { sanitizeString } from '@/lib/validators';
import { AdminUser } from '@/models/AdminUser';

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const email = sanitizeString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      if (!timingSafeCompareStrings(password, envPass)) {
        return NextResponse.json({ error: 'Invalid administrator credentials.' }, { status: 401 });
      }
      const token = signSessionToken({
        sub: 'env-admin',
        email: email || 'admin@nexarena.local',
        name: 'NEXARENA Admin',
        role: 'admin',
      });
      const res = NextResponse.json({
        user: {
          id: 'env-admin',
          name: 'NEXARENA Admin',
          email: email || 'admin@nexarena.local',
          role: 'superadmin',
        },
      });
      attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
      return res;
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          error:
            'MONGODB_URI is not configured and ADMIN_PASSWORD is unset. Configure environment secrets to sign in.',
        },
        { status: 503 }
      );
    }

    const dbAttempt = await tryConnectDB();
    if (!dbAttempt.ok) {
      return NextResponse.json({ error: dbAttempt.error }, { status: 503 });
    }

    if (!email) {
      return NextResponse.json(
        { error: 'Administrator email is required.' },
        { status: 400 }
      );
    }

    const admin = await AdminUser.findOne({ email });
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return NextResponse.json({ error: 'Invalid administrator email or password.' }, { status: 401 });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signSessionToken({
      sub: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: 'admin',
    });

    const res = NextResponse.json({
      user: {
        id: String(admin._id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
    attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Authentication failed.');
  }
}
