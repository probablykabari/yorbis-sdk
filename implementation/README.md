# Yorbis SDK — Implementation Plan

Node SDK for the Yorbis Unified Payments API, published as `@deck/yorbis-sdk` with the subpath `@deck/yorbis-sdk/v1`.

## Sources

The SDK is built from the docs only. Do not call the sandbox or production API during development or tests.

- OpenAPI schema: https://dev.unified.yorbisapp.com/docs/api/v1/yorbis-api.json (8 tags, 36 operations)
- Authentication: https://dev.unified.yorbisapp.com/docs/authentication
- Errors: https://dev.unified.yorbisapp.com/docs/errors
- Environments: https://dev.unified.yorbisapp.com/docs/environments
- Per-endpoint reference: `https://dev.unified.yorbisapp.com/docs/api/<tag-slug>#<summary-slug>`

## Goals and non-goals

- The SDK MUST cover all 36 operations in the schema.
- Tests MUST NOT make network calls. msw intercepts every request (`onUnhandledFrame: "error"`).
- Tests verify that our request building and our JSON parsing/mapping are correct. They MUST NOT test that the API itself works.
- Errors are not endpoint-specific. The error handler is tested once in phase 00, not per endpoint.

## Public shape

```ts
import { createYorbis } from "@deck/yorbis-sdk/v1";

const yorbis = createYorbis({
  clientId: "...",
  apiKey: "...",
  apiSecret: "...",
  environment: "sandbox",
});

const result = await yorbis.merchants.create(application, { userGuid });

if (result.ok) {
  result.value;
} else {
  result.error;
}
```

`apiSecret` is REQUIRED. The API signs every HMAC request with it (see `/docs/authentication`).

## Namespaces

One namespace per schema tag:

| Phase | Tag | Namespace | Operations |
|---|---|---|---|
| [01](./01-beneficiaries.md) | Beneficiaries | `beneficiaries` | 3 |
| [02](./02-transactions.md) | Transactions | `transactions` | 5 |
| [03](./03-virtual-accounts.md) | Virtual Accounts | `virtualAccounts` | 3 |
| [04](./04-card-payments.md) | Card Payments | `cardPayments` | 4 |
| [05](./05-unified-onboarding.md) | Unified Onboarding | `onboarding` | 3 |
| [06](./06-webhooks.md) | Webhooks | `webhooks` | 1 |
| [07](./07-merchant-onboarding.md) | Merchant Onboarding | `merchants` | 10 |
| [08](./08-online-payments.md) | Online Payments | `payments` | 7 |

[00-foundation](./00-foundation.md) builds the core. [09-consolidate](./09-consolidate.md) extracts shared patterns after all resource phases are merged. [10-release](./10-release.md) finishes the package.

## Execution order

```
00 foundation (main branch)
   │
   ├── 01 ─┐
   ├── 02  │
   ├── 03  │
   ├── 04  ├── parallel, one git worktree + branch per phase
   ├── 05  │
   ├── 06  │
   ├── 07  │
   └── 08 ─┘
   │
09 consolidate (after all 8 branches merge)
   │
10 release
```

- Phase 00 MUST be committed on the main branch before any worktree is created.
- Each phase 01–08 runs in its own worktree, branched from the phase 00 commit.
- A phase branch MUST change only the files that belong to its tag (see "File ownership"), so the 8 branches merge without conflicts.
- Merge the branches in any order. Phase 09 starts after all 8 are merged.

### Worktree setup (herdr-app)

Every phase worktree MUST also open as a space in herdr-app (`herdr-app` / `hc`, not the `herdr` TUI), so the user can see and manage it. For each phase 01–08, run these two commands from the main checkout:

1. Create the worktree with worktrunk. The `pre-start` hook in `.config/wt.toml` runs `pnpm install`.
   ```bash
   wt switch --create phase-01-beneficiaries --no-cd --format json
   ```
   Read the worktree path from the JSON output.
2. Open a herdr-app space in that folder, with the phase agent as its first tab:
   ```bash
   herdr-app do space.new --name "01 beneficiaries" --folder <worktree_path> --tab "phase 01" --argv '["claude"]' --task "Implement implementation/01-beneficiaries.md. Follow implementation/README.md." --focus false
   ```
   `--focus false` keeps the user's current space shown. Run `herdr-app ls` afterwards to confirm the space exists.

Branch names and space names:

| Phase | Branch | Space name |
|---|---|---|
| 01 | `phase-01-beneficiaries` | `01 beneficiaries` |
| 02 | `phase-02-transactions` | `02 transactions` |
| 03 | `phase-03-virtual-accounts` | `03 virtual-accounts` |
| 04 | `phase-04-card-payments` | `04 card-payments` |
| 05 | `phase-05-onboarding` | `05 onboarding` |
| 06 | `phase-06-webhooks` | `06 webhooks` |
| 07 | `phase-07-merchants` | `07 merchants` |
| 08 | `phase-08-payments` | `08 payments` |

- Do not use the `herdr` TUI commands (`herdr worktree ...`). They open in the TUI session, not in herdr-app.
- Do not use the herdr-app "New worktree" dialog. It skips the worktrunk `pre-start` hook, so the new worktree has no `node_modules`.
- After a branch is merged, remove the worktree with `wt remove`. Close its herdr-app space only when the user asks: closing a space ends its terminals.

## File ownership

| Owner | Files |
|---|---|
| Phase 00 | `src/v1/core/*`, `src/v1/client.ts`, `src/v1/index.ts`, `package.json`, the stub `src/v1/resources/<tag>.ts` for all 8 tags |
| Phase 01–08 | `src/v1/resources/<tag>.ts`, `<tag>.schemas.ts`, `<tag>.test.ts`, `__fixtures__/<tag>.ts` for its own tag only, plus the "Findings" section of its own phase file |
| Phase 09 | Any file, to extract shared helpers |

Phases 01–08 MUST NOT edit `core/`, `client.ts`, `index.ts`, `package.json`, or another tag's files. When a phase needs a helper that looks shared (for example, a snake_case → camelCase mapper), it writes a local, non-exported copy in its own `<tag>.schemas.ts`. Duplication across phases is expected. Phase 09 removes it.

`<tag>` is the kebab-case namespace name: `beneficiaries`, `transactions`, `virtual-accounts`, `card-payments`, `onboarding`, `webhooks`, `merchants`, `payments`.

If a phase finds that `core/` is missing a capability it needs, it records the gap under "Findings → Core gaps" in its own phase file and stops. It does not patch `core/` on its branch.

Phases 01–08 MUST NOT edit this README. Every note, gap, shared-helper candidate, or assumption goes in the "Findings" section of the phase's own file. Phase 09 and phase 10 read those sections after the merge.

## Layout

Paths are relative to `sdk/`.

```
src/v1/
  index.ts                         # package entry for "@deck/yorbis-sdk/v1"
  client.ts                        # createYorbis()
  core/
    result.ts
    errors.ts
    signer.ts
    transport.ts
    envelope.ts
  resources/
    <tag>.ts                       # namespace factory: plain object of functions
    <tag>.schemas.ts               # zod/mini wire schemas + camelCase transforms
    <tag>.test.ts
    __fixtures__/<tag>.ts          # example JSON copied from the OpenAPI schema
```

## Decisions

- **Result:** hand-rolled `{ ok: true, value } | { ok: false, error }` in `core/result.ts`. No dependency.
- **Parsing:** `import * as z from "zod/mini"`. Use the functional API: `z.object`, `z.optional`, `z.nullable`, `z.array`, `z.pipe(schema, z.transform(fn))`, and `schema.safeParse(json)`. Do not import from `"zod"`.
- **Casing:** the SDK exposes camelCase only. Response schemas map wire names to camelCase in a `z.transform`. Request mappers map camelCase back to the wire names. The rules are:
  - `snake_case` → `camelCase` (`client_secret` → `clientSecret`).
  - Fields that are already camelCase keep their names.
  - Merchant fields drop the `fld_` / `col_` prefix, then become camelCase (`fld_dba_name` → `dbaName`, `col_owners` → `owners`).
  - Opaque provider objects (schema `type: object` with no `properties`) pass through unchanged as `Record<string, unknown>`. The SDK does not rename keys that the schema does not declare.
- **Required fields:** the OpenAPI schema is the contract. A response field is required only when the schema lists it under `required`. Every other field is optional, even when every example includes it. Enums stay strict, as the schema declares them. Changes to either belong to the API author.
  - A field that is not required is typed `field: T | null`, never `field?: T`. Its key is always present: an absent key and a JSON `null` both parse to `null` (`orNull` in `core/schemas.ts`). Callers never handle both `undefined` and `null`.
  - Exception: the envelope `data` field. A success envelope without `data` returns a `parse` error, even where the schema does not list `data` under `required`. A success response with no payload has nothing to return, and an optional `data` would make every envelope method return `T | undefined`.
- **Per-call options:** `userGuid` (the `X-User-Guid` header) is a per-call option, because one server acts for many end users.
- **Classes:** none. Namespaces are plain objects of functions that close over one shared transport.

## Method conventions

- Signature: `method(params, options)`. Path parameters come first when they exist, e.g. `getIntent(paymentIntentId, options)`. A method without params takes `(options)` only.
- `RequestOptions = { userGuid: string; requestId?: string }`. `requestId` is sent as `X-Request-Id`; the transport generates a UUID when it is not set. Requests can be retried: pass the `requestId` of a failed call to retry it as the same request.
- Bearer-auth merchant methods take `{ userGuid: string; accessToken: string }`.
- `webhooks.register` takes `{ webhookApiKey: string }` and no `userGuid`.
- Every HMAC method returns `Promise<RequestResult<T>>`: a `Result<T, YorbisError>` plus `requestId`, the `X-Request-Id` that was sent, on success and on failure. `webhooks.register` sends no `X-Request-Id` and returns `Promise<Result<T, YorbisError>>`. Methods MUST NOT throw for API, network, or parse failures.
- Enums in the schema become string-literal unions.

## Per-phase workflow

Phases 01–08 each follow these steps in order:

1. **Implement.** The main agent of the worktree writes `<tag>.schemas.ts` and replaces the stub in `<tag>.ts`. It copies the example JSON into `__fixtures__/<tag>.ts`. The namespace is already wired into `client.ts` and `index.ts` by phase 00.
2. **Test (subagent).** Launch a `general-purpose` subagent with `model: "sonnet"`. Brief it with the phase file, this README, and `.agents/skills/vitest/SKILL.md`. It writes `<tag>.test.ts`:
   - One `describe` per SDK method.
   - Mock the 200 response with the fixture through `server.use(http.<method>(yorbisApi("<path without /api>"), resolver))` from `src/test-helpers/server.ts`.
   - Assert `result.ok === true` and that `result.value` deep-equals the expected camelCase object. Write the expected object out by hand in the test; do not derive it with the code under test.
   - For methods with a body, path params, or query params: capture the request in the resolver and assert the wire JSON, the path params, and the query string.
   - No per-endpoint error tests.
3. **Document (subagent).** Launch a `general-purpose` subagent with `model: "sonnet"`. Tell it to follow `.agents/skills/tsdoc/SKILL.md` for every exported symbol of the phase. Each method MUST link its endpoint doc:
   ```ts
   /**
    * Creates a beneficiary for the user.
    * ...
    * @see {@link https://dev.unified.yorbisapp.com/docs/api/beneficiaries#create-beneficiary | Create Beneficiary}
    */
   ```
4. **Verify.** In the worktree, `pnpm test --run` and `pnpm typecheck` MUST pass before the branch is merged. Each worktree is isolated, so these checks see only phase 00 plus the phase's own files.

## Fixtures

- Copy fixtures from the operation's `example` or `examples` block in the OpenAPI schema.
- If an operation has no response example (all of Merchant Onboarding and Online Payments), build the fixture from the per-property `example` values of the referenced schema. Wrap it in the envelope that the schema declares.
- Fixtures hold wire JSON exactly as the API sends it.

## Unverified assumptions

Phase 10 reports these, plus every "Findings → Assumptions and API notes" entry from phases 01–08:

1. The docs do not say whether the signed `PATH` includes the query string. The SDK signs the path without the query string.
2. The docs do not say how a multipart body is hashed. The SDK hashes the serialized multipart bytes that it sends.
3. No endpoint issues the bearer JWT that 7 merchant endpoints require. The caller supplies it as `accessToken`.
