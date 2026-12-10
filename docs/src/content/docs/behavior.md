---
title: How the SDK behaves
description: Null fields, strict enums, parse errors, signing and other runtime rules.
---

The SDK follows the Yorbis OpenAPI schema. This page lists the rules that apply to every resource, and the places where the API docs leave behavior open.

## Optional fields are `null`

A response field that the API schema does not mark as required has the type `T | null`. The key is always present. A missing key and a JSON `null` both become `null`, so you never check for `undefined`.

Most Yorbis response schemas mark no field as required, so most response fields can be `null`. Check before you use a value:

```ts
const result = await yorbis.merchants.get(applicationId, { userGuid });

if (result.ok && result.value.id !== null) {
  // ...
}
```

Fields that the schema marks as required, such as `gatewayId` and `transactionSecurityKey` on `merchants.generateTransactionSecurityKey`, are never `null`.

## Enums are strict

When the schema declares an enum, the SDK types the field as a string-literal union and checks the value. A value that the schema does not list returns a `parse` error. This applies to:

- beneficiary, virtual account and webhook `status`
- transaction `chain` and `transactionType`
- payment intent `status`, and payment method `type` and `accountType`
- online payment charge `status`, and payment action `status` and `actionType`

Fields that the schema does not declare as an enum are plain `string`, for example merchant application `status`, `payments.get` `status` and `actionType`, and webhook `eventTypes`. New values from the API parse without an error.

## `parse` errors on a successful response

A `parse` error means the API answered with a 2xx status, but the body did not match the schema. Causes:

- an enum value that the schema does not list (see above);
- a success envelope without `data`;
- a value of a different type than the schema declares. For example, merchant application field values are typed `string`, so a numeric value is a `parse` error.

Most endpoints wrap the result in a `{ success, data }` envelope. A 2xx envelope with `success: false` is an `api` error. The `beneficiaries` and `cardPayments` methods and `transactions.getWalletBalance` return the result object without an envelope.

## No input validation

The SDK sends your params as you give them, and the API validates them. The SDK does not check:

- that a webhook `endpointUrl` is HTTPS or shorter than 2048 characters;
- that webhook `eventTypes` is not empty;
- that a KYC `fileExtension` is at most 10 characters;
- UUID or date-time formats.

The SDK also does not validate the format of UUID and date-time fields in responses. They are plain strings, and some API examples use date-times without a time zone.

## Request IDs and retries

Signed methods send an `X-Request-Id` header and return it as `result.requestId`, on success and on failure. To retry a failed call as the same request, pass that value as the `requestId` option. See [Retry a request](/yorbis-sdk/getting-started/#retry-a-request).

`onboarding.initialize` returns two IDs:

- `result.requestId` is the `X-Request-Id` that the SDK sent. Use it to retry the call.
- `result.value.requestId` is the request ID that the API reports in the response body.

## Request signing

The client signs every request except `webhooks.register` with `apiSecret`:

- Path parameters are escaped with `encodeURIComponent`. The signature covers the escaped path.
- The signature covers the path without the query string. This affects `cardPayments.listIntents`.
- For multipart uploads (`merchants.uploadDocument`), the body hash covers the multipart bytes that the SDK sends.

The Yorbis docs do not say how the query string and multipart bodies are signed. These two rules have not been checked against the live API. If these requests fail with a signature error, report the issue.

## Merchant bearer token

Seven `merchants` methods take an `accessToken` in addition to `userGuid`. The SDK sends it as a bearer token. The Yorbis API does not document an endpoint that issues this token, so you must get it from Yorbis.

`merchants.uploadDocument` does not need an `accessToken`. The API schema does not require one for this endpoint.

## Webhooks

`webhooks.register` registers an endpoint. It is authenticated with a webhook API key, not with `apiSecret`.

The SDK does not verify incoming webhook payloads. Yorbis signs them with HMAC-SHA256 in the `X-Yorbis-Signature` header, but it does not document the exact signing scheme. The docs also do not say whether the sandbox uses a separate webhook API key.

## Pagination

`virtualAccounts.list` and `virtualAccounts.listOnramps` return a `nextCursor`, but the API has no cursor parameter. The SDK can get only the first page.
