import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="bg-[#111827] text-[#F9FAFB] border-t border-[#E2E5EB]/20 mt-auto">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8 pb-6 border-b border-white/15">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect width="28" height="28" rx="6" fill="#0044CC" />
                <path d="M8 20V8H11.2L16.8 15.6V8H20V20H16.8L11.2 12.4V20H8Z" fill="#FFFFFF" />
              </svg>
              <span className="text-[15px] leading-[20px] font-semibold text-[#F9FAFB]">
                NEXARENA
              </span>
            </Link>
            <p className="mt-2.5 text-[12px] leading-[18px] text-[#D1D5DB] max-w-md">
              Independent smartphone reviews, optical camera bench evaluations, silicon coverage,
              and verified technical specifications across global markets.
            </p>
          </div>

          <div className="grid grid-cols-2 md:col-span-2 gap-6">
            <div className="flex flex-col gap-1.5 text-[12px] leading-[18px] text-[#D1D5DB]">
              <h3 className="text-[13px] leading-[18px] font-semibold text-[#F9FAFB] mb-0.5">
                Database
              </h3>
              <Link href="/phones" className="hover:text-white transition-colors">
                All Smartphones
              </Link>
              <Link href="/compare" className="hover:text-white transition-colors">
                Compare Devices
              </Link>
              <Link href="/brands" className="hover:text-white transition-colors">
                Brands
              </Link>
              <Link href="/search" className="hover:text-white transition-colors">
                Search Index
              </Link>
            </div>

            <div className="flex flex-col gap-1.5 text-[12px] leading-[18px] text-[#D1D5DB]">
              <h3 className="text-[13px] leading-[18px] font-semibold text-[#F9FAFB] mb-0.5">
                Editorial
              </h3>
              <Link href="/reviews" className="hover:text-white transition-colors">
                Reviews
              </Link>
              <Link href="/news" className="hover:text-white transition-colors">
                Tech News
              </Link>
              <Link href="/account" className="hover:text-white transition-colors">
                Reader Account
              </Link>
              <Link href="/admin" className="hover:text-white transition-colors">
                Editorial Admin
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] leading-[18px] text-[#9CA3AF]">
          <p>© {new Date().getFullYear()} NEXARENA Media Group.</p>
          <p>
            Developed by{' '}
            <a
              href="https://devntomsolutions.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F9FAFB] hover:text-white underline underline-offset-4 transition-colors"
            >
              Devntom Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
