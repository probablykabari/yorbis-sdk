import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { RequestResult } from "../core/result.js";
import type { RequestOptions, Transport } from "../core/transport.js";
import {
  AcceptedOfframpQuoteSchema,
  PreparedTransactionSchema,
  SubmittedTransactionSchema,
  TransactionListSchema,
  WalletBalanceSchema,
} from "./transactions.schemas.js";

/**
 * A blockchain network that holds stablecoin wallets.
 *
 * @remarks
 * - `"ETHEREUM"` — the Ethereum network.
 * - `"POLYGON"` — the Polygon network.
 *
 * @public
 */
export type Chain = "ETHEREUM" | "POLYGON";

/**
 * The kind of stablecoin payment to prepare or submit.
 *
 * @remarks
 * - `"OFFRAMP"` — converts stablecoin to fiat and sends it to a beneficiary.
 * - `"CRYPTO_TRANSFER"` — sends stablecoin to a wallet address.
 *
 * @public
 */
export type PaymentType = "OFFRAMP" | "CRYPTO_TRANSFER";

/**
 * A user's wallet balance, as returned by {@link createYorbis | yorbis}`.transactions.getWalletBalance`.
 *
 * @remarks
 * The shape depends on the wallet type. Stablecoin wallets return balances
 * grouped by chain in `stablecoin`, and fiat wallets return balances grouped
 * by currency in `fiat`. The other field is `null`.
 *
 * Fields the API omits are `null`.
 *
 * @public
 */
export type WalletBalance = {
  /** Stablecoin balances grouped by chain. */
  stablecoin: {
    /** One entry per chain that holds a stablecoin wallet. */
    chains:
      | {
          /** The chain the wallet lives on. */
          chain: Chain | null;
          /** The wallet address on this chain. */
          walletAddress: string | null;
          /** Total balance across all currencies on this chain, in raw token units (for example `"988000000"`). */
          totalBalance: string | null;
          /** Balances for each stablecoin currency on this chain. */
          balances:
            | {
                /** The stablecoin currency code. */
                currency: string | null;
                /** Balance in raw token units (for example `"988000000"`). */
                balance: string | null;
                /** Human-readable balance (for example `"988"`). */
                displayBalance: string | null;
              }[]
            | null;
        }[]
      | null;
  } | null;
  /** Fiat balances grouped by currency. */
  fiat: {
    /** One entry per fiat currency. */
    currencies:
      | {
          /** The fiat currency code. */
          currencyCode: string | null;
          /** The available balance in this currency. */
          balance: number | null;
          /** The portion of the balance on hold. */
          holdBalance: number | null;
        }[]
      | null;
    /** The number of entries in `currencies`. */
    totalCurrencies: number | null;
  } | null;
  /** When the balance was read, in epoch milliseconds (per the API example, `1717200000000`). */
  timestamp: number | null;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.transactions.prepare`.
 *
 * @public
 */
export type PrepareTransactionParams = {
  /** The kind of payment to prepare a form for. */
  paymentType: PaymentType;
};

/**
 * A form template for a stablecoin payment, as returned by {@link createYorbis | yorbis}`.transactions.prepare`.
 *
 * @public
 */
export type PreparedTransaction = {
  /**
   * The form template. Its fields differ by {@link PaymentType}, and the SDK
   * passes it through without interpreting it.
   */
  transactionForm: Record<string, unknown> | null;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.transactions.submit`.
 *
 * @remarks
 * Which fields apply depends on `paymentType`. For `"CRYPTO_TRANSFER"`, use
 * `amount`, `currency`, `chain` and `destination.walletAddress`. For
 * `"OFFRAMP"`, use `source`, `destination.currency`, `destination.accountId`,
 * `purposeOfPayment` and `autoAcceptQuote`.
 *
 * @public
 */
export type SubmitTransactionParams = {
  /** The kind of payment. See {@link PaymentType}. */
  paymentType: PaymentType;
  /** The amount to send. Used for `"CRYPTO_TRANSFER"`. */
  amount?: string;
  /** The token currency to send. Used for `"CRYPTO_TRANSFER"`. */
  currency?: string;
  /** The chain to send on. */
  chain?: Chain;
  /** Where the funds go. */
  destination?: {
    /** The recipient wallet address. Used for `"CRYPTO_TRANSFER"`. */
    walletAddress?: string;
    /** The fiat currency to deliver. Used for `"OFFRAMP"`. */
    currency?: string;
    /** The ID of the beneficiary account that receives the fiat. Used for `"OFFRAMP"`. */
    accountId?: string;
  };
  /** The reason for the payment. Used for `"OFFRAMP"`. */
  purposeOfPayment?: string;
  /** The stablecoin funds to convert. Used for `"OFFRAMP"`. */
  source?: {
    /** The amount of stablecoin to convert. */
    amount?: string;
    /** The stablecoin currency to convert. */
    currency?: string;
    /** The chain that holds the stablecoin. */
    chain?: Chain;
  };
  /**
   * Whether the API accepts the offramp quote immediately. When `false`, the
   * response holds an open quote; pass its `transferId` to
   * {@link createYorbis | yorbis}`.transactions.acceptOfframpQuote` to complete the payment. Used for `"OFFRAMP"`.
   */
  autoAcceptQuote?: boolean;
};

/**
 * A submitted stablecoin payment, as returned by {@link createYorbis | yorbis}`.transactions.submit`.
 *
 * @remarks
 * Fields the API omits are `null`. `providerTransactionId` and `transferId` can
 * hold the same value. The Yorbis docs do not say whether `transferId` is set
 * for `"CRYPTO_TRANSFER"` payments.
 *
 * @public
 */
export type SubmittedTransaction = {
  /** The type of payment that was submitted. */
  paymentType: string | null;
  /** The provider that processes the payment. */
  provider: string | null;
  /** The provider's ID for the transaction. */
  providerTransactionId: string | null;
  /** The current status of the transaction. */
  status: string | null;
  /** Whether the offramp quote has been accepted. */
  quoteAccepted: boolean | null;
  /** The ID of the transfer. Pass it to {@link createYorbis | yorbis}`.transactions.acceptOfframpQuote` to accept an open offramp quote. */
  transferId: string | null;
  /** The raw response from the provider. The SDK does not interpret it. */
  providerResponse: Record<string, unknown> | null;
};

/**
 * The provider's confirmation of an accepted offramp quote, as returned by
 * {@link createYorbis | yorbis}`.transactions.acceptOfframpQuote`.
 *
 * @remarks
 * The API schema does not declare these fields. The SDK reads them from the API
 * example, so either can be `null`.
 *
 * @public
 */
export type AcceptedOfframpQuote = {
  /** The type of transfer the provider created. */
  transferType: string | null;
  /** The transfer details from the provider. The SDK does not interpret them. */
  transferDetails: Record<string, unknown> | null;
};

/**
 * A transaction in the history returned by {@link createYorbis | yorbis}`.transactions.list`.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type TransactionListItem = {
  /** The ID of the transaction. */
  transactionId: string | null;
  /** The reference for the transaction. */
  transactionReference: string | null;
  /** The provider that processed the transaction. */
  provider: string | null;
  /**
   * The kind of transaction.
   *
   * @remarks
   * - `"OFFRAMP"` — stablecoin converted to fiat.
   * - `"TRANSFER"` — a transfer.
   * - `"ONRAMP"` — fiat converted to stablecoin.
   */
  transactionType: "OFFRAMP" | "TRANSFER" | "ONRAMP" | null;
  /** The current status of the transaction. */
  status: string | null;
  /** The currency code of the transaction. */
  currencyCode: string | null;
  /** The amount delivered to the destination. */
  destinationAmount: number | null;
  /** The currency of the destination amount. */
  destinationCurrency: string | null;
  /** The name of the beneficiary. */
  beneficiaryName: string | null;
  /** A free-text description. `null` when the API omits it. */
  description: string | null;
  /** The provider's ID for the transaction. */
  providerTransactionId: string | null;
  /** When the transaction was initiated, as a timestamp string. */
  initiatedAt: string | null;
};

export function transactions(request: Transport) {
  return {
    /**
     * Gets the wallet balance for a user.
     *
     * @remarks
     * The shape differs by wallet type; see {@link WalletBalance}.
     *
     * @param options - Request options, including the user to act for.
     * @returns Resolves to a {@link RequestResult} holding the {@link WalletBalance}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/transactions#get-wallet-balance | Get Wallet Balance}
     */
    getWalletBalance(options: RequestOptions): Promise<RequestResult<WalletBalance>> {
      return request({
        method: "GET",
        path: "/api/v1/unified/wallet/balance",
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: WalletBalanceSchema },
      });
    },

    /**
     * Prepares a stablecoin transaction by returning a form template.
     *
     * @remarks
     * The fields of `transactionForm` differ by `paymentType`. Use the template
     * to build the {@link SubmitTransactionParams} for `submit`.
     *
     * @param params - The payment type to prepare a form for.
     * @param options - Request options, including the user to act for.
     * @returns Resolves to a {@link RequestResult} holding the {@link PreparedTransaction}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/transactions#prepare-stablecoin-transaction | Prepare Stablecoin Transaction}
     */
    prepare(params: PrepareTransactionParams, options: RequestOptions): Promise<RequestResult<PreparedTransaction>> {
      return request({
        method: "POST",
        path: "/api/v1/unified/stablecoin/prepare",
        body: { json: { paymentType: params.paymentType } },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: PreparedTransactionSchema },
      });
    },

    /**
     * Submits a stablecoin payment, either an offramp to a beneficiary or a transfer to a wallet address.
     *
     * @remarks
     * With `"OFFRAMP"` and `autoAcceptQuote: false`, the API returns an open
     * quote. Pass the `transferId` of the result to `acceptOfframpQuote` to
     * complete the payment. With `autoAcceptQuote: true`, the API accepts the
     * quote immediately.
     *
     * @param params - The payment to submit.
     * @param options - Request options, including the user to act for.
     * @returns Resolves to a {@link RequestResult} holding the {@link SubmittedTransaction}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/transactions#submit-stablecoin-transaction | Submit Stablecoin Transaction}
     */
    submit(params: SubmitTransactionParams, options: RequestOptions): Promise<RequestResult<SubmittedTransaction>> {
      return request({
        method: "POST",
        path: "/api/v1/unified/stablecoin/payment",
        body: { json: params },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: SubmittedTransactionSchema },
      });
    },

    /**
     * Accepts an open offramp quote and completes the payment.
     *
     * @remarks
     * Sends no request body. The transfer ID is URL-encoded before it is placed in the request path.
     *
     * @param transferId - The `transferId` from the {@link SubmittedTransaction} returned by `submit`.
     * @param options - Request options, including the user to act for.
     * @returns Resolves to a {@link RequestResult} holding the {@link AcceptedOfframpQuote}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/transactions#accept-offramp-quote | Accept Offramp Quote}
     */
    acceptOfframpQuote(transferId: string, options: RequestOptions): Promise<RequestResult<AcceptedOfframpQuote>> {
      return request({
        method: "POST",
        path: `/api/v1/unified/stablecoin/offramp/quotes/${encodeURIComponent(transferId)}/accept`,
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: AcceptedOfframpQuoteSchema },
      });
    },

    /**
     * Lists a user's transaction history across all supported providers.
     *
     * @remarks
     * The endpoint takes no query parameters and does not paginate.
     *
     * @param options - Request options, including the user to act for.
     * @returns Resolves to a {@link RequestResult} holding an array of {@link TransactionListItem}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/transactions#list-transactions | List Transactions}
     */
    list(options: RequestOptions): Promise<RequestResult<TransactionListItem[]>> {
      return request({
        method: "GET",
        path: "/api/v1/unified/transactions",
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: TransactionListSchema },
      });
    },
  };
}
