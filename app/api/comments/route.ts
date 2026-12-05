import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession, getReaderSession, verifySameOrigin } from '@/lib/auth';
import { tryConnectDB, requireDB } from '@/lib/mongodb';
import { invalidatePublicCache } from '@/lib/public-cache';
import { sanitizeString } from '@/lib/validators';
import { Comment } from '@/models/Comment';
import { SiteSettings } from '@/models/SiteSettings';
import { User } from '@/models/User';

const VALID_TYPES = ['review', 'news', 'phone'] as const;
type CommentTargetType = (typeof VALID_TYPES)[number];
const VALID_COMMENT_STATUSES = ['pending', 'approved', 'rejected', 'spam'] as const;
type CommentStatus = (typeof VALID_COMMENT_STATUSES)[number];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope');

  if (scope === 'admin') {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    try {
      await requireDB();
      const statusFilter = sanitizeString(searchParams.get('status'), 20);
      const query = VALID_COMMENT_STATUSES.includes(statusFilter as CommentStatus)
        ? { status: statusFilter as CommentStatus }
        : {};
      const comments = await Comment.find(query).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ comments: JSON.parse(JSON.stringify(comments)) });
    } catch (err) {
      return handleApiError(err, 'Failed to load comments.');
    }
  }

  const rawTargetType = sanitizeString(searchParams.get('targetType'), 20);
  const targetId = sanitizeString(searchParams.get('targetId'), 80);
  if (!VALID_TYPES.includes(rawTargetType as CommentTargetType) || !targetId) {
    return NextResponse.json({ comments: [] });
  }
  const targetType = rawTargetType as CommentTargetType;

  const attempt = await tryConnectDB();
  if (!attempt.ok) {
    return NextResponse.json({ comments: [] });
  }

  const comments = await Comment.find({
    targetType,
    targetId,
    status: 'approved',
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({ comments: JSON.parse(JSON.stringify(comments)) });
}

export async function POST(req: Request) {
  const originCheck = verifySameOrigin(req);
  if (!originCheck.ok) {
    return NextResponse.json({ error: originCheck.error }, { status: 403 });
  }

  try {
    await requireDB();
    const settings = await SiteSettings.findOne({ key: 'global' }).lean();
    if (!settings?.commentsEnabled) {
      return NextResponse.json(
        { error: 'Public commenting is currently disabled.' },
        { status: 403 }
      );
    }

    const readerSession = await getReaderSession();
    if (settings.publicRegistrationEnabled && !readerSession) {
      return NextResponse.json(
        { error: 'Please sign in with your reader account to post a comment.' },
        { status: 401 }
      );
    }

    let authorName = '';
    let authorEmail = '';
    let userId: string | undefined;

    const body = (await req.json()) as Record<string, unknown>;
    if (readerSession) {
      const user = await User.findById(readerSession.sub).lean();
      if (!user || user.status !== 'active') {
        return NextResponse.json(
          { error: 'Your account is not permitted to comment.' },
          { status: 403 }
        );
      }
      authorName = user.name;
      authorEmail = user.email;
      userId = String(user._id);
    } else {
      authorName = sanitizeString(body.authorName, 80);
      authorEmail = sanitizeString(body.authorEmail, 120).toLowerCase();
    }

    const rawTargetType = sanitizeString(body.targetType, 20);
    const targetId = sanitizeString(body.targetId, 80);
    const targetTitle = sanitizeString(body.targetTitle, 200);
    const targetSlug = sanitizeString(body.targetSlug, 200);
    const content = sanitizeString(body.body, 2000);

    if (
      !VALID_TYPES.includes(rawTargetType as CommentTargetType) ||
      !targetId ||
      !authorName ||
      content.length < 3
    ) {
      return NextResponse.json(
        { error: 'Valid target, author name, and comment text (min 3 chars) are required.' },
        { status: 400 }
      );
    }
    const targetType = rawTargetType as CommentTargetType;

    const initialStatus: CommentStatus = settings.requireCommentModeration
      ? 'pending'
      : 'approved';
    const created = await Comment.create({
      targetType,
      targetId,
      targetTitle,
      targetSlug,
      ...(userId ? { userId } : {}),
      authorName,
      authorEmail,
      body: content,
      status: initialStatus,
    });

    if (initialStatus === 'approved') {
      invalidatePublicCache('public:comments:');
    }

    return NextResponse.json(
      {
        comment: created,
        moderated: initialStatus === 'pending',
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err, 'Failed to submit comment.');
  }
}
