# Project memory

## Product intent & audience

- Vite + React app built on TanStack Start (server-bundle build), with a working test suite (22 tests) and a diagnostics panel. Deployed as a static site (e.g., Netlify-style preview). Product purpose and audience still not established.

## Brand personality & voice

- Not yet established.

## Visual design & UX direction

- No visual/UX context inferred yet.

## Decisions, constraints & rationale

- Package manager: project uses Bun's lockfile (`bun.lock`); npm install fails on dependency resolution — use Bun (`npx bun install`) or npm legacy peer-deps mode.
- Build/deploy setup:
  - Output directory is `.output/` with published static files in `.output/public`; configured via `.bolt/config.json` (build command + output dir), not app code.
  - The build wrapper hardcodes a server bundle; static hosting initially 404'd because no `index.html` was emitted.
  - Fix: enabled static prerendering via the `tanstackStart` options in the Vite config so the root page renders to a real `index.html` in `.output/public` at build time. No source-code changes were needed for preview to work.
- Verification workflow: clean rebuild after config changes, then run production build + test suite + diagnostics panel, and reload preview.

## Open questions & assumptions

- Product purpose, target audience, and brand direction are unknown.
- Confirm intended deployment target: static hosting now works via prerendering, but the build still emits a server bundle layout (`.output/public` + `.output/server`) — is SSR/server deployment intended later?
- Whether Bun should be the primary package manager going forward.
- No `.bolt/prompt` exists yet, so no explicit global user instructions are on record.