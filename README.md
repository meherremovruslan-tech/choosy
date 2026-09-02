# Choosy

A personalised, opinionated city guide. Travellers whose trip is already
booked say who's going and what they're into; Choosy returns a short,
opinionated list of things to do — and shows what it deliberately left out,
and why. Groups get a screen showing where they agree and clash before
anything is generated. After the trip, people rate what they did, and that
feeds the next group's shortlist for that city.

Built as a learning/portfolio project — no monetisation, no growth or
retention concerns. The interesting part is the product mechanic: reversible,
reasoned exclusion ("ruled out, not hidden") plus a real cold-start → rated
data loop, not a business model.

Design system: editorial, warm-neutral, no photography — serif for a
person's judgement, sans for the interface. See `app/tokens.css` for the
full token set.

## Stack

- Next.js (App Router) + React
- Supabase (Postgres, server-only access via service-role key)
- NextAuth (Google OAuth + instant email/password — no verification email,
  no password reset)
- Anthropic API (`@anthropic-ai/sdk`) — generates the place data itself: a
  shared, cached place pool per city that trips filter/rank from, plus the
  personalised shortlist + exclusion reasoning for each trip
- Tailwind v4, configured from the design tokens (`app/globals.css`'s
  `@theme` block maps every Tailwind utility to a CSS custom property in
  `app/tokens.css` — colour never hardcodes a hex value)

## Setup

```bash
npm install
cp .env.local.example .env.local   # fill in the values, see below
npm run dev
```

Required environment variables (`.env.local.example` has the full list):

- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — from a Supabase project's
  API settings
- `ANTHROPIC_API_KEY`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth client
- `NEXTAUTH_SECRET` (generate with `openssl rand -base64 32`), `NEXTAUTH_URL`

Database schema: `supabase/schema.sql`.
