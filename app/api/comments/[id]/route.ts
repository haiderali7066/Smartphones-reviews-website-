import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { requireAdminApi } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { isValidObjectId } from '@/lib/validators';
import { Comment } from '@/models/Comment';

const VALID_STATUSES = new Set(['pending', 'approved', 'rejected', 'spam']);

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
      return NextResponse.json({ error: 'Invalid comment ID.' }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const status = String(body.status);
    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid moderation status.' }, { status: 400 });
    }

    const updated = await Comment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
    }

    invalidatePublicCache('public:comments:');
    return NextResponse.json({ comment: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to moderate comment.');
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
      return NextResponse.json({ error: 'Invalid comment ID.' }, { status: 400 });
    }

    const deleted = await Comment.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Comment not found.' }, { status: 404 });
    }

    invalidatePublicCache('public:comments:');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete comment.');
  }
}
