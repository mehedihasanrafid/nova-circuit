import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { SectionHeading } from '@/design/primitives/SectionHeading';
import { ProductCard } from '@/design/primitives/ProductCard';
import { CampaignTimer } from '@/design/primitives/CampaignTimer';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function HomePage() {
  usePageMeta({
    title: 'NOVA Circuit | Electronics & Smart Devices Storefront (Demo)',
    description: 'Explore fictional smartphones, tablets, laptops, smart watches, audio, and accessories in BDT.',
  });

  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [flashTab, setFlashTab] = useState<'newest' | 'popular'>('newest');
  const [flashPage, setFlashPage] = useState(0);
  const [flashInView, setFlashInView] = useState(false);
  const [flashHovered, setFlashHovered] = useState(false);
  const flashSectionRef = useRef<HTMLElement>(null);
  const [trendingTab, setTrendingTab] = useState<'newest' | 'best_seller' | 'best_value'>('newest');
  const [newTab, setNewTab] = useState<'newest' | 'popular'>('newest');
  const [seoExpanded, setSeoExpanded] = useState(false);

  const { heroSlides, promoPairOne, clipBanners, promoPairTwo } = catalogRepo.homeConfig;
  const primaryCategories = useMemo(() => catalogRepo.getPrimaryCategories(), []);
  const brands = useMemo(() => catalogRepo.getBrands(), []);
  const articles = useMemo(() => catalogRepo.getArticles().slice(0, 4), []);
  const activeFlashCampaign = catalogRepo.getCampaigns()[0];

  // Faster hero carousel autoplay (2.8s)
  useEffect(() => {
    if (heroPaused) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [heroSlides.length, heroPaused]);

  // Detect when Flash Sale is visible in viewport
  useEffect(() => {
    const el = flashSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setFlashInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-slide Flash Sale carousel whenever it's in viewport or mouse hovers over it
  useEffect(() => {
    if (!flashInView && !flashHovered) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setFlashPage((prev) => (prev + 1) % 3);
    }, 2600);
    return () => window.clearInterval(id);
  }, [flashInView, flashHovered]);

  const flashPages = useMemo(() => {
    const base = catalogRepo.getProductsByCollection('flash-sale');
    const sorted = [...base].sort((a, b) =>
      flashTab === 'newest' ? b.createdAt.localeCompare(a.createdAt) : b.popularity - a.popularity
    );
    const pool = sorted.length >= 15 ? sorted : [...sorted, ...sorted, ...sorted];
    return [pool.slice(0, 5), pool.slice(5, 10), pool.slice(10, 15)];
  }, [flashTab]);

  const trendingProducts = useMemo(() => {
    const base = catalogRepo.getProductsByCollection('trending-now');
    const sorted = [...base].sort((a, b) => {
      if (trendingTab === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (trendingTab === 'best_seller') return b.popularity - a.popularity;
      const aMin = Math.min(...catalogRepo.getPublicSkusForProduct(a.id).map((s) => s.offer));
      const bMin = Math.min(...catalogRepo.getPublicSkusForProduct(b.id).map((s) => s.offer));
      return aMin - bMin;
    });
    return sorted.slice(0, 8);
  }, [trendingTab]);

  const newArrivalProducts = useMemo(() => {
    const base = catalogRepo.getProductsByCollection('new-arrivals');
    const sorted = [...base].sort((a, b) =>
      newTab === 'newest' ? b.createdAt.localeCompare(a.createdAt) : b.popularity - a.popularity
    );
    return sorted.slice(0, 8);
  }, [newTab]);

  const popularProducts = useMemo(() => catalogRepo.getProductsByCollection('most-popular').slice(0, 4), []);
  const dailyDeals = useMemo(() => catalogRepo.getProductsByCollection('hot-deal').slice(0, 4), []);
  const featuredProducts = useMemo(() => catalogRepo.getProductsByCollection('feature-product').slice(0, 4), []);

  const tabBtn = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--accent-bronze)] text-white'
        : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-warm-tint)]'
    }`;

  return (
    <div className="space-y-10 sm:space-y-14 pb-4">
      <h1 className="sr-only">NOVA Circuit — Fictional Electronics Storefront</h1>

      {/* 03. SMOOTH SLIDING HERO CAROUSEL — continuous horizontal track with peeking next slide */}
      <section
        aria-label="Featured promotions"
        className="nc-container pt-4 sm:pt-5"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="relative overflow-hidden rounded-[20px] sm:rounded-[24px]">
          <div
            className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${heroIdx * 100}%)` }}
          >
            {heroSlides.map((slide, sIdx) => {
              const peekSlide = heroSlides[(sIdx + 1) % heroSlides.length];
              return (
                <div
                  key={slide.id}
                  className="w-full shrink-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
                >
                  {/* Primary Slide */}
                  <div className="lg:col-span-8 relative rounded-[20px] sm:rounded-[24px] overflow-hidden bg-[#12100e] min-h-[210px] sm:min-h-[340px] lg:min-h-[400px] flex items-center group">
                    <img
                      src={catalogRepo.getMediaSrc(slide.imageId)}
                      alt={slide.title}
                      className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[2800ms] ease-out ${
                        heroIdx === sIdx ? 'scale-105' : 'scale-100'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
                    <div className="relative z-10 p-6 sm:py-10 sm:pr-10 sm:pl-16 max-w-lg text-white space-y-3">
                      <span className="inline-block rounded-full bg-[var(--accent-gold)]/25 border border-[var(--accent-gold)] text-[#f7e0be] text-[10px] sm:text-xs font-bold tracking-wider uppercase px-3 py-1">
                        {slide.eyebrow}
                      </span>
                      <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                        {slide.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-neutral-200 line-clamp-2 sm:line-clamp-none">
                        {slide.subtitle}
                      </p>
                      <div className="pt-1">
                        <Link
                          to={slide.to}
                          className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[#111111] text-xs sm:text-sm font-bold px-5 py-2.5 transition-colors"
                        >
                          {slide.ctaLabel}
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Peeking Next Slide (Desktop) */}
                  <Link
                    to={peekSlide.to}
                    className="hidden lg:flex lg:col-span-4 relative rounded-[24px] overflow-hidden bg-[#181410] min-h-[400px] items-end p-7 group"
                  >
                    <img
                      src={catalogRepo.getMediaSrc(peekSlide.imageId)}
                      alt={peekSlide.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                    <div className="relative z-10 text-white space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                        {peekSlide.eyebrow}
                      </span>
                      <div className="text-xl font-extrabold leading-snug">{peekSlide.title}</div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#f3d9b5]">
                        Explore <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Carousel prev/next arrows */}
          <button
            type="button"
            onClick={() => setHeroIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#111111] items-center justify-center shadow cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setHeroIdx((prev) => (prev + 1) % heroSlides.length)}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#111111] items-center justify-center shadow cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Reference-matched Carousel Dots (gold elongated active pill) */}
        <div className="flex items-center justify-center gap-2 mt-4" role="tablist" aria-label="Hero slides">
          {heroSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === heroIdx}
              aria-label={`Show slide ${idx + 1}: ${s.title}`}
              onClick={() => setHeroIdx(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === heroIdx ? 'w-7 bg-[var(--accent-gold)]' : 'w-2 bg-neutral-300 hover:bg-neutral-400'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 04. CATEGORY SHORTCUTS (10 tiles in verified order) */}
      <section className="nc-container" aria-label="Product categories">
        <SectionHeading primary="Cat" accent="egories" noSpace seeAllTo="/categories" />
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-10 gap-3 sm:gap-4">
          {primaryCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group flex flex-col items-center text-center gap-2"
            >
              <div className="w-full aspect-square rounded-[20px] sm:rounded-[24px] bg-[var(--bg-surface-muted)] group-hover:bg-[var(--bg-warm-tint)] border border-transparent group-hover:border-[var(--border-warm)] p-3 sm:p-4 flex items-center justify-center transition-all">
                <img
                  src={catalogRepo.getMediaSrc(cat.imageId)}
                  alt={cat.name}
                  width={120}
                  height={120}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-bronze)] leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 05. FLASH SALE PRODUCTS — Full-bleed deep bronze-brown band with smooth viewport/hover carousel! */}
      <section
        ref={flashSectionRef}
        onMouseEnter={() => setFlashHovered(true)}
        onMouseLeave={() => setFlashHovered(false)}
        className="nc-flash-band py-10 sm:py-12"
        aria-label="Flash sale"
      >
        <div className="nc-container space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Flash Sale</h2>
              {activeFlashCampaign ? (
                <CampaignTimer
                  startsAt={activeFlashCampaign.startsAt}
                  endsAt={activeFlashCampaign.endsAt}
                  compact
                />
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFlashPage((prev) => (prev - 1 + 3) % 3)}
                aria-label="Previous flash sale items"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setFlashPage((prev) => (prev + 1) % 3)}
                aria-label="Next flash sale items"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                to="/offer/stock-clearance-offer"
                className="inline-flex items-center justify-center rounded-[10px] bg-white hover:bg-[var(--bg-warm-tint)] text-[#111111] text-xs sm:text-sm font-bold px-4 py-2 transition-colors"
              >
                See All
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setFlashTab('newest'); setFlashPage(0); }}
              className={`rounded-[10px] px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                flashTab === 'newest'
                  ? 'bg-[#9b764d] text-white'
                  : 'bg-white text-[#111111] hover:bg-[var(--bg-warm-tint)]'
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => { setFlashTab('popular'); setFlashPage(0); }}
              className={`rounded-[10px] px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                flashTab === 'popular'
                  ? 'bg-[#9b764d] text-white'
                  : 'bg-white text-[#111111] hover:bg-[var(--bg-warm-tint)]'
              }`}
            >
              Popular
            </button>
          </div>

          {/* Smooth sliding horizontal Flash Sale track */}
          <div className="overflow-hidden -mx-1 px-1 py-1">
            <div
              className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(-${flashPage * 100}%)` }}
            >
              {flashPages.map((group, gIdx) => (
                <div
                  key={`flash-group-${gIdx}`}
                  className="w-full shrink-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
                >
                  {group.map((p, idx) => (
                    <ProductCard key={`${p.id}-${gIdx}-${idx}`} product={p} />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Reference-matched Flash Sale Carousel Pagination Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Flash sale slide ${idx + 1}`}
                onClick={() => setFlashPage(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  flashPage === idx ? 'w-7 bg-[var(--accent-gold)]' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 06. PROMOTIONAL ARTWORK PAIR #1 */}
      <section className="nc-container" aria-label="Seasonal spotlights">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promoPairOne.map((banner) => (
            <Link
              key={banner.id}
              to={banner.to}
              className="group relative rounded-[20px] overflow-hidden min-h-[190px] sm:min-h-[230px] flex items-end p-6 bg-[#14110f]"
            >
              <img
                src={catalogRepo.getMediaSrc(banner.imageId)}
                alt={banner.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="relative z-10 text-white">
                <h3 className="text-lg sm:text-2xl font-extrabold">{banner.title}</h3>
                <p className="text-xs sm:text-sm text-neutral-200 mt-1">{banner.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 07. TRENDING COLLECTION */}
      <section className="nc-container" aria-label="Trending now">
        <SectionHeading
          primary="Trending"
          accent="Now"
          seeAllTo="/trending-now"
          rightSlot={
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setTrendingTab('newest')} className={tabBtn(trendingTab === 'newest')}>
                Newest
              </button>
              <button type="button" onClick={() => setTrendingTab('best_seller')} className={tabBtn(trendingTab === 'best_seller')}>
                Best Seller
              </button>
              <button type="button" onClick={() => setTrendingTab('best_value')} className={tabBtn(trendingTab === 'best_value')}>
                Best Value
              </button>
            </div>
          }
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {trendingProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 08. CLIP-TO-CART THEMED SHOWCASE */}
      <section className="nc-container" aria-label="Clip to cart showcase">
        <SectionHeading primary="Clip to" accent="Cart" seeAllTo="/online-exclusive" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clipBanners.map((banner) => (
            <Link
              key={banner.id}
              to={banner.to}
              className="group relative rounded-[20px] overflow-hidden min-h-[200px] sm:min-h-[240px] flex items-end p-6 bg-[#14110f]"
            >
              <img
                src={catalogRepo.getMediaSrc(banner.imageId)}
                alt={banner.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
              <div className="relative z-10 text-white max-w-sm">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[var(--accent-gold)] mb-1">
                  CURATED DEMO SPOTLIGHT
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold">{banner.title}</h3>
                <p className="text-xs sm:text-sm text-neutral-200 mt-1">{banner.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 09. SHOP BY BRAND */}
      <section className="nc-container" aria-label="Shop by brand">
        <SectionHeading primary="Shop by" accent="Brand" seeAllTo="/brands" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {brands.slice(0, 12).map((brand) => (
            <Link
              key={brand.id}
              to={`/brands/${brand.slug}`}
              className="flex flex-col items-center justify-center gap-2 rounded-[16px] bg-white border border-[var(--border-card)] hover:border-[var(--border-warm)] shadow-[var(--shadow-card)] p-4 transition-all"
            >
              <img
                src={catalogRepo.getMediaSrc(brand.imageId)}
                alt={brand.name}
                width={140}
                height={48}
                loading="lazy"
                className="h-10 object-contain"
              />
              <span className="text-xs font-semibold text-[var(--text-secondary)]">{brand.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. NEW ARRIVALS */}
      <section className="nc-container" aria-label="New arrivals">
        <SectionHeading
          primary="New"
          accent="Arrivals"
          seeAllTo="/new-arrivals"
          rightSlot={
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setNewTab('newest')} className={tabBtn(newTab === 'newest')}>
                Newest
              </button>
              <button type="button" onClick={() => setNewTab('popular')} className={tabBtn(newTab === 'popular')}>
                Popular
              </button>
            </div>
          }
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {newArrivalProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 11. PROMOTIONAL ARTWORK PAIR #2 */}
      <section className="nc-container" aria-label="Category highlights">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promoPairTwo.map((banner) => (
            <Link
              key={banner.id}
              to={banner.to}
              className="group relative rounded-[20px] overflow-hidden min-h-[180px] sm:min-h-[210px] flex items-end p-6 bg-[#14110f]"
            >
              <img
                src={catalogRepo.getMediaSrc(banner.imageId)}
                alt={banner.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="relative z-10 text-white">
                <h3 className="text-lg sm:text-xl font-extrabold">{banner.title}</h3>
                <p className="text-xs sm:text-sm text-neutral-200 mt-1">{banner.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 12. POPULAR PRODUCTS */}
      <section className="nc-container" aria-label="Popular products">
        <SectionHeading primary="Popular" accent="Products" seeAllTo="/most-popular" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {popularProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 13. DAILY DEALS */}
      <section className="nc-container" aria-label="Daily deals">
        <SectionHeading primary="Daily" accent="Deals" seeAllTo="/hot-deal" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {dailyDeals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 14. FEATURED PRODUCTS */}
      <section className="nc-container" aria-label="Featured products">
        <SectionHeading primary="Featured" accent="Products" seeAllTo="/feature-product" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 15. LATEST BLOG */}
      <section className="nc-container" aria-label="Latest blog">
        <SectionHeading primary="Latest" accent="Blog" seeAllTo="/blogs" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {articles.map((art) => (
            <Link
              key={art.id}
              to={`/blogs/${art.slug}`}
              className="group rounded-[16px] overflow-hidden bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-shadow flex flex-col"
            >
              <div className="aspect-video overflow-hidden bg-[#181410]">
                <img
                  src={catalogRepo.getMediaSrc(art.imageId)}
                  alt={art.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-[11px] text-[var(--accent-bronze)] font-semibold mb-1.5">
                  <span>{art.category}</span>
                  <span>•</span>
                  <span className="text-[var(--text-muted)]">{art.publishedAt}</span>
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-bronze)] line-clamp-2 mb-1.5">
                  {art.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-auto">{art.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 16. FIVE REASSURANCE ITEMS (Reference-matched centered white cards on ivory canvas) */}
      <section className="nc-container" aria-label="Demo storefront highlights">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { icon: BadgeCheck, title: '100% Original Demo Catalog' },
            { icon: Truck, title: 'Super Fast Demo Delivery' },
            { icon: CreditCard, title: '24 Months Demo EMI' },
            { icon: RefreshCw, title: '2 Years Care+ Simulation' },
            { icon: ShieldCheck, title: 'Transparent BDT Pricing' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 flex flex-col items-center text-center gap-3 hover:-translate-y-0.5 transition-transform"
              >
                <div className="w-13 h-13 rounded-full bg-[#f3efe9] flex items-center justify-center text-[#111111]">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug max-w-[140px]">
                  {item.title}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* 17. SEO / EDITORIAL OVERVIEW BLOCK — 2x2 Pastel Cards + Read More pill matching reference! */}
      <section className="nc-container space-y-5" aria-label="Storefront overview">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              bg: 'bg-[#f1f6ff]',
              title: 'NOVA Circuit — Flagship Smartphone Demo Hub',
              body: 'Explore fictional flagship, midrange, budget, and foldable phones across Nova Circuit, Orbit, Croma, and Aether with sparse SKU resolution and transparent BDT pricing.',
              link: '/categories/phones',
              linkLabel: 'Browse Phones',
            },
            {
              bg: 'bg-[#f6f1ff]',
              title: 'Productivity Tablets & Connected Displays',
              body: 'Compare Wi-Fi and 5G cellular tablets with stylus compatibility, clear storage tiers, and optional NOVA Care+ screen protection.',
              link: '/categories/tablet',
              linkLabel: 'Browse Tablets',
            },
            {
              bg: 'bg-[#fdfaf3]',
              title: 'Ultrabooks, Gaming & Creator Laptops',
              body: 'Discover Helio and Kinetix laptops featuring OLED panels, multi-region configurations, and transparent 3–24 month demo EMI plans.',
              link: '/categories/laptop',
              linkLabel: 'Browse Laptops',
            },
            {
              bg: 'bg-[#fafbe9]',
              title: 'Audio, Wearables & Smart Accessories',
              body: 'Pair your devices with Vela ANC earbuds, Lumen titanium smart watches, and AmpNest GaN fast chargers with compatible bundle discounts.',
              link: '/categories/accessories',
              linkLabel: 'Browse Accessories',
            },
          ]
            .slice(0, seoExpanded ? 4 : 4)
            .map((card) => (
              <div key={card.title} className={`rounded-[18px] ${card.bg} text-[#111111] p-6 space-y-2 border border-black/5`}>
                <h2 className="text-sm sm:text-base font-extrabold">{card.title}</h2>
                <p className="text-xs sm:text-sm text-[#3f3f46] leading-relaxed">
                  {card.body}{' '}
                  <Link to={card.link} className="text-[var(--accent-bronze)] font-semibold underline">
                    {card.linkLabel}
                  </Link>
                  .
                </p>
              </div>
            ))}
        </div>
        {seoExpanded ? (
          <p className="text-xs text-center text-[var(--text-secondary)] max-w-3xl mx-auto">
            All catalog entries, BDT prices, delivery zones, and branches belong to the fictional NOVA Circuit frontend simulation. Visit our{' '}
            <Link to="/sitemap" className="underline text-[var(--accent-bronze)]">Sitemap</Link> or{' '}
            <Link to="/dev/components" className="underline text-[var(--accent-bronze)]">Component Gallery</Link> for full architecture details.
          </p>
        ) : null}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setSeoExpanded((v) => !v)}
            className="rounded-full border border-[var(--text-primary)] px-6 py-2 text-xs font-bold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            {seoExpanded ? 'Show Less' : 'Read More'}
          </button>
        </div>
      </section>
    </div>
  );
}
