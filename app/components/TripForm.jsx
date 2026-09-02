'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { Select } from '@/app/components/Select';
import { DatePicker } from '@/app/components/DatePicker';

const TRAVELER_OPTIONS = [1, 2, 3, 4, 5, 6].map((n) => ({
  value: String(n),
  label: n === 1 ? 'Just me' : `${n} travellers`,
}));

function emptyCity(key) {
  return { key, name: '', startDate: '', endDate: '' };
}

// "Your name" isn't shown right now — it only matters once other people
// can see it (the future share/invite flow), so it's just carried through
// silently from the signed-in profile until then.
export function TripForm({ ownerName }) {
  const router = useRouter();
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
  const [cities, setCities] = useState(() => [emptyCity('city-0')]);
  const [plannedTravelers, setPlannedTravelers] = useState('1');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateCity(key, patch) {
    setCities((current) => current.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  }

  function addCity() {
    setCities((current) => [...current, emptyCity(crypto.randomUUID())]);
  }

  function removeCity(key) {
    setCities((current) => (current.length > 1 ? current.filter((c) => c.key !== key) : current));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const namedCities = cities.filter((c) => c.name.trim());
    if (!namedCities.length) {
      setError('Add at least one city.');
      return;
    }

    setLoading(true);

    let res;
    try {
      res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          cities: namedCities.map((c) => ({
            name: c.name.trim(),
            startDate: c.startDate,
            endDate: c.endDate,
          })),
          plannedTravelers: Number(plannedTravelers),
        }),
      });
    } catch {
      setError("That took too long to come back — check your connection and try again.");
      setLoading(false);
      return;
    }

    const data = await res.json().catch(() => null);

    if (!res.ok || !data) {
      setError(data?.error || 'Could not create the trip — try again in a moment.');
      setLoading(false);
      return;
    }

    router.push(`/t/${data.tripId}/${data.token}`);
  }

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack flex flex-col items-center">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-display text-ink">Where to</h1>
          <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
            Dates fixed, cities booked — we&apos;ll figure out what&apos;s worth your time there.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            {cities.map((city, i) => (
              <div key={city.key} className="border border-rule rounded-md p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">
                    {cities.length > 1 ? `City ${i + 1}` : 'City'}
                  </span>
                  {cities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCity(city.key)}
                      aria-label={`Remove ${city.name.trim() || `city ${i + 1}`}`}
                      className="text-ink-3 hover:text-ink"
                    >
                      <X size={18} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <TextInput
                  id={`city-name-${city.key}`}
                  placeholder="Lisbon"
                  required
                  value={city.name}
                  onChange={(e) => updateCity(city.key, { name: e.target.value })}
                />
                <div className="flex flex-col sm:flex-row gap-3">
                  <DatePicker
                    label="Arriving"
                    min={today}
                    value={city.startDate}
                    onChange={(v) => updateCity(city.key, { startDate: v })}
                    className="w-full"
                  />
                  <DatePicker
                    label="Leaving"
                    min={city.startDate || today}
                    value={city.endDate}
                    onChange={(v) => updateCity(city.key, { endDate: v })}
                    className="w-full"
                  />
                </div>
              </div>
            ))}
          </div>

          <Button type="button" variant="secondary" onClick={addCity} className="self-start">
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
            Add another city
          </Button>

          <Select
            label="Who's coming"
            options={TRAVELER_OPTIONS}
            value={plannedTravelers}
            onChange={setPlannedTravelers}
          />
          {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}
          <Button type="submit" loading={loading} loadingLabel="Setting up…">
            Continue
          </Button>
        </form>
      </div>
    </main>
  );
}
