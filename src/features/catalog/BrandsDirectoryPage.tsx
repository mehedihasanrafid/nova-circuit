import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogRepo } from '@/services/mock/repository';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function BrandsDirectoryPage() {
  usePageMeta({ title: 'Brands | NOVA Circuit', description: 'Explore 20 original fictional electronics brands.' });
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('ALL');

  const brands = useMemo(() => catalogRepo.getBrands(), []);
  const filtered = useMemo(() => {
    return brands.filter((b) => {
      if (letter !== 'ALL' && !b.name.toUpperCase().startsWith(letter)) return false;
      if (query.trim() && !b.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
      return true;
    });
  }, [brands, query, letter]);

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Brands' }]} />
      <h1 className="sr-only">Brands Directory</h1>

      {/* Reference-matched Search + A-Z Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-4 mb-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search brand..."
          aria-label="Search brands"
          className="w-full lg:w-80 h-11 rounded-[10px] border border-[var(--border-subtle)] bg-white px-4 text-sm shrink-0"
        />

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLetter('ALL')}
            className={`h-9 px-3.5 rounded-[8px] text-xs font-bold border transition-colors cursor-pointer ${
              letter === 'ALL'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
            }`}
          >
            All
          </button>
          {ALPHABET.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setLetter(ch)}
              className={`w-9 h-9 rounded-[8px] text-xs font-semibold border transition-colors cursor-pointer ${
                letter === ch
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[16px] bg-white border border-[var(--border-card)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No fictional brands match “{query || letter}”.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((b) => (
            <Link
              key={b.id}
              to={`/brands/${b.slug}`}
              className="group rounded-[16px] bg-white border border-[var(--border-card)] hover:border-[var(--border-warm)] shadow-[var(--shadow-card)] p-5 flex flex-col items-center text-center gap-3 transition-all"
            >
              <img
                src={catalogRepo.getMediaSrc(b.imageId)}
                alt={b.name}
                width={180}
                height={60}
                className="h-12 object-contain group-hover:scale-105 transition-transform"
              />
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{b.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] line-clamp-1">{b.tagline}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
