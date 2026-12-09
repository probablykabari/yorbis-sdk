# Phase 03 — Virtual Accounts

**Scope:** tag `Virtual Accounts` → namespace `yorbis.virtualAccounts`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `create(params, options)` | POST | `/api/v1/unified/stablecoin/virtual-accounts` | `createVirtualAccount` | envelope | [Create Virtual Account](https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#create-virtual-account) |
| `list(options)` | GET | `/api/v1/unified/stablecoin/virtual-accounts` | `listVirtualAccounts` | envelope | [List Virtual Accounts](https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#list-virtual-accounts) |
| `listOnramps(options)` | GET | `/api/v1/unified/stablecoin/onramps` | `listOnramps` | envelope | [List Onramp Transactions](https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#list-onramp-transactions) |

## Schemas

**`CreateVirtualAccountParams`:** `{ sourceCurrency, destinationCurrency, destinationChain: "ETHEREUM" | "POLYGON" }`. All three are required. The wire names are already camelCase.

**`create` data.** The schema is inline and untyped. The example is `{ accountInfo: {...} }`. `accountInfo` matches `VirtualAccountItem`, but some fields are missing (`createdAt`, `updatedAt`, `userId`). Reuse the `VirtualAccountItem` schema with those fields optional, and return `{ accountInfo: VirtualAccount }`.

**`VirtualAccountItem`.** The fields are already camelCase:
- `id`, `createdAt`, `updatedAt`, `provider`, `userId`.
- `source`: `{ paymentRail: string[], currency }`.
- `destination`: `{ chain, currency, walletAddress }`.
- `status`: `"activated" | "deactivated"`.
- `depositInstructions`: `DepositInstructions`.

Read the schema for the exact types of `source` and `destination`. Fall back to `Record<string, unknown>` where they are untyped.

**`DepositInstructions`:**
- `bankName`, `bankAddress`, `beneficiary`, `instruction`.
- `ach`, `wire`, `rtp`: `{ routingNumber, accountNumber }`, all optional.

**`list` data:** `{ count: number, data: VirtualAccountItem[], nextCursor: string | null }`.

**`listOnramps` data:** `{ count: number, records: Record<string, unknown>[], nextCursor: string | null }`. The records are untyped in the schema, so they pass through unchanged.

## Special cases

- `nextCursor` exists in the response, but neither list operation declares a cursor query parameter. Expose `nextCursor` in the result. Do not add a cursor option.

## Tests (test subagent)

- `create`: use the example envelope. Assert the request body, and assert that the nested `depositInstructions.ach` and `depositInstructions.wire` are parsed.
- `list`: assert `count`, `nextCursor`, and the parsed items. If the schema has no example, build one from the `VirtualAccountItem` property examples.
- `listOnramps`: assert that the records pass through unchanged, and assert `nextCursor: null`.

## Docs (tsdoc subagent)

Document every method and type. Each method gets an `@see` link from the table.

## Done when

- `yorbis.virtualAccounts` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.
