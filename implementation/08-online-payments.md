# Phase 08 — Online Payments

**Scope:** tag `Online Payments` → namespace `yorbis.payments`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `process(params, options)` | POST | `/api/merchant/payments` | `processMerchantPayment` | envelope | [Process Online Card Payment](https://dev.unified.yorbisapp.com/docs/api/online-payments#process-online-card-payment) |
| `get(paymentId, options)` | GET | `/api/merchant/payments/{paymentId}` | `getMerchantPaymentDetails` | envelope | [Get Payment Details](https://dev.unified.yorbisapp.com/docs/api/online-payments#get-payment-details) |
| `transactionReport(params, options)` | POST | `/api/merchant/payments/reports` | `getTransactionReport` | envelope | [Query Transaction Reports](https://dev.unified.yorbisapp.com/docs/api/online-payments#query-transaction-reports) |
| `billingReport(params, options)` | POST | `/api/merchant/billing/reports` | `getBillingReport` | envelope | [Query NMI billing report](https://dev.unified.yorbisapp.com/docs/api/online-payments#query-nmi-billing-report) |
| `commissionReport(params, options)` | POST | `/api/merchant/commission/reports` | `getCommissionReport` | envelope | [Query NMI commission report](https://dev.unified.yorbisapp.com/docs/api/online-payments#query-nmi-commission-report) |
| `void(paymentId, params, options)` | POST | `/api/merchant/payments/{paymentId}/void` | `voidMerchantPayment` | envelope | [Void Unsettled Payment](https://dev.unified.yorbisapp.com/docs/api/online-payments#void-unsettled-payment) |
| `refund(paymentId, params, options)` | POST | `/api/merchant/payments/{paymentId}/refund` | `refundMerchantPayment` | envelope | [Refund Settled Payment](https://dev.unified.yorbisapp.com/docs/api/online-payments#refund-settled-payment) |

`options` = `RequestOptions` for every method.

`void` is a reserved word only as a bare identifier. As an object property, `payments.void(...)` is valid. Declare it as `void: (…) => …` in the namespace object.

## Schemas

**`ProcessPaymentParams` → wire** (`UnifiedPaymentChargeRequest`):

| SDK | Wire |
|---|---|
| `amount` | `amount` |
| `currency` | `currency` |
| `paymentToken` | `payment_token` |
| `gatewayId?` | `gateway_id` |
| `orderId?` | `order_id` |
| `description?` | `description` |
| `customerName?` | `customer_name` |
| `customerEmail?` | `customer_email` |
| `billingAddress1?` | `billing_address1` |
| `billingCity?` | `billing_city` |
| `billingState?` | `billing_state` |
| `billingPostalCode?` | `billing_postal_code` |
| `billingCountry?` | `billing_country` |

`amount`, `currency`, and `paymentToken` are required.

**`PaymentCharge`** (`UnifiedPaymentChargeResponse`):
- `transaction_reference` → `transactionReference`
- `provider_transaction_id` → `providerTransactionId`
- `status`: `"APPROVED" | "DECLINED" | "ERROR"`
- `amount`, `currency`
- `auth_code` → `authCode`
- `order_id` → `orderId`
- `response_text` → `responseText`

**`PaymentDetails`** (`PaymentDetailsRecordResponse`):
- `payment_id` → `paymentId`
- `transaction_reference` → `transactionReference`
- `status`
- `action_type` → `actionType`
- `amount`, `currency`
- `auth_code` → `authCode`
- `order_id` → `orderId`

**`TransactionReportParams`** (`NmiTransactionReportRequest`):
- The wire names are already camelCase, so the mapper is the identity.
- All fields are optional strings or string arrays: `merchantId`, `merchantIds`, `maxResults`, `offset`, `orderId`, `par`, `hmac`, `serviceId`, `platformId`, `firstName`, `lastName`, `email`, `accountNumber`, `transactionType`, `customerId`, `phone`, `transactionIds`, `statuses`, `actionTypes`.
- `maxResults` and `offset` are **strings** in the schema. Keep them as `string`; do not coerce them.
- The API requires one of `merchantId` or `merchantIds`. Document this; do not enforce it.

**`TransactionReport` data:**
- `total: number`.
- `maxResults: string`, `offset: string`.
- `transactions`: an array of `{ transactionId, merchantId, transactionType, actionType, amount: string, status, orderId, date, cardBrand, last4, firstName, lastName, email }`.

**`BillingReportParams`:** `{ maxResults, startDate, endDate, offset? }`. Read the schema for the types. Its data is opaque: `Record<string, unknown>`.

**`CommissionReportParams`:** `{ month, year, offset, maxResults }`. All four are required. Its data is opaque: `Record<string, unknown>`.

**`VoidPaymentParams` → wire:** `voidReason?` → `void_reason`, `comments?` → `comments`.

**`RefundPaymentParams`:** `{ amount?, reason? }`. Read the schema for the required fields and types.

**`PaymentAction`** (`UnifiedPaymentActionResponse`), used by `void` and `refund`:
- Every `PaymentCharge` field, plus:
- `action_type` → `actionType`: `"sale" | "auth" | "capture" | "void" | "refund"`
- `created_at` → `createdAt`

## Special cases

- **No inline examples.** No response in this tag has an example. Build each fixture from the property `example` values (e.g. `transaction_reference: "TXN-ORA-20261116-9218"`, `status: "APPROVED"`). Wrap it in the envelope that the schema declares.
- The billing and commission report payloads are untyped in the schema, so the SDK passes them through unchanged.

## Tests (test subagent)

- `process`:
  - Assert the snake_case wire body (`payment_token`, `billing_postal_code`).
  - Assert the camelCase `PaymentCharge` (`authCode`, `responseText`).
- `get`: assert the path param and the mapped `PaymentDetails`.
- `transactionReport`:
  - Assert that the request body is sent unchanged, arrays included.
  - Assert the parsed `transactions[0]`.
- `billingReport` and `commissionReport`:
  - Assert the request body.
  - Assert that an arbitrary `data` object passes through unchanged.
- `void` and `refund`:
  - Assert the path param.
  - Assert the wire body (`void_reason`).
  - Assert the parsed `PaymentAction` (`actionType: "void"` or `"refund"`, `createdAt`).

## Docs (tsdoc subagent)

- Document every method and type.
- `void`: state that it applies to unsettled payments only. `refund`: state that it applies to settled payments only. Both statements come from the summaries.
- `transactionReport`: in `@remarks`, state the `merchantId` / `merchantIds` requirement.

## Done when

- `yorbis.payments` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

- `auth(options)` in `payments.ts` builds `{ kind: "hmac", userGuid }` from `RequestOptions`. Every HMAC resource needs the same thing.
- `OpaqueReportSchema` (`z.record(z.string(), z.unknown())`) in `payments.schemas.ts` is the pass-through schema for untyped `data` objects.
- `toProcessPaymentWire` / `toVoidPaymentWire` are hand-written camelCase → snake_case mappers. A generic key mapper could replace them.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- No response schema in this tag lists any property under `required`. This includes the nested `data` object of `ApiResponseTransactionReport` and its `transactions` items. Under the README rule (a response field is required only when the schema lists it under `required`), every response field is optional. The public types `PaymentCharge`, `PaymentDetails`, `PaymentAction`, `TransactionReport` and `TransactionReportRecord` type every field `T | null` (phase 09). This differs from the spec's "`total: number`", which the schema does not back.
- `PaymentCharge.status` and `PaymentAction.status` / `actionType` are parsed as strict enums. A value outside the schema enum makes the call fail with a `parse` error.
- `PaymentDetails.status` and `actionType` have no enum in the schema. The SDK types them as `string`.
- `void` and `refund` declare `requestBody.required: false`. The SDK always sends a JSON body; `{}` when no field is set.
- `UnifiedPaymentActionResponse` is shared by void and refund, and its `action_type` example is `"void"`. The refund fixture uses `"refund"`; its other values come from the shared schema examples (including `response_text: "Transaction voided successfully"`).
- The billing and commission report `data` fixtures are `{}` because the schema declares no properties.
- `paymentId` is URL-encoded with `encodeURIComponent` in the path. The signed path uses the same encoded string.
