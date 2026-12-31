import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

interface CampaignTimerProps {
  startsAt: string;
  endsAt: string;
  compact?: boolean;
}

export function CampaignTimer({ startsAt, endsAt, compact = false }: CampaignTimerProps) {
  const demoClockIso = useStore((s) => s.demoClockIso);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nowMs = Date.parse(demoClockIso) + elapsedSec * 1000;
  const startMs = Date.parse(startsAt);
  const endMs = Date.parse(endsAt);

  if (nowMs > endMs) {
    return (
      <span className="inline-flex items-center rounded-md bg-neutral-200 text-neutral-700 text-xs font-semibold px-2.5 py-1">
        Offer Ended
      </span>
    );
  }

  if (nowMs < startMs) {
    return (
      <span className="inline-flex items-center rounded-md bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-[var(--accent-bronze)] text-xs font-semibold px-2.5 py-1">
        Starts {startsAt.slice(0, 10)}
      </span>
    );
  }

  const diffSec = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  const pillClass = compact
    ? 'inline-flex items-center justify-center rounded-md bg-[var(--accent-bronze)] text-white text-[11px] font-semibold px-2 py-1 tabular-nums'
    : 'inline-flex items-center justify-center rounded-md bg-[var(--accent-bronze)] text-white text-xs font-semibold px-2.5 py-1.5 tabular-nums';

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Campaign countdown">
      <span className={pillClass}>{String(days).padStart(2, '0')} Day</span>
      <span className="text-[var(--accent-bronze)] font-bold text-xs">:</span>
      <span className={pillClass}>{String(hours).padStart(2, '0')} Hours</span>
      <span className="text-[var(--accent-bronze)] font-bold text-xs">:</span>
      <span className={pillClass}>{String(mins).padStart(2, '0')} Min</span>
      <span className="text-[var(--accent-bronze)] font-bold text-xs">:</span>
      <span className={pillClass}>{String(secs).padStart(2, '0')} Sec</span>
    </div>
  );
}
