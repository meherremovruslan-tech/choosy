'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Ban, LoaderCircle } from 'lucide-react';
import { CityTabBar } from '@/app/components/CityTabBar';
import { RecommendationRow } from '@/app/components/RecommendationRow';
import { EmptyState } from '@/app/components/EmptyState';

export function GuideView({ tripId, token, cities, recommendationsByCity, exclusionCounts, hasTabBar = false }) {
  const [activeId, setActiveId] = useState(cities[0]?.id);
  const [savedIds, setSavedIds] = useState(new Set());
  const activeCity = cities.find((c) => c.id === activeId);
  const recs = recommendationsByCity[activeId] ?? [];
  const exclusionCount = exclusionCounts[activeId] ?? 0;

  function toggleSave(id) {
    setSavedIds((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-stack pb-24">
      <div>
        <h1 className="font-editorial text-display text-ink">{activeCity?.name}</h1>
        <p className="font-ui text-meta text-ink-3 mt-1">
          {recs.length} things, ordered by how well they fit this trip.
        </p>
      </div>

      {cities.length > 1 && (
        <CityTabBar cities={cities} activeId={activeId} onChange={setActiveId} />
      )}

      {recs.length === 0 ? (
        <EmptyState icon={LoaderCircle} heading="Still reading" spin>
          The guide for {activeCity?.name} is still being put together.
        </EmptyState>
      ) : (
        <div>
          {recs.map((rec) => (
            <RecommendationRow
              key={rec.id}
              rec={{ ...rec, saved: savedIds.has(rec.id) }}
              onToggleSave={() => toggleSave(rec.id)}
            />
          ))}
        </div>
      )}

      {exclusionCount > 0 && (
        <Link
          href={`/t/${tripId}/${token}/ruled-out?city=${activeId}`}
          className={`fixed ${hasTabBar ? 'bottom-16' : 'bottom-0'} left-0 right-0 min-h-[52px] bg-clay-bg border-t border-clay-border px-gutter flex items-center justify-between font-ui text-ui font-medium text-clay-fg`}
        >
          <span className="inline-flex items-center gap-2">
            <Ban size={18} strokeWidth={1.5} aria-hidden="true" />
            {exclusionCount} things we ruled out
          </span>
          <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
