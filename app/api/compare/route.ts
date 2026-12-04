import { NextResponse } from 'next/server';
import { getPhonesBySlugs, getPublishedPhones } from '@/lib/data-service';
import { sanitizeString } from '@/lib/validators';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slugsParam = sanitizeString(searchParams.get('phones') || searchParams.get('slugs'), 500);
  const slugs = slugsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (slugs.length === 0) {
    const { phones, meta } = await getPublishedPhones();
    return NextResponse.json({ phones: [], catalog: phones, meta });
  }

  const [{ phones, meta }, { phones: catalog }] = await Promise.all([
    getPhonesBySlugs(slugs),
    getPublishedPhones(),
  ]);

  return NextResponse.json({ phones, catalog, meta });
}
