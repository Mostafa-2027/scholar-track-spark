# Project memory

## Product intent & audience

- Arabic (Egyptian dialect) personal study/productivity web app ("موقع المذاكرة") for a single student (Thanaweya/exams context).
- Core existing features: study timer with focus/break sessions, tasks system, diagnostics panel, test suite (22 tests), account-tied database with localStorage fallback.
- Integrated features (must be preserved fully, no deletions):
  - **المراكمات والتقييم بأثر رجعي**: uncompleted tasks auto-roll to "المراكمات" daily; weekly completion % shown and retroactively increases when past backlog items get done (up to 100%).
  - **Absence greeting**: after ≥4h inactivity, warm random welcome message with close button.
  - **Smart random break system**: daily quota (20 min قرآن / رياضة / ترفيه); break timer picks an activity and deducts from quota; "بدّل نشاطي" swap without deduction; 100-card info database (hadith/religious/psychological/fitness) with "استفدت ❤️" favorites; quick dhikr counter (each 100/day = point); motivational message on return to study.
  - **Prayer Lock**: Cairo prayer times via Aladhan API; 15-min lock at each of the 5 prayers; "صليت الحمد لله" early unlock adds a point.
  - **إنجازات إنسان**: human-achievement index from cards, dhikr, and prayer points.
  - **Backup**: Export/Import in "حسابي" covering tasks, backlog, favorites, achievements, dhikr.

## Brand personality & voice

## Visual design & UX direction

- Preserve existing sections; new UI integrated simply and minimally.
- Break screen: clean/distraction-free during focus; shows activity, info card, dhikr buttons with counter; all break elements hide when study timer resumes.
- Prayer lock: full-screen calm overlay ("صلِّ وارجع تاني ❤️") blocking all interactions.
- Absence message: banner at top of screen with close button.
- Pending styling pass: lighten the whole design (less visual weight) while retaining current personality.

## Decisions, constraints & rationale

- Framework: Vite + React on TanStack Start (server-bundle build); static prerendering enabled so `.output/public/index.html` is emitted for static hosting; output dir `.output/` via `.bolt/config.json`.
- Package manager: Bun (`bun.lock`); npm resolution fails — use `npx bun install`.
- Architecture: dedicated logic library (task rollover, weekly retroactive %, quota, dhikr), 100-card data module, separate components (tasks/backlog tab, break screen, prayer lock screen), Aladhan fetch module; all wired into main app.
- Task rollover guarded against double-migration per task/day.
- `mutate` hoisted above effects in ThanaweyaApp due to ordering dependency; favorite cards pass full card objects (no window hack).
- All new data persists in account database or localStorage; Export/Import file as backup.
- Verification workflow: clean rebuild, production build, run test suite (all 22 pass), reload preview.

## Open questions & assumptions

- **Pending backlog from last request (user asked to continue in a new session; not yet implemented):**
  1. Weekly fixed schedule ("جدول ثابت") — student freely maps specific days to specific subjects/topics.
  2. Separate tabs/sections: "مهامي" and "المراكمات" each standalone.
  3. Rename "موادي" → "ذاكرلي".
  4. Lighter overall design (see Visual section).
- Cairo/Egypt assumed as prayer-times location; manual location config not offered.
- Daily rollover assumed at midnight/local day boundary; timezone edge cases unverified.
- Whether `.output` server bundle implies future SSR deployment is unresolved.
- Bun as primary package manager going forward: assumed yes.
- 100-card dedup strategy (session vs. permanent) not confirmed.