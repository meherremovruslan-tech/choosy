'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Rotates through a handful of destination facts while the guide builds —
 * something to read during the 30-90s wait. Purely decorative: renders
 * nothing if there are no cached facts yet (a brand-new city whose facts
 * haven't finished generating), same "never gate the flow" rule as
 * SeasonalHint.
 */
export function FunFacts({ facts = [], intervalMs = 5000 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (facts.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % facts.length), intervalMs);
    return () => clearInterval(id);
  }, [facts.length, intervalMs]);

  if (!facts.length) return null;

  return (
    <div className="bg-surface-sunken border border-rule rounded-md p-4">
      <div className="flex items-center gap-1.5 text-ink-3">
        <Sparkles size={16} strokeWidth={1.5} aria-hidden="true" />
        <span className="font-ui text-label uppercase tracking-[0.09em]">Fun fact</span>
      </div>
      <p key={index} className="mt-2 font-editorial text-body text-ink animate-fade-in">
        {facts[index]}
      </p>
    </div>
  );
}
