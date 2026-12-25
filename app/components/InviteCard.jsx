'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Button } from '@/app/components/Button';
import { TextInput } from '@/app/components/TextInput';

/** One link for the whole group chat. Falls back to select-and-copy by hand
 * where the browser offers neither sharing nor clipboard access. */
export function InviteCard({ url, destination, openSpots }) {
  const [copied, setCopied] = useState(false);
  const [hint, setHint] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setHint('');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      document.getElementById('invite-link')?.select();
      setHint('Copying is blocked here. The link is selected, so copy it by hand.');
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ text: `${destination}: tell Choosy what you're into`, url });
    } catch (err) {
      if (err.name !== 'AbortError') copy();
    }
  }

  return (
    <div className="bg-surface border border-rule rounded-md p-4 flex flex-col gap-3">
      <TextInput
        id="invite-link"
        label={`Invite link · ${openSpots} ${openSpots === 1 ? 'spot' : 'spots'} left`}
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={share}>
          <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
          Send the link
        </Button>
        <Button variant="secondary" onClick={copy}>
          {copied ? (
            <Check size={16} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <p className="font-ui text-meta text-ink-3" role="status">
        {hint || 'Everyone uses the same link. No account needed.'}
      </p>
    </div>
  );
}
