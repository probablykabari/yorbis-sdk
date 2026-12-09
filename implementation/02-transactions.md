# Phase 02 — Transactions

**Scope:** tag `Transactions` → namespace `yorbis.transactions`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `getWalletBalance(options)` | GET | `/api/v1/unified/wallet/balance` | `getWalletBalance` | raw | [Get Wallet Balance](https://dev.unified.yorbisapp.com/docs/api/transactions#get-wallet-balance) |
| `prepare(params, options)` | POST | `/api/v1/unified/stablecoin/prepare` | `prepareTransaction` | envelope | [Prepare Stablecoin Transaction](https://dev.unified.yorbisapp.com/docs/api/transactions#prepare-stablecoin-transaction) |
| `submit(params, options)` | POST | `/api/v1/unified/stablecoin/payment` | `submitTransaction` | envelope | [Submit Stablecoin Transaction](https://dev.unified.yorbisapp.com/docs/api/transactions#submit-stablecoin-transaction) |
| `acceptOfframpQuote(transferId, options)` | POST | `/api/v1/unified/stablecoin/offramp/quotes/{transferId}/accept` | `acceptOfframpQuote` | envelope | [Accept Offramp Quote](https://dev.unified.yorbisapp.com/docs/api/transactions#accept-offramp-quote) |
| `list(options)` | GET | `/api/v1/unified/transactions` | `listTransactions` | envelope | [List Transactions](https://dev.unified.yorbisapp.com/docs/api/transactions#list-transactions) |

`acceptOfframpQuote` sends no body. Sign it with `sha256("")`.

## Schemas

**`WalletBalance`** (raw). The fields are already camelCase:
- `stablecoin`: `{ chains: [{ chain: "ETHEREUM" | "POLYGON", walletAddress, totalBalance, balances: [{ currency, balance, displayBalance }] }] } | null`.
- `fiat`: `{ currencies: [{ currencyCode, balance: number, holdBalance: number }], totalCurrencies: number } | null`.
- `timestamp`: `number`.

**`PrepareTransactionParams`:** `{ paymentType: "OFFRAMP" | "CRYPTO_TRANSFER" }`.

**`prepare` data.** The schema is inline: `{ transactionForm: object }`.
- The form is a template whose fields differ by `paymentType` (see the `OFFRAMP` and `CRYPTO_TRANSFER` examples).
- Model `transactionForm` as `Record<string, unknown>`, an opaque pass-through.

**`SubmitTransactionParams`:**
- `paymentType` (required).
- Optional: `amount`, `currency`, `chain` (`"ETHEREUM" | "POLYGON"`), `destination`, `purposeOfPayment`, `source`, and `autoAcceptQuote: boolean`.
- Read the schema for the types of `destination` and `source`. If they are untyped objects, type them as `Record<string, unknown>`.

**`submit` data** (`SubmitTransactionResponse.data`). Renames:

| Wire | SDK |
|---|---|
| `payment_type` | `paymentType` |
| `provider` | `provider` |
| `provider_transaction_id` | `providerTransactionId` |
| `status` | `status` |
| `quote_accepted` | `quoteAccepted` |
| `transfer_id` | `transferId` (pass it to `acceptOfframpQuote`) |
| `provider_response` | `providerResponse` (opaque) |

**`acceptOfframpQuote` data.** The schema is inline and untyped ("Provider confirmation object"). The example has `{ transferType, transferDetails: {...} }`. Model it as `{ transferType: string; transferDetails: Record<string, unknown> }`.

**`list` data** (`TransactionListItem[]`). Renames:

| Wire | SDK |
|---|---|
| `transaction_id` | `transactionId` |
| `transaction_reference` | `transactionReference` |
| `provider` | `provider` |
| `transaction_type` | `transactionType` (`"OFFRAMP" \| "TRANSFER" \| "ONRAMP"`) |
| `status` | `status` |
| `currency_code` | `currencyCode` |
| `destination_amount` | `destinationAmount` |
| `destination_currency` | `destinationCurrency` |
| `beneficiary_name` | `beneficiaryName` |
| `description` | `description` |
| `provider_transaction_id` | `providerTransactionId` |
| `initiated_at` | `initiatedAt` |

## Special cases

- `prepare` has two named response examples, `OFFRAMP` and `CRYPTO_TRANSFER`. Use both as fixtures.
- `list` takes no query parameters in the schema. Do not add pagination options.

## Tests (test subagent)

- `getWalletBalance`: use the raw example and assert the nested `chains` and `currencies`.
- `prepare`: one test per named example. Assert that the request body is `{ paymentType }` and that `transactionForm` passes through unchanged.
- `submit`: use the example envelope. Assert the camelCase `data` (`transferId`, `quoteAccepted`).
- `acceptOfframpQuote`:
  - Assert that the path param reaches msw (`params.transferId`).
  - Assert that no body is sent.
  - Assert that `transferType` and `transferDetails` are parsed.
- `list`: assert the camelCase mapping of every item field.

## Docs (tsdoc subagent)

Document every method and type. Name the units: `totalBalance` and `balance` are raw token units, and `displayBalance` is human-readable. These come from the schema descriptions. The `submit` docs MUST point to `acceptOfframpQuote` through `transferId`.

## Done when

- `yorbis.transactions` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

- `Opaque = z.record(z.string(), z.unknown())` in `transactions.schemas.ts`, for schema `type: object` with no `properties`.
- `Chain = z.enum(["ETHEREUM", "POLYGON"])`. The same enum may appear in Virtual Accounts or Beneficiaries.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- No response schema in this tag declares `required`, so every response field is optional, at every nesting level (README rule: a response field is required only when the schema lists it under `required`). Enums stay strict: an unknown `chain` or `transaction_type` value gives a `parse` error. The schema marks `stablecoin`, `fiat` and `TransactionListItem.description` as nullable, so they are also nullable.
- When a field is missing on the wire, the camelCase transform of `submit` and `list` still sets its key, with the value `undefined`.
- `SubmitTransactionRequest.destination` and `.source` are typed objects in the schema (`{ walletAddress, currency, accountId }` and `{ amount, currency, chain }`), not opaque. The SDK types them with optional fields. Their wire names are already camelCase, so `submit` sends `params` unchanged.
- `submit` response `data.payment_type` is a plain `string` in the schema, not the `OFFRAMP | CRYPTO_TRANSFER` enum of the request. The SDK keeps `string`.
- The `submit` example has the same value in `provider_transaction_id` and `transfer_id`. The docs do not say whether they always match.
- `transfer_id` presence for `CRYPTO_TRANSFER` is not documented. The only `submit` example is `OFFRAMP`.
- `acceptOfframpQuote` response schema is `type: object` with no properties ("Provider confirmation object"). The SDK types it as optional `transferType: string` and `transferDetails: object`, taken from the example only.
- Get Wallet Balance: in both examples, one of `stablecoin` and `fiat` is `null` and the other holds the balances. The schema says only that the shape differs by wallet type and that both fields are nullable. The SDK docs do not state that the other field is `null`.
- `acceptOfframpQuote` URL-encodes `transferId` into the path. The signed path is the encoded path.
- `WalletBalance.timestamp` is `int64` in the schema. The example value (`1717200000000`) is epoch milliseconds.
- The Get Wallet Balance endpoint returns a raw object, not the `{ success, data }` envelope that the other 4 endpoints use.
