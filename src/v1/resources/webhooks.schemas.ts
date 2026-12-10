import * as z from "zod/mini";
import { orNull } from "../core/schemas.js";

const WEBHOOK_EVENT_TYPES = [
  "application.approved",
  "application.updated.data.requested",
  "application.declined",
  "application.cancelled",
  "application.merchant.boarded",
  "chargeback.batch.complete",
  "settlement.batch.complete",
  "settlement.batch.failure",
  "merchant.deposit.new",
  "transaction.refund.failure",
  "transaction.refund.success",
  "transaction.void.success",
  "transaction.sale.failure",
  "transaction.sale.success",
  "transaction.sale.unknown",
  "transaction.void.failure",
  "KYC.STATUS.CREATE",
  "KYC.STATUS.UPDATE",
  "KYC_LINK.CREATE",
  "WALLET.TOKEN.BALANCE.UPDATE",
  "WALLET.TRANSFER.CREATE",
  "WALLET.TRANSFER.UPDATE",
  "ACCOUNT.OFFRAMP.CREATE",
  "ONRAMP.STATUS.FIAT_PROCESSED",
  "ONRAMP.STATUS.CRYPTO_PENDING",
  "ONRAMP.STATUS.COMPLETED",
  "ONRAMP.STATUS.FIAT_FAILED",
  "ONRAMP.STATUS.CRYPTO_FAILED",
  "OFFRAMP.STATUS.CRYPTO_PENDING",
  "OFFRAMP.STATUS.CRYPTO_PROCESSED",
  "OFFRAMP.STATUS.FIAT_PENDING",
  "OFFRAMP.STATUS.COMPLETED",
  "OFFRAMP.STATUS.CRYPTO_FAILED",
  "OFFRAMP.STATUS.FIAT_FAILED",
] as const;

export const WebhookEventTypeSchema = z.enum(WEBHOOK_EVENT_TYPES);

export const WebhookRegistrationSchema = z.object({
  webhookId: orNull(z.string()),
  endpointUrl: orNull(z.string()),
  // Unknown event types must still parse: the API can add types before the SDK does.
  eventTypes: orNull(z.array(z.string())),
  status: orNull(z.enum(["ACTIVE", "INACTIVE"])),
  createdAt: orNull(z.string()),
  updatedAt: orNull(z.string()),
});
