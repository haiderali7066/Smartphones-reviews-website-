'use client';

import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  Smartphone,
  Tag,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useCurrency } from '@/components/currency/CurrencyContext';
import { useCompare } from '@/components/phones/CompareContext';
import { isSupportedCurrency, SUPPORTED_CURRENCIES } from '@/lib/currency';

export interface NavBrandItem {
  name: string;
  slug: string;
  phoneCount?: number;
}

interface QuickSearchResults {
  phones: Array<{ _id: string; name: string; slug: string; brandName?: string }>;
  brands: Array<{ _id: string; name: string; slug: string; phoneCount?: number }>;
  reviews: Array<{ _id: string; title: string; slug: string; overallScore?: number }>;
  articles: Array<{ _id: string; title: string; slug: string; categoryName?: string }>;
}

const EMPTY_SEARCH: QuickSearchResults = {
  phones: [],
  brands: [],
  reviews: [],
  articles: [],
};

let sessionNavBrandsCache: NavBrandItem[] | null = null;

export function SiteHeader({ initialBrands = [] }: { initialBrands?: NavBrandItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { items: compareItems } = useCompare();
  const { currency, setCurrency } = useCurrency();
  const [brands, setBrands] = useState<NavBrandItem[]>(
    initialBrands.length > 0 ? initialBrands : sessionNavBrandsCache || []
  );

  const [phonesOpen, setPhonesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobilePhonesOpen, setMobilePhonesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<QuickSearchResults>(EMPTY_SEARCH);

  const phonesDropdownRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
  };

  // Close overlays and menus on route change
  useEffect(() => {
    setPhonesOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Expand mobile Phones submenu automatically when browsing phone routes
  useEffect(() => {
    if (pathname === '/phones' || pathname?.startsWith('/phones/')) {
      setMobilePhonesOpen(true);
    }
  }, [pathname]);

  // Lazily populate Phones dropdown brands without blocking root layout SSR
  useEffect(() => {
    if (brands.length > 0) return;
    let active = true;
    fetch('/api/brands')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.brands) return;
        const mapped: NavBrandItem[] = (data.brands as Array<{ name: string; slug: string; phoneCount?: number }>)
          .slice(0, 8)
          .map((b) => ({
            name: b.name,
            slug: b.slug,
            phoneCount: b.phoneCount ?? 0,
          }));
        sessionNavBrandsCache = mapped;
        setBrands(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [brands.length]);

  // Outside click and Escape key handling for dropdown, drawer, and search overlay
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        phonesDropdownRef.current &&
        !phonesDropdownRef.current.contains(event.target as Node)
      ) {
        setPhonesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPhonesOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile drawer or search overlay is open
  useEffect(() => {
    if (mobileOpen || searchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, searchOpen]);

  // Autofocus search input when overlay opens
  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  // Live instant search inside the search overlay
  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults(EMPTY_SEARCH);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    setSearchLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data) => {
          setSearchResults({
            phones: (data.phones || []).slice(0, 4),
            brands: (data.brands || []).slice(0, 4),
            reviews: (data.reviews || []).slice(0, 3),
            articles: (data.articles || []).slice(0, 3),
          });
        })
        .catch(() => {})
        .finally(() => setSearchLoading(false));
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchOpen]);

  const handleOpenPhonesHover = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setPhonesOpen(true);
  };

  const handleClosePhonesHover = () => {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = setTimeout(() => {
      setPhonesOpen(false);
    }, 140);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const navLinkClass = (active: boolean) =>
    `relative inline-flex items-center gap-1 px-2.5 py-2 text-[14px] leading-[20px] font-medium whitespace-nowrap shrink-0 transition-colors ${
      active ? 'text-[#0044CC]' : 'text-[#4B5563] hover:text-[#111827]'
    }`;

  const activeBar = (
    <span
      aria-hidden="true"
      className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-[#0044CC] rounded-full"
    />
  );

  const hasSearchHits =
    searchResults.phones.length > 0 ||
    searchResults.brands.length > 0 ||
    searchResults.reviews.length > 0 ||
    searchResults.articles.length > 0;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#E2E5EB]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-14 md:h-16 grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: Brand Logo */}
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect width="28" height="28" rx="6" fill="#0044CC" />
                <path
                  d="M8 20V8H11.2L16.8 15.6V8H20V20H16.8L11.2 12.4V20H8Z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="text-[16px] leading-[22px] font-semibold tracking-tight text-[#111827]">
                NEX<span className="text-[#0044CC]">ARENA</span>
              </span>
            </Link>
          </div>

          {/* Center: Desktop Full Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center justify-center gap-2 lg:gap-4"
          >
            <Link href="/" className={navLinkClass(isActive('/'))}>
              <span>Home</span>
              {isActive('/') && activeBar}
            </Link>

            {/* Phones Dropdown (Hover + Click) */}
            <div
              ref={phonesDropdownRef}
              className="relative"
              onMouseEnter={handleOpenPhonesHover}
              onMouseLeave={handleClosePhonesHover}
            >
              <button
                type="button"
                onClick={() => setPhonesOpen((prev) => !prev)}
                aria-expanded={phonesOpen}
                aria-haspopup="menu"
                className={navLinkClass(isActive('/phones'))}
              >
                <span>Phones</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    phonesOpen ? 'rotate-180 text-[#0044CC]' : ''
                  }`}
                  aria-hidden="true"
                />
                {isActive('/phones') && activeBar}
              </button>

              {phonesOpen && (
                <div
                  role="menu"
                  aria-label="Phones menu"
                  className="absolute left-0 top-full pt-1.5 z-50 w-72"
                >
                  <div className="bg-white border border-[#E2E5EB] rounded-lg shadow-lg p-2">
                    <Link
                      href="/phones"
                      role="menuitem"
                      onClick={() => setPhonesOpen(false)}
                      className="flex items-start gap-2.5 p-2.5 rounded hover:bg-[#EEF4FF] transition-colors group"
                    >
                      <Smartphone
                        className="w-4 h-4 text-[#0044CC] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[13px] leading-[18px] font-semibold text-[#111827] group-hover:text-[#0044CC]">
                          All Phones
                        </p>
                        <p className="text-[11px] leading-[16px] text-[#4B5563]">
                          Complete smartphone specifications database
                        </p>
                      </div>
                    </Link>

                    <Link
                      href="/brands"
                      role="menuitem"
                      onClick={() => setPhonesOpen(false)}
                      className="flex items-start gap-2.5 p-2.5 rounded hover:bg-[#EEF4FF] transition-colors group"
                    >
                      <Tag
                        className="w-4 h-4 text-[#0044CC] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[13px] leading-[18px] font-semibold text-[#111827] group-hover:text-[#0044CC]">
                          Browse by Brand
                        </p>
                        <p className="text-[11px] leading-[16px] text-[#4B5563]">
                          Explore manufacturers & model lineups
                        </p>
                      </div>
                    </Link>

                    {brands.length > 0 && (
                      <div className="mt-1.5 pt-2 border-t border-[#E2E5EB] px-1.5 pb-1">
                        <p className="text-[11px] leading-[14px] font-medium text-[#6B7280] uppercase tracking-[0.3px] mb-1.5 px-1">
                          Popular Manufacturers
                        </p>
                        <div className="grid grid-cols-2 gap-1">
                          {brands.slice(0, 6).map((brand) => (
                            <Link
                              key={brand.slug}
                              href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
                              role="menuitem"
                              onClick={() => setPhonesOpen(false)}
                              className="px-2 py-1.5 rounded text-[12px] leading-[16px] font-medium text-[#111827] hover:bg-[#F3F4F6] hover:text-[#0044CC] flex items-center justify-between gap-1 transition-colors"
                            >
                              <span className="truncate">{brand.name}</span>
                              {typeof brand.phoneCount === 'number' && (
                                <span className="tabular-spec text-[11px] text-[#6B7280] shrink-0">
                                  {brand.phoneCount}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link href="/compare" className={navLinkClass(isActive('/compare'))}>
              <span>Compare</span>
              {compareItems.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-sm bg-[#EEF4FF] text-[#0044CC] text-[11px] font-semibold tabular-nums">
                  {compareItems.length}
                </span>
              )}
              {isActive('/compare') && activeBar}
            </Link>

            <Link href="/reviews" className={navLinkClass(isActive('/reviews'))}>
              <span>Reviews</span>
              {isActive('/reviews') && activeBar}
            </Link>

            <Link href="/news" className={navLinkClass(isActive('/news'))}>
              <span>News</span>
              {isActive('/news') && activeBar}
            </Link>

            <Link href="/brands" className={navLinkClass(isActive('/brands'))}>
              <span>Brands</span>
              {isActive('/brands') && activeBar}
            </Link>
          </nav>

          {/* Right: Currency Selector + Search Trigger + Mobile Menu Drawer Button */}
          <div className="flex items-center justify-end gap-2">
            <label className="sr-only" htmlFor="header-currency-select">
              Display currency
            </label>
            <select
              id="header-currency-select"
              value={currency}
              onChange={(e) => {
                if (isSupportedCurrency(e.target.value)) {
                  setCurrency(e.target.value);
                }
              }}
              aria-label="Display currency"
              className="hidden sm:inline-block h-10 px-2.5 rounded border border-[#E2E5EB] bg-white hover:border-[#0044CC] text-[12px] font-semibold text-[#111827] focus:outline-none focus:border-[#0044CC] transition-colors cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setPhonesOpen(false);
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Open global search"
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-[#E2E5EB] bg-white hover:border-[#0044CC] hover:text-[#0044CC] text-[#111827] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-[#E2E5EB] bg-white hover:border-[#0044CC] text-[#111827] transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-[#111827]/45 backdrop-blur-[1px]"
        />

        {/* Slide-Out Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute top-0 right-0 h-full w-[84vw] max-w-[320px] bg-white border-l border-[#E2E5EB] shadow-xl flex flex-col transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="h-14 px-4 border-b border-[#E2E5EB] flex items-center justify-between gap-2 shrink-0">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2"
            >
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect width="28" height="28" rx="6" fill="#0044CC" />
                <path
                  d="M8 20V8H11.2L16.8 15.6V8H20V20H16.8L11.2 12.4V20H8Z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="text-[15px] font-semibold tracking-tight text-[#111827]">
                NEX<span className="text-[#0044CC]">ARENA</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-[#E2E5EB] text-[#111827] hover:bg-[#F3F4F6]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 border-b border-[#E2E5EB] space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded border border-[#E2E5EB] bg-[#F7F8FA] text-left text-[13px] text-[#6B7280] hover:border-[#0044CC]"
            >
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" aria-hidden="true" />
              <span>Search phones, brands, reviews...</span>
            </button>

            <div className="flex items-center justify-between gap-2 px-1">
              <label
                htmlFor="mobile-currency-select"
                className="text-[12px] font-medium text-[#4B5563]"
              >
                Currency
              </label>
              <select
                id="mobile-currency-select"
                value={currency}
                onChange={(e) => {
                  if (isSupportedCurrency(e.target.value)) {
                    setCurrency(e.target.value);
                  }
                }}
                aria-label="Display currency"
                className="h-9 px-2.5 rounded border border-[#E2E5EB] bg-white text-[12px] font-semibold text-[#111827] focus:outline-none focus:border-[#0044CC]"
              >
                {SUPPORTED_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <nav aria-label="Mobile menu" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                isActive('/')
                  ? 'bg-[#EEF4FF] text-[#003399]'
                  : 'text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              <span>Home</span>
              {isActive('/') && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#0044CC]" aria-hidden="true" />
              )}
            </Link>

            {/* Expandable Phones section inside Mobile Drawer */}
            <div className="rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setMobilePhonesOpen((prev) => !prev)}
                aria-expanded={mobilePhonesOpen}
                className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                  isActive('/phones')
                    ? 'bg-[#EEF4FF] text-[#003399]'
                    : 'text-[#111827] hover:bg-[#F3F4F6]'
                }`}
              >
                <span>Phones</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    mobilePhonesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {mobilePhonesOpen && (
                <div className="mt-1 ml-3 pl-3 border-l border-[#E2E5EB] space-y-1">
                  <Link
                    href="/phones"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[40px] flex items-center justify-between px-2.5 py-2 rounded text-[13px] font-medium text-[#111827] hover:bg-[#F3F4F6]"
                  >
                    <span>All Phones</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/brands"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[40px] flex items-center justify-between px-2.5 py-2 rounded text-[13px] font-medium text-[#111827] hover:bg-[#F3F4F6]"
                  >
                    <span>Browse by Brand</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                  </Link>
                  {brands.length > 0 && (
                    <div className="pt-1 pb-1 grid grid-cols-2 gap-1">
                      {brands.slice(0, 6).map((brand) => (
                        <Link
                          key={brand.slug}
                          href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
                          onClick={() => setMobileOpen(false)}
                          className="px-2.5 py-1.5 rounded bg-[#F7F8FA] text-[12px] font-medium text-[#4B5563] hover:text-[#0044CC] truncate"
                        >
                          {brand.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <Link
              href="/compare"
              onClick={() => setMobileOpen(false)}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                isActive('/compare')
                  ? 'bg-[#EEF4FF] text-[#003399]'
                  : 'text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              <span>Compare</span>
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-sm bg-[#EEF4FF] text-[#0044CC] text-[11px] font-semibold tabular-nums">
                {compareItems.length}/3
              </span>
            </Link>

            <Link
              href="/reviews"
              onClick={() => setMobileOpen(false)}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                isActive('/reviews')
                  ? 'bg-[#EEF4FF] text-[#003399]'
                  : 'text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              <span>Reviews</span>
            </Link>

            <Link
              href="/news"
              onClick={() => setMobileOpen(false)}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                isActive('/news')
                  ? 'bg-[#EEF4FF] text-[#003399]'
                  : 'text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              <span>News</span>
            </Link>

            <Link
              href="/brands"
              onClick={() => setMobileOpen(false)}
              className={`min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded text-[14px] font-medium transition-colors ${
                isActive('/brands')
                  ? 'bg-[#EEF4FF] text-[#003399]'
                  : 'text-[#111827] hover:bg-[#F3F4F6]'
              }`}
            >
              <span>Brands</span>
            </Link>
          </nav>
        </aside>
      </div>

      {/* Global Search Overlay */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[1px] flex items-start justify-center pt-12 sm:pt-20 px-4"
        >
          <div
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0"
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-2xl bg-white border border-[#E2E5EB] rounded-lg shadow-xl overflow-hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 px-4 py-3 border-b border-[#E2E5EB]"
            >
              <Search className="w-4 h-4 text-[#0044CC] shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, brands, reviews, or articles..."
                aria-label="Search phones, brands, reviews and articles"
                className="flex-1 text-[14px] text-[#111827] placeholder:text-[#6B7280] bg-transparent focus:outline-none"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-[#0044CC] hover:bg-[#003399] text-white text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors"
                >
                  Search
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search overlay"
                className="inline-flex items-center justify-center w-9 h-9 rounded text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="max-h-[65vh] overflow-y-auto p-4">
              {searchQuery.trim().length < 2 ? (
                <div className="space-y-3">
                  <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.3px]">
                    Quick Destinations
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { href: '/phones', label: 'All Phones' },
                      { href: '/compare', label: 'Compare Tool' },
                      { href: '/reviews', label: 'Expert Reviews' },
                      { href: '/news', label: 'Tech News' },
                      { href: '/brands', label: 'All Brands' },
                      { href: '/search', label: 'Full Search Page' },
                    ].map((shortcut) => (
                      <Link
                        key={shortcut.href}
                        href={shortcut.href}
                        onClick={() => setSearchOpen(false)}
                        className="px-3 py-2 rounded border border-[#E2E5EB] bg-[#F7F8FA] hover:border-[#0044CC] text-[12px] font-medium text-[#111827] hover:text-[#0044CC] transition-colors"
                      >
                        {shortcut.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : searchLoading ? (
                <p className="text-[13px] text-[#4B5563] py-4 text-center">
                  Searching database...
                </p>
              ) : !hasSearchHits ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-[14px] font-medium text-[#111827]">
                    No quick matches for &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0044CC] hover:underline"
                  >
                    <span>Open full search page</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {searchResults.phones.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.3px] mb-1.5">
                        Smartphones
                      </p>
                      <div className="divide-y divide-[#E2E5EB] border border-[#E2E5EB] rounded">
                        {searchResults.phones.map((phone) => (
                          <Link
                            key={phone._id}
                            href={`/phones/${phone.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-[#F7F8FA] transition-colors"
                          >
                            <span className="text-[13px] font-medium text-[#111827] truncate">
                              {phone.name}
                            </span>
                            <span className="text-[11px] font-medium text-[#0044CC] shrink-0">
                              {phone.brandName || 'Specs'}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.brands.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.3px] mb-1.5">
                        Brands
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {searchResults.brands.map((brand) => (
                          <Link
                            key={brand._id}
                            href={`/phones?brand=${encodeURIComponent(brand.slug)}`}
                            onClick={() => setSearchOpen(false)}
                            className="px-3 py-1.5 rounded border border-[#E2E5EB] bg-[#F7F8FA] hover:border-[#0044CC] text-[12px] font-medium text-[#111827] hover:text-[#0044CC]"
                          >
                            {brand.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.reviews.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.3px] mb-1.5">
                        Reviews
                      </p>
                      <div className="divide-y divide-[#E2E5EB] border border-[#E2E5EB] rounded">
                        {searchResults.reviews.map((review) => (
                          <Link
                            key={review._id}
                            href={`/reviews/${review.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-[#F7F8FA] transition-colors"
                          >
                            <span className="text-[13px] font-medium text-[#111827] truncate">
                              {review.title}
                            </span>
                            {typeof review.overallScore === 'number' && (
                              <span className="tabular-spec text-[11px] font-semibold text-[#0044CC] shrink-0">
                                {review.overallScore.toFixed(1)}/10
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.articles.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#6B7280] uppercase tracking-[0.3px] mb-1.5">
                        News & Articles
                      </p>
                      <div className="divide-y divide-[#E2E5EB] border border-[#E2E5EB] rounded">
                        {searchResults.articles.map((article) => (
                          <Link
                            key={article._id}
                            href={`/news/${article.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-[#F7F8FA] transition-colors"
                          >
                            <span className="text-[13px] font-medium text-[#111827] truncate">
                              {article.title}
                            </span>
                            <span className="text-[11px] text-[#4B5563] shrink-0">
                              {article.categoryName || 'News'}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#E2E5EB] flex justify-end">
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0044CC] hover:underline"
                    >
                      <span>View all results for &ldquo;{searchQuery.trim()}&rdquo;</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
