import { NextResponse } from 'next/server';
import { getReaderSession } from '@/lib/auth';
import { getSiteSettings } from '@/lib/data-service';

export async function GET() {
  const [{ settings, meta }, session] = await Promise.all([
    getSiteSettings(),
    getReaderSession(),
  ]);

  return NextResponse.json({
    authenticated: Boolean(session),
    user: session
      ? { id: session.sub, name: session.name, email: session.email }
      : null,
    publicRegistrationEnabled: settings.publicRegistrationEnabled,
    commentsEnabled: settings.commentsEnabled,
    dbConnected: meta.dbConnected,
  });
}
