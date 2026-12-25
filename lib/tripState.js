/**
 * Where a trip actually is. `trips.status` only knows intake/agree/ready, so
 * "building" is derived:
 *   - solo trips: still 'intake', but the owner has answered
 *   - groups: 'agree', and the owner's choices have been saved
 */
export function tripPhase(trip, participants = []) {
  if (trip.status === 'ready') return 'ready';
  if (trip.status === 'agree') return trip.group_decisions ? 'building' : 'agree';
  const ownerAnswered = participants.some((p) => p.is_owner && p.status === 'answered');
  return trip.planned_travelers === 1 && ownerAnswered ? 'building' : 'intake';
}
