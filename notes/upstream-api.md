## Upstream API discrepancies

Gaps and contradictions in the Yorbis docs, found while building the SDK. Report them to the API author. When one is fixed upstream, update the SDK and this list.

### All tags

- No response schema lists its properties under `required`, except `TransactionSecurityKeyData`. As a result, nearly every response field is `T | null`.
- No `ApiResponse*` envelope lists `data` as required.
- Many fields with known values are plain strings in responses, but enums in requests (`chain`, `payment_type`).

### Beneficiaries

- The `createBeneficiary` request example sends `beneficiaryType: "Individual"`, but the enum is `"INDIVIDUAL" | "BUSINESS"`. Which value the API accepts is unverified.
- `beneficiaryGuid` / `beneficiary_id` are `format: uuid`, but the examples hold `"bene-guid-uuid"`.
- `createdAt` / `created_at` are `format: date-time`, but the examples have no time zone (`2026-06-01T10:00:00`).

### Transactions

- `getWalletBalance` returns a raw object, not the `{ success, data }` envelope of the other endpoints.
- `getWalletBalance`: the schema says only that `stablecoin` and `fiat` are nullable. In both examples, one holds the balances and the other is `null`.
- `WalletBalance.timestamp` is `int64`. The example is epoch milliseconds.
- `submit` response `payment_type` is `string`, not the request's `OFFRAMP | CRYPTO_TRANSFER` enum.
- `submit`: the example has the same value in `provider_transaction_id` and `transfer_id`. Whether they always match, and whether `transfer_id` is present for `CRYPTO_TRANSFER`, is not documented.
- `acceptOfframpQuote` response is `type: object` with no properties. The SDK types `transferType` and `transferDetails` from the example.

### Virtual accounts

- The `create` response schema is an untyped object ("Provider virtual account details"). The example wraps it in `{ accountInfo }`. The SDK follows the example.
- Response `currency` values are lowercase (`"usd"`), request values uppercase (`"USD"`).
- Response `destination.chain` is `string`, not the request's `ETHEREUM | POLYGON` enum.
- Both list operations return `nextCursor` but declare no cursor parameter. The example `nextCursor` is a timestamp, with `count: 2` and one item.
- The `listOnramps` example has empty `records`, so the record shape is unknown.
- List envelopes contain `details` and `timestamp`, which the envelope schema does not declare.

### Card payments

- No schema in this tag declares `required` at any level.

### Unified onboarding

- The `getKycStatus` example omits `personalInfo`, `identity`, `proofOfAddress` and `questionnaire`.
- `UpdateKycDocumentRequest.file` is "Base64-encoded file content", but its example is a `data:` URL.
- `KycDocument.category` is `"identity"` in one example and `"IDENTITY"` in another.
- Whether `localCompanyGuid` is present for `INDIVIDUAL` onboarding is not documented.

### Webhooks

- The request `eventTypes` is described as non-empty, but the schema has no `minItems`.
- The signing scheme and the event envelope are documented in the [webhooks overview](https://unified.yorbisapp.com/docs/webhooks/overview).
- The overview has a `data` example only for `ONRAMP.STATUS.COMPLETED`. The `data` shape of the other event types is not documented.

### Merchant onboarding

- No operation documents how the bearer token for the 7 bearer-auth endpoints is issued.
- `uploadDocument` has no `security` override, so it is HMAC-only, unlike `addInfo` and `submit` on the same `/applications/{id}` path.
- `fields[].value` is `string`, but several request fields are numbers (`fld_years_in_business`, `fld_monthly_volume`). If the API echoes numbers, parsing fails.
- Application `status` is a free string. Operation descriptions mention `draft`, `submitted` and `underwriter_requested_information`.
- Only `addInfo` has a response example. The other fixtures are built from per-property examples. The `fields` and `collections` entries, and the `col_owners` nesting in `collections`, are guesses.

### Online payments

- `void` and `refund` share `UnifiedPaymentActionResponse`, whose `action_type` example is `"void"`.
- `void` and `refund` declare `requestBody.required: false`. The SDK always sends a JSON body, `{}` when no field is set.
- `getMerchantPaymentDetails` `status` and `action_type` have no enum, unlike the charge and action responses.
- The billing and commission report `data` schemas declare no properties.

## Unverified assumptions

The docs do not settle these. The SDK makes a choice, untested against the live API:

1. The signed `PATH` excludes the query string. Affects `cardPayments.listIntents`.
2. The multipart body hash covers the serialized multipart bytes that the SDK sends. Affects `merchants.uploadDocument`.
3. The caller supplies the merchant bearer `accessToken`.
