# Agent guide

Read `CONTRIBUTING.md` before you change code. It holds the layout, the rules for parsing, casing and methods, the design decisions, and the steps to add an endpoint.

- `sdk/` is the SDK (`@probablykabari/yorbis-sdk`). `docs/` is the docs site.
- Skills in `.agents/skills/`:
  - `tsdoc` — required when you add or change an exported symbol in `sdk/src`.
  - `vitest` — the test framework reference.
  - `code-review` — reviews a branch against the standards and the spec.
- Consumer-visible behavior is documented in `docs/src/content/docs/behavior.md`. Update it when that behavior changes.
- Before you finish, `pnpm test --run`, `pnpm typecheck` and `pnpm build` MUST pass from the repo root.
