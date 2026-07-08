# IELTS Prep — frontend (Next.js)

This is the real, runnable frontend for the IELTS study app, ported from the
design handoff prototype (`IELTS Study App.dc.html` / `README.md` in the
parent `design_handoff_ielts_study_app` folder) into React/TypeScript per
that handoff's instructions. The prototype file itself is **not** used at
runtime — this is a from-scratch native implementation of the same screens,
copy, design tokens, and interactions.

## Running it locally

This project was written in a cloud sandbox that could not reach the npm
registry, so dependencies have **not** been installed or verified here.
Run these commands on your own machine:

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## What's implemented

All 9 routes / 16 screens from the design handoff:

- `/` — Home
- `/vocabulary` — flashcards (add `?mode=review` to study the missed-word deck)
- `/typing` — spelling practice
- `/listening` — book/test picker → exercise → results
- `/reading` — book/test picker → IELTS-style exam UI → results
- `/writing` — book/test picker → essay practice → results
- `/speaking` — part/topic picker → recording + mock AI feedback
- `/messages` — teacher messages / assignment submission / help-request flags
- `/scoring` — target band + gap analysis
- `/progress` — weekly schedule + topic mastery

Content (vocab words, listening/reading/writing/speaking prompts, teacher
messages) lives in `src/data/content.ts`, copied verbatim from the
prototype. It is example/seed content only — see `BACKEND_PLAN.md` (in the
parent folder) for how the real Cambridge 1-21 question bank should
eventually replace it.

## What's intentionally still a stub

- **No backend / no persistence.** All state lives in a Zustand store
  (`src/store/app-store.ts`) that resets on page reload — exactly like the
  original prototype. This is the biggest thing left to do; see
  `BACKEND_PLAN.md` for the planned data model and API surface.
- **Speaking AI feedback is mocked** (`SPEAKING_FEEDBACK_MOCK` in
  `src/data/content.ts`), labeled in the UI as "示例反馈 · API 待接入".
- **Hearts and streaks were dropped from scope** per product decision —
  they do not exist anywhere in this codebase (not just hidden in the UI).

## Project layout

```
src/
  app/                 Next.js App Router pages (one folder per route)
  components/          Shared UI: Sidebar, RingChart, ResultsPanel, pickers...
  data/content.ts       All seed content ported from the design handoff
  lib/date.ts           Date/countdown helpers
  lib/scoring.ts        Pure XP calculation rules (kept backend-portable)
  store/app-store.ts    Cross-cutting in-memory app state (Zustand)
  types.ts             Shared TypeScript types
```

## Design tokens

Colors, radii, shadows and the Nunito font from the handoff are wired into
`tailwind.config.ts` — use the custom Tailwind classes there (`bg-ink`,
`text-muted1`, `shadow-card`, etc.) rather than hardcoding new hex values.
