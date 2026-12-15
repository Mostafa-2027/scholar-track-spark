# Project memory

## Product intent & audience

- Vite + React app with a working test suite (22 tests) and a diagnostics panel. Product purpose and audience still not established.

## Brand personality & voice

- Not yet established.

## Visual design & UX direction

- No visual/UX context inferred yet.

## Decisions, constraints & rationale

- Project uses Bun's lockfile (`bun.lock`), not npm's; npm install fails with a dependency-resolution bug — use Bun (`npx bun install`) or npm legacy peer-deps mode.
- Build outputs to `.output/` (with `public/` and `server/` inside), not `dist`. Fixed the platform preview error by configuring the build command and `.output` output directory together in `.bolt/config.json` rather than changing app code.
- Verification workflow: production build + test suite + diagnostics panel check; clean rebuild after config changes.
- No source code changes were needed to get the preview running.

## Open questions & assumptions

- Product purpose, target audience, and brand direction are unknown.
- Whether Bun should be the primary package manager going forward (lockfile suggests yes; `npx` was used for tooling).
- Why the build targets `.output/` (suggests a server/SSR-style config) despite the Vite + React setup — worth confirming the intended deployment target.
- No `.bolt/prompt` exists yet, so no explicit global user instructions are on record.