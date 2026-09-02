'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { Select } from '@/app/components/Select';

const TRAVELER_OPTIONS = [1, 2, 3, 4, 5, 6].map((n) => ({
  value: String(n),
  label: n === 1 ? 'Just me' : `${n} travellers`,
}));

export default function NewTripPage() {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState('');
  const [cityName, setCityName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [plannedTravelers, setPlannedTravelers] = useState('1');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ownerName,
        cityName,
        startDate,
        endDate,
        plannedTravelers: Number(plannedTravelers),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Could not create the trip.');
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
            Dates fixed, city booked — we&apos;ll figure out what&apos;s worth your time there.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextInput
            id="owner-name"
            label="Your name"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
          <TextInput
            id="city-name"
            label="City"
            placeholder="Lisbon"
            required
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
          />
          <div className="flex gap-3">
            <TextInput
              id="start-date"
              label="Arriving"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full"
            />
            <TextInput
              id="end-date"
              label="Leaving"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full"
            />
          </div>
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
