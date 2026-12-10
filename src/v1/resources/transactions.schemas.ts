import * as z from "zod/mini";
import { orNull, UnknownRecord } from "../core/schemas.js";
import type {
  AcceptedOfframpQuote,
  PreparedTransaction,
  SubmittedTransaction,
  TransactionListItem,
  WalletBalance,
} from "./transactions.js";

const Chain = z.enum(["ETHEREUM", "POLYGON"]);

export const WalletBalanceSchema: z.ZodMiniType<WalletBalance> = z.object({
  stablecoin: orNull(
    z.object({
      chains: orNull(
        z.array(
          z.object({
            chain: orNull(Chain),
            walletAddress: orNull(z.string()),
            totalBalance: orNull(z.string()),
            balances: orNull(
              z.array(
                z.object({
                  currency: orNull(z.string()),
                  balance: orNull(z.string()),
                  displayBalance: orNull(z.string()),
                }),
              ),
            ),
          }),
        ),
      ),
    }),
  ),
  fiat: orNull(
    z.object({
      currencies: orNull(
        z.array(
          z.object({
            currencyCode: orNull(z.string()),
            balance: orNull(z.number()),
            holdBalance: orNull(z.number()),
          }),
        ),
      ),
      totalCurrencies: orNull(z.number()),
    }),
  ),
  timestamp: orNull(z.number()),
});

export const PreparedTransactionSchema: z.ZodMiniType<PreparedTransaction> = z.object({
  transactionForm: orNull(UnknownRecord),
});

export const SubmittedTransactionSchema = z.pipe(
  z.object({
    payment_type: orNull(z.string()),
    provider: orNull(z.string()),
    provider_transaction_id: orNull(z.string()),
    status: orNull(z.string()),
    quote_accepted: orNull(z.boolean()),
    transfer_id: orNull(z.string()),
    provider_response: orNull(UnknownRecord),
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
  transferType: orNull(z.string()),
  transferDetails: orNull(UnknownRecord),
});

export const TransactionListSchema = z.array(
  z.pipe(
    z.object({
      transaction_id: orNull(z.string()),
      transaction_reference: orNull(z.string()),
      provider: orNull(z.string()),
      transaction_type: orNull(z.enum(["OFFRAMP", "TRANSFER", "ONRAMP"])),
      status: orNull(z.string()),
      currency_code: orNull(z.string()),
      destination_amount: orNull(z.number()),
      destination_currency: orNull(z.string()),
      beneficiary_name: orNull(z.string()),
      description: orNull(z.string()),
      provider_transaction_id: orNull(z.string()),
      initiated_at: orNull(z.string()),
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
