# Phase 09 — Consolidate shared patterns

**Scope:** after all 8 resource branches (phases 01–08) are merged, find the code they duplicated and extract shared helpers where this makes the code simpler. This phase adds no endpoints and changes no public behavior. Depends on phases 00–08.

Phases 01–08 ran in parallel worktrees and could not share helpers, so duplication is expected. This phase is the first point where all of the code is visible together.

## Step 1 — Survey (subagent)

Launch an `Explore` subagent over `src/v1/resources/`. Brief it with the "Findings → Shared-helper candidates" entries from phase files 01–08 as a starting list. It reports patterns that appear in **two or more** resource files, with file paths and line ranges. It changes nothing. Patterns to look for:

- Field-mapping helpers: snake_case → camelCase, the merchant `fld_` / `col_` prefix stripping, and request mappers back to wire names.
- Repeated zod/mini schemas: the shared nested shapes, such as:
  - the `{ routingNumber, accountNumber }` bank details;
  - addresses;
  - `{ count, data | records, nextCursor }` list pages;
  - `Record<string, unknown>` pass-through objects.
- Repeated `request()` call shapes: the same `auth`, `response`, and path-param encoding written out in many methods.
- Repeated test setup: request-capture resolvers and fixture envelopes such as `{ success: true, code: "SUCCESS", message, data, status: 200 }`.
- Repeated option types, for example a local `{ userGuid; accessToken }` that duplicates `BearerRequestOptions`.

## Step 2 — Decide

For each reported pattern, the main agent decides one of these:

- **Extract** when two or more files share the same logic and one helper removes real code. Put it in `src/v1/core/` (runtime) or `src/test-helpers/` (tests).
- **Leave** when the copies only look alike, or when a helper would need options or branches to fit every caller. Per-field mapping that keeps output types exact stays per-field. Do not replace it with a runtime key transformer that loses the exact types.

Write the decisions as a short list at the end of this file (pattern → extract/leave → reason) before changing code.

## Step 3 — Refactor

- Extract one pattern at a time. Run `pnpm test --run` and `pnpm typecheck` after each extraction.
- Test files MUST NOT change their assertions. Only setup code (resolvers, fixture builders) MAY move to `src/test-helpers/`. If an assertion has to change, the refactor changed behavior: revert it.
- Shared helpers in `core/` are internal. They MUST NOT be exported from `src/v1/index.ts`.
- Public types that move (for example, a shared `BankDetails` type) MUST still be exported under their original names. Consumers MUST NOT see a breaking change.

## Step 4 — Docs (tsdoc subagent)

Launch a tsdoc subagent (`general-purpose`, `model: "sonnet"`) over the files that changed. It checks that:
- `{@link}` targets still resolve after the moves;
- moved public types keep their doc comments;
- the new internal helpers have no TSDoc unless their usage is unclear from the types, per the skill rules.

## Done when

- The decisions list is filled in.
- `pnpm test --run` and `pnpm typecheck` pass.
- No test assertion changed.
- The public exports of `src/v1/index.ts` are the same as before this phase. To check this, compare the emitted `dist/v1/index.d.ts` before and after.

## Decisions

| Pattern | Decision | Reason |
|---|---|---|
| `z.record(z.string(), z.unknown())` pass-through schema (`Opaque`, `OpaqueReportSchema`, `AddInfoSchema`, 3 inline copies) | Extract | One schema, `UnknownRecord`, in `core/schemas.ts` replaces 6 copies and the unclear name `Opaque`. |
| `createYorbis({ clientId: "client_123", … })` in every resource test | Extract | Setup only. `src/test-helpers/client.ts` exports one `yorbis` client. `environment: "sandbox"` is the default, so the client is the same. |
| Response schemas that no type checks (`Beneficiary`, merchants `MerchantDocument`, `LegalConsent`, `TransactionSecurityKey`, `ApplePayDomains`) | Link | Add `satisfies z.ZodMiniType<T>`. No emitted type changes; the type checker now catches drift. |
| `auth: { kind: "hmac", userGuid }` (18 copies, plus the `auth` and `bearer` closures) | Extract | `HmacAuth` takes `RequestOptions`, so every call passes `auth: { kind: "hmac", ...options }` and the closures are removed. This also forwards `requestId`. |
| Path-param encoding | Leave | Every path param already uses `encodeURIComponent`. |
| Hand-written snake_case → camelCase response transforms | Leave | README rule: per-field mapping keeps the output types exact. |
| Keys set to `undefined` by those transforms | Change (user decision) | Every response field that is not required is `T \| null` through `orNull` in `core/schemas.ts`. Behavior change. |
| `X-Request-Id` | Change (user decision) | `RequestOptions.requestId` sets the header. Every HMAC method returns `RequestResult<T>` with the `requestId` that was sent, on success and on failure. Behavior change. |
| Request mappers (`renameKeys`, `toProcessPaymentWire`, card-payments inline body) | Leave | A shared mapper needs a table as long as the mapping. No code removed. |
| `Chain` enum | Leave | Two copies, and the virtual-accounts copy is a request-only union. |
| `{ count, data \| records, nextCursor }` list pages | Leave | Both copies are in one file. The other list shapes differ. |
| Bank details, addresses, `ACTIVE \| INACTIVE` | Leave | The shapes differ per tag, or the copy is one line. |
| One public-type style for all tags (hand-written vs `z.output`) | Leave | It rewrites the public types of 4 tags. No code removed. |
| `WebhookRequestOptions` | Leave | Different shape from `RequestOptions`; one user. |
| Request-capture resolvers in tests | Leave | The assertions read local variables (`body`, `headers`). A shared helper changes the assertion text. |
| `expect(result.ok).toBe(true); if (!result.ok) return;` | Leave | It is an assertion. |
| Envelope fixtures | Leave | Fixtures stay verbatim copies of the docs. |
| Broken or unimported `{@link}` targets, `@public` on unexported factories | Docs | Step 4 fixes them. |
