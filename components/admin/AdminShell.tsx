'use client';

import {
  Building2,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Settings,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

interface AdminShellProps {
  children: ReactNode;
  adminEmail: string;
  adminName: string;
  dbConnected: boolean;
  dbError?: string;
  cloudinaryConfigured: boolean;
}

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/phones', label: 'Smartphones & Variants', icon: Smartphone },
  { href: '/admin/reviews', label: 'Reviews', icon: FileText },
  { href: '/admin/news', label: 'News Articles', icon: Newspaper },
  { href: '/admin/taxonomy', label: 'Categories & Tags', icon: FolderTree },
  { href: '/admin/brands', label: 'Brands', icon: Building2 },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/comments', label: 'Comments', icon: MessageSquare },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
];

export function AdminShell({
  children,
  adminEmail,
  adminName,
  dbConnected,
  dbError,
  cloudinaryConfigured,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [liveDbConnected, setLiveDbConnected] = useState(dbConnected);
  const [liveDbError, setLiveDbError] = useState(dbError);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/overview')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setLiveDbConnected(Boolean(data.dbConnected));
        setLiveDbError(data.dbError);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#09090B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#E4E4E7] shrink-0">
        <div className="h-16 px-5 border-b border-[#E4E4E7] flex items-center justify-between">
          <Link href="/admin" className="font-editorial text-lg font-bold tracking-tight">
            NEXARENA
          </Link>
          <span className="text-[11px] font-medium text-[#52525B]">Admin</span>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#3F3F46] hover:bg-[#F4F4F5] hover:text-[#09090B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E4E4E7] space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-[#09090B] truncate">{adminName}</p>
            <p className="text-[#52525B] truncate">{adminEmail}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-lg hover:bg-[#F4F4F5]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
          <p className="pt-1 text-[11px] text-[#52525B]">
            Developed by{' '}
            <a
              href="https://devntomsolutions.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1D4ED8] hover:underline"
            >
              Devntom Solutions
            </a>
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-white h-full border-r border-[#E4E4E7] flex flex-col z-10">
            <div className="h-16 px-5 border-b border-[#E4E4E7] flex items-center justify-between">
              <span className="font-editorial text-lg font-bold">NEXARENA Admin</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-[#52525B]"
                aria-label="Close admin menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium ${
                      active
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#3F3F46] hover:bg-[#F4F4F5]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E4E4E7] space-y-2.5">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg"
              >
                Logout
              </button>
              <p className="text-[11px] text-[#52525B] text-center">
                Developed by{' '}
                <a
                  href="https://devntomsolutions.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#1D4ED8] hover:underline"
                >
                  Devntom Solutions
                </a>
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E4E4E7] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[#E4E4E7] rounded-lg"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-[#52525B]">
              NEXARENA Editorial Studio
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span
              className={
                liveDbConnected ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
              }
            >
              {liveDbConnected ? 'MongoDB Connected' : 'MongoDB Unconfigured'}
            </span>
            <span aria-hidden="true" className="text-[#E4E4E7]">|</span>
            <span
              className={
                cloudinaryConfigured ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
              }
            >
              {cloudinaryConfigured ? 'Cloudinary Ready' : 'Cloudinary Unconfigured'}
            </span>
          </div>
        </header>

        {(!liveDbConnected || !cloudinaryConfigured) && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-3 text-xs text-amber-900 space-y-1">
            {!liveDbConnected && (
              <p>
                <strong>Database Persistence Offline:</strong>{' '}
                {liveDbError || 'Configure MONGODB_URI in environment variables.'} Admin changes
                will fail explicitly until MongoDB is connected.
              </p>
            )}
            {!cloudinaryConfigured && (
              <p>
                <strong>Cloudinary Uploads Disabled:</strong> Set{' '}
                <code className="font-mono">CLOUDINARY_CLOUD_NAME</code>,{' '}
                <code className="font-mono">CLOUDINARY_API_KEY</code>, and{' '}
                <code className="font-mono">CLOUDINARY_API_SECRET</code> to upload and manage
                remote images.
              </p>
            )}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full">{children}</main>
      </div>
    </div>
  );
}
