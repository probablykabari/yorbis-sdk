/**
 * A typed Node client for the Yorbis Unified API. Start with {@link createYorbis},
 * which takes your credentials and returns a {@link Yorbis} client grouped by
 * resource. Methods return a {@link Result} instead of throwing, so API, network
 * and parse failures arrive as a {@link YorbisError} value.
 *
 * @packageDocumentation
 */

export { createYorbis, type Yorbis } from "./client.js";
export type { YorbisError } from "./core/errors.js";
export type { RequestResult, Result } from "./core/result.js";
export type { BearerRequestOptions, RequestOptions, YorbisConfig } from "./core/transport.js";
export type * from "./resources/beneficiaries.js";
export type * from "./resources/card-payments.js";
export type * from "./resources/merchants.js";
export type * from "./resources/onboarding.js";
export type * from "./resources/payments.js";
export type * from "./resources/transactions.js";
export type * from "./resources/virtual-accounts.js";
export type * from "./resources/webhooks.js";
export {
  verifyWebhook,
  type WebhookEvent,
  WebhookVerificationError,
  type WebhookVerificationReason,
} from "./verify-webhook.js";
