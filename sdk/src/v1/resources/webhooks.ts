import type * as z from "zod/mini";
import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { Result } from "../core/result.js";
import type { Transport } from "../core/transport.js";
import { type WebhookEventTypeSchema, WebhookRegistrationSchema } from "./webhooks.schemas.js";

/**
 * An event type that a webhook endpoint can subscribe to.
 *
 * @remarks
 * - Application: `"application.approved"`, `"application.updated.data.requested"`,
 *   `"application.declined"`, `"application.cancelled"`, `"application.merchant.boarded"`.
 * - Chargeback: `"chargeback.batch.complete"`.
 * - Settlement: `"settlement.batch.complete"`, `"settlement.batch.failure"`.
 * - Merchant: `"merchant.deposit.new"`.
 * - Transaction: `"transaction.refund.failure"`, `"transaction.refund.success"`,
 *   `"transaction.void.success"`, `"transaction.void.failure"`, `"transaction.sale.failure"`,
 *   `"transaction.sale.success"`, `"transaction.sale.unknown"`.
 * - KYC and KYC link: `"KYC.STATUS.CREATE"`, `"KYC.STATUS.UPDATE"`, `"KYC_LINK.CREATE"`.
 * - Wallet: `"WALLET.TOKEN.BALANCE.UPDATE"`, `"WALLET.TRANSFER.CREATE"`,
 *   `"WALLET.TRANSFER.UPDATE"`.
 * - Account: `"ACCOUNT.OFFRAMP.CREATE"`.
 * - Onramp: `"ONRAMP.STATUS.FIAT_PROCESSED"`, `"ONRAMP.STATUS.CRYPTO_PENDING"`,
 *   `"ONRAMP.STATUS.COMPLETED"`, `"ONRAMP.STATUS.FIAT_FAILED"`, `"ONRAMP.STATUS.CRYPTO_FAILED"`.
 * - Offramp: `"OFFRAMP.STATUS.CRYPTO_PENDING"`, `"OFFRAMP.STATUS.CRYPTO_PROCESSED"`,
 *   `"OFFRAMP.STATUS.FIAT_PENDING"`, `"OFFRAMP.STATUS.COMPLETED"`,
 *   `"OFFRAMP.STATUS.CRYPTO_FAILED"`, `"OFFRAMP.STATUS.FIAT_FAILED"`.
 *
 * @public
 */
export type WebhookEventType = z.infer<typeof WebhookEventTypeSchema>;

/**
 * Parameters for {@link createYorbis | yorbis}`.webhooks.register`.
 *
 * @public
 */
export type RegisterWebhookParams = {
  /** The HTTPS URL that Yorbis sends webhook events to, at most 2048 characters. The SDK does not check the scheme or length. */
  endpointUrl: string;
  /** The event types the endpoint subscribes to. Must not be empty; the SDK does not check this. */
  eventTypes: WebhookEventType[];
};

/**
 * A webhook registration as returned by {@link createYorbis | yorbis}`.webhooks.register`.
 *
 * @remarks
 * Every field is `null` when the API omits it, because the API schema marks none of them as required.
 *
 * Fields:
 * - `webhookId` — Assigned by the API; identifies the registration.
 * - `endpointUrl` — The URL that events are delivered to.
 * - `eventTypes` — The subscribed event types. Typed as `string[]` rather than
 *   {@link WebhookEventType}[] so that event types the API adds later still parse.
 * - `status` — `"ACTIVE"` when events are delivered, `"INACTIVE"` otherwise.
 * - `createdAt` — Creation timestamp, as returned by the API.
 * - `updatedAt` — Last update timestamp, as returned by the API.
 *
 * @public
 */
export type WebhookRegistration = z.infer<typeof WebhookRegistrationSchema>;

/**
 * Per-request options for {@link createYorbis | yorbis}`.webhooks.register`.
 *
 * @public
 */
export type WebhookRequestOptions = {
  /** The webhook API key that Yorbis provisions, separate from the HMAC credentials. */
  webhookApiKey: string;
};

export function webhooks(request: Transport) {
  return {
    /**
     * Registers a webhook endpoint for a set of event types.
     *
     * @remarks
     * This endpoint does not use HMAC signing. It authenticates with the separate webhook
     * API key that Yorbis provisions, sent as `Authorization: Bearer <webhookApiKey>`, and
     * sends no `X-User-Guid`. Makes one `POST /api/v1/unified/webhooks/register` request.
     *
     * The SDK does not verify incoming webhook payloads. Yorbis signs them with
     * HMAC-SHA256 in the `X-Yorbis-Signature` header, but does not document the scheme.
     *
     * @param params - The endpoint URL and event types to subscribe to.
     * @param options - The webhook API key for this request.
     * @returns Resolves to a {@link Result} holding the {@link WebhookRegistration} on success, or a
     * {@link YorbisError} on failure. API, network and response-parse failures are returned, not thrown.
     * Unlike the signed methods, the result carries no `requestId`.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/webhooks#register-webhook-endpoint | Register webhook endpoint}
     */
    register(params: RegisterWebhookParams, options: WebhookRequestOptions) {
      return request({
        method: "POST",
        path: "/api/v1/unified/webhooks/register",
        body: { json: { endpointUrl: params.endpointUrl, eventTypes: params.eventTypes } },
        auth: { kind: "webhook", webhookApiKey: options.webhookApiKey },
        response: { kind: "envelope", schema: WebhookRegistrationSchema },
      });
    },
  };
}
