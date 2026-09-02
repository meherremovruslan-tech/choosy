'use client';

import { useState } from 'react';
import { Chip } from '@/app/components/Chip';
import { SegmentedControl } from '@/app/components/SegmentedControl';
import { Textarea } from '@/app/components/Textarea';
import { Button } from '@/app/components/Button';

export const VIBES = [
  'Wine bars',
  'Live music',
  'Museums',
  'Local markets',
  'Late nights',
  'Quiet mornings',
  'Design & architecture',
  'Street food',
  'Nature & outdoors',
  'Shopping',
];

const BUDGET_OPTIONS = [
  { value: 'low', label: '€' },
  { value: 'mid', label: '€€' },
  { value: 'high', label: '€€€' },
];

export function IntakeForm({ tripId, token, cityName, stepLabel, onSubmitted }) {
  const [vibes, setVibes] = useState([]);
  const [budget, setBudget] = useState('mid');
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

    const res = await fetch(`/api/trips/${tripId}/intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, vibes, budget, notes }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not save your answers.');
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
          {cityName ? ` For ${cityName}.` : ''}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {VIBES.map((v) => (
            <Chip key={v} label={v} selected={vibes.includes(v)} onClick={() => toggleVibe(v)} />
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">Budget</span>
          <SegmentedControl options={BUDGET_OPTIONS} value={budget} onChange={setBudget} />
        </div>

        <Textarea
          id="notes"
          label="Anything we should know?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}

        <Button type="submit" loading={loading} loadingLabel="Reading places…">
          Next · who else is coming?
        </Button>
      </form>
    </div>
  );
}
