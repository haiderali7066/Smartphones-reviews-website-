import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import {
  attachSessionCookie,
  READER_SESSION_COOKIE,
  signSessionToken,
  verifyPassword,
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
        { error: 'Reader sign-in is currently disabled by site administrators.' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    const email = sanitizeString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.status !== 'active') {
      return NextResponse.json(
        { error: `This account is currently ${user.status}.` },
        { status: 403 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signSessionToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: 'reader',
    });

    const res = NextResponse.json({
      user: { id: String(user._id), name: user.name, email: user.email },
    });
    attachSessionCookie(res, READER_SESSION_COOKIE, token, req);
    return res;
  } catch (err) {
    return handleApiError(err, 'Sign-in failed.');
  }
}
