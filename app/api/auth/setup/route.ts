import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  ADMIN_SESSION_COOKIE,
  attachSessionCookie,
  hashPassword,
  signSessionToken,
  verifySameOrigin,
} from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { sanitizeString } from '@/lib/validators';
import { AdminUser } from '@/models/AdminUser';

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  if (process.env.ADMIN_PASSWORD?.trim()) {
    return NextResponse.json(
      {
        error:
          'First-run setup is disabled because ADMIN_PASSWORD is configured in environment variables.',
      },
      { status: 403 }
    );
  }

  try {
    await requireDB();

    const existingCount = await AdminUser.countDocuments();
    if (existingCount > 0) {
      return NextResponse.json(
        { error: 'Initial administrator already exists. First-run setup is permanently locked.' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    const email = sanitizeString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid administrator name and email are required.' },
        { status: 400 }
      );
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password must be between 8 and 128 characters.' },
        { status: 400 }
      );
    }

    // Re-check count right before creation to prevent duplicate concurrent setup
    const recheckCount = await AdminUser.countDocuments();
    if (recheckCount > 0) {
      return NextResponse.json(
        { error: 'Initial administrator already exists. First-run setup is permanently locked.' },
        { status: 403 }
      );
    }

    const created = await AdminUser.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'superadmin',
      lastLoginAt: new Date(),
    });

    const token = signSessionToken({
      sub: String(created._id),
      email: created.email,
      name: created.name,
      role: 'admin',
    });

    const res = NextResponse.json(
      {
        user: {
          id: String(created._id),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 }
    );
    attachSessionCookie(res, ADMIN_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Unable to complete administrator setup.');
  }
}
