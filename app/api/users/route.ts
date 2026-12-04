import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-helpers';
import { getAdminSession } from '@/lib/auth';
import { requireDB } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    await requireDB();
    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ users: JSON.parse(JSON.stringify(users)) });
  } catch (err) {
    return handleApiError(err, 'Failed to load users.');
  }
}
