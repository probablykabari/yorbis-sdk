import * as z from "zod/mini";
import type {
  AcceptedOfframpQuote,
  PreparedTransaction,
  SubmittedTransaction,
  TransactionListItem,
  WalletBalance,
} from "./transactions.js";

const Chain = z.enum(["ETHEREUM", "POLYGON"]);
const Opaque = z.record(z.string(), z.unknown());

export const WalletBalanceSchema: z.ZodMiniType<WalletBalance> = z.object({
  stablecoin: z.optional(
    z.nullable(
      z.object({
        chains: z.optional(
          z.array(
            z.object({
              chain: z.optional(Chain),
              walletAddress: z.optional(z.string()),
              totalBalance: z.optional(z.string()),
              balances: z.optional(
                z.array(
                  z.object({
                    currency: z.optional(z.string()),
                    balance: z.optional(z.string()),
                    displayBalance: z.optional(z.string()),
                  }),
                ),
              ),
            }),
          ),
        ),
      }),
    ),
  ),
  fiat: z.optional(
    z.nullable(
      z.object({
        currencies: z.optional(
          z.array(
            z.object({
              currencyCode: z.optional(z.string()),
              balance: z.optional(z.number()),
              holdBalance: z.optional(z.number()),
            }),
          ),
        ),
        totalCurrencies: z.optional(z.number()),
      }),
    ),
  ),
  timestamp: z.optional(z.number()),
});

export const PreparedTransactionSchema: z.ZodMiniType<PreparedTransaction> = z.object({
  transactionForm: z.optional(Opaque),
});

export const SubmittedTransactionSchema = z.pipe(
  z.object({
    payment_type: z.optional(z.string()),
    provider: z.optional(z.string()),
    provider_transaction_id: z.optional(z.string()),
    status: z.optional(z.string()),
    quote_accepted: z.optional(z.boolean()),
    transfer_id: z.optional(z.string()),
    provider_response: z.optional(Opaque),
  }),
  z.transform(
    (d): SubmittedTransaction => ({
      paymentType: d.payment_type,
      provider: d.provider,
      providerTransactionId: d.provider_transaction_id,
      status: d.status,
      quoteAccepted: d.quote_accepted,
      transferId: d.transfer_id,
      providerResponse: d.provider_response,
    }),
  ),
);

export const AcceptedOfframpQuoteSchema: z.ZodMiniType<AcceptedOfframpQuote> = z.object({
  transferType: z.optional(z.string()),
  transferDetails: z.optional(Opaque),
});

export const TransactionListSchema = z.array(
  z.pipe(
    z.object({
      transaction_id: z.optional(z.string()),
      transaction_reference: z.optional(z.string()),
      provider: z.optional(z.string()),
      transaction_type: z.optional(z.enum(["OFFRAMP", "TRANSFER", "ONRAMP"])),
      status: z.optional(z.string()),
      currency_code: z.optional(z.string()),
      destination_amount: z.optional(z.number()),
      destination_currency: z.optional(z.string()),
      beneficiary_name: z.optional(z.string()),
      description: z.optional(z.nullable(z.string())),
      provider_transaction_id: z.optional(z.string()),
      initiated_at: z.optional(z.string()),
    }),
    z.transform(
      (t): TransactionListItem => ({
        transactionId: t.transaction_id,
        transactionReference: t.transaction_reference,
        provider: t.provider,
        transactionType: t.transaction_type,
        status: t.status,
        currencyCode: t.currency_code,
        destinationAmount: t.destination_amount,
        destinationCurrency: t.destination_currency,
        beneficiaryName: t.beneficiary_name,
        description: t.description,
        providerTransactionId: t.provider_transaction_id,
        initiatedAt: t.initiated_at,
      }),
    ),
  ),
);
