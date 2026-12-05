import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminSession } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';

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

  const cloudinaryConfigured = isCloudinaryConfigured();
  const dbConfigured = Boolean(process.env.MONGODB_URI);

  return (
    <AdminShell
      adminEmail={session.email}
      adminName={session.name}
      dbConnected={dbConfigured}
      cloudinaryConfigured={cloudinaryConfigured}
    >
      {children}
    </AdminShell>
  );
}
