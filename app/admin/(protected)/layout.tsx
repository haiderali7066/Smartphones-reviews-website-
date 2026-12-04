import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminSession } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import { tryConnectDB } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const dbAttempt = await tryConnectDB();
  const cloudinaryConfigured = isCloudinaryConfigured();

  return (
    <AdminShell
      adminEmail={session.email}
      adminName={session.name}
      dbConnected={dbAttempt.ok}
      dbError={dbAttempt.error}
      cloudinaryConfigured={cloudinaryConfigured}
    >
      {children}
    </AdminShell>
  );
}
