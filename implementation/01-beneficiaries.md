# Phase 01 — Beneficiaries

**Scope:** tag `Beneficiaries` → namespace `yorbis.beneficiaries`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `create(params, options)` | POST | `/api/v1/unified/beneficiaries` | `createBeneficiary` | raw | [Create Beneficiary](https://dev.unified.yorbisapp.com/docs/api/beneficiaries#create-beneficiary) |
| `list(options)` | GET | `/api/v1/unified/beneficiaries` | `listBeneficiaries` | raw (array) | [List Beneficiaries](https://dev.unified.yorbisapp.com/docs/api/beneficiaries#list-beneficiaries) |
| `listCurrencyPairs(options)` | GET | `/api/v1/unified/beneficiaries/currency-pairs` | `getSupportedCurrencyPairs` | raw | [Get Supported Currency Pairs](https://dev.unified.yorbisapp.com/docs/api/beneficiaries#get-supported-currency-pairs) |

`options` = `RequestOptions` (`{ userGuid }`).

## Schemas

**Request `CreateBeneficiaryRequest`.** The wire names are already camelCase, so the mapper is the identity.
- Required: `name`, `email`, `phone`, `country`, `sourceCurrency`, `destinationCountry`, `destinationCurrency`, `accountNumber`, `routingCode`, `bankName`, `transferType` (`"ach" | "wire"`), and `bankAddress`.
- Optional: `beneficiaryType` (`"INDIVIDUAL" | "BUSINESS"`), `addressLine1`, `city`, `state`, `postalCode`, and `bankAccountType` (`"Checking" | "Savings"`).
- `BankAddress`: `addressLine1`, `city`, and `country` are required; `state` and `postalCode` are optional.

**Response `BeneficiaryResponse`** (`create`). Fields are already camelCase:
- `beneficiaryGuid`, `payeeName`, `payoutMethod`, `destinationCurrency`, `destinationCountry`, `accountNumber`, `status` (`"ACTIVE" | "INACTIVE"`), `createdAt`.

**Response `BeneficiaryListItem[]`** (`list`). Renames:

| Wire | SDK |
|---|---|
| `beneficiary_id` | `beneficiaryId` |
| `name` | `name` |
| `currency_code` | `currencyCode` |
| `main_bank_account_number` | `mainBankAccountNumber` |
| `created_at` | `createdAt` |

**Response `CurrencyPairsResponse`** (`listCurrencyPairs`):
- The wire body is `{ currency_pairs: [{ sourceCurrency, destinationCurrency, destinationCountry }] }`.
- The SDK returns `{ currencyPairs: CurrencyPair[] }`.

## Special cases

- `createdAt` is a timestamp without a time zone (`2026-06-01T10:00:00`). Keep it as a `string`. Do not convert it to a `Date`.
- `list` returns a bare JSON array. Use `z.array(BeneficiaryListItem)` as the raw schema.

## Tests (test subagent)

Fixtures come from the schema examples. Copy each one into `__fixtures__/beneficiaries.ts`.

- `create`:
  - The fixture is the 200 example (`beneficiaryGuid: "bene-guid-uuid"`, …).
  - Assert the parsed value.
  - Assert that the captured request JSON equals the input. Include a nested `bankAddress` in the input.
- `list`: assert that the array maps to camelCase (`beneficiaryId: "bene-guid-uuid"`, `mainBankAccountNumber: "123456789"`).
- `listCurrencyPairs`: assert that `currency_pairs` becomes `currencyPairs`.

## Docs (tsdoc subagent)

Document the namespace methods and every exported type: `CreateBeneficiaryParams`, `BankAddress`, `Beneficiary`, `BeneficiaryListItem`, and `CurrencyPair`. Each method gets an `@see` link to its doc URL from the table.

## Done when

- `yorbis.beneficiaries` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

- Every method repeats `auth: { kind: "hmac", userGuid: options.userGuid }`. Other tags will repeat it too.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- `BeneficiaryResponse`, `BeneficiaryListItem`, `CurrencyPairsResponse`, and the currency pair item declare no `required` fields. Per the README rule, every response field is optional, including `currencyPairs`.
- The request example for `createBeneficiary` sends `beneficiaryType: "Individual"`, but the schema enum is `"INDIVIDUAL" | "BUSINESS"`. The SDK types the field from the enum. The value that the API accepts is unverified.
- `BeneficiaryResponse.beneficiaryGuid` and `BeneficiaryListItem.beneficiary_id` have `format: uuid`, but the examples hold `"bene-guid-uuid"`. The SDK does not validate the UUID format.
- `createdAt` / `created_at` have `format: date-time`, but the examples have no time zone (`2026-06-01T10:00:00`). The SDK keeps them as strings and does not validate the format.
- `status` is validated against `"ACTIVE" | "INACTIVE"`. Any other value returns a `parse` error.
