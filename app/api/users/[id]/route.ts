import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { isValidObjectId } from '@/lib/validators';
import { Comment } from '@/models/Comment';
import { User } from '@/models/User';

const VALID_STATUSES = new Set(['active', 'suspended', 'banned']);
const VALID_ROLES = new Set(['reader', 'contributor']);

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
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const update: Record<string, unknown> = {};
    if (VALID_STATUSES.has(String(body.status))) {
      update.status = String(body.status);
    }
    if (VALID_ROLES.has(String(body.role))) {
      update.role = String(body.role);
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
    }

    const updated = await User.findByIdAndUpdate(id, update, { new: true })
      .select('-passwordHash')
      .lean();
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update user.');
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
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    await Comment.deleteMany({ userId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete user.');
  }
}
