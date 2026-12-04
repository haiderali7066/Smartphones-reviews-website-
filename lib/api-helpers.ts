import { NextResponse } from 'next/server';
import { DatabaseUnavailableError } from './mongodb';

export function handleApiError(err: unknown, fallbackMessage = 'Internal server error.') {
  if (err instanceof DatabaseUnavailableError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
      },
      { status: 503 }
    );
  }

  if (err && typeof err === 'object' && 'code' in err && (err as { code: number }).code === 11000) {
    return NextResponse.json(
      { error: 'A record with this name or slug already exists.' },
      { status: 409 }
    );
  }

  const message = err instanceof Error ? err.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
