import 'server-only';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-5';
const FAST_MODEL = 'claude-haiku-4-5-20251001';

const VOICE = `You write like a well-travelled local friend with strong, specific opinions —
never a travel brochure, never a generic listicle, never AI-slop. Rules:
- Be opinionated and specific ("Go at opening or don't go"), never hedge ("hours may vary").
- Say the tradeoff, not just the upside.
- No exclamation marks. No emoji. No "Oops". No superlatives without a reason attached.
- When a place is excluded because of one traveller's stated preference, name them.
- Never invent a rating percentage or a review count — you don't have that data.`;

function normaliseCityKey(cityName) {
  return cityName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/**
 * Seed a city's shared place pool. Called once per city (the caller checks
 * whether the pool already has enough places before calling this).
 */
export async function generatePlaces(cityName, { exclude = [] } = {}) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system: `You are researching real, well-known places (restaurants, bars, museums, sights,
things to do) in ${cityName} for a personalised city guide. Return a broad, varied set —
mainstream favourites and well-regarded local spots — factually described, no opinion yet.
Every place is looked up on Google Maps afterwards and dropped if it isn't there, so never
guess a name. If you know fewer than 30 for certain, return fewer.`,
    messages: [
      {
        role: 'user',
        content: `List up to 30 places in ${cityName}: a mix of restaurants, bars/cafes, museums/sights,
and other things to do. For each: name as shown on Google Maps, local_name (the name in the
local language and script), category, one neutral factual blurb (no opinion; leave out any
detail you aren't sure of, such as the street or whether it has a terrace),
and 2-5 attribute tags describing who it suits or doesn't (e.g. "loud", "family-friendly",
"late-night", "expensive", "romantic", "outdoors", "vegetarian-friendly", "quiet",
"touristy", "local-favourite", "budget").${
          exclude.length ? `\n\nAlready considered, don't repeat: ${exclude.join('; ')}.` : ''
        }`,
      },
    ],
    tools: [
      {
        name: 'return_places',
        input_schema: {
          type: 'object',
          properties: {
            places: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  local_name: { type: 'string' },
                  category: { type: 'string' },
                  blurb: { type: 'string' },
                  attributes: { type: 'array', items: { type: 'string' } },
                },
                required: ['name', 'local_name', 'category', 'blurb', 'attributes'],
              },
            },
          },
          required: ['places'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'return_places' },
  });

  const toolUse = response.content.find((b) => b.type === 'tool_use');
  const places = toolUse?.input?.places ?? [];
  const city_key = normaliseCityKey(cityName);
  return places.map((p) => ({ ...p, city_key }));
}

/**
 * Given a city's place pool (with any existing ratings) and a trip's
 * participant preferences, produce the personalised shortlist + exclusions.
 */
export async function generateGuide({ cityName, places, participants, groupDecisions = [] }) {
  const poolForPrompt = places.map((p) => ({
    name: p.name,
    category: p.category,
    blurb: p.blurb,
    attributes: p.attributes,
    rating_pct: p.rating_pct ?? null,
    rating_count: p.rating_count ?? 0,
  }));

  const participantsForPrompt = participants.map((p) => ({
    name: p.name,
    vibes: p.participant_prefs?.vibes ?? [],
    budget: p.participant_prefs?.budget ?? null,
    notes: p.participant_prefs?.notes ?? null,
  }));

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    system: VOICE,
    messages: [
      {
        role: 'user',
        content: `City: ${cityName}
Travellers and what they told us: ${JSON.stringify(participantsForPrompt, null, 2)}
${
  groupDecisions.length
    ? `\nThe travellers disagreed and settled it like this. These override individual preferences:\n${groupDecisions.map((d) => `- ${d}`).join('\n')}\n`
    : ''
}
Place pool to choose from (use place_name exactly as given, do not invent places
not in this list): ${JSON.stringify(poolForPrompt, null, 2)}

Pick about 9 recommendations, ranked by how well they fit this specific group,
each with a one-or-two sentence personalised opinion. Add an "attribution" like
"FOR <NAME>" or "NOT FOR <NAME>" only when a recommendation is clearly skewed
toward or away from one traveller's stated preferences — otherwise leave it null.

Then pick about 11 well-known places from the pool that you are deliberately
leaving out, each with a specific reason. Classify each as "hard-rule" (directly
violates something a traveller explicitly ruled out) or "judgement" (just doesn't
fit the group's vibe — your call, not a rule).

If the pool is small, give fewer of each. Never list the same place in both.`,
      },
    ],
    tools: [
      {
        name: 'return_guide',
        input_schema: {
          type: 'object',
          properties: {
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  place_name: { type: 'string' },
                  personalised_blurb: { type: 'string' },
                  attribution: { type: ['string', 'null'] },
                },
                required: ['place_name', 'personalised_blurb'],
              },
            },
            exclusions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  place_name: { type: 'string' },
                  reason: { type: 'string' },
                  kind: { type: 'string', enum: ['hard-rule', 'judgement'] },
                },
                required: ['place_name', 'reason', 'kind'],
              },
            },
          },
          required: ['recommendations', 'exclusions'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'return_guide' },
  });

  const toolUse = response.content.find((b) => b.type === 'tool_use');
  return toolUse?.input ?? { recommendations: [], exclusions: [] };
}

/**
 * A short, practical seasonal tip per city — shown as a non-blocking hint
 * right after trip creation, before intake. Not a itinerary, just a heads-up
 * (weather, crowds, closures, festivals) for the traveller's actual dates.
 */
export async function generateSeasonalHints(cities) {
  if (!cities?.length) return [];

  const response = await client.messages.create({
    model: FAST_MODEL,
    max_tokens: 512,
    system: `You give a single short, specific, practical seasonal travel tip per destination —
weather, crowds, closures, or festivals, only if relevant to the exact dates given. One plain
sentence, no fluff, no "pack accordingly" or other generic advice. If no dates were given,
comment on the general time of year instead. If truly nothing notable applies, return an
empty string for that city rather than inventing something.`,
    messages: [
      {
        role: 'user',
        content: `Destinations: ${JSON.stringify(
          cities.map((c) => ({ name: c.name, startDate: c.startDate, endDate: c.endDate }))
        )}`,
      },
    ],
    tools: [
      {
        name: 'return_hints',
        input_schema: {
          type: 'object',
          properties: {
            hints: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  hint: { type: 'string' },
                },
                required: ['name', 'hint'],
              },
            },
          },
          required: ['hints'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'return_hints' },
  });

  const toolUse = response.content.find((b) => b.type === 'tool_use');
  return toolUse?.input?.hints ?? [];
}

/**
 * A handful of short, specific, genuinely surprising facts per destination —
 * shown while a guide is being built, not a fact sheet. Cached per city_key
 * once generated (see lib/facts.js), so this only runs the first time a
 * city shows up in the app, not once per trip.
 */
export async function generateFunFacts(cities) {
  if (!cities?.length) return [];

  const response = await client.messages.create({
    model: FAST_MODEL,
    max_tokens: 1024,
    system: `You give short, specific, genuinely surprising facts about a destination —
never generic travel-brochure trivia ("it has a rich history"), never something every
visitor already knows (a famous landmark exists). One plain sentence each, no fluff,
no exclamation marks. Give 6 facts per destination.`,
    messages: [
      {
        role: 'user',
        content: `Destinations: ${JSON.stringify(cities.map((c) => c.name))}`,
      },
    ],
    tools: [
      {
        name: 'return_facts',
        input_schema: {
          type: 'object',
          properties: {
            cities: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  facts: { type: 'array', items: { type: 'string' } },
                },
                required: ['name', 'facts'],
              },
            },
          },
          required: ['cities'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'return_facts' },
  });

  const toolUse = response.content.find((b) => b.type === 'tool_use');
  return toolUse?.input?.cities ?? [];
}

export { normaliseCityKey };
