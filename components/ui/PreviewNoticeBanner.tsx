import Link from 'next/link';
import type { DataMeta } from '@/lib/types';

export function PreviewNoticeBanner({ meta }: { meta: DataMeta }) {
  if (meta.source === 'mongodb' && meta.dbConnected) {
    return null;
  }

  return (
    <div className="border-b border-[#E2E5EB] bg-[#F3F4F6] text-[#4B5563]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="leading-relaxed">
          <span className="font-semibold text-[#111827]">Preview Sample Mode:</span>{' '}
          Showing illustrative editorial devices and reviews because{' '}
          <code className="font-mono text-[#111827]">MONGODB_URI</code> is not yet configured.
        </p>
        <Link
          href="/admin"
          className="font-medium text-[#0044CC] hover:underline whitespace-nowrap shrink-0"
        >
          Configure Database in Admin
        </Link>
      </div>
    </div>
  );
}
