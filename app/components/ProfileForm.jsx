'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { TextInput } from '@/app/components/TextInput';
import { Button } from '@/app/components/Button';
import { AVATAR_EMOJI } from '@/lib/avatars';

export function ProfileForm({ initialDisplayName, initialAvatarEmoji, email }) {
  const [displayName, setDisplayName] = useState(initialDisplayName ?? '');
  const [avatarEmoji, setAvatarEmoji] = useState(initialAvatarEmoji ?? AVATAR_EMOJI[0]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaved(false);
    setLoading(true);

    let res;
    try {
      res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, avatarEmoji }),
      });
    } catch {
      setError('That took too long to come back — check your connection and try again.');
      setLoading(false);
      return;
    }

    const data = await res.json().catch(() => null);
    setLoading(false);

    if (!res.ok || !data) {
      setError(data?.error || 'Could not save — try again in a moment.');
      return;
    }

    setSaved(true);
  }

  return (
    <div className="flex flex-col gap-stack">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput id="profile-email" label="Email" value={email} disabled />

      <TextInput
        id="profile-display-name"
        label="Display name"
        placeholder="How you'll show up to people you invite"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      <div className="flex flex-col gap-1.5">
        <span className="font-ui text-label uppercase tracking-[0.09em] text-ink-3">Avatar</span>
        <div className="flex flex-wrap gap-2">
          {AVATAR_EMOJI.map((emoji) => {
            const active = emoji === avatarEmoji;
            return (
              <button
                key={emoji}
                type="button"
                aria-pressed={active}
                aria-label={`Use ${emoji} as your avatar`}
                onClick={() => setAvatarEmoji(emoji)}
                className={`h-11 w-11 rounded-md border text-title inline-flex items-center justify-center relative transition-colors duration-fast ${
                  active ? 'border-ink bg-surface-sunken' : 'border-rule bg-surface hover:bg-surface-sunken'
                }`}
              >
                {emoji}
                {active && (
                  <Check
                    size={12}
                    strokeWidth={2}
                    className="absolute -top-1 -right-1 bg-action text-action-fg rounded-full p-0.5"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="font-ui text-meta text-clay-fg">{error}</p>}
      {saved && !error && <p className="font-ui text-meta text-moss-fg">Saved.</p>}

      <Button type="submit" loading={loading} loadingLabel="Saving…" className="self-start">
        Save changes
      </Button>
      </form>

      <div className="border-t border-rule pt-stack">
        <Button variant="secondary" onClick={() => signOut({ callbackUrl: '/' })}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
