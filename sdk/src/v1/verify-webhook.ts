import { createHmac, timingSafeEqual } from "node:crypto";
import * as z from "zod/mini";
import { UnknownRecord } from "./core/schemas.js";

/**
 * A webhook event that {@link verifyWebhook} has verified and parsed.
 *
 * @remarks
 * Yorbis documents one example `data` object, for `ONRAMP.STATUS.COMPLETED`. The shape of
 * `data` for other event types is not documented, so `data` is not typed per event.
 *
 * @see {@link https://unified.yorbisapp.com/docs/webhooks/overview#inbound-payload-schema | Inbound payload schema}
 * @public
 */
export type WebhookEvent = {
  /** The event ID, such as `"evt_9f83a48e-…"`. Equal to the `X-Yorbis-Event-Id` header. Use it to skip duplicate deliveries. */
  id: string;
  /**
   * The event type, such as `"ONRAMP.STATUS.COMPLETED"`. Typed as `string` rather than
   * {@link WebhookEventType} so that event types the API adds later still parse.
   */
  eventType: string;
  /** When the event occurred, as an ISO 8601 date-time string. */
  timestamp: string;
  /** The ID of your company in Yorbis. */
  companyId: string;
  /** The event details. The keys depend on `eventType`. */
  data: Record<string, unknown>;
};

const WebhookEventSchema = z.object({
  id: z.string(),
  eventType: z.string(),
  timestamp: z.string(),
  companyId: z.string(),
  data: UnknownRecord,
}) satisfies z.ZodMiniType<WebhookEvent>;

/**
 * Why {@link verifyWebhook} rejected a delivery.
 *
 * @remarks
 * - `"missing_header"` — the `X-Yorbis-Signature` header is absent or empty.
 * - `"malformed_header"` — the header has no numeric `t` or no 64-character hex `v1`.
 * - `"timestamp"` — `t` is more than 300 seconds before or after the current time.
 * - `"signature"` — `v1` does not match the signature of the body.
 * - `"body"` — the signature matches, but the body is not JSON or does not match {@link WebhookEvent}.
 *
 * @public
 */
export type WebhookVerificationReason = "missing_header" | "malformed_header" | "timestamp" | "signature" | "body";

/**
 * The error that {@link verifyWebhook} throws when it rejects a delivery.
 *
 * @public
 */
export class WebhookVerificationError extends Error {
  /** Why the delivery was rejected. */
  readonly reason: WebhookVerificationReason;

  /**
   * Creates the error. {@link verifyWebhook} creates it; consumers do not need to.
   *
   * @param reason - Why the delivery was rejected.
   * @param message - A description of the failure.
   */
  constructor(reason: WebhookVerificationReason, message: string) {
    super(message);
    this.name = "WebhookVerificationError";
    this.reason = reason;
  }
}

const TOLERANCE_SECONDS = 300;

/**
 * Verifies the signature of a Yorbis webhook delivery and returns the parsed event.
 *
 * @remarks
 * The `X-Yorbis-Signature` header has the form `t=<unix seconds>,v1=<hex signature>`.
 * The signature is HMAC-SHA256, keyed with the webhook API key, over `"<t>.<raw body>"`.
 * The function compares signatures in constant time, and rejects a `t` more than 300 seconds
 * from the current time to limit replays.
 *
 * Pass the body exactly as received. A body that was parsed and serialized again fails the
 * check. With Express, read it with `express.raw({ type: "application/json" })`.
 *
 * Yorbis retries failed deliveries, so the same event can arrive more than once. Use
 * {@link WebhookEvent.id} to skip duplicates.
 *
 * @param rawBody - The request body as received, as a string or bytes.
 * @param signatureHeader - The value of the `X-Yorbis-Signature` header.
 * @param webhookApiKey - The webhook API key that Yorbis provisions. The same key authenticates `webhooks.register`.
 * @returns The verified event.
 * @throws {@link WebhookVerificationError} When the header is absent or malformed, the timestamp
 * is outside the tolerance, the signature does not match, or the body is not a valid event.
 * See {@link WebhookVerificationError.reason}.
 * @example
 * ```ts
 * app.post("/webhooks/yorbis", express.raw({ type: "application/json" }), (req, res) => {
 *   try {
 *     const event = verifyWebhook(req.body, req.get("x-yorbis-signature"), webhookApiKey);
 *     res.status(200).json({ received: true });
 *   } catch (error) {
 *     if (error instanceof WebhookVerificationError) return res.status(400).send(error.message);
 *     throw error;
 *   }
 * });
 * ```
 * @see {@link https://unified.yorbisapp.com/docs/webhooks/overview#verifying-webhook-signatures | Verifying webhook signatures}
 * @public
 */
export function verifyWebhook(
  rawBody: string | Uint8Array,
  signatureHeader: string | null | undefined,
  webhookApiKey: string,
): WebhookEvent {
  if (!signatureHeader) {
    throw new WebhookVerificationError("missing_header", "Missing X-Yorbis-Signature header");
  }

  const parts = new Map<string, string>();
  for (const item of signatureHeader.split(",")) {
    const separator = item.indexOf("=");
    if (separator !== -1) parts.set(item.slice(0, separator).trim(), item.slice(separator + 1).trim());
  }
  const timestamp = parts.get("t");
  const signature = parts.get("v1");
  if (!timestamp || !/^\d+$/.test(timestamp) || !signature || !/^[0-9a-f]{64}$/i.test(signature)) {
    throw new WebhookVerificationError("malformed_header", "X-Yorbis-Signature must have the form t=<timestamp>,v1=<signature>");
  }

  if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > TOLERANCE_SECONDS) {
    throw new WebhookVerificationError("timestamp", "Webhook timestamp is outside the 300-second tolerance");
  }

  const expected = createHmac("sha256", webhookApiKey).update(`${timestamp}.`).update(rawBody).digest();
  if (!timingSafeEqual(Buffer.from(signature, "hex"), expected)) {
    throw new WebhookVerificationError("signature", "Webhook signature does not match");
  }

  let json: unknown;
  try {
    json = JSON.parse(typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody));
  } catch {
    throw new WebhookVerificationError("body", "Webhook body is not valid JSON");
  }
  const parsed = WebhookEventSchema.safeParse(json);
  if (!parsed.success) {
    throw new WebhookVerificationError("body", "Webhook body is not a valid event");
  }
  return parsed.data;
}
