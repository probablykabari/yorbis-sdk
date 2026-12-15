---
title: How the SDK behaves
description: Null fields, strict enums, parse errors, signing and other runtime rules.
---

This page lists the rules that apply to every method.

## Optional fields are `null`

A response field that is not required has the type `T | null`. The key is always present. A missing key and a JSON `null` both become `null`, so you never check for `undefined`.

Most response fields can be `null`. Check before you use a value:

```ts
const result = await yorbis.merchants.get(applicationId, { userGuid });

if (result.ok && result.value.id !== null) {
  // ...
}
```

Required fields, such as `gatewayId` and `transactionSecurityKey` on `merchants.generateTransactionSecurityKey`, are never `null`.

## Enums are strict

Fields with a fixed set of values are typed as string-literal unions, and the SDK checks the value. A value outside the union returns a `parse` error. This applies to:

- beneficiary, virtual account and webhook `status`
- transaction `chain` and `transactionType`
- payment intent `status`, and payment method `type` and `accountType`
- online payment charge `status`, and payment action `status` and `actionType`

Other fields are plain `string`, for example merchant application `status`, `payments.get` `status` and `actionType`, and webhook `eventTypes`. New values parse without an error.

## `parse` errors on a successful response

A `parse` error means the API answered with a 2xx status, but the SDK could not read the body. Causes:

- an enum value outside the union (see above);
- a success envelope without `data`;
- a value of a different type than the SDK expects. For example, merchant application field values are typed `string`, so a numeric value is a `parse` error.

A 2xx response with `success: false` is an `api` error.

## No input validation

The SDK sends your params as you give them. It does not check:

- that a webhook `endpointUrl` is HTTPS or shorter than 2048 characters;
- that webhook `eventTypes` is not empty;
- that a KYC `fileExtension` is at most 10 characters;
- UUID or date-time formats.

UUID and date-time fields in responses are plain strings. The SDK does not check their format.

## Request IDs and retries

Methods that return a `RequestResult` send an `X-Request-Id` header and return it as `result.requestId`, on success and on failure. To retry a failed call as the same request, pass that value as the `requestId` option. See [Retry a request](/yorbis-sdk/getting-started/#retry-a-request).

`onboarding.initialize` returns two IDs:

- `result.requestId` is the `X-Request-Id` that the SDK sent. Use it to retry the call.
- `result.value.requestId` is the request ID that the API reports in the response body.

## Request signing

The client signs requests with `apiSecret`:

- Path parameters are escaped with `encodeURIComponent`. The signature covers the escaped path.
- The signature covers the path without the query string. This affects `cardPayments.listIntents`.
- For multipart uploads (`merchants.uploadDocument`), the body hash covers the multipart bytes that the SDK sends.

## Merchant bearer token

Seven `merchants` methods take an `accessToken` in addition to `userGuid`. The SDK sends it as a bearer token.

## Webhooks

`verifyWebhook(rawBody, signatureHeader, webhookApiKey)` verifies a delivery and returns the parsed event:

- `rawBody` MUST be the body exactly as received. A body that was parsed and serialized again fails the check.
- It rejects a `t` in `X-Yorbis-Signature` that is more than 300 seconds from the current time.
- It throws a `WebhookVerificationError` on failure. Its `reason` is `missing_header`, `malformed_header`, `timestamp`, `signature` or `body`.
- `data` is `Record<string, unknown>`.

## Pagination

`virtualAccounts.list` and `virtualAccounts.listOnramps` return only the first page. No method takes `nextCursor`.
