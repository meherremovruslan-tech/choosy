'use client';

import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';
import { Textarea } from '@/app/components/Textarea';
import { Select } from '@/app/components/Select';
import { DatePicker } from '@/app/components/DatePicker';
import { Chip } from '@/app/components/Chip';
import { SegmentedControl } from '@/app/components/SegmentedControl';
import { BudgetPicker } from '@/app/components/BudgetPicker';
import { BUDGET_RANGES } from '@/lib/budget';
import { NoticeBlock } from '@/app/components/NoticeBlock';
import { ParticipantRow } from '@/app/components/ParticipantRow';
import { CityTabBar } from '@/app/components/CityTabBar';
import { RatingControl } from '@/app/components/RatingControl';
import { EmptyState } from '@/app/components/EmptyState';
import { SeasonalHint } from '@/app/components/SeasonalHint';
import { RecommendationRow, RecommendationRowSkeleton } from '@/app/components/RecommendationRow';

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-3 py-8 border-b border-rule">
      <h2 className="font-editorial text-title text-ink">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

export default function KitPage() {
  const [chipSelected, setChipSelected] = useState(true);
  const [budget, setBudget] = useState('mid');
  const [rangeBudget, setRangeBudget] = useState(BUDGET_RANGES[1]);
  const [datePicked, setDatePicked] = useState('');
  const today = new Date().toLocaleDateString('en-CA');
  const [notes, setNotes] = useState('');
  const [selectValue, setSelectValue] = useState('lisbon');
  const [cityId, setCityId] = useState('lisbon');
  const [rating, setRating] = useState(null);
  const [saved, setSaved] = useState(false);

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack max-w-reading mx-auto">
      <h1 className="font-editorial text-display text-ink">Choosy — component kit</h1>
      <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
        Every component in every state, per the design handoff. A living
        reference, not a mock.
      </p>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Build the guides</Button>
          <Button variant="secondary">Back to the shortlist</Button>
          <Button variant="quiet">Later</Button>
          <Button variant="primary" loading loadingLabel="Reading 340 places…" />
          <Button variant="primary" disabled disabledReason="Waiting on Rui. We'll email you the moment he's done.">
            Build the guides
          </Button>
        </div>
      </Section>

      <Section title="Text fields">
        <TextInput id="kit-email" label="Email" placeholder="you@example.com" />
        <TextInput
          id="kit-error"
          label="Date"
          defaultValue="14th march"
          error="We can't read that date. Try 14 Mar 2027."
        />
        <TextInput id="kit-disabled" label="Dates" disabled disabledReason="Dates are locked once the trip is booked" />
        <Textarea id="kit-notes" label="Anything we should know?" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Select
          label="City"
          value={selectValue}
          onChange={setSelectValue}
          options={[
            { value: 'lisbon', label: 'Lisbon' },
            { value: 'porto', label: 'Porto' },
            { value: 'faro', label: 'Faro', unavailable: true, reason: '6 travellers · max' },
          ]}
        />
        <div className="flex flex-col sm:flex-row gap-3">
          <DatePicker label="Arriving" min={today} value={datePicked} onChange={setDatePicked} className="w-full" />
          <DatePicker label="Leaving" min={datePicked || today} value="" onChange={() => {}} className="w-full" />
        </div>
      </Section>

      <Section title="Chips">
        <div className="flex flex-wrap gap-2">
          <Chip label="Wine bars" selected={chipSelected} onClick={() => setChipSelected((s) => !s)} />
          <Chip label="Live music" />
          <Chip label="Museums" />
          <Chip label="Late nights" disabled disabledReason="Rui's answers rule it out for the whole group" />
        </div>
      </Section>

      <Section title="Segmented control">
        <SegmentedControl
          options={[
            { value: 'low', label: '€' },
            { value: 'mid', label: '€€' },
            { value: 'high', label: '€€€' },
          ]}
          value={budget}
          onChange={setBudget}
        />
      </Section>

      <Section title="Budget picker">
        <BudgetPicker value={rangeBudget} onChange={setRangeBudget} />
      </Section>

      <Section title="Seasonal hint">
        <SeasonalHint
          cities={[
            { id: 'lisbon', name: 'Lisbon', season_hint: 'Late March is shoulder season — mild, fewer queues, some rain.' },
            { id: 'porto', name: 'Porto', season_hint: 'São João festival week — book well ahead, streets are loud past midnight.' },
          ]}
        />
      </Section>

      <Section title="Notice blocks">
        <NoticeBlock variant="agreed" label="AGREED · 4 OF 4">
          Everyone wants wine bars and late dinners.
        </NoticeBlock>
        <NoticeBlock
          variant="clash"
          label="CLASH · 2 VS 2"
          actions={
            <>
              <Button variant="primary">Split the difference</Button>
              <Button variant="secondary">Let Rui and Tom decide</Button>
            </>
          }
        >
          Half of you want nightlife, half want an early start.
        </NoticeBlock>
        <NoticeBlock variant="ruled-out" label="RULED OUT · 11 PLACES" onSeeList={() => {}}>
          Eleven well-known places didn&apos;t make the cut.
        </NoticeBlock>
      </Section>

      <Section title="Participant rows">
        <ParticipantRow participant={{ name: 'Leyla', initials: 'L', status: 'answered' }} />
        <ParticipantRow
          participant={{
            name: 'Rui',
            initials: 'R',
            status: 'invited',
            subline: 'Opened the link 2h ago · not finished',
          }}
        />
        <ParticipantRow invite onInvite={() => {}} />
      </Section>

      <Section title="City tab bar">
        <CityTabBar
          cities={[
            { id: 'lisbon', name: 'Lisbon', dateLabel: '12–16 Mar' },
            { id: 'porto', name: 'Porto', dateLabel: '16–19 Mar' },
          ]}
          activeId={cityId}
          onChange={setCityId}
        />
      </Section>

      <Section title="Rating control">
        <RatingControl
          name="Time Out Market"
          prompt="You went on Saturday. Worth other people's time?"
          value={rating}
          onChange={setRating}
        />
      </Section>

      <Section title="Recommendation rows">
        <RecommendationRow
          rec={{
            title: 'A Cevicheria',
            description: 'Go at opening or don’t go — the queue by 7 is real, the ceviche is worth it.',
            ratingPct: 94,
            ratingCount: 128,
            attribution: 'FOR LEYLA',
            saved,
          }}
          onToggleSave={() => setSaved((s) => !s)}
        />
        <RecommendationRow
          rec={{
            title: 'Pastelaria Aloma',
            description: 'The natas everyone argues about. They’re right to.',
            ratingPct: null,
            ratingCount: 0,
            saved: false,
          }}
          onToggleSave={() => {}}
        />
        <RecommendationRow
          rec={{ title: 'Pink Street', reason: "Loud and expensive after 11pm — you told us you'd rather turn in early." }}
          ruledOut
          onPutBack={() => {}}
        />
        <RecommendationRowSkeleton />
      </Section>

      <Section title="Empty state">
        <EmptyState icon={MapPin} heading="Nothing saved yet" action={<Button variant="secondary">Back to Lisbon</Button>}>
          Save a place from the shortlist and it&apos;ll show up here.
        </EmptyState>
      </Section>
    </main>
  );
}
