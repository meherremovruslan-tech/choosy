# Account hub: navbar + Home + History + Profile

## Problem

The app currently has zero persistent navigation. A signed-in owner lands on
a page, does the one thing it's for (start a trip, answer intake), and has
no way to see past trips, get back to an in-progress one, or manage how
their name/avatar shows up to people they invite.

## Scope & boundary

This is exclusively the signed-in trip-owner surface. Guest links
(`/t/[tripId]/[token]`) are unaffected — no nav, no account concepts leak
in. Participant links remain the entire auth mechanism for guests, per the
existing design principle in `proxy.js`.

## Structure

Three destinations, always reachable via the navbar on any signed-in owner
page (Home, New Trip form, History, Profile). Never rendered on guest
pages.

- **Home** — routes straight to the existing "Where to" trip-creation form
  (`/trips/new`). No separate landing screen invented just to hold a
  "start a trip" button — the form itself is the starting point.
- **History** — new page (`/trips`) listing every trip the signed-in user
  owns, most recent first. Each row shows city name(s), dates, and status
  (still building / ready), and links into that trip's existing guide view
  using the owner's own participant token. Covers in-progress and finished
  trips in one list.
- **Profile** — new page (`/profile`) to set a display name and pick an
  avatar from a small curated emoji set (tap-to-cycle), matching the
  `users.display_name` / `users.avatar_emoji` columns that already exist
  unused in the schema.

## Navbar

A slim top bar, client component, shown via a layout wrapper around the
signed-in owner routes only. Left: "Choosy" wordmark linking to Home.
Right: Home / History / Profile links + Sign out. Collapses to icons on
narrow viewports.

## Data model

No schema changes.

- History: `select * from trips where owner_id = :userId`, joined with
  `trip_cities` (for display) and the caller's own `participants` row per
  trip (for the link token — `participants.user_id` doesn't exist today,
  so the match is `participants.trip_id = trips.id and participants.is_owner
  = true`, which is already how the owner's row is identified elsewhere in
  the codebase).
- Profile: new `PATCH /api/profile` route, writes `display_name` and
  `avatar_emoji` on the caller's `users` row (from session).

## Explicitly out of scope (this pass)

- Password/email change on Profile.
- Any guest-facing nav or account surfacing.
- Auto-filling "Your name" on the trip-creation form from the profile's
  display name (nice follow-up, not required for v1).
- Sort/filter recommendations by category, and the post-trip rating flow —
  separate projects, discussed but deferred in the same brainstorm.

## Avatar set

A small curated travel-themed emoji pool (not a free picker), consistent
with the app's curated, opinionated design language:
✈️ 🧳 🗺️ 🌍 📸 ⛰️ 🏖️ 🚂 🗽 🏔️
