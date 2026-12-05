import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { isValidObjectId, sanitizeString, sanitizeVariants } from '@/lib/validators';
import { Smartphone } from '@/models/Smartphone';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid smartphone ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const [variant] = sanitizeVariants([body]);
    if (!variant) {
      return NextResponse.json(
        { error: 'RAM and Storage values are required for a variant.' },
        { status: 400 }
      );
    }

    const phone = await Smartphone.findById(id);
    if (!phone) {
      return NextResponse.json({ error: 'Smartphone not found.' }, { status: 404 });
    }

    phone.variants.push({
      sku: variant.sku || '',
      ram: variant.ram,
      storage: variant.storage,
      color: variant.color || '',
      availability: variant.availability,
      prices: variant.prices.map((p) => ({
        market: p.market || 'Pakistan',
        currency: 'PKR',
        amount: p.amount,
        url: p.url || '',
        lastUpdated: new Date(p.lastUpdated),
      })),
      updatedAt: new Date(),
    });

    if (!phone.ramOptions.includes(variant.ram)) {
      phone.ramOptions.push(variant.ram);
    }
    if (!phone.storageOptions.includes(variant.storage)) {
      phone.storageOptions.push(variant.storage);
    }

    await phone.save();
    invalidatePublicCache();
    return NextResponse.json({ phone, variants: phone.variants }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to add variant.');
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid smartphone ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const variantId = sanitizeString(body.variantId, 60);
    if (!isValidObjectId(variantId)) {
      return NextResponse.json({ error: 'Valid variantId is required.' }, { status: 400 });
    }

    const [sanitized] = sanitizeVariants([body]);
    if (!sanitized) {
      return NextResponse.json(
        { error: 'RAM and Storage values are required.' },
        { status: 400 }
      );
    }

    const phone = await Smartphone.findById(id);
    if (!phone) {
      return NextResponse.json({ error: 'Smartphone not found.' }, { status: 404 });
    }

    const idx = phone.variants.findIndex((v) => String(v._id) === variantId);
    if (idx === -1) {
      return NextResponse.json({ error: 'Variant not found.' }, { status: 404 });
    }

    phone.variants[idx].sku = sanitized.sku || '';
    phone.variants[idx].ram = sanitized.ram;
    phone.variants[idx].storage = sanitized.storage;
    phone.variants[idx].color = sanitized.color || '';
    phone.variants[idx].availability = sanitized.availability;
    phone.variants[idx].prices = sanitized.prices.map((p) => ({
      market: p.market || 'Pakistan',
      currency: 'PKR',
      amount: p.amount,
      url: p.url || '',
      lastUpdated: new Date(p.lastUpdated),
    }));
    phone.variants[idx].updatedAt = new Date();

    if (!phone.ramOptions.includes(sanitized.ram)) {
      phone.ramOptions.push(sanitized.ram);
    }
    if (!phone.storageOptions.includes(sanitized.storage)) {
      phone.storageOptions.push(sanitized.storage);
    }

    await phone.save();
    invalidatePublicCache();
    return NextResponse.json({ phone, variants: phone.variants });
  } catch (err) {
    return handleApiError(err, 'Failed to update variant.');
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (!auth.ok) return auth.response;

  try {
    await requireDB();
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid smartphone ID.' }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const variantId = sanitizeString(searchParams.get('variantId'), 60);
    if (!isValidObjectId(variantId)) {
      return NextResponse.json({ error: 'Valid variantId is required.' }, { status: 400 });
    }

    const phone = await Smartphone.findByIdAndUpdate(
      id,
      { $pull: { variants: { _id: variantId } } },
      { new: true }
    );

    if (!phone) {
      return NextResponse.json({ error: 'Smartphone not found.' }, { status: 404 });
    }

    invalidatePublicCache();
    return NextResponse.json({ phone, variants: phone.variants });
  } catch (err) {
    return handleApiError(err, 'Failed to delete variant.');
  }
}
