import type * as z from "zod/mini";
import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { RequestResult } from "../core/result.js";
import type { RequestOptions, Transport } from "../core/transport.js";
import * as schemas from "./card-payments.schemas.js";

/**
 * Parameters for creating a payment intent with {@link createYorbis | yorbis}`.cardPayments.createIntent`.
 *
 * @public
 */
export type CreatePaymentIntentParams = {
  /** Amount to charge, an integer in minor currency units (for example cents for USD). */
  amount: number;
  /** Lowercase three-letter ISO currency code, such as `usd`. */
  currency: string;
  /** Payment method types the intent may be paid with: `"card"`, `"ach_debit"`, or both. */
  paymentMethodTypes: ("card" | "ach_debit")[];
  /** ID of an existing payment method to attach to the intent. Omitted from the request when unset. */
  paymentMethodId?: string;
  /**
   * Whether to confirm the intent as soon as it is created.
   * Sent only when set.
   *
   * @defaultValue The API defaults it to `false`.
   */
  confirm?: boolean;
};

/**
 * Paging parameters for {@link createYorbis | yorbis}`.cardPayments.listIntents`.
 *
 * @remarks
 * The SDK sends no default for either field. A field that is unset is omitted
 * from the query string and the API applies its own default.
 *
 * @public
 */
export type ListPaymentIntentsParams = {
  /**
   * Maximum number of payment intents to return.
   *
   * @defaultValue The API defaults it to `10`.
   */
  limit?: number;
  /**
   * Number of payment intents to skip before the first result.
   *
   * @defaultValue The API defaults it to `0`.
   */
  offset?: number;
};

/**
 * A payment intent as returned by the Card Payments endpoints.
 *
 * @remarks
 * The API marks no field as required, so every field is `null` when the API omits it.
 *
 * Fields:
 * - `id` — The payment intent ID, assigned by the API.
 * - `amount` — Amount in minor currency units (for example cents for USD).
 * - `currency` — Lowercase three-letter ISO currency code, such as `usd`.
 * - `status` — One of `"requires_payment_method"`, `"requires_confirmation"`,
 *   `"processing"`, `"succeeded"` or `"canceled"`.
 * - `paymentMethodId` — ID of the attached payment method.
 * - `clientSecret` — Secret for completing the payment on the client. Items
 *   in a {@link PaymentIntentList} may have it `null`.
 * - `createdAt` — Creation timestamp, as sent by the API.
 * - `updatedAt` — Last update timestamp, as sent by the API. Items in a
 *   {@link PaymentIntentList} may have it `null`.
 *
 * @public
 */
export type PaymentIntent = z.output<typeof schemas.PaymentIntent>;

/**
 * One page of payment intents, as returned by {@link createYorbis | yorbis}`.cardPayments.listIntents`.
 *
 * @remarks
 * The API marks no field as required, so every field is `null` when the API omits it.
 *
 * Fields:
 * - `items` — The {@link PaymentIntent} values on this page.
 * - `total` — Total number of payment intents available across all pages.
 * - `limit` — The page size the API applied.
 * - `offset` — The number of payment intents the API skipped.
 *
 * @public
 */
export type PaymentIntentList = z.output<typeof schemas.PaymentIntentList>;

/**
 * A stored payment method, as returned by {@link createYorbis | yorbis}`.cardPayments.getPaymentMethod`.
 *
 * @remarks
 * The API marks no field as required, so every field, nested ones included,
 * is `null` when the API omits it.
 *
 * Fields:
 * - `id` — The payment method ID, assigned by the API.
 * - `type` — `"card"` or `"ach_debit"`.
 * - `card` — `null` unless `type` is `"card"`. Holds `brand`, `last4`,
 *   `expMonth` and `expYear`.
 * - `achDebit` — `null` unless `type` is `"ach_debit"`. Holds
 *   `routingNumber`, `last4` and `accountType` (`"checking"` or `"savings"`).
 * - `billingDetails` — Holds `name` and `address`, where `address`
 *   holds `street`, `city`, `state`, `zip` and `country`. Each may be `null`.
 * - `createdAt` — Creation timestamp, as sent by the API.
 *
 * @public
 */
export type PaymentMethod = z.output<typeof schemas.PaymentMethod>;

export function cardPayments(request: Transport) {
  return {
    /**
     * Creates a payment intent.
     *
     * @param params - The amount, currency and payment method types of the intent.
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding the created {@link PaymentIntent} or a {@link YorbisError}. Never throws.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/card-payments#create-payment-intent | Create Payment Intent}
     */
    createIntent(params: CreatePaymentIntentParams, options: RequestOptions) {
      return request({
        method: "POST",
        path: "/api/v1/unified/payment-intents",
        body: {
          json: {
            amount: params.amount,
            currency: params.currency,
            payment_method_types: params.paymentMethodTypes,
            payment_method_id: params.paymentMethodId,
            confirm: params.confirm,
          },
        },
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: schemas.PaymentIntent },
      });
    },

    /**
     * Lists payment intents one page at a time.
     *
     * @remarks
     * The query string is not part of the request signature.
     *
     * @param params - Paging parameters. Unset fields are omitted from the request.
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding a {@link PaymentIntentList} or a {@link YorbisError}. Never throws.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/card-payments#list-payment-intents | List Payment Intents}
     */
    listIntents(params: ListPaymentIntentsParams, options: RequestOptions) {
      return request({
        method: "GET",
        path: "/api/v1/unified/payment-intents",
        query: { limit: params.limit, offset: params.offset },
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: schemas.PaymentIntentList },
      });
    },

    /**
     * Retrieves a payment intent by ID.
     *
     * @remarks
     * The ID is URL-encoded before it is placed in the request path.
     *
     * @param paymentIntentId - The ID of the payment intent.
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding the {@link PaymentIntent} or a {@link YorbisError}. Never throws.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/card-payments#get-payment-intent | Get Payment Intent}
     */
    getIntent(paymentIntentId: string, options: RequestOptions) {
      return request({
        method: "GET",
        path: `/api/v1/unified/payment-intents/${encodeURIComponent(paymentIntentId)}`,
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: schemas.PaymentIntent },
      });
    },

    /**
     * Retrieves a payment method by ID.
     *
     * @remarks
     * The ID is URL-encoded before it is placed in the request path.
     *
     * @param paymentMethodId - The ID of the payment method.
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding the {@link PaymentMethod} or a {@link YorbisError}. Never throws.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/card-payments#get-payment-method | Get Payment Method}
     */
    getPaymentMethod(paymentMethodId: string, options: RequestOptions) {
      return request({
        method: "GET",
        path: `/api/v1/unified/payment-methods/${encodeURIComponent(paymentMethodId)}`,
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: schemas.PaymentMethod },
      });
    },
  };
}
