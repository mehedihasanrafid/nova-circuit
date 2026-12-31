import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  GitCompareArrows,
  Grid2x2,
  Home,
  MapPin,
  Menu,
  Moon,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  User,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { formatBDT } from '@/domain/pricing/money';
import { summarizeProductSkus } from '@/domain/sku/resolver';

export function StoreShell() {
  const location = useLocation();
  const navigate = useNavigate();

  const cart = useStore((s) => s.cart);
  const compare = useStore((s) => s.compare);
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const recentSearches = useStore((s) => s.recentSearches);
  const addRecentSearch = useStore((s) => s.addRecentSearch);
  const clearRecentSearches = useStore((s) => s.clearRecentSearches);
  const newsletterEmail = useStore((s) => s.newsletterEmail);
  const subscribeNewsletter = useStore((s) => s.subscribeNewsletter);

  const [searchText, setSearchText] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState<string | null>(null);
  const [newsletterInput, setNewsletterInput] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState('');
  const [expandedBranchId, setExpandedBranchId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  const primaryCategories = useMemo(() => catalogRepo.getPrimaryCategories(), []);
  const brands = useMemo(() => catalogRepo.getBrands(), []);
  const branches = useMemo(() => catalogRepo.getBranches(), []);
  const cartCount = cart.reduce((acc, l) => acc + l.quantity, 0);
  const isPdp = location.pathname.startsWith('/product/');

  // Close popovers on route change
  useEffect(() => {
    setSearchOpen(false);
    setExploreOpen(false);
    setMobileMenuOpen(false);
    setHoveredCatId(null);
  }, [location.pathname, location.search]);

  // Close search overlay on outside click / Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setExploreOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  // Search suggestions (grouped by products, categories, brands)
  const suggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return { products: [], categories: [], brands: [] };
    const matchedProducts = catalogRepo
      .getProducts()
      .filter((p) => p.title.toLowerCase().includes(q) || p.slug.includes(q))
      .slice(0, 5);
    const matchedCats = primaryCategories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3);
    const matchedBrands = brands.filter((b) => b.name.toLowerCase().includes(q)).slice(0, 3);
    return { products: matchedProducts, categories: matchedCats, brands: matchedBrands };
  }, [searchText, primaryCategories, brands]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;
    addRecentSearch(q);
    setSearchOpen(false);
    navigate(`/search?search=${encodeURIComponent(q)}`);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterInput.includes('@')) {
      setNewsletterFeedback('Please enter a valid demo email address.');
      return;
    }
    subscribeNewsletter(newsletterInput);
    setNewsletterFeedback('Subscribed locally! No real email is sent.');
    setNewsletterInput('');
  };

  const tickerItems = catalogRepo.homeConfig.tickerItems;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#111111] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* GLOBAL HEADER — matched to measured 3-row desktop & 2-row sticky mobile layout */}
      <header className="sticky lg:static top-0 z-40">
        {/* Desktop Row 1: White Utility Strip */}
        <div className="hidden lg:block bg-white border-b border-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
          <div className="nc-container h-9 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <Link to="/blogs" className="hover:text-[var(--accent-bronze)] font-medium">
                New <span className="text-[var(--accent-price-gold)] font-semibold">Blogs</span>
              </Link>
              <Link to="/emi-policy" className="hover:text-[var(--accent-bronze)] font-medium">
                EMI <span className="text-[var(--accent-price-gold)] font-semibold">Policy</span>
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-[var(--accent-bronze)] px-2.5 py-0.5 text-[11px] font-semibold">
                Local Frontend Simulation
              </span>
            </div>
            <div className="flex items-center gap-5">
              <a href="#footer-branches" className="inline-flex items-center gap-1.5 hover:text-[var(--accent-bronze)]">
                <Phone className="w-3.5 h-3.5" /> {BRAND_CONFIG.hotline}
              </a>
              <Link to="/stores" className="inline-flex items-center gap-1.5 hover:text-[var(--accent-bronze)] font-medium">
                <MapPin className="w-3.5 h-3.5" /> Store locations
              </Link>
            </div>
          </div>
        </div>

        {/* Main Obsidian-Bronze Dark Header Bar */}
        <div className="nc-header-dark rounded-b-[18px] lg:rounded-b-[20px] shadow-sm">
          <div className="nc-container py-3 lg:py-4">
            {/* Desktop + Mobile Row 1 */}
            <div className="flex items-center justify-between gap-3 lg:gap-5">
              {/* Brand Wordmark */}
              <Link to="/" className="flex items-center gap-2 shrink-0 group" aria-label="NOVA Circuit Home">
                <span className="inline-flex items-center justify-center w-8 h-8 lg:w-9 lg:h-9 rounded-[10px] bg-[var(--accent-gold)] text-[#111111] font-black text-lg tracking-tighter">
                  N
                </span>
                <div className="flex flex-col leading-none">
                  <span className="text-xl lg:text-2xl font-black tracking-tight text-white">
                    NOVA<span className="text-[var(--accent-gold)]">.</span>
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-300 hidden sm:block">
                    CIRCUIT DEMO
                  </span>
                </div>
              </Link>

              {/* Desktop Inline Primary Links */}
              <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 text-sm font-medium shrink-0">
                <NavLink
                  to="/brands"
                  className={({ isActive }) =>
                    `hover:text-[var(--accent-gold)] transition-colors ${isActive ? 'text-[var(--accent-gold)]' : 'text-neutral-200'}`
                  }
                >
                  Brand
                </NavLink>
                <NavLink
                  to="/online-exclusive"
                  className={({ isActive }) =>
                    `hover:text-[var(--accent-gold)] transition-colors ${isActive ? 'text-[var(--accent-gold)]' : 'text-neutral-200'}`
                  }
                >
                  Online Exclusive
                </NavLink>
                <NavLink
                  to="/offer"
                  className="inline-flex items-center justify-center rounded-[10px] border border-[var(--accent-gold)] bg-[#c89d66]/20 hover:bg-[var(--accent-gold)] hover:text-[#111111] text-[#f5dec0] px-3.5 py-1.5 font-semibold transition-colors"
                >
                  Offer
                </NavLink>
                <NavLink
                  to="/pre-order"
                  className={({ isActive }) =>
                    `hover:text-[var(--accent-gold)] transition-colors ${isActive ? 'text-[var(--accent-gold)]' : 'text-neutral-200'}`
                  }
                >
                  Pre-Order
                </NavLink>
              </nav>

              {/* Desktop Search Box (single accessible instance per viewport) */}
              <div ref={searchContainerRef} className="hidden lg:block relative flex-1 max-w-[546px]">
                <form onSubmit={handleSearchSubmit} role="search">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 pointer-events-none" />
                    <input
                      type="search"
                      value={searchText}
                      onFocus={() => setSearchOpen(true)}
                      onChange={(e) => {
                        setSearchText(e.target.value);
                        setSearchOpen(true);
                      }}
                      placeholder="Search for the item"
                      aria-label="Search products, categories, or brands"
                      className="w-full h-[50px] pl-11 pr-4 rounded-[10px] bg-white text-[#111111] placeholder:text-[#737373] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
                    />
                  </div>
                </form>

                {/* Live Search Overlay */}
                {searchOpen ? (
                  <div className="absolute top-[56px] left-0 right-0 z-50 rounded-[14px] bg-white text-[#111111] border border-[var(--border-subtle)] shadow-2xl p-4 max-h-[70vh] overflow-y-auto">
                    {!searchText.trim() ? (
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              Recent Searches
                            </span>
                            {recentSearches.length > 0 ? (
                              <button
                                type="button"
                                onClick={clearRecentSearches}
                                className="text-xs text-[var(--accent-bronze)] hover:underline cursor-pointer"
                              >
                                Clear
                              </button>
                            ) : null}
                          </div>
                          {recentSearches.length === 0 ? (
                            <p className="text-xs text-[var(--text-muted)]">No recent searches yet.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {recentSearches.map((term) => (
                                <button
                                  key={term}
                                  type="button"
                                  onClick={() => {
                                    setSearchText(term);
                                    setSearchOpen(false);
                                    navigate(`/search?search=${encodeURIComponent(term)}`);
                                  }}
                                  className="rounded-full bg-[var(--bg-surface-muted)] hover:bg-[var(--bg-warm-tint)] text-xs font-medium px-3 py-1.5 cursor-pointer"
                                >
                                  {term}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                            Trending Categories
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {primaryCategories.slice(0, 6).map((c) => (
                              <Link
                                key={c.id}
                                to={`/categories/${c.slug}`}
                                className="rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-xs font-medium px-3 py-1.5"
                              >
                                {c.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {suggestions.categories.length > 0 ? (
                          <div>
                            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1.5">Categories</div>
                            <div className="flex flex-wrap gap-2">
                              {suggestions.categories.map((c) => (
                                <Link
                                  key={c.id}
                                  to={`/categories/${c.slug}`}
                                  className="rounded-full bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] text-xs font-semibold px-3 py-1"
                                >
                                  {c.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        {suggestions.brands.length > 0 ? (
                          <div>
                            <div className="text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1.5">Brands</div>
                            <div className="flex flex-wrap gap-2">
                              {suggestions.brands.map((b) => (
                                <Link
                                  key={b.id}
                                  to={`/brands/${b.slug}`}
                                  className="rounded-full bg-[var(--bg-surface-muted)] text-xs font-semibold px-3 py-1"
                                >
                                  {b.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        <div>
                          <div className="text-[11px] font-bold uppercase text-[var(--text-muted)] mb-1.5">Products</div>
                          {suggestions.products.length === 0 ? (
                            <p className="text-sm text-[var(--text-muted)] py-2">
                              No direct product match for “{searchText}”. Press Enter to view full search.
                            </p>
                          ) : (
                            <ul className="divide-y divide-[var(--border-subtle)]">
                              {suggestions.products.map((p) => {
                                const skus = catalogRepo.getPublicSkusForProduct(p.id);
                                const sum = summarizeProductSkus(p, skus);
                                return (
                                  <li key={p.id}>
                                    <Link
                                      to={`/product/${p.slug}`}
                                      className="flex items-center gap-3 py-2 hover:bg-[var(--bg-warm-tint)] rounded-lg px-2 transition-colors"
                                    >
                                      <img
                                        src={catalogRepo.getMediaSrc(p.mediaIds[0])}
                                        alt=""
                                        className="w-10 h-10 object-contain rounded bg-[#fafafa] p-1"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="text-sm font-semibold truncate">{p.title}</div>
                                        <div className="text-xs font-bold text-[var(--accent-price-gold)] tabular-nums">
                                          {formatBDT(sum.minOffer)}
                                        </div>
                                      </div>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Right Action Icon Buttons */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <Link
                  to={sessionCustomerId ? '/account' : '/auth/login'}
                  aria-label={sessionCustomerId ? 'Demo Account' : 'Demo Sign In'}
                  className="hidden lg:flex w-11 h-11 rounded-[10px] bg-white hover:bg-[var(--bg-warm-tint)] text-[#111111] items-center justify-center transition-colors"
                >
                  <User className="w-5 h-5" />
                </Link>

                <Link
                  to="/stores"
                  aria-label="Store locations"
                  className="lg:hidden w-10 h-10 rounded-[10px] bg-white text-[#111111] flex items-center justify-center"
                >
                  <MapPin className="w-5 h-5" />
                </Link>

                <Link
                  to="/cart"
                  aria-label={`Shopping cart with ${cartCount} items`}
                  className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-[10px] bg-white hover:bg-[var(--bg-warm-tint)] text-[#111111] flex items-center justify-center transition-colors"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {cartCount > 0 ? (
                    <span
                      data-testid="cart-badge"
                      className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[var(--accent-bronze)] text-white text-[11px] font-bold flex items-center justify-center tabular-nums"
                    >
                      {cartCount}
                    </span>
                  ) : null}
                </Link>

                <Link
                  to="/compare"
                  aria-label={`Compare products (${compare.length})`}
                  className="hidden sm:flex relative w-10 h-10 lg:w-11 lg:h-11 rounded-[10px] bg-white/15 hover:bg-white/25 text-[var(--accent-gold)] items-center justify-center transition-colors"
                  title="Compare Products"
                >
                  <GitCompareArrows className="w-5 h-5" />
                  {compare.length > 0 ? (
                    <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[var(--accent-gold)] text-[#111111] text-[11px] font-bold flex items-center justify-center">
                      {compare.length}
                    </span>
                  ) : null}
                </Link>

                {/* Reference-matched Sun/Moon Theme Toggle Button */}
                <button
                  type="button"
                  onClick={() => setDarkMode((v) => !v)}
                  aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                  title={darkMode ? 'Light mode' : 'Dark mode'}
                  className="w-10 h-10 lg:w-11 lg:h-11 rounded-[10px] bg-white/15 hover:bg-white/25 text-[var(--accent-gold)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Row 2: Search + Drawer Trigger */}
            <div className="flex lg:hidden items-center gap-2 mt-2.5">
              <form onSubmit={handleSearchSubmit} className="flex-1" role="search">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search for the item"
                    aria-label="Mobile product search"
                    className="w-full h-10 pl-9 pr-3 rounded-[10px] bg-white text-[#111111] placeholder:text-[#737373] text-sm"
                  />
                </div>
              </form>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open categories and menu"
                className="w-10 h-10 rounded-[10px] bg-white text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Desktop Row 3: EXPLORE ALL + 10-Category White Pill Strip */}
            <div className="hidden lg:flex items-center gap-3 mt-3.5 relative">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExploreOpen((v) => !v)}
                  aria-expanded={exploreOpen}
                  className="inline-flex items-center gap-2 h-11 px-4 rounded-[10px] bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#111111] text-xs font-extrabold tracking-wide uppercase transition-colors cursor-pointer shrink-0"
                >
                  EXPLORE ALL <ChevronDown className="w-4 h-4" />
                </button>
                {exploreOpen ? (
                  <div className="absolute top-[52px] left-0 z-50 w-[680px] rounded-[16px] bg-white text-[#111111] border border-[var(--border-subtle)] shadow-2xl p-5 grid grid-cols-3 gap-4">
                    {primaryCategories.map((cat) => {
                      const subs = catalogRepo.getSubcategories(cat.id);
                      return (
                        <div key={cat.id}>
                          <Link
                            to={`/categories/${cat.slug}`}
                            className="text-sm font-bold text-[#111111] hover:text-[var(--accent-bronze)] block mb-1"
                          >
                            {cat.name}
                          </Link>
                          <ul className="space-y-1">
                            {subs.map((sub) => (
                              <li key={sub.id}>
                                <Link
                                  to={`/categories/${cat.slug}/${sub.slug}`}
                                  className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-bronze)]"
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <div className="h-6 w-px bg-white/20" aria-hidden="true" />

              {/* White pill bar with 10 categories — overflow-visible so hover dropdowns never clip */}
              <nav
                aria-label="Product categories"
                className="flex-1 min-w-0 flex items-center justify-between bg-white text-[#111111] rounded-[12px] px-2 xl:px-4 h-11 overflow-visible"
              >
                {primaryCategories.map((cat, idx) => {
                  const subs = catalogRepo.getSubcategories(cat.id);
                  const catBrands = brands.filter((b) => b.categoryIds.includes(cat.id)).slice(0, 9);
                  const isOpen = hoveredCatId === cat.id;
                  const alignRight = idx >= 6;
                  return (
                    <div
                      key={cat.id}
                      className="relative h-full flex items-center"
                      onMouseEnter={() => setHoveredCatId(cat.id)}
                      onMouseLeave={() => setHoveredCatId(null)}
                    >
                      <Link
                        to={`/categories/${cat.slug}`}
                        className={`inline-flex items-center gap-0.5 xl:gap-1 text-[10.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap px-0.5 xl:px-1.5 py-2 ${
                          isOpen ? 'text-[var(--accent-bronze)]' : 'text-[#111111] hover:text-[var(--accent-bronze)]'
                        }`}
                      >
                        {cat.name}
                        <ChevronDown
                          className={`w-3 h-3 xl:w-3.5 xl:h-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[var(--accent-bronze)]' : ''
                          }`}
                        />
                      </Link>
                      {isOpen ? (
                        <div
                          className={`absolute top-full ${alignRight ? 'right-0' : 'left-0'} pt-1 z-50 w-[440px]`}
                        >
                          <div className="rounded-[16px] bg-white border border-[var(--border-subtle)] shadow-2xl p-5 nc-animate-fade-up">
                            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[var(--border-subtle)]">
                              <Link
                                to={`/categories/${cat.slug}`}
                                className="text-sm font-extrabold text-[#111111] hover:text-[var(--accent-bronze)]"
                              >
                                All {cat.name} →
                              </Link>
                              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                                {subs.length} Subcategories
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
                              {subs.map((sub) => (
                                <Link
                                  key={sub.id}
                                  to={`/categories/${cat.slug}/${sub.slug}`}
                                  className="py-1 font-semibold text-[#111111] hover:text-[var(--accent-bronze)] transition-colors"
                                >
                                  {sub.name}
                                </Link>
                              ))}
                              {catBrands.map((b) => (
                                <Link
                                  key={b.id}
                                  to={`/categories/${cat.slug}?brand=${b.slug}`}
                                  className="py-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent-bronze)] transition-colors"
                                >
                                  {b.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* ANNOUNCEMENT TICKER STRIP (Home & PDP, matching reference) */}
      {(location.pathname === '/' || isPdp) ? (
        <div className="bg-white border-b border-[var(--border-subtle)] overflow-hidden py-2">
          <div className="nc-ticker-track">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                to={item.to}
                className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[var(--text-primary)] hover:text-[var(--accent-bronze)] px-6 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-price-gold)] shrink-0" />
                <span>{item.text}</span>
                <span className="text-[var(--border-subtle)] pl-4">|</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {/* MOBILE CATEGORY & NAVIGATION DRAWER */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-[85%] max-w-sm bg-white h-full overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
              <span className="font-black text-lg">NOVA Circuit</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Link to="/brands" className="rounded-lg bg-[var(--bg-warm-tint)] px-3 py-2 text-xs font-bold text-center">
                  Brands
                </Link>
                <Link to="/online-exclusive" className="rounded-lg bg-[var(--bg-warm-tint)] px-3 py-2 text-xs font-bold text-center">
                  Online Exclusive
                </Link>
                <Link to="/offer" className="rounded-lg bg-[var(--accent-bronze)] text-white px-3 py-2 text-xs font-bold text-center">
                  Offers
                </Link>
                <Link to="/pre-order" className="rounded-lg bg-[#111111] text-white px-3 py-2 text-xs font-bold text-center">
                  Pre-Order
                </Link>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">Categories</h3>
                <ul className="divide-y divide-[var(--border-subtle)]">
                  {primaryCategories.map((c) => (
                    <li key={c.id}>
                      <Link
                        to={`/categories/${c.slug}`}
                        className="flex items-center justify-between py-2.5 text-sm font-semibold"
                      >
                        <span>{c.name}</span>
                        <ChevronDown className="w-4 h-4 -rotate-90 text-[var(--text-muted)]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2 text-sm">
                <Link to="/order-tracking" className="block py-1 font-medium">Order Tracking</Link>
                <Link to="/trade-in" className="block py-1 font-medium">Demo Trade-In</Link>
                <Link to="/support" className="block py-1 font-medium">Support &amp; Branches</Link>
                <Link to="/blogs" className="block py-1 font-medium">Blogs</Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* MAIN PAGE CONTENT */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* NEWSLETTER & FOOTER */}
      <footer className={`mt-14 ${isPdp ? 'pb-28 lg:pb-24' : 'pb-24 lg:pb-8'}`}>
        {/* Newsletter Card */}
        <div className="nc-container mb-8">
          <div className="rounded-[20px] bg-[var(--bg-warm-tint)] border border-[#eedcc5] px-6 py-8 sm:px-10 text-center">
            <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight uppercase mb-2">
              Subscribe to Our Newsletter
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl mx-auto mb-5">
              Receive simulated launch notes, seasonal BDT offer schedules, and demo buying guides. Stored locally only.
            </p>
            {newsletterEmail ? (
              <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-xl bg-white border border-[var(--border-subtle)] px-4 py-2.5 text-sm">
                <span className="font-semibold text-[var(--badge-stock-bg)]">
                  Subscribed locally as {newsletterEmail}
                </span>
                <Link to="/newsletter-unsubscribe" className="text-xs underline text-[var(--text-secondary)]">
                  Manage / Unsubscribe
                </Link>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-lg mx-auto">
                <input
                  type="email"
                  required
                  value={newsletterInput}
                  onChange={(e) => setNewsletterInput(e.target.value)}
                  placeholder="Enter demo email (e.g. alex@example.invalid)"
                  aria-label="Newsletter email address"
                  className="w-full sm:flex-1 h-11 rounded-[10px] bg-white border border-[var(--border-subtle)] px-4 text-sm"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto h-11 px-6 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2a] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
            {newsletterFeedback ? (
              <p className="mt-2 text-xs font-medium text-[var(--accent-bronze)]" role="status">
                {newsletterFeedback}
              </p>
            ) : null}
          </div>
        </div>

        {/* Main Footer Surface */}
        <div className="nc-container">
          <div className="rounded-[24px] nc-header-dark text-neutral-300 p-6 sm:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-white/10">
              {/* Brand & Demo Identity */}
              <div className="lg:col-span-1 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-[var(--accent-gold)] text-[#111111] font-black text-lg">
                    N
                  </span>
                  <span className="text-xl font-black text-white">
                    NOVA<span className="text-[var(--accent-gold)]">.</span>
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-neutral-400">
                  {BRAND_CONFIG.demoNotice}
                </p>
                <div className="text-xs space-y-1 text-neutral-300">
                  <div>Hotline: {BRAND_CONFIG.hotline}</div>
                  <div>Email: {BRAND_CONFIG.email}</div>
                </div>
              </div>

              {/* Company */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-3">Company</h3>
                <ul className="space-y-2 text-xs">
                  <li><Link to="/about-us" className="hover:text-[var(--accent-gold)]">About Us</Link></li>
                  <li><Link to="/career" className="hover:text-[var(--accent-gold)]">Careers</Link></li>
                  <li><Link to="/blogs" className="hover:text-[var(--accent-gold)]">Blogs &amp; Guides</Link></li>
                  <li><Link to="/press-coverage" className="hover:text-[var(--accent-gold)]">Press Coverage</Link></li>
                  <li><Link to="/announcement" className="hover:text-[var(--accent-gold)]">Announcements</Link></li>
                  <li><Link to="/corporate" className="hover:text-[var(--accent-gold)]">Corporate / B2B</Link></li>
                  <li><Link to="/stores" className="hover:text-[var(--accent-gold)]">Store Locations</Link></li>
                </ul>
              </div>

              {/* Help Center */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-3">Help Center</h3>
                <ul className="space-y-2 text-xs">
                  <li><Link to="/order-tracking" className="hover:text-[var(--accent-gold)]">Order Tracking</Link></li>
                  <li><Link to="/support" className="hover:text-[var(--accent-gold)]">Support Ticket</Link></li>
                  <li><Link to="/trade-in" className="hover:text-[var(--accent-gold)]">Trade-In Estimator</Link></li>
                  <li><Link to="/pre-order" className="hover:text-[var(--accent-gold)]">Pre-Order Request</Link></li>
                  <li><Link to="/feedback" className="hover:text-[var(--accent-gold)]">Send Feedback</Link></li>
                  <li><Link to="/faq" className="hover:text-[var(--accent-gold)]">FAQs</Link></li>
                  <li><Link to="/newsletter-unsubscribe" className="hover:text-[var(--accent-gold)]">Newsletter Preferences</Link></li>
                </ul>
              </div>

              {/* Terms & Policies */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-3">Terms &amp; Policies</h3>
                <ul className="space-y-1.5 text-xs">
                  <li><Link to="/terms-conditions" className="hover:text-[var(--accent-gold)]">Terms &amp; Conditions</Link></li>
                  <li><Link to="/privacy-policy" className="hover:text-[var(--accent-gold)]">Privacy Policy</Link></li>
                  <li><Link to="/warranty-policy" className="hover:text-[var(--accent-gold)]">Warranty Policy</Link></li>
                  <li><Link to="/emi-policy" className="hover:text-[var(--accent-gold)]">EMI Policy</Link></li>
                  <li><Link to="/delivery-policy" className="hover:text-[var(--accent-gold)]">Delivery Policy</Link></li>
                  <li><Link to="/refund-policy" className="hover:text-[var(--accent-gold)]">Refund Policy</Link></li>
                  <li><Link to="/exchange-policy" className="hover:text-[var(--accent-gold)]">Exchange Policy</Link></li>
                  <li><Link to="/cancellation-policy" className="hover:text-[var(--accent-gold)]">Cancellation Policy</Link></li>
                  <li><Link to="/sitemap" className="text-[var(--accent-gold)] hover:underline">All Policies &amp; Sitemap</Link></li>
                </ul>
              </div>

              {/* Branch Locations (expandable) */}
              <div id="footer-branches">
                <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-3">Branch Locations</h3>
                <ul className="space-y-2 text-xs">
                  {branches.slice(0, 4).map((br) => {
                    const expanded = expandedBranchId === br.id;
                    return (
                      <li key={br.id} className="rounded-lg bg-white/5 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => setExpandedBranchId(expanded ? null : br.id)}
                          aria-expanded={expanded}
                          className="w-full flex items-center justify-between text-left font-semibold text-white cursor-pointer"
                        >
                          <span className="truncate pr-2">{br.city} — {br.name.split('—')[1]?.trim() ?? br.name}</span>
                          <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                        </button>
                        {expanded ? (
                          <div className="mt-1.5 text-[11px] text-neutral-400 space-y-0.5">
                            <p>{br.address}</p>
                            <p>{br.hours}</p>
                            <p>{br.phone}</p>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
              <span>{BRAND_CONFIG.copyright}</span>
              <div className="flex flex-wrap items-center gap-4">
                <Link to="/dev/components" className="hover:text-[var(--accent-gold)]">Component Gallery</Link>
                <Link to="/sitemap" className="hover:text-[var(--accent-gold)]">Sitemap</Link>
                <Link to="/cookies-policy" className="hover:text-[var(--accent-gold)]">Cookies</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* MOBILE FLOATING BOTTOM NAVIGATION (Home, Offer, Category, Pre-order, Profile)
          Hidden on PDP so it never overlaps the fixed PDP purchase bar */}
      {!isPdp ? (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-[22px] bg-[var(--bg-mobile-dock)] backdrop-blur-md border border-white/10 shadow-[var(--shadow-floating)] px-2 py-1.5"
        >
          <ul className="grid grid-cols-5 items-center text-[11px] font-medium text-neutral-300">
            {[
              { to: '/', label: 'Home', icon: Home },
              { to: '/offer', label: 'Offer', icon: Tag },
              { to: '/categories', label: 'Category', icon: Grid2x2 },
              { to: '/pre-order', label: 'Pre-order', icon: Package },
              { to: sessionCustomerId ? '/account' : '/auth/login', label: 'Profile', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex flex-col items-center justify-center gap-1 py-1.5 rounded-[16px] transition-colors ${
                        isActive ? 'bg-white/12 text-[var(--accent-gold)] font-bold' : 'text-neutral-300'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
