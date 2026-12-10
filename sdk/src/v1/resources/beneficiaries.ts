import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { RequestResult } from "../core/result.js";
import type { RequestOptions, Transport } from "../core/transport.js";
import { Beneficiary as BeneficiarySchema, BeneficiaryList, CurrencyPairs } from "./beneficiaries.schemas.js";

/**
 * Address of the beneficiary's bank, used in {@link CreateBeneficiaryParams.bankAddress}.
 *
 * @public
 */
export type BankAddress = {
  /** First line of the bank's street address. */
  addressLine1: string;
  /** City of the bank. */
  city: string;
  /** State or region of the bank. */
  state?: string;
  /** Postal code of the bank. */
  postalCode?: string;
  /** Country of the bank. */
  country: string;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.beneficiaries.create`.
 *
 * @remarks
 * `beneficiaryType`:
 * - `"INDIVIDUAL"` — the beneficiary is a person.
 * - `"BUSINESS"` — the beneficiary is a business.
 *
 * `bankAccountType`:
 * - `"Checking"` — a checking account.
 * - `"Savings"` — a savings account.
 *
 * `transferType`:
 * - `"ach"` — pays out over ACH.
 * - `"wire"` — pays out by wire.
 *
 * @public
 */
export type CreateBeneficiaryParams = {
  /** Full legal name of the beneficiary. */
  name: string;
  /** Whether the beneficiary is an individual or a business. */
  beneficiaryType?: "INDIVIDUAL" | "BUSINESS";
  /** Email address of the beneficiary. */
  email: string;
  /** Phone number of the beneficiary, including the country code. */
  phone: string;
  /** ISO country code of the beneficiary, such as `"USA"` or `"GBR"`. */
  country: string;
  /** First line of the beneficiary's street address. */
  addressLine1?: string;
  /** City of the beneficiary's address. */
  city?: string;
  /** State or region of the beneficiary's address. */
  state?: string;
  /** Postal code of the beneficiary's address. */
  postalCode?: string;
  /** Currency being sent from, such as `"USDC"`. */
  sourceCurrency: string;
  /** Country of the destination bank. */
  destinationCountry: string;
  /** Currency the beneficiary receives, such as `"USD"`. */
  destinationCurrency: string;
  /** Bank account number or IBAN. */
  accountNumber: string;
  /** Routing number, sort code, or SWIFT/BIC. */
  routingCode: string;
  /** Name of the beneficiary's bank. */
  bankName: string;
  /** Type of the bank account. */
  bankAccountType?: "Checking" | "Savings";
  /** Payment rail used to pay the beneficiary. */
  transferType: "ach" | "wire";
  /** Address of the beneficiary's bank. */
  bankAddress: BankAddress;
};

/**
 * A beneficiary as returned by {@link createYorbis | yorbis}`.beneficiaries.create`.
 *
 * @remarks
 * `status`:
 * - `"ACTIVE"` — the beneficiary is active.
 * - `"INACTIVE"` — the beneficiary is inactive.
 *
 * Any other `status` value is a `parse` error. Fields the API omits are `null`.
 *
 * @public
 */
export type Beneficiary = {
  /** Unique identifier of the beneficiary, assigned by the API. */
  beneficiaryGuid: string | null;
  /** Name of the payee. */
  payeeName: string | null;
  /** Payout method of the beneficiary. */
  payoutMethod: string | null;
  /** Currency the beneficiary receives. */
  destinationCurrency: string | null;
  /** Country of the destination bank. */
  destinationCountry: string | null;
  /** Bank account number of the beneficiary. */
  accountNumber: string | null;
  /** Status of the beneficiary. */
  status: "ACTIVE" | "INACTIVE" | null;
  /** Creation time as a timestamp without a time zone, such as `"2026-06-01T10:00:00"`. Assigned by the API. */
  createdAt: string | null;
};

/**
 * A beneficiary as returned by {@link createYorbis | yorbis}`.beneficiaries.list`.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type BeneficiaryListItem = {
  /** Unique identifier of the beneficiary, assigned by the API. */
  beneficiaryId: string | null;
  /** Name of the beneficiary. */
  name: string | null;
  /** Currency code of the beneficiary. */
  currencyCode: string | null;
  /** Main bank account number of the beneficiary. */
  mainBankAccountNumber: string | null;
  /** Creation time as a timestamp without a time zone, such as `"2026-06-01T10:00:00"`. Assigned by the API. */
  createdAt: string | null;
};

/**
 * A supported source and destination currency combination, as returned by
 * {@link createYorbis | yorbis}`.beneficiaries.listCurrencyPairs`.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type CurrencyPair = {
  /** Currency being sent from. */
  sourceCurrency: string | null;
  /** Currency the beneficiary receives. */
  destinationCurrency: string | null;
  /** Country of the destination bank. */
  destinationCountry: string | null;
};

const PATH = "/api/v1/unified/beneficiaries";

export function beneficiaries(request: Transport) {
  return {
    /**
     * Creates a beneficiary for the user identified by `options.userGuid`.
     *
     * @param params - The beneficiary to create.
     * @param options - Per-request options, including the user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding the created {@link Beneficiary}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/beneficiaries#create-beneficiary | Create Beneficiary}
     */
    create(params: CreateBeneficiaryParams, options: RequestOptions): Promise<RequestResult<Beneficiary>> {
      return request({
        method: "POST",
        path: PATH,
        body: { json: params },
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: BeneficiarySchema },
      });
    },

    /**
     * Lists all beneficiaries of the user identified by `options.userGuid`.
     *
     * @param options - Per-request options, including the user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding the array of {@link BeneficiaryListItem}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/beneficiaries#list-beneficiaries | List Beneficiaries}
     */
    list(options: RequestOptions): Promise<RequestResult<BeneficiaryListItem[]>> {
      return request({
        method: "GET",
        path: PATH,
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: BeneficiaryList },
      });
    },

    /**
     * Lists the supported source and destination currency combinations for beneficiary creation.
     *
     * @param options - Per-request options, including the user the request acts for.
     * @returns Resolves to a {@link RequestResult} holding an object with the supported `currencyPairs`, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/beneficiaries#get-supported-currency-pairs | Get Supported Currency Pairs}
     */
    listCurrencyPairs(options: RequestOptions): Promise<RequestResult<{ currencyPairs: CurrencyPair[] | null }>> {
      return request({
        method: "GET",
        path: `${PATH}/currency-pairs`,
        auth: { kind: "hmac", ...options },
        response: { kind: "raw", schema: CurrencyPairs },
      });
    },
  };
}
