# Project memory

## Product intent & audience

- Inferred from this session only: a Vite + React app with a working test suite (22 tests) and a diagnostics panel. No further product details established yet.

## Brand personality & voice

- Not yet established.

## Visual design & UX direction

- No visual/UX context inferred yet.

## Decisions, constraints & rationale

- Project uses Bun's lockfile (`bun.lock`), not npm's.
- npm install fails with a known dependency-resolution bug (null-property error); use npm in legacy peer-deps mode or Bun via `npx bun install` instead.
- Verification workflow used: production build + test suite + diagnostics panel check.
- No source code changes were needed to get the preview running.

## Open questions & assumptions

- Product purpose, target audience, and brand direction are unknown.
- Whether Bun should be the primary package manager going forward (lockfile suggests yes, but tooling availability via `npx` was used).
- No `.bolt/prompt` exists yet, so no explicit global user instructions are on record.