import * as z from "zod/mini";
import { orNull } from "../core/schemas.js";

const WirePaymentIntent = z.object({
  id: orNull(z.string()),
  amount: orNull(z.number()),
  currency: orNull(z.string()),
  status: orNull(
    z.enum([
      "requires_payment_method",
      "requires_confirmation",
      "processing",
      "succeeded",
      "canceled",
    ]),
  ),
  payment_method_id: orNull(z.string()),
  client_secret: orNull(z.string()),
  created_at: orNull(z.string()),
  updated_at: orNull(z.string()),
});

function toPaymentIntent(wire: z.output<typeof WirePaymentIntent>) {
  return {
    id: wire.id,
    amount: wire.amount,
    currency: wire.currency,
    status: wire.status,
    paymentMethodId: wire.payment_method_id,
    clientSecret: wire.client_secret,
    createdAt: wire.created_at,
    updatedAt: wire.updated_at,
  };
}

export const PaymentIntent = z.pipe(WirePaymentIntent, z.transform(toPaymentIntent));

export const PaymentIntentList = z.pipe(
  z.object({
    items: orNull(z.array(WirePaymentIntent)),
    total: orNull(z.number()),
    limit: orNull(z.number()),
    offset: orNull(z.number()),
  }),
  z.transform((wire) => ({
    items: wire.items ? wire.items.map(toPaymentIntent) : null,
    total: wire.total,
    limit: wire.limit,
    offset: wire.offset,
  })),
);

export const PaymentMethod = z.pipe(
  z.object({
    id: orNull(z.string()),
    type: orNull(z.enum(["card", "ach_debit"])),
    card: orNull(
      z.object({
        brand: orNull(z.string()),
        last4: orNull(z.string()),
        exp_month: orNull(z.number()),
        exp_year: orNull(z.number()),
      }),
    ),
    ach_debit: orNull(
      z.object({
        routing_number: orNull(z.string()),
        last4: orNull(z.string()),
        account_type: orNull(z.enum(["checking", "savings"])),
      }),
    ),
    billing_details: orNull(
      z.object({
        name: orNull(z.string()),
        address: orNull(
          z.object({
            street: orNull(z.string()),
            city: orNull(z.string()),
            state: orNull(z.string()),
            zip: orNull(z.string()),
            country: orNull(z.string()),
          }),
        ),
      }),
    ),
    created_at: orNull(z.string()),
  }),
  z.transform((wire) => ({
    id: wire.id,
    type: wire.type,
    card: wire.card
      ? {
          brand: wire.card.brand,
          last4: wire.card.last4,
          expMonth: wire.card.exp_month,
          expYear: wire.card.exp_year,
        }
      : null,
    achDebit: wire.ach_debit
      ? {
          routingNumber: wire.ach_debit.routing_number,
          last4: wire.ach_debit.last4,
          accountType: wire.ach_debit.account_type,
        }
      : null,
    billingDetails: wire.billing_details,
    createdAt: wire.created_at,
  })),
);
