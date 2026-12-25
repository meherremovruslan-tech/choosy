'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/Button';
import { NoticeBlock } from '@/app/components/NoticeBlock';
import { SegmentedControl } from '@/app/components/SegmentedControl';
import { postJson } from '@/lib/postJson';

/** Where the group agrees and where it doesn't. The owner settles each clash;
 * everyone else sees the same screen without the controls. */
export function AgreementView({ tripId, token, isOwner, ownerName, agreement }) {
  const { total, agreed, clashes, some } = agreement;
  const router = useRouter();
  const [choices, setChoices] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const unsettled = clashes.filter((c) => !choices[c.id]).length;

  async function handleBuild() {
    setError('');
    setLoading(true);
    const { error: failure } = await postJson(`/api/trips/${tripId}/decide`, { token, choices });
    if (failure) {
      setError(failure);
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-stack">
      <div>
        <h1 className="font-editorial text-display text-ink">
          {clashes.length ? 'Where you clash' : 'No arguments here'}
        </h1>
        <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
          {clashes.length
            ? isOwner
              ? 'Settle these and we build the guide around what you pick.'
              : `${ownerName} settles these, then the guide gets built. Now is the time to lobby.`
            : isOwner
              ? 'Nothing to settle. Build the guide whenever you like.'
              : `Nothing to settle. ${ownerName} just has to start the guide.`}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <NoticeBlock variant="agreed" label={`Agreed · ${total} of ${total}`}>
          {agreed.length ? agreed.join(', ') : 'Not one thing you all picked. The guide will have to earn it.'}
        </NoticeBlock>

        {clashes.map((clash) => (
          <NoticeBlock key={clash.id} variant="clash" label={`Clash · ${clash.label}`}>
            {clash.text}
            {isOwner && (
              <div className="mt-3" role="group" aria-label={clash.text}>
                <SegmentedControl
                  options={clash.options}
                  value={choices[clash.id]}
                  onChange={(value) => setChoices((c) => ({ ...c, [clash.id]: value }))}
                />
              </div>
            )}
          </NoticeBlock>
        ))}
      </div>

      {some.length > 0 && (
        <div>
          <h2 className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">Only some of you</h2>
          <ul className="mt-2">
            {some.map((s) => (
              <li key={s.label} className="py-3 border-b border-rule flex justify-between gap-4">
                <span className="font-editorial text-body text-ink">{s.label}</span>
                <span className="font-ui text-meta text-ink-3 text-right">{s.names.join(', ')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isOwner && (
        <div className="flex flex-col gap-2 items-start">
          <Button
            onClick={handleBuild}
            loading={loading}
            loadingLabel="Starting…"
            disabled={unsettled > 0}
            disabledReason={`${unsettled} still to settle`}
          >
            Build the guide
          </Button>
          {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}
        </div>
      )}
    </div>
  );
}
