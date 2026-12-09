# Phase 04 — Card Payments

**Scope:** tag `Card Payments` → namespace `yorbis.cardPayments`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `createIntent(params, options)` | POST | `/api/v1/unified/payment-intents` | `createPaymentIntent` | raw | [Create Payment Intent](https://dev.unified.yorbisapp.com/docs/api/card-payments#create-payment-intent) |
| `listIntents(params, options)` | GET | `/api/v1/unified/payment-intents` | `listPaymentIntents` | raw | [List Payment Intents](https://dev.unified.yorbisapp.com/docs/api/card-payments#list-payment-intents) |
| `getIntent(paymentIntentId, options)` | GET | `/api/v1/unified/payment-intents/{paymentIntentId}` | `getPaymentIntent` | raw | [Get Payment Intent](https://dev.unified.yorbisapp.com/docs/api/card-payments#get-payment-intent) |
| `getPaymentMethod(paymentMethodId, options)` | GET | `/api/v1/unified/payment-methods/{paymentMethodId}` | `getPaymentMethod` | raw | [Get Payment Method](https://dev.unified.yorbisapp.com/docs/api/card-payments#get-payment-method) |

`listIntents` params: `{ limit?: number; offset?: number }`. Both are query parameters, and the API defaults them to 10 and 0. The SDK MUST NOT send defaults of its own; it omits a value that the caller does not set.

## Schemas

This tag uses snake_case on the wire. The SDK maps every field.

**`CreatePaymentIntentParams` → wire:**

| SDK | Wire |
|---|---|
| `amount` | `amount`: integer, minor units (cents) |
| `currency` | `currency`: ISO code, e.g. `usd` |
| `paymentMethodTypes` | `payment_method_types`: `("card" \| "ach_debit")[]` |
| `paymentMethodId?` | `payment_method_id` |
| `confirm?` | `confirm`: the API defaults it to `false` |

**`PaymentIntent`** (wire → SDK):

| Wire | SDK |
|---|---|
| `id` | `id` |
| `amount` | `amount` |
| `currency` | `currency` |
| `status` | `status`: `"requires_payment_method" \| "requires_confirmation" \| "processing" \| "succeeded" \| "canceled"` |
| `payment_method_id` | `paymentMethodId` |
| `client_secret` | `clientSecret` |
| `created_at` | `createdAt` |
| `updated_at` | `updatedAt` |

**`PaymentIntentList`:** `{ items: PaymentIntent[], total, limit, offset }`.

**`PaymentMethod`:**

| Wire | SDK |
|---|---|
| `id` | `id` |
| `type` | `type`: `"card" \| "ach_debit"` |
| `card?` | `card`: `{ brand, last4, exp_month → expMonth, exp_year → expYear }` |
| `ach_debit?` | `achDebit`: `{ routing_number → routingNumber, last4, account_type → accountType ("checking" \| "savings") }` |
| `billing_details` | `billingDetails`: `{ name, address: { street, city, state, zip, country } }` |
| `created_at` | `createdAt` |

## Special cases

- `card` and `ach_debit` are present only for the matching `type`. Make both optional.
- Encode `paymentIntentId` and `paymentMethodId` with `encodeURIComponent`.

## Tests (test subagent)

- `createIntent`:
  - Assert the snake_case wire body (`payment_method_types`, `payment_method_id`).
  - Assert the camelCase result (`clientSecret`, `paymentMethodId`).
- `listIntents`:
  - Assert that `?limit=5&offset=10` reaches msw.
  - With no params, assert that no query string is sent.
  - Assert `items[0]` mapped.
- `getIntent`: assert the path param and the parsed intent.
- `getPaymentMethod`: use the card example. Assert `card.expMonth` and `billingDetails.address.zip`.

## Docs (tsdoc subagent)

Document every method and type. State units: `amount` is in minor currency units (cents). Each method gets an `@see` link from the table.

## Done when

- `yorbis.cardPayments` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.
