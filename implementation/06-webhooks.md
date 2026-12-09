# Phase 06 — Webhooks

**Scope:** tag `Webhooks` → namespace `yorbis.webhooks`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `register(params, options)` | POST | `/api/v1/unified/webhooks/register` | `registerWebhook` | envelope | [Register webhook endpoint](https://dev.unified.yorbisapp.com/docs/api/webhooks#register-webhook-endpoint) |

`options` = `{ webhookApiKey: string }`. This is the only endpoint that does not use HMAC. It sends only `Authorization: Bearer <webhookApiKey>`, and it sends no `X-User-Guid`. Use the transport's `auth: { kind: "webhook" }`.

## Schemas

**`RegisterWebhookParams`:** `{ endpointUrl: string; eventTypes: WebhookEventType[] }`. Both are required.

**`WebhookEventType`** is a string-literal union of all 34 values in the schema enum:

```
application.approved, application.updated.data.requested, application.declined,
application.cancelled, application.merchant.boarded, chargeback.batch.complete,
settlement.batch.complete, settlement.batch.failure, merchant.deposit.new,
transaction.refund.failure, transaction.refund.success, transaction.void.success,
transaction.sale.failure, transaction.sale.success, transaction.sale.unknown,
transaction.void.failure, KYC.STATUS.CREATE, KYC.STATUS.UPDATE, KYC_LINK.CREATE,
WALLET.TOKEN.BALANCE.UPDATE, WALLET.TRANSFER.CREATE, WALLET.TRANSFER.UPDATE,
ACCOUNT.OFFRAMP.CREATE, ONRAMP.STATUS.FIAT_PROCESSED, ONRAMP.STATUS.CRYPTO_PENDING,
ONRAMP.STATUS.COMPLETED, ONRAMP.STATUS.FIAT_FAILED, ONRAMP.STATUS.CRYPTO_FAILED,
OFFRAMP.STATUS.CRYPTO_PENDING, OFFRAMP.STATUS.CRYPTO_PROCESSED, OFFRAMP.STATUS.FIAT_PENDING,
OFFRAMP.STATUS.COMPLETED, OFFRAMP.STATUS.CRYPTO_FAILED, OFFRAMP.STATUS.FIAT_FAILED
```

Define it once as a `const` array, and derive both the zod enum and the type from it.

**`register` data (`WebhookRegistration`):** `webhookId`, `endpointUrl`, `eventTypes: WebhookEventType[]`, `status: "ACTIVE" | "INACTIVE"`, `createdAt`, `updatedAt`.

## Special cases

- The response parser MUST NOT reject an unknown event type. The API can add event types before the SDK does. In the response schema, use `z.string()` for `eventTypes` items. Keep the strict union on the request type only.
- This phase covers registration only. The schema defines no webhook payloads or signature verification, so the SDK does not add them.

## Tests (test subagent)

- `register`:
  - Assert that `Authorization: Bearer <key>` is sent and that `X-Signature` and `X-User-Guid` are absent.
  - Assert the request body.
  - Assert the parsed `data` from the example envelope.
  - Assert that an unknown event type in the response still parses.

## Docs (tsdoc subagent)

Document `register`, `RegisterWebhookParams`, `WebhookEventType` (list the values in `@remarks`, grouped by prefix), and `WebhookRegistration`. In `@remarks`, state that this endpoint uses the separate webhook API key that Yorbis provisions, not HMAC.

## Done when

- `yorbis.webhooks` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

- `WebhookRequestOptions` (`{ webhookApiKey: string }`) is defined in `webhooks.ts`. It sits next to `RequestOptions` and `BearerRequestOptions` in `core/transport.ts` conceptually; phase 09 MAY move it there.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- `WebhookRegisterResponse` declares no `required` list. All six fields of `WebhookRegistration` (`webhookId`, `endpointUrl`, `eventTypes`, `status`, `createdAt`, `updatedAt`) are optional, although the example has all of them. `status` stays a strict `"ACTIVE" | "INACTIVE"` enum: a new status value fails with a `parse` error.
- `WebhookRegistration.eventTypes` is typed `string[]`, not `WebhookEventType[]`, so that event types added by the API before the SDK still parse.
- The request `eventTypes` is documented as a "non-empty list", but the schema has no `minItems`. The SDK does not enforce non-empty; the API rejects an empty list (unverified).
- `endpointUrl` has `maxLength: 2048` and is described as HTTPS. The SDK does not validate it.
- The operation description says outgoing payloads are signed with HMAC-SHA256 in `X-Yorbis-Signature`, but the schema defines no payload shapes and no signing scheme. The SDK does not add webhook verification.
- The `Authorization` header example uses `yrb_live_webhook_key_…`. The docs do not say whether the sandbox has a separate webhook key.
