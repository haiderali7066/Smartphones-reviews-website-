import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  attachSessionCookie,
  hashPassword,
  READER_SESSION_COOKIE,
  signSessionToken,
  verifySameOrigin,
} from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { sanitizeString } from '@/lib/validators';
import { SiteSettings } from '@/models/SiteSettings';
import { User } from '@/models/User';

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  try {
    await requireDB();
    const settings = await SiteSettings.findOne({ key: 'global' }).lean();
    if (!settings?.publicRegistrationEnabled) {
      return NextResponse.json(
        { error: 'Public registration is currently disabled by site administrators.' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = sanitizeString(body.name, 80);
    const email = sanitizeString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid name and email address are required.' },
        { status: 400 }
      );
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: 'Password must be between 8 and 128 characters.' },
        { status: 400 }
      );
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'reader',
      status: 'active',
      lastLoginAt: new Date(),
    });

    const token = signSessionToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: 'reader',
    });

    const res = NextResponse.json(
      { user: { id: String(user._id), name: user.name, email: user.email } },
      { status: 201 }
    );
    attachSessionCookie(res, READER_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Registration failed.');
  }
}
