import * as z from "zod/mini";

const WirePaymentIntent = z.object({
  id: z.optional(z.string()),
  amount: z.optional(z.number()),
  currency: z.optional(z.string()),
  status: z.optional(
    z.enum([
      "requires_payment_method",
      "requires_confirmation",
      "processing",
      "succeeded",
      "canceled",
    ]),
  ),
  payment_method_id: z.optional(z.string()),
  client_secret: z.optional(z.string()),
  created_at: z.optional(z.string()),
  updated_at: z.optional(z.string()),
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
    items: z.optional(z.array(WirePaymentIntent)),
    total: z.optional(z.number()),
    limit: z.optional(z.number()),
    offset: z.optional(z.number()),
  }),
  z.transform((wire) => ({
    items: wire.items?.map(toPaymentIntent),
    total: wire.total,
    limit: wire.limit,
    offset: wire.offset,
  })),
);

export const PaymentMethod = z.pipe(
  z.object({
    id: z.optional(z.string()),
    type: z.optional(z.enum(["card", "ach_debit"])),
    card: z.optional(
      z.object({
        brand: z.optional(z.string()),
        last4: z.optional(z.string()),
        exp_month: z.optional(z.number()),
        exp_year: z.optional(z.number()),
      }),
    ),
    ach_debit: z.optional(
      z.object({
        routing_number: z.optional(z.string()),
        last4: z.optional(z.string()),
        account_type: z.optional(z.enum(["checking", "savings"])),
      }),
    ),
    billing_details: z.optional(
      z.object({
        name: z.optional(z.string()),
        address: z.optional(
          z.object({
            street: z.optional(z.string()),
            city: z.optional(z.string()),
            state: z.optional(z.string()),
            zip: z.optional(z.string()),
            country: z.optional(z.string()),
          }),
        ),
      }),
    ),
    created_at: z.optional(z.string()),
  }),
  z.transform((wire) => ({
    id: wire.id,
    type: wire.type,
    card: wire.card && {
      brand: wire.card.brand,
      last4: wire.card.last4,
      expMonth: wire.card.exp_month,
      expYear: wire.card.exp_year,
    },
    achDebit: wire.ach_debit && {
      routingNumber: wire.ach_debit.routing_number,
      last4: wire.ach_debit.last4,
      accountType: wire.ach_debit.account_type,
    },
    billingDetails: wire.billing_details,
    createdAt: wire.created_at,
  })),
);
