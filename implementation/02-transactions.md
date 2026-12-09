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

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.
