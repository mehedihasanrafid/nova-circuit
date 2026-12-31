import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { ProductCard } from '@/design/primitives/ProductCard';
import { CampaignTimer } from '@/design/primitives/CampaignTimer';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function BlogsListPage() {
  usePageMeta({ title: 'Blogs & Buying Guides | NOVA Circuit' });
  const articles = catalogRepo.getArticles();
  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Blogs' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">NOVA Journal &amp; Buying Guides</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((art) => (
          <Link key={art.id} to={`/blogs/${art.slug}`} className="group rounded-[18px] overflow-hidden bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] flex flex-col">
            <div className="aspect-video bg-[#181410] overflow-hidden">
              <img src={catalogRepo.getMediaSrc(art.imageId)} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            </div>
            <div className="p-5 flex-1 flex flex-col gap-2">
              <div className="text-xs font-bold text-[var(--accent-bronze)]">{art.category} • {art.publishedAt} • {art.readMinutes} min read</div>
              <h2 className="text-base font-extrabold group-hover:text-[var(--accent-bronze)]">{art.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{art.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const article = slug ? catalogRepo.getArticleBySlug(slug) : undefined;
  usePageMeta({ title: article ? `${article.title} | NOVA Circuit` : 'Article Not Found' });

  if (!article) return <NotFoundPage />;
  const related = catalogRepo.getArticles().filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="nc-container pb-12 max-w-4xl">
      <Breadcrumbs items={[{ label: 'Blogs', to: '/blogs' }, { label: article.title }]} />
      <article className="rounded-[24px] bg-white border border-[var(--border-card)] overflow-hidden">
        <img src={catalogRepo.getMediaSrc(article.imageId)} alt={article.title} className="w-full aspect-video object-cover" />
        <div className="p-6 sm:p-10 space-y-6">
          <div className="text-xs font-bold text-[var(--accent-bronze)]">
            {article.category} • {article.publishedAt} • {article.readMinutes} min read
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{article.title}</h1>
          {article.sections.map((s) => (
            <section key={s.heading} className="space-y-2">
              <h2 className="text-lg font-bold">{s.heading}</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
      <div className="mt-8">
        <h2 className="text-lg font-extrabold mb-3">More Buying Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {related.map((r) => (
            <Link key={r.id} to={`/blogs/${r.slug}`} className="rounded-[14px] bg-white border border-[var(--border-card)] p-4 hover:border-[var(--border-warm)]">
              <div className="text-xs text-[var(--accent-bronze)] font-bold">{r.category}</div>
              <div className="text-sm font-bold mt-1">{r.title}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AboutUsPage() {
  usePageMeta({ title: 'About Us | NOVA Circuit' });
  const metrics = [
    { label: 'Fictional Catalog Products', value: String(catalogRepo.getProducts().length) },
    { label: 'Verified Sparse SKUs', value: String(catalogRepo.getInternalSkusMap().size) },
    { label: 'Original Demo Brands', value: String(catalogRepo.getBrands().length) },
    { label: 'Fictional Retail Hubs', value: String(catalogRepo.getBranches().length) },
  ];
  return (
    <div className="nc-container pb-12 max-w-4xl">
      <Breadcrumbs items={[{ label: 'About Us' }]} />
      <div className="rounded-[24px] bg-white border border-[var(--border-card)] p-6 sm:p-10 space-y-6">
        <h1 className="text-3xl font-extrabold">About NOVA Circuit (Demo)</h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          NOVA Circuit is a fictional consumer electronics retail storefront engineered to showcase precision responsive UI geometry, deterministic BDT pricing, sparse SKU resolution, and accessible customer workflows without a live backend.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-[16px] bg-[var(--bg-warm-tint)] border border-[#eedcc5] p-4 text-center">
              <div className="text-2xl font-black text-[var(--accent-bronze)] tabular-nums">{m.value}</div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mt-1">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CareerListPage() {
  usePageMeta({ title: 'Careers | NOVA Circuit' });
  const jobs = catalogRepo.getJobs();
  const [dept, setDept] = useState('All');
  const depts = ['All', ...Array.from(new Set(jobs.map((j) => j.department)))];
  const visible = dept === 'All' ? jobs : jobs.filter((j) => j.department === dept);

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Careers' }]} />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Careers at NOVA Circuit (Demo)</h1>
        <div className="flex flex-wrap gap-1.5">
          {depts.map((d) => (
            <button key={d} type="button" onClick={() => setDept(d)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${dept === d ? 'bg-[var(--accent-bronze)] text-white' : 'bg-[var(--bg-surface-muted)]'}`}>
              {d}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((job) => (
          <Link key={job.id} to={`/career/${job.slug}`} className="rounded-[18px] bg-white border border-[var(--border-card)] hover:border-[var(--border-warm)] p-5 space-y-2 transition-colors">
            <div className="text-xs font-bold text-[var(--accent-bronze)]">{job.department} • {job.type} • {job.location}</div>
            <h2 className="text-base font-extrabold">{job.title}</h2>
            <p className="text-xs text-[var(--text-secondary)]">{job.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function CareerDetailPage() {
  const { slug } = useParams();
  const job = slug ? catalogRepo.getJobBySlug(slug) : undefined;
  const submitInquiry = useStore((s) => s.submitInquiry);
  const [applicant, setApplicant] = useState('');
  const [sentId, setSentId] = useState('');
  usePageMeta({ title: job ? `${job.title} | Careers` : 'Role Not Found' });
  if (!job) return <NotFoundPage />;

  return (
    <div className="nc-container pb-12 max-w-3xl">
      <Breadcrumbs items={[{ label: 'Careers', to: '/career' }, { label: job.title }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-5">
        <div className="text-xs font-bold text-[var(--accent-bronze)]">{job.department} • {job.location} • {job.type}</div>
        <h1 className="text-2xl font-extrabold">{job.title}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{job.summary}</p>
        <div>
          <h2 className="text-sm font-bold mb-2">Responsibilities</h2>
          <ul className="list-disc pl-5 text-xs space-y-1 text-[var(--text-secondary)]">
            {job.responsibilities.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold mb-2">Requirements</h2>
          <ul className="list-disc pl-5 text-xs space-y-1 text-[var(--text-secondary)]">
            {job.requirements.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const inq = submitInquiry('career', { role: job.title, applicant });
            setSentId(inq.id);
          }}
          className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row gap-2"
        >
          <input type="text" required placeholder="Fictional candidate name" value={applicant} onChange={(e) => setApplicant(e.target.value)} className="flex-1 h-10 rounded-[10px] border border-[var(--border-subtle)] px-3 text-xs" />
          <button type="submit" className="h-10 px-5 rounded-[10px] bg-[#111111] text-white text-xs font-bold cursor-pointer">
            Send Local Inquiry
          </button>
        </form>
        {sentId ? <p className="text-xs font-bold text-[var(--badge-stock-bg)]">Demo application saved locally: {sentId}</p> : null}
      </div>
    </div>
  );
}

export function AnnouncementsPage({ kind }: { kind: 'press' | 'announcement' }) {
  usePageMeta({ title: kind === 'press' ? 'Press Coverage | NOVA Circuit' : 'Announcements | NOVA Circuit' });
  const list = catalogRepo.getAnnouncements(kind);
  return (
    <div className="nc-container pb-12 max-w-4xl">
      <Breadcrumbs items={[{ label: kind === 'press' ? 'Press Coverage' : 'Announcements' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">
        {kind === 'press' ? 'Press Coverage (Fictional Demo)' : 'Store Announcements'}
      </h1>
      <div className="space-y-4">
        {list.map((item) => (
          <article key={item.id} className="rounded-[18px] bg-white border border-[var(--border-card)] p-5 space-y-2">
            <div className="text-xs font-bold text-[var(--accent-bronze)]">{item.source} • {item.publishedAt}</div>
            <h2 className="text-base font-extrabold">{item.title}</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function FaqPage() {
  usePageMeta({ title: 'Frequently Asked Questions | NOVA Circuit' });
  const faqs = catalogRepo.getFaqs();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="nc-container pb-12 max-w-3xl">
      <Breadcrumbs items={[{ label: 'FAQ' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">Frequently Asked Questions</h1>
      <div className="space-y-2.5">
        {faqs.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="rounded-[14px] bg-white border border-[var(--border-card)] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : f.id)}
                aria-expanded={open}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-sm cursor-pointer"
              >
                <span>{f.question}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open ? (
                <div className="px-5 pb-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {f.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NewsletterUnsubscribePage() {
  usePageMeta({ title: 'Newsletter Preferences | NOVA Circuit' });
  const newsletterEmail = useStore((s) => s.newsletterEmail);
  const unsubscribeNewsletter = useStore((s) => s.unsubscribeNewsletter);
  const [done, setDone] = useState(false);

  return (
    <div className="nc-container pb-12 max-w-xl">
      <Breadcrumbs items={[{ label: 'Newsletter Unsubscribe' }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-8 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Newsletter Preferences (Local Demo)</h1>
        {done || !newsletterEmail ? (
          <p className="text-sm text-[var(--text-secondary)]">
            You are not currently subscribed in local browser storage.
          </p>
        ) : (
          <>
            <p className="text-sm text-[var(--text-secondary)]">
              Currently subscribed locally as <strong>{newsletterEmail}</strong>.
            </p>
            <button
              type="button"
              onClick={() => { unsubscribeNewsletter(); setDone(true); }}
              className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-2.5 cursor-pointer"
            >
              Unsubscribe Locally
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function PolicyPage({ slug }: { slug: string }) {
  const policy = catalogRepo.getPolicyBySlug(slug);
  const allPolicies = catalogRepo.getPolicies();
  usePageMeta({ title: policy ? `${policy.title} | NOVA Circuit` : 'Policy Not Found' });
  if (!policy) return <NotFoundPage />;

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: policy.title }]} />
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        <aside className="rounded-[16px] bg-white border border-[var(--border-card)] p-4">
          <div className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">All 15 Demo Policies</div>
          <ul className="space-y-1 text-xs">
            {allPolicies.map((p) => (
              <li key={p.slug}>
                <Link
                  to={`/${p.slug}`}
                  className={`block rounded-lg px-3 py-2 font-medium ${
                    p.slug === slug ? 'bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] font-bold' : 'hover:bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <article className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <span className="inline-block rounded-full bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-[var(--accent-bronze)] text-[11px] font-bold px-3 py-0.5 mb-2">
              NON-LEGAL SAMPLE • VERSION {policy.version} • EFFECTIVE {policy.effectiveDate}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{policy.title}</h1>
          </div>
          {policy.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-base font-bold">{sec.heading}</h2>
              {sec.paragraphs.map((para, i) => (
                <p key={i} className="text-sm text-[var(--text-secondary)] leading-relaxed">{para}</p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

export function SitemapPage() {
  usePageMeta({ title: 'Sitemap | NOVA Circuit' });
  const categories = catalogRepo.getPrimaryCategories();
  const policies = catalogRepo.getPolicies();
  const campaigns = catalogRepo.getCampaigns().slice(0, 6);

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Sitemap' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">Storefront Sitemap</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5 space-y-2">
          <h2 className="font-bold text-[var(--accent-bronze)]">Categories</h2>
          <ul className="space-y-1.5 text-xs">
            <li><Link to="/categories" className="hover:underline">All Categories Directory</Link></li>
            {categories.map((c) => (
              <li key={c.id}><Link to={`/categories/${c.slug}`} className="hover:underline">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5 space-y-2">
          <h2 className="font-bold text-[var(--accent-bronze)]">Storefront &amp; Services</h2>
          <ul className="space-y-1.5 text-xs">
            <li><Link to="/brands" className="hover:underline">Brands Directory</Link></li>
            <li><Link to="/offer" className="hover:underline">Offers &amp; Campaigns</Link></li>
            {campaigns.map((c) => (
              <li key={c.id}><Link to={`/offer/${c.slug}`} className="hover:underline">{c.title}</Link></li>
            ))}
            <li><Link to="/pre-order" className="hover:underline">Pre-Order Request</Link></li>
            <li><Link to="/trade-in" className="hover:underline">Trade-In Estimator</Link></li>
            <li><Link to="/order-tracking" className="hover:underline">Order Tracking</Link></li>
            <li><Link to="/support" className="hover:underline">Support &amp; Branches</Link></li>
            <li><Link to="/corporate" className="hover:underline">Corporate / B2B</Link></li>
            <li><Link to="/feedback" className="hover:underline">Feedback</Link></li>
            <li><Link to="/dev/components" className="hover:underline">Component State Gallery</Link></li>
          </ul>
        </div>
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5 space-y-2">
          <h2 className="font-bold text-[var(--accent-bronze)]">All 15 Policies</h2>
          <ul className="space-y-1.5 text-xs">
            {policies.map((p) => (
              <li key={p.slug}><Link to={`/${p.slug}`} className="hover:underline">{p.title}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ComponentGalleryPage() {
  usePageMeta({ title: 'Component Evidence & State Atlas | NOVA Circuit' });
  const sampleProducts = catalogRepo.getProducts().slice(0, 4);
  const campaigns = catalogRepo.getCampaigns();
  return (
    <div className="nc-container pb-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Component Gallery' }]} />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Component Evidence &amp; State Atlas</h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Interactive gallery verifying measured tokens, buttons, timers (active/scheduled/expired), and product card states.
        </p>
      </div>

      <section className="rounded-[18px] bg-white border border-[var(--border-card)] p-6 space-y-4">
        <h2 className="text-base font-bold">Measured Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
          {[
            ['Obsidian Header', '#111111'],
            ['Accent Gold', '#C89D66'],
            ['Accent Bronze', '#6D3F0E'],
            ['Price Gold', '#B47B2B'],
            ['Sand CTA', '#E8D2B5'],
            ['Discount Coral', '#FF7575'],
          ].map(([label, hex]) => (
            <div key={label} className="rounded-xl border border-[var(--border-subtle)] p-2.5">
              <div className="h-10 rounded-lg mb-2" style={{ backgroundColor: hex }} />
              <div className="font-bold">{label}</div>
              <div className="font-mono text-[11px] text-[var(--text-muted)]">{hex}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[18px] bg-white border border-[var(--border-card)] p-6 space-y-3">
        <h2 className="text-base font-bold">Campaign Timer States (Active / Scheduled / Expired)</h2>
        <div className="flex flex-wrap gap-6">
          <div>
            <div className="text-xs font-semibold mb-1">Active</div>
            <CampaignTimer startsAt={campaigns[0].startsAt} endsAt={campaigns[0].endsAt} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1">Scheduled</div>
            <CampaignTimer startsAt={campaigns[6].startsAt} endsAt={campaigns[6].endsAt} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1">Expired</div>
            <CampaignTimer startsAt={campaigns[8].startsAt} endsAt={campaigns[8].endsAt} />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold">Product Cards (C09 / C10 / C11)</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {sampleProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  usePageMeta({ title: '404 Not Found | NOVA Circuit' });
  return (
    <div className="nc-container py-20 text-center space-y-4">
      <div className="text-5xl font-black text-[var(--accent-gold)]">404</div>
      <h1 className="text-2xl font-extrabold">Page Not Found</h1>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
        The route you visited does not exist in the NOVA Circuit demo storefront.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/" className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-2.5">
          Go Home
        </Link>
        <Link to="/search" className="rounded-[10px] bg-[var(--accent-sand)] text-[#111111] text-sm font-bold px-6 py-2.5">
          Search Catalog
        </Link>
      </div>
    </div>
  );
}
