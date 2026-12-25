import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * One shareable link per trip, made for dropping into a group chat. The code
 * is derived from the trip id rather than stored, and only lets someone *join*
 * — each person who does gets their own private /t/[tripId]/[token] link.
 */
function inviteCode(tripId) {
  return createHmac('sha256', process.env.NEXTAUTH_SECRET)
    .update(`join:${tripId}`)
    .digest('base64url')
    .slice(0, 22);
}

export function invitePath(tripId) {
  return `/join/${tripId}/${inviteCode(tripId)}`;
}

export function isValidInvite(tripId, code) {
  const expected = Buffer.from(inviteCode(tripId));
  const given = Buffer.from(String(code ?? ''));
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Remembers who this browser joined as, so reopening the invite doesn't add them twice. */
export function joinCookieName(tripId) {
  return `choosy_join_${tripId}`;
}
