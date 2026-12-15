# Landmark Fitness Center – Fitness & Sports PWA

Mobile-first fitness app: onboarding, personalized daily workouts, a guided workout player, progress tracking and offline support. Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind v4, shadcn/ui (Base UI), Lucide and Recharts. There's no backend: all data lives in the browser's LocalStorage.

## Run

```bash
npm install
npm run dev        # http://localhost:3000 (service worker is disabled in dev)
npm run build && npm start   # production build, service worker enabled
```

## QR code / deployment

Deploy over HTTPS (required for installing and for service workers). The welcome screen (desktop) and Settings → Share show a QR code for the app URL. Set `NEXT_PUBLIC_APP_URL=https://your-domain` so the code points to the public URL; otherwise it uses the current origin.

## Structure

| Path | Purpose |
| --- | --- |
| `app/` | Routes: `/`, `/onboarding`, `(app)/dashboard·explore·workouts·progress·profile·settings`, `/workout/session/[id]`, `/offline`, `manifest.ts` |
| `lib/storage.ts` | Central LocalStorage layer: typed keys, sanitizers for missing or corrupted data, export and reset |
| `lib/session.ts` | Pure state machine for the workout player |
| `lib/progress.ts`, `lib/achievements.ts`, `lib/recommend.ts` | Stats, streaks, milestones and daily recommendations, all derived from history |
| `lib/sound.ts` | Web Audio sound effects (play only after a user gesture, respect the sound setting) |
| `lib/pwa.ts`, `public/sw.js` | Install prompt handling and the service worker |
| `lib/data/` | Activities, exercises and workouts catalog |
| `hooks/` | `useLocalStorage` (hydration-safe), `useWorkoutSession`, `useFitnessData`, `useInstallState` |

Icons are generated from `public/icons/logo.svg` with `node scripts/generate-icons.mjs`.
