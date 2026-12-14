/**
 * Test doubles for the Yorbis SDK. Start with {@link createMockYorbis}, which returns
 * a {@link Yorbis} client that sends no requests and resolves every method to the
 * example response from the Yorbis docs, unless the test overrides that method.
 * Build override results with {@link ok} and {@link err}.
 *
 * @packageDocumentation
 */

import { createYorbis, type RequestResult, type Yorbis, type YorbisError } from "../v1/index.js";
import * as beneficiaries from "./fixtures/beneficiaries.js";
import * as cardPayments from "./fixtures/card-payments.js";
import * as merchants from "./fixtures/merchants.js";
import * as onboarding from "./fixtures/onboarding.js";
import * as payments from "./fixtures/payments.js";
import * as transactions from "./fixtures/transactions.js";
import * as virtualAccounts from "./fixtures/virtual-accounts.js";
import * as webhooks from "./fixtures/webhooks.js";

/**
 * Replacement methods for {@link createMockYorbis}, grouped by namespace like {@link Yorbis}.
 *
 * @remarks
 * Each method you set replaces the default of that method only. A replacement must match
 * the signature of the real method, and may take fewer parameters.
 *
 * @public
 */
export type MockOverrides = { [N in keyof Yorbis]?: Partial<Yorbis[N]> };

const fixtures: { [N in keyof Yorbis]: { [M in keyof Yorbis[N]]: unknown } } = {
  beneficiaries: {
    create: beneficiaries.createBeneficiaryResponse,
    list: beneficiaries.listBeneficiariesResponse,
    listCurrencyPairs: beneficiaries.currencyPairsResponse,
  },
  transactions: {
    getWalletBalance: transactions.walletBalanceStablecoin,
    prepare: transactions.prepareOfframp,
    submit: transactions.submitTransaction,
    acceptOfframpQuote: transactions.acceptOfframpQuote,
    list: transactions.listTransactions,
  },
  virtualAccounts: {
    create: virtualAccounts.createVirtualAccountResponse,
    list: virtualAccounts.listVirtualAccountsResponse,
    listOnramps: virtualAccounts.listOnrampsResponse,
  },
  cardPayments: {
    createIntent: cardPayments.createPaymentIntentResponse,
    listIntents: cardPayments.listPaymentIntentsResponse,
    getIntent: cardPayments.getPaymentIntentResponse,
    getPaymentMethod: cardPayments.getPaymentMethodResponse,
  },
  onboarding: {
    initialize: onboarding.initializeResponse,
    getKycStatus: onboarding.getKycStatusResponse,
    updateKycDocument: onboarding.updateKycDocumentResponse,
  },
  webhooks: {
    register: webhooks.registerWebhookResponse,
  },
  merchants: {
    create: merchants.merchantApplicationResponse,
    get: merchants.merchantApplicationResponse,
    uploadDocument: merchants.documentUploadResponse,
    addInfo: merchants.applicationInfoResponse,
    getLegalConsentUrl: merchants.legalConsentResponse,
    submit: merchants.merchantApplicationResponse,
    downloadAgreement: new ArrayBuffer(0),
    generateTransactionSecurityKey: merchants.transactionSecurityKeyResponse,
    configureApplePayDomains: merchants.applePayDomainsResponse,
    getApplePayDomains: merchants.applePayDomainsResponse,
  },
  payments: {
    process: payments.processPaymentResponse,
    get: payments.paymentDetailsResponse,
    transactionReport: payments.transactionReportResponse,
    billingReport: payments.billingReportResponse,
    commissionReport: payments.commissionReportResponse,
    void: payments.voidPaymentResponse,
    refund: payments.refundPaymentResponse,
  },
};

/**
 * Creates a {@link Yorbis} client for tests that sends no requests.
 *
 * @remarks
 * Every method you do not override runs the real SDK method against an in-memory response:
 * the example from the Yorbis docs for that endpoint, or an empty `ArrayBuffer` for
 * `merchants.downloadAgreement`. The method parses that response as in production, so it
 * resolves to the same camelCase value and echoes the `requestId` option, or a new UUID.
 *
 * The namespaces are plain objects, so any spy library can wrap a method, for example
 * `vi.spyOn(yorbis.beneficiaries, "create")`.
 *
 * @param overrides - Methods that replace the defaults.
 * @returns A client with the same shape as {@link createYorbis} returns.
 * @example
 * ```ts
 * import { createMockYorbis, err } from "@probablykabari/yorbis-sdk/testing";
 *
 * const yorbis = createMockYorbis({
 *   beneficiaries: {
 *     list: async () =>
 *       err({ type: "api", status: 500, httpStatus: null, code: null, message: "Down", body: null }),
 *   },
 * });
 * ```
 * @public
 */
export function createMockYorbis(overrides: MockOverrides = {}): Yorbis {
  const mock: Record<string, Record<string, unknown>> = {};
  for (const [namespace, methods] of Object.entries(fixtures)) {
    mock[namespace] = {};
    for (const [method, fixture] of Object.entries(methods)) {
      const client = createYorbis({
        clientId: "mock",
        apiKey: "mock",
        apiSecret: "mock",
        fetch: async () => (fixture instanceof ArrayBuffer ? new Response(fixture) : Response.json(fixture)),
      }) as unknown as Record<string, Record<string, unknown>>;
      mock[namespace][method] = client[namespace]?.[method];
    }
    Object.assign(mock[namespace], overrides[namespace as keyof Yorbis]);
  }
  return mock as unknown as Yorbis;
}

/**
 * Builds a successful {@link RequestResult} for a method override.
 *
 * @typeParam T - The success value.
 * @param value - The value the method resolves to.
 * @param requestId - The `requestId` of the result.
 * @returns A result with `ok: true`.
 * @defaultValue `requestId` defaults to `"mock-request-id"`.
 * @public
 */
export function ok<T>(value: T, requestId = "mock-request-id"): RequestResult<T> {
  return { ok: true, value, requestId };
}

/**
 * Builds a failed {@link RequestResult} for a method override.
 *
 * @param error - The error the method resolves to.
 * @param requestId - The `requestId` of the result.
 * @returns A result with `ok: false`.
 * @defaultValue `requestId` defaults to `"mock-request-id"`.
 * @public
 */
export function err(error: YorbisError, requestId = "mock-request-id"): RequestResult<never> {
  return { ok: false, error, requestId };
}
