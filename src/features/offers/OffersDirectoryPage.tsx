import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { CampaignTimer } from '@/design/primitives/CampaignTimer';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function OffersDirectoryPage() {
  usePageMeta({ title: 'Latest Offers & Campaigns | NOVA Circuit' });
  const demoClockIso = useStore((s) => s.demoClockIso);
  const [filter, setFilter] = useState<'active' | 'scheduled' | 'expired' | 'all'>('active');

  const nowMs = Date.parse(demoClockIso);
  const campaigns = useMemo(() => {
    const all = catalogRepo.getCampaigns();
    return all.filter((c) => {
      const s = Date.parse(c.startsAt);
      const e = Date.parse(c.endsAt);
      if (filter === 'active') return nowMs >= s && nowMs <= e;
      if (filter === 'scheduled') return nowMs < s;
      if (filter === 'expired') return nowMs > e;
      return true;
    });
  }, [filter, nowMs]);

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Offer' }]} />
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Latest Offers</h1>
        <div className="flex items-center gap-1.5">
          {(['active', 'scheduled', 'expired', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-[var(--accent-bronze)] text-white'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-warm-tint)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Reference-matched 4-column campaign card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {campaigns.map((camp) => (
          <article
            key={camp.id}
            className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-4 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="aspect-video rounded-[14px] overflow-hidden bg-[#14110f]">
                <img
                  src={catalogRepo.getMediaSrc(camp.imageId)}
                  alt={camp.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <CampaignTimer startsAt={camp.startsAt} endsAt={camp.endsAt} compact />

              <div>
                <h2 className="text-base font-extrabold text-[var(--text-primary)] leading-snug">
                  {camp.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                  {camp.description}
                </p>
              </div>
            </div>

            <Link
              to={`/offer/${camp.slug}`}
              className="w-full flex items-center justify-between rounded-[12px] bg-[#181818] hover:bg-[#2a2a2a] text-white text-xs font-bold tracking-wider uppercase px-4 py-3 transition-colors"
            >
              <span>SEE DETAILS</span>
              <span className="w-6 h-6 rounded-full border border-[var(--accent-gold)] text-[var(--accent-gold)] flex items-center justify-center">
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
