@AGENTS.md

# EcoTaxi

Ride-sharing app for university students and staff (first tenant: Izmir University of Economics). Users post
shared taxi rides or free private-car rides to/from campus, others request to join, members coordinate, then
rate each other. Origin: FENG 497 project report (2023–24); its Flutter/Firebase choices are superseded —
see `docs/adr/0001-stack.md`. Roadmap + current phase: `docs/PLAN.md` (keep checkboxes up to date).
UI rules: `docs/DESIGN.md`. Store/legal requirements: `docs/STORE_COMPLIANCE.md`.

## Stack

- Expo SDK 57 (React Native 0.86, React 19, React Compiler on), TypeScript strict, Expo Router (`src/app`).
- Supabase: Postgres + PostGIS + pg_cron, Auth (passwordless e-mail OTP; password as secondary), Realtime.
- TanStack Query for server state; zod for validation; i18next (`tr` default, `en`).
- Node ≥ 20.19.4 (`.nvmrc` → 22; run `source ~/.nvm/nvm.sh` in non-interactive shells).

## Layout

```
src/app/                 Routes only.
  _layout.tsx            Stack.Protected: (app) when signed in; sign-in/sign-up/verify otherwise; legal/[doc] always.
  (app)/_layout.tsx      Stack over the tabs: ride/[id], edit-profile & report (formSheet).
  (app)/(tabs)/          NativeTabs: (explore) = "/", create, trips, profile — each with its own Stack.
src/features/<x>/        api.ts (supabase calls + query hooks), pure logic (schemas, create-form), components/.
src/components/ui/       Design-system primitives — use these, extend them rather than restyling ad hoc.
src/lib/                 supabase client, query client, i18n, format (Intl), db-errors.
src/content/legal.ts     Terms + privacy (KVKK) texts, versioned by TERMS_VERSION in src/config/app.ts.
src/types/database.ts    GENERATED — never edit; `npm run db:types`.
supabase/migrations/     Schema, RLS, business rules, tenant data (source of truth).
scripts/db-smoke/        Self-asserting SQL scenarios against a throwaway PostGIS container.
```

## Rules

- **Security lives in the database.** Every table has RLS; tenant isolation is `university_id = my_university_id()`.
  Invariants (capacity, join/accept transitions, women-only, carpool-is-free, rating eligibility, e-mail domain,
  suspension) are SQL triggers/constraints. Client checks are UX only.
- **Private profile fields** (phone, gender, consent, moderation) are not selectable by other users (column grants).
  Read your own via `rpc('my_profile')`, co-rider phones via `rpc('ride_contacts')`. Never `select('*')` on profiles
  or rides (geography columns + revoked columns).
- Schema changes: new timestamped file in `supabase/migrations/` (never edit an applied one — the init migration
  has not been applied to the hosted project yet as of 2026-10-05; after `db push` it's frozen), add assertions to
  `scripts/db-smoke/10_scenarios.sql`, run `npm run db:smoke`, then `npm run db:reset && npm run db:types`.
- Reference/tenant data (universities, domains, places) goes in migrations, not `seed.sql` (seed is local-only).
- Screens never call `supabase` directly; go through `src/features/*/api.ts`. SQL errors raised as codes
  (`RIDE_FULL`, …) map to `dbErrors.*` i18n keys via `dbErrorKey()`.
- No hard-coded user-facing strings: add keys to `src/lib/i18n/tr.ts` and `en.ts` (en is type-checked against tr).
- Colors/spacing/type only from `src/constants/theme.ts` via `useTheme()`. Text on orange uses `onPrimary` (ink).
- Only `EXPO_PUBLIC_*` env vars reach the app, and they are public. Never ship the secret/service-role key.
  `.env.local` → hosted project; a `.env.development.local` (git-ignored) overrides it for local Supabase.
- Install packages with `npx expo install`. Prefer free tiers; flag anything with a recurring cost.
- Don't remove store-compliance features (account deletion, report/block, consent, legal screens).
- Code, identifiers, commits in English; UI copy Turkish-first.

## Commands

```bash
npm run ios / android   # dev build on simulator/emulator (Expo Go can't load our native modules)
npm run check           # typecheck + lint + unit tests — run before declaring work done
npm run db:start        # local Supabase (Docker); Mailpit at http://127.0.0.1:54324 shows OTP e-mails
npm run db:reset        # re-apply migrations + seed locally
npm run db:types        # regenerate src/types/database.ts from local DB
npm run db:smoke        # SQL business-rule scenarios (Docker only, ~30s)
npm run db:demo         # local demo users + rides (password "demo-password"); run after db:reset
```

## Seeing the app (simulator)

Put `EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`, the local publishable key and
`EXPO_PUBLIC_DEV_AUTO_LOGIN=demo@ecotaxi.local:demo-password` in `.env.development.local`, then `npm run ios`.
Real taps/typing on iOS: AXe (bundled with XcodeBuildMCP, no macOS Accessibility permission needed):
`axe describe-ui --udid <id>` lists labelled elements + frames, `axe tap -x X -y Y --udid <id>`. The simulator
keyboard is Turkish, so enter text via `xcrun simctl pbcopy <id>` + `axe key-combo --modifiers 227 --key 4/25`
(Cmd+A, Cmd+V) instead of `axe type`. `node scripts/sim-nav.cjs "__router.push('/create')"` jumps screens.
`simctl openurl` deep links trigger an iOS confirm dialog — avoid.

Android: AVD `EcoTaxi_API36` (Android 16). `adb reverse tcp:54321 tcp:54321` so the emulator reaches local
Supabase at 127.0.0.1; `npx expo run:android --device EcoTaxi_API36`. Drive with `adb shell input tap/text`.
After changing `app.json` native config (e.g. googleServicesFile) run `npx expo prebuild -p android` first.
The Android dev client ignores `?url=` in launch links and reopens the last server.
Push smoke test: the **DEV**-only `globalThis.__push` exposes Notifications; fetch a token over the Metro
debugger and POST it to https://exp.host/--/api/v2/push/send (real FCM delivery works on the emulator).
After `db:reset` the app may hold a session for a deleted user; AuthProvider signs it out on launch.

## Adding a university

One migration: insert into `universities`, `university_domains` (domain → role), and `places` (one `is_campus`
place + common pickup points). No app release needed.
