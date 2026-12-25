'use client';

import { Bookmark, ThumbsUp, Clock, Ban, MapPin } from 'lucide-react';

function RatingBadge({ ratingPct }) {
  if (ratingPct == null) {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] border border-dashed border-cold-border font-ui text-[11px] leading-[1.3] font-semibold tracking-[0.06em] text-cold-fg">
        <Clock size={13} strokeWidth={1.5} aria-hidden="true" />
        UNRATED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] border border-moss-border bg-moss-bg font-ui text-[11px] leading-[1.3] font-semibold tracking-[0.06em] text-moss-fg">
      <ThumbsUp size={13} strokeWidth={1.5} aria-hidden="true" />
      {ratingPct}%
    </span>
  );
}

function MapLink({ url, title }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${title} on Google Maps`}
      className="self-start inline-flex items-center gap-1 py-1 font-ui text-meta text-ink-2 underline underline-offset-[3px]"
    >
      <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
      Google Maps
    </a>
  );
}

/** The product's atom. Never boxed, never shadowed — hierarchy comes from rules. */
export function RecommendationRow({ rec, onToggleSave, ruledOut = false, onPutBack }) {
  if (ruledOut) {
    return (
      <div className="w-full py-4 border-b border-rule [border-left:5px_double_var(--clay-fg)] pl-3">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-editorial text-rec text-ink-3 line-through decoration-clay-fg">
              {rec.title}
            </h3>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] border border-clay-border bg-clay-bg font-ui text-[11px] leading-[1.3] font-semibold tracking-[0.06em] text-clay-fg">
              <Ban size={13} strokeWidth={1.5} aria-hidden="true" />
              RULED OUT
            </span>
          </div>
          <p className="font-editorial text-body text-ink-3 max-w-measure" style={{ textWrap: 'pretty' }}>
            {rec.reason}
          </p>
          <MapLink url={rec.mapUrl} title={rec.title} />
          {onPutBack && (
            <button
              type="button"
              onClick={onPutBack}
              className="self-start font-ui text-ui font-medium text-ink underline underline-offset-[3px]"
            >
              Put it back anyway
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-4 border-b border-rule flex gap-2 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-editorial text-rec text-ink">{rec.title}</h3>
          <RatingBadge ratingPct={rec.ratingPct} />
        </div>
        <p className="font-editorial text-body text-ink-2 max-w-measure" style={{ textWrap: 'pretty' }}>
          {rec.description}
        </p>
        {rec.attribution && (
          <span className="self-start font-ui text-label uppercase tracking-[0.09em] border border-dashed border-rule-strong text-ink-3 px-1.5 py-0.5">
            {rec.attribution}
          </span>
        )}
        <MapLink url={rec.mapUrl} title={rec.title} />
        <span className="font-ui text-meta text-ink-3">
          {rec.ratingCount > 0 ? `${rec.ratingCount} ratings` : "You'd be the first to rate it"}
        </span>
      </div>
      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={rec.saved}
        aria-label={rec.saved ? 'Remove from saved' : 'Save'}
        className="h-11 w-11 -mt-1.5 -mr-2.5 flex-shrink-0 flex items-center justify-center rounded-sm hover:bg-surface-sunken"
      >
        <Bookmark
          size={22}
          strokeWidth={1.5}
          fill={rec.saved ? 'currentColor' : 'none'}
          className={rec.saved ? 'text-ink' : 'text-ink-3'}
        />
      </button>
    </div>
  );
}

/** Loading state: skeleton rows, three maximum, then real content. */
export function RecommendationRowSkeleton() {
  const shimmer =
    'bg-[linear-gradient(90deg,var(--surface-sunken)_25%,var(--rule)_50%,var(--surface-sunken)_75%)] bg-[length:220%_100%] animate-shimmer rounded-sm';

  return (
    <div className="w-full py-4 border-b border-rule flex gap-2 items-start" aria-busy="true">
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <div className={`h-[19px] w-[58%] ${shimmer}`} />
          <div className={`h-[19px] w-11 ${shimmer}`} />
        </div>
        <div className={`h-[13px] w-full ${shimmer}`} />
        <div className={`h-[13px] w-[72%] ${shimmer}`} />
      </div>
    </div>
  );
}
