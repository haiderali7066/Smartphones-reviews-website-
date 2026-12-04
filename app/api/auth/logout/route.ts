import { NextResponse } from 'next/server';
import { ADMIN_SESSION_COOKIE, clearSessionCookie, verifySameOrigin } from '@/lib/auth';

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, ADMIN_SESSION_COOKIE, req);
  return res;
}
