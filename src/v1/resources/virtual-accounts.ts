import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { RequestResult, Result } from "../core/result.js";
import type { RequestOptions, Transport } from "../core/transport.js";
import {
  CreateVirtualAccountData,
  OnrampListData,
  VirtualAccountListData,
} from "./virtual-accounts.schemas.js";

/**
 * Parameters for creating a virtual account.
 *
 * @public
 */
export type CreateVirtualAccountParams = {
  /** Fiat currency the account receives, as a currency code such as `"USD"`. */
  sourceCurrency: string;
  /** Stablecoin the deposits are converted to, such as `"USDC"`. */
  destinationCurrency: string;
  /**
   * The blockchain the stablecoin is sent on.
   *
   * @remarks
   * - `"ETHEREUM"` — sends the stablecoin on the Ethereum network.
   * - `"POLYGON"` — sends the stablecoin on the Polygon network.
   */
  destinationChain: "ETHEREUM" | "POLYGON";
};

/**
 * Routing and account numbers for one payment rail.
 *
 * @remarks
 * The API schema marks no field as required, so every field is `null` when the API omits it.
 *
 * @public
 */
export type BankAccountDetails = {
  /** Bank routing number. */
  routingNumber: string | null;
  /** Bank account number. */
  accountNumber: string | null;
};

/**
 * The bank details a user deposits fiat to in order to fund a {@link VirtualAccount}.
 *
 * @remarks
 * The API schema marks no field as required, so every field is `null` when the API omits it.
 *
 * @public
 */
export type DepositInstructions = {
  /** Name of the bank that holds the account. */
  bankName: string | null;
  /** Postal address of the bank. */
  bankAddress: string | null;
  /** The account holder to name on the transfer. */
  beneficiary: {
    /** Name of the beneficiary. */
    name: string | null;
    /** Postal address of the beneficiary. */
    address: string | null;
  } | null;
  /** Details for ACH transfers. `null` when the account does not support ACH. */
  ach: BankAccountDetails | null;
  /** Details for wire transfers. `null` when the account does not support wire. */
  wire: BankAccountDetails | null;
  /** Details for RTP (real-time payments) transfers. `null` when the account does not support RTP. */
  rtp: BankAccountDetails | null;
  /** Human-readable instruction for making the deposit. */
  instruction: string | null;
};

/**
 * A virtual bank account that converts fiat deposits to a stablecoin.
 *
 * @remarks
 * The API schema marks no field as required, so every field is `null` when the API omits it.
 * Currency values come back lowercase, for example `"usd"` and `"usdc"`.
 *
 * Values of {@link VirtualAccount.status}:
 * - `"activated"` — the account accepts deposits.
 * - `"deactivated"` — the account does not accept deposits.
 *
 * @public
 */
export type VirtualAccount = {
  /** The account's UUID. Assigned by the API. */
  id: string | null;
  /** ISO 8601 date-time the account was created. Assigned by the API; `null` in the create response. */
  createdAt: string | null;
  /** ISO 8601 date-time the account was last updated. Assigned by the API; `null` in the create response. */
  updatedAt: string | null;
  /** The banking provider that holds the account, such as `"CROSS_RIVER"`. */
  provider: string | null;
  /** UUID of the user that owns the account. `null` in the create response. */
  userId: string | null;
  /** The fiat side of the account. */
  source: {
    /** Payment rails the account accepts, such as `"ach"`, `"wire"` and `"rtp"`. */
    paymentRail: string[] | null;
    /** Fiat currency the account receives, lowercase, such as `"usd"`. */
    currency: string | null;
  } | null;
  /** The stablecoin side of the account. */
  destination: {
    /** Blockchain the stablecoin is sent on. */
    chain: string | null;
    /** Stablecoin the deposits are converted to, lowercase, such as `"usdc"`. */
    currency: string | null;
    /** Wallet address that receives the stablecoin. */
    walletAddress: string | null;
  } | null;
  /** Whether the account accepts deposits. */
  status: "activated" | "deactivated" | null;
  /** Where to send fiat to fund the account. */
  depositInstructions: DepositInstructions | null;
};

/**
 * The result of creating a virtual account.
 *
 * @public
 */
export type CreateVirtualAccountResult = {
  /** The new virtual account, with `createdAt`, `updatedAt` and `userId` set to `null`. `null` when the API omits it. */
  accountInfo: VirtualAccount | null;
};

/**
 * The user's virtual accounts, as returned by {@link createYorbis | yorbis}`.virtualAccounts.list`.
 *
 * @remarks
 * The API schema marks no field as required, so every field is `null` when the API omits it.
 *
 * @public
 */
export type VirtualAccountList = {
  /** Number of virtual accounts in {@link VirtualAccountList.data}. */
  count: number | null;
  /** The virtual accounts. */
  data: VirtualAccount[] | null;
  /**
   * Cursor for the next page, or `null` when there are no more results.
   *
   * @remarks
   * The API returns this cursor but declares no cursor parameter, so the SDK
   * method cannot request the next page.
   */
  nextCursor: string | null;
};

/**
 * The user's onramp (fiat-to-stablecoin) transactions, as returned by {@link createYorbis | yorbis}`.virtualAccounts.listOnramps`.
 *
 * @remarks
 * The API schema marks no field as required, so every field is `null` when the API omits it.
 *
 * @public
 */
export type OnrampList = {
  /** Number of transactions in {@link OnrampList.records}. */
  count: number | null;
  /** The onramp transactions. The API schema leaves them untyped, so they are returned unchanged. */
  records: Record<string, unknown>[] | null;
  /**
   * Cursor for the next page, or `null` when there are no more results.
   *
   * @remarks
   * The API returns this cursor but declares no cursor parameter, so the SDK
   * method cannot request the next page.
   */
  nextCursor: string | null;
};

const VIRTUAL_ACCOUNTS_PATH = "/api/v1/unified/stablecoin/virtual-accounts";

export function virtualAccounts(request: Transport) {
  return {
    /**
     * Creates a virtual account used for fiat-to-stablecoin (onramp) funding.
     *
     * @remarks
     * Makes one `POST /api/v1/unified/stablecoin/virtual-accounts` request.
     *
     * @param params - The currencies and chain for the account.
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} whose value is the created account, or whose error is a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#create-virtual-account | Create Virtual Account}
     */
    create(
      params: CreateVirtualAccountParams,
      options: RequestOptions,
    ): Promise<RequestResult<CreateVirtualAccountResult>> {
      return request({
        method: "POST",
        path: VIRTUAL_ACCOUNTS_PATH,
        body: {
          json: {
            sourceCurrency: params.sourceCurrency,
            destinationCurrency: params.destinationCurrency,
            destinationChain: params.destinationChain,
          },
        },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: CreateVirtualAccountData },
      });
    },

    /**
     * Lists all virtual bank accounts set up for stablecoin onramp for the authenticated user.
     *
     * @remarks
     * Makes one `GET /api/v1/unified/stablecoin/virtual-accounts` request.
     *
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} whose value is the user's virtual accounts, or whose error is a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#list-virtual-accounts | List Virtual Accounts}
     */
    list(options: RequestOptions): Promise<RequestResult<VirtualAccountList>> {
      return request({
        method: "GET",
        path: VIRTUAL_ACCOUNTS_PATH,
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: VirtualAccountListData },
      });
    },

    /**
     * Returns the history of fiat-to-stablecoin (onramp) transactions for the user.
     *
     * @remarks
     * Makes one `GET /api/v1/unified/stablecoin/onramps` request.
     *
     * @param options - The user the request acts for.
     * @returns Resolves to a {@link RequestResult} whose value is the user's onramp transactions, or whose error is a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/virtual-accounts#list-onramp-transactions | List Onramp Transactions}
     */
    listOnramps(options: RequestOptions): Promise<RequestResult<OnrampList>> {
      return request({
        method: "GET",
        path: "/api/v1/unified/stablecoin/onramps",
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: OnrampListData },
      });
    },
  };
}
