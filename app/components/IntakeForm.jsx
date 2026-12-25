'use client';

import { useMemo, useState } from 'react';
import { Chip } from '@/app/components/Chip';
import { BudgetPicker } from '@/app/components/BudgetPicker';
import { Textarea } from '@/app/components/Textarea';
import { Button } from '@/app/components/Button';
import { SeasonalHint } from '@/app/components/SeasonalHint';
import { getVibesForDestinations } from '@/lib/vibes';
import { BUDGET_RANGES } from '@/lib/budget';

function joinCityNames(names) {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function IntakeForm({ tripId, token, cities = [], cityHints = [], stepLabel, submitLabel, onSubmitted }) {
  const vibeOptions = useMemo(() => getVibesForDestinations(cities), [cities]);
  const [vibes, setVibes] = useState([]);
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function toggleVibe(v) {
    setVibes((current) =>
      current.includes(v) ? current.filter((x) => x !== v) : [...current, v]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!vibes.length) {
      setError('Pick at least one — the ones you leave off matter as much as the ones you take.');
      return;
    }
    setError('');
    setLoading(true);

    let res;
    try {
      res = await fetch(`/api/trips/${tripId}/intake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, vibes, budget, notes }),
      });
    } catch {
      setError("That took too long to come back — check your connection and try again.");
      setLoading(false);
      return;
    }

    const data = await res.json().catch(() => null);

    if (!res.ok || !data) {
      setError(data?.error || 'Could not save your answers — try again in a moment.');
      setLoading(false);
      return;
    }

    onSubmitted(data.status);
  }

  return (
    <div className="flex flex-col gap-stack">
      <div>
        {stepLabel && (
          <p className="font-ui text-label uppercase tracking-[0.09em] text-ink-3 mb-2">
            {stepLabel}
          </p>
        )}
        <h1 className="font-editorial text-display text-ink">What are you actually into?</h1>
        <p className="font-editorial text-body text-ink-2 max-w-measure mt-2" style={{ textWrap: 'pretty' }}>
          Pick four or five. The ones you leave off matter as much as the ones you take.
          {cities.length ? ` For ${joinCityNames(cities)}.` : ''}
        </p>
      </div>

      <SeasonalHint cities={cityHints} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {vibeOptions.map((v) => (
            <Chip
              key={v.label}
              label={v.label}
              selected={vibes.includes(v.label)}
              onClick={() => toggleVibe(v.label)}
            />
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">
            Budget · USD per person
          </span>
          <BudgetPicker value={budget} onChange={setBudget} />
        </div>

        <Textarea
          id="notes"
          label="Anything we should know?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}

        <Button type="submit" loading={loading} loadingLabel="Saving…">
          {submitLabel}
        </Button>
      </form>
    </div>
  );
}
