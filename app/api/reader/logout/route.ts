import { NextResponse } from 'next/server';
import { clearSessionCookie, READER_SESSION_COOKIE, verifySameOrigin } from '@/lib/auth';

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, READER_SESSION_COOKIE, req);
  return res;
}
