import { ALL_VIBES } from './vibes';
import { BUDGET_RANGES } from './budget';

const OPPOSITES = [['Late nights', 'Quiet mornings']];
const MAX_VIBE_CLASHES = 3;

/**
 * Compare everyone's answers.
 *   agreed  — vibes every single person picked
 *   clashes — things the group has to settle before a guide makes sense
 *   some    — picked by part of the group, but nothing to argue about
 *
 * Not picking a vibe is weak evidence of disliking it, so a split only counts
 * as a clash in groups of four or more that divide (nearly) down the middle.
 *
 * `answers` is [{ name, vibes, budget }].
 */
export function compareAnswers(answers) {
  const total = answers.length;
  const picks = ALL_VIBES.map(({ label }) => ({
    label,
    names: answers.filter((a) => a.vibes.includes(label)).map((a) => a.name),
  })).filter((p) => p.names.length);

  const agreed = picks.filter((p) => p.names.length === total).map((p) => p.label);
  const clashes = [];
  const settled = new Set(agreed);

  for (const [a, b] of OPPOSITES) {
    // Someone who picked both isn't on either side.
    const onlyA = answers.filter((x) => x.vibes.includes(a) && !x.vibes.includes(b));
    const onlyB = answers.filter((x) => x.vibes.includes(b) && !x.vibes.includes(a));
    if (!onlyA.length || !onlyB.length) continue;
    settled.add(a);
    settled.add(b);
    clashes.push({
      id: `${a} / ${b}`,
      label: `${onlyA.length} vs ${onlyB.length}`,
      text: `${a} for ${joinNames(onlyA.map((x) => x.name))}. ${b} for ${joinNames(onlyB.map((x) => x.name))}.`,
      options: [
        { value: 'split', label: 'Some of each', instruction: `Include a little of both "${a}" and "${b}", and never plan them back to back.` },
        { value: 'first', label: a, instruction: `The group chose "${a}" over "${b}". Do not optimise for "${b}".` },
        { value: 'second', label: b, instruction: `The group chose "${b}" over "${a}". Do not optimise for "${a}".` },
      ],
    });
  }

  const tiers = answers.map((a) => BUDGET_RANGES.indexOf(a.budget)).filter((i) => i >= 0);
  const low = Math.min(...tiers);
  const high = Math.max(...tiers);
  if (tiers.length > 1 && high - low >= 2) {
    // Deliberately no names: who has less to spend is nobody else's business.
    clashes.push({
      id: 'budget',
      label: 'Budget',
      text: `Budgets run from ${BUDGET_RANGES[low]} to ${BUDGET_RANGES[high]} per person.`,
      options: [
        { value: 'low', label: 'Keep it cheap', instruction: `Every recommendation must suit a budget of ${BUDGET_RANGES[low]} per person for the trip.` },
        { value: 'split', label: 'One splurge', instruction: `Keep recommendations within ${BUDGET_RANGES[low]} per person for the trip, except for exactly one splurge, clearly described as such.` },
      ],
    });
  }

  if (total >= 4) {
    picks
      .filter((p) => !settled.has(p.label) && Math.abs(total - 2 * p.names.length) <= 1)
      .slice(0, MAX_VIBE_CLASHES)
      .forEach((p) => {
        settled.add(p.label);
        clashes.push({
          id: p.label,
          label: `${p.names.length} of ${total}`,
          text: `${p.label}: ${joinNames(p.names)} want it, the rest of you left it off.`,
          options: [
            { value: 'split', label: 'Do it once', instruction: `Include exactly one recommendation for "${p.label}".` },
            { value: 'skip', label: 'Leave it out', instruction: `The group decided to leave out "${p.label}".` },
          ],
        });
      });
  }

  return { total, agreed, clashes, some: picks.filter((p) => !settled.has(p.label)) };
}

/** Turn submitted choices ({ clashId: optionValue }) into prompt instructions, or null if any clash is unsettled. */
export function resolveDecisions(clashes, choices) {
  const decisions = clashes.map((clash) => {
    const option = clash.options.find((o) => o.value === choices?.[clash.id]);
    return option && { id: clash.id, choice: option.value, instruction: option.instruction };
  });
  return decisions.every(Boolean) ? decisions : null;
}

export function joinNames(names) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Shape participants (with embedded prefs) into the answers compareAnswers expects. */
export function answersFrom(participants) {
  return participants
    .filter((p) => p.status === 'answered')
    .map((p) => ({
      name: p.name,
      vibes: p.participant_prefs?.vibes ?? [],
      budget: p.participant_prefs?.budget ?? null,
    }));
}
