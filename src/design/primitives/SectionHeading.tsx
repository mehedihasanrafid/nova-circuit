import { Link } from 'react-router-dom';

interface SectionHeadingProps {
  primary: string;
  accent?: string;
  noSpace?: boolean;
  seeAllTo?: string;
  seeAllLabel?: string;
  as?: 'h1' | 'h2' | 'h3';
  rightSlot?: React.ReactNode;
}

export function SectionHeading({
  primary,
  accent,
  noSpace = false,
  seeAllTo,
  seeAllLabel = 'See all',
  as = 'h2',
  rightSlot,
}: SectionHeadingProps) {
  const Tag = as;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <Tag className="nc-heading-dual text-xl sm:text-2xl lg:text-[30px] leading-tight">
        <span>{primary}</span>
        {accent ? <span className="nc-accent">{noSpace ? accent : ` ${accent}`}</span> : null}
      </Tag>
      <div className="flex items-center gap-3">
        {rightSlot}
        {seeAllTo ? (
          <Link
            to={seeAllTo}
            className="inline-flex items-center justify-center rounded-[10px] bg-[var(--bg-warm-tint)] hover:bg-[var(--accent-sand)] text-[var(--text-primary)] text-sm font-semibold px-4 py-2 transition-colors border border-[#f2e5d3]"
          >
            {seeAllLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
