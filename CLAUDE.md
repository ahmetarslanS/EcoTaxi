@AGENTS.md

# EcoTaxi

Ride-sharing app for Izmir University of Economics (IEU) students and staff: users post shared taxi rides
(or carpools) to/from campus, others request to join, members chat, then rate each other.
Origin: FENG 497 project report (2023–24). The report's Flutter/Firebase choices are superseded — see
`docs/adr/0001-stack.md`. Roadmap and current phase: `docs/PLAN.md` (keep its checkboxes up to date).

## Stack

- Expo SDK 57 (React Native 0.86, React 19, React Compiler on), TypeScript strict, Expo Router (`src/app`).
- Supabase: Postgres + PostGIS, Auth (e-mail + 6-digit OTP), Realtime (chat), Storage (avatars), Edge Functions.
- TanStack Query for server state; no global client-state library unless a real need appears.
- zod for validation, i18next (`tr` default, `en`) for all user-facing strings.
- Node ≥ 20.19.4 (`.nvmrc` → 22).

## Layout

```
src/app/            Routes only. Root _layout guards (app) vs auth screens with Stack.Protected.
  (app)/            Signed-in area: NativeTabs, each tab folder has its own Stack.
src/features/<x>/   Feature modules: api.ts (supabase calls + query hooks), schemas.ts, components/.
src/components/ui/  Shared primitives (Button, TextField, Screen, Text, FormMessage). Use these.
src/lib/            supabase client, query client, i18n.
src/config/         env (zod-validated EXPO_PUBLIC_*), university e-mail domains.
src/types/database.ts  GENERATED — never edit; run `npm run db:types`.
supabase/migrations/   SQL migrations (source of truth for schema, RLS, business rules).
scripts/db-smoke/      Fast SQL scenario test against a throwaway PostGIS container.
```

## Rules

- **Security lives in the database.** Every table has RLS. Invariants (capacity, join/accept transitions,
  rating eligibility, e-mail domain) are enforced by triggers/functions in SQL, not only in the app.
  Client-side checks are for UX only.
- Schema changes: add a new timestamped file in `supabase/migrations/` (never edit an applied one), then
  `npm run db:smoke` (add a scenario for the new rule to `scripts/db-smoke/10_scenarios.sql`) and
  `npm run db:types`.
- Screens never call `supabase` directly; go through `src/features/*/api.ts`.
- No hard-coded user-facing strings: add keys to `src/lib/i18n/tr.ts` and `en.ts` (en is type-checked
  against tr). Validation/API errors carry i18n keys; render them with `useErrorText()`.
- Colors/spacing come from `src/constants/theme.ts` via `useTheme()`; support dark mode.
- Only `EXPO_PUBLIC_*` env vars reach the app, and they are public. Never put the service-role key in the app.
- Install packages with `npx expo install`. Prefer free tiers; flag anything with a recurring cost.
- Code, identifiers, commits in English; UI copy Turkish-first.

## Commands

```bash
npm start              # dev server (needs a dev build for native modules: npm run ios / android)
npm run check          # typecheck + lint + unit tests — run before declaring work done
npm run db:start       # local Supabase (Docker) — prints URL + publishable key for .env.local
npm run db:reset       # re-apply migrations + seed locally
npm run db:types       # regenerate src/types/database.ts from local DB
npm run db:smoke       # SQL business-rule scenarios (Docker, no Supabase CLI stack needed)
```

## App Store / Play requirements already designed in

In-app account deletion (`delete_my_account()`), report + block for user-generated content
(`reports`, `blocks`), privacy policy link (Phase 6). Don't remove these.
