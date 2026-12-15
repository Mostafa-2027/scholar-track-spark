# Project memory

## Product intent & audience

- Arabic (Egyptian dialect) personal study/productivity web app ("موقع المذاكرة") for a student (Thanaweya/exams context), single primary user.
- Core existing features: study timer with focus/break sessions, tasks system, diagnostics panel, test suite (22 tests), account-tied database with localStorage fallback.
- New integrated features (must be preserved fully, no deletions):
  - **المراكمات والتقييم بأثر رجعي**: uncompleted tasks auto-roll to "المراكمات" section daily; weekly completion percentage shown and retroactively increases when past weeks' backlog items get done (up to 100%).
  - **Absence greeting**: after ≥4h inactivity, warm random welcome message with close button.
  - **Smart random break system**: daily quota (20 min قرآن / رياضة / ترفيه); break timer randomly picks an activity and deducts from quota; "بدّل نشاطي" swap without deduction; 100-card info database (hadith/religious/psychological/fitness) with "استفدت ❤️" favorites; quick dhikr counter (استغفر الله + salat on the Prophet), each 100/day = point; motivational message on return to study.
  - **Prayer Lock**: fetches Cairo prayer times from Aladhan API; locks app 15 min at each of the 5 prayers with calm screen; "صليت الحمد لله" early-unlock button adds a point.
  - **إنجازات إنسان**: human-achievement index fed by cards, dhikr, and prayer points.
  - **Backup**: Export/Import in "حسابي" tab covering tasks, backlog, favorites, achievements, dhikr.

## Brand personality & voice

- Warm, motivational Egyptian Arabic; playful "يا بطل" tone; faith-oriented (Islamic framing).
- Minimalist aesthetic requested for new features; keep existing design untouched.

## Visual design & UX direction

- Preserve all existing sections/design; new UI integrated simply and minimally.
- Break screen: clean/distraction-free during focus; break screen shows activity, info card, dhikr buttons with counter; all break elements hide when study timer resumes.
- Prayer lock: full-screen calm overlay ("صلِّ وارجع تاني ❤️") blocking all interactions.
- Absence message: banner at top of screen with close button.

## Decisions, constraints & rationale

- Framework: Vite + React on TanStack Start (server-bundle build); static prerendering enabled in Vite config so `.output/public/index.html` is emitted for static hosting; output dir `.output/` configured via `.bolt/config.json`.
- Package manager: Bun (`bun.lock`); npm resolution fails — use `npx bun install`.
- Architecture of new features: dedicated logic library module (task rollover, weekly retroactive %, quota, dhikr), 100-card data module, separate components (tasks/backlog tab, break screen, prayer lock screen), Aladhan API fetch module; all wired into main app (absence banner, prayer overlay, tasks tab, backup buttons).
- Task rollover guarded against double-migration for the same task/day.
- `mutate` hoisted above effects in ThanaweyaApp due to ordering dependency; favorite cards pass full card objects (no window hack).
- All new data persists in the account database or localStorage; Export/Import file as backup.
- Prayer times: Aladhan API (free), timezone Cairo/Egypt.
- Verification workflow: clean rebuild, production build, run test suite (all 22 pass), reload preview.

## Open questions & assumptions

- Assumed Cairo/Egypt as user's location for prayer times (per request); manual location config not yet offered.
- Assumed daily rollover happens at midnight/local day boundary; exact boundary behavior (e.g., timezone edge cases) unverified.
- Whether the server bundle layout (`.output/public` + `.output/server`) implies future SSR deployment is still unresolved.
- Bun as primary package manager going forward: assumed yes.
- Duplicates in the 100-card deck are avoided via "no boring repetition" logic; exact dedup strategy (session vs. permanent) not confirmed.