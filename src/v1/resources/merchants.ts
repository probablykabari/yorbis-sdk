import type { BearerRequestOptions, RequestOptions, Transport } from "../core/transport.js";
import {
  type AddInfoParams,
  AddInfoSchema,
  ApplePayDomainsSchema,
  type ConfigureApplePayDomainsParams,
  LegalConsentSchema,
  type MerchantApplicationParams,
  MerchantApplicationSchema,
  MerchantDocumentSchema,
  TransactionSecurityKeySchema,
  toWireApplication,
  type UploadDocumentParams,
} from "./merchants.schemas.js";

export type {
  AddInfoParams,
  ApplePayDomains,
  ConfigureApplePayDomainsParams,
  LegalConsent,
  MerchantApplication,
  MerchantApplicationField,
  MerchantApplicationParams,
  MerchantBank,
  MerchantCollections,
  MerchantDocument,
  MerchantDocumentType,
  MerchantOwner,
  MerchantProduct,
  TransactionSecurityKey,
  UploadDocumentParams,
} from "./merchants.schemas.js";

/**
 * Creates the `merchants` namespace for the Merchant Onboarding API.
 *
 * @remarks
 * Exposed as `yorbis.merchants` on the client returned by {@link createYorbis}.
 * Makes no network requests until a method is called. Every method resolves to a
 * {@link Result} and never throws for API, network or parse failures.
 *
 * @param request - The transport that signs and sends requests.
 * @returns An object with one method per Merchant Onboarding endpoint.
 * @see https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding
 * @public
 */
export function merchants(request: Transport) {
  const applicationPath = (applicationId: string) =>
    `/api/applications/${encodeURIComponent(applicationId)}`;
  const gatewayPath = (gatewayId: string) =>
    `/api/applications/gateway/${encodeURIComponent(gatewayId)}`;
  const bearer = (options: BearerRequestOptions) => ({
    kind: "hmac" as const,
    userGuid: options.userGuid,
    accessToken: options.accessToken,
  });

  return {
    /**
     * Creates a merchant onboarding application.
     *
     * @remarks
     * Sends `POST /api/merchant/applications`. The application starts in `draft` status.
     * Property names are mapped to the API's `fld_*` and `col_*` wire fields.
     *
     * @param params - The business, ownership, processing and bank details.
     * @param options - Per-request options.
     * @returns Resolves to the created application.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#create-merchant-application | Create Merchant Application}
     */
    create(params: MerchantApplicationParams, options: RequestOptions) {
      return request({
        method: "POST",
        path: "/api/merchant/applications",
        body: { json: toWireApplication(params) },
        auth: { kind: "hmac", userGuid: options.userGuid },
        response: { kind: "envelope", schema: MerchantApplicationSchema },
      });
    },

    /**
     * Retrieves the fields, collections and status of a merchant application.
     *
     * @remarks
     * Sends `GET /api/applications/{applicationId}`.
     *
     * @param applicationId - The ID of the application, such as `app_b5e16f2e4bd1fb80`.
     * @param options - Per-request options.
     * @returns Resolves to the application.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#retrieve-application-details | Retrieve Application Details}
     */
    get(applicationId: string, options: RequestOptions) {
      return request({
        method: "GET",
        path: applicationPath(applicationId),
        auth: { kind: "hmac", userGuid: options.userGuid },
        response: { kind: "envelope", schema: MerchantApplicationSchema },
      });
    },

    /**
     * Uploads a supporting verification document to a merchant application.
     *
     * @remarks
     * Sends `POST /api/applications/{applicationId}/documents` as `multipart/form-data`
     * with the fields `type` and `file`. Accepted file types are PNG, JPG, JPEG and PDF,
     * and a file can be at most 9 MB. The application must be in `draft` or
     * `underwriter_requested_information` status. When {@link UploadDocumentParams.idempotencyKey}
     * is set (10 to 100 characters), it is sent as the `Idempotency-Key` header.
     *
     * @param applicationId - The ID of the application.
     * @param params - The document type, the file and an optional idempotency key.
     * @param options - Per-request options.
     * @returns Resolves to the uploaded document's ID, type and file name.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#upload-application-document | Upload Application Document}
     */
    uploadDocument(applicationId: string, params: UploadDocumentParams, options: RequestOptions) {
      const form = new FormData();
      form.append("type", params.type);
      form.append("file", params.file);
      return request({
        method: "POST",
        path: `${applicationPath(applicationId)}/documents`,
        body: { form },
        headers: params.idempotencyKey ? { "Idempotency-Key": params.idempotencyKey } : undefined,
        auth: { kind: "hmac", userGuid: options.userGuid },
        response: { kind: "envelope", schema: MerchantDocumentSchema },
      });
    },

    /**
     * Adds supplemental information to a merchant application.
     *
     * @remarks
     * Sends `POST /api/applications/{applicationId}/info`. Use it for underwriting notes
     * or responses to reviewer requests. Requires an `accessToken` in `options`; the API
     * does not document where it comes from.
     *
     * @param applicationId - The ID of the application.
     * @param params - The note to add.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the response data as an untyped object, because the API does not document its shape.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#add-information-to-application | Add Information to Application}
     */
    addInfo(applicationId: string, params: AddInfoParams, options: BearerRequestOptions) {
      return request({
        method: "POST",
        path: `${applicationPath(applicationId)}/info`,
        body: { json: { note: params.note } },
        auth: bearer(options),
        response: { kind: "envelope", schema: AddInfoSchema },
      });
    },

    /**
     * Retrieves the hosted legal consent URL of a merchant application.
     *
     * @remarks
     * Sends `GET /api/applications/{applicationId}/legal-consent`. Redirect the merchant
     * to the URL to sign the agreement electronically. Requires an `accessToken` in
     * `options`; the API does not document where it comes from.
     *
     * @param applicationId - The ID of the application.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the legal consent URL.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#retrieve-legal-consent-url | Retrieve Legal Consent URL}
     */
    getLegalConsentUrl(applicationId: string, options: BearerRequestOptions) {
      return request({
        method: "GET",
        path: `${applicationPath(applicationId)}/legal-consent`,
        auth: bearer(options),
        response: { kind: "envelope", schema: LegalConsentSchema },
      });
    },

    /**
     * Submits a merchant application for automated underwriting.
     *
     * @remarks
     * Sends `POST /api/applications/{applicationId}/submit`. The status changes from
     * `draft` to `submitted`. Requires an `accessToken` in `options`; the API does not
     * document where it comes from.
     *
     * @param applicationId - The ID of the application.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the submitted application.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#submit-merchant-application | Submit Merchant Application}
     */
    submit(applicationId: string, options: BearerRequestOptions) {
      return request({
        method: "POST",
        path: `${applicationPath(applicationId)}/submit`,
        auth: bearer(options),
        response: { kind: "envelope", schema: MerchantApplicationSchema },
      });
    },

    /**
     * Downloads the finalized merchant agreement as a PDF.
     *
     * @remarks
     * Sends `GET /api/applications/{applicationId}/download-agreement`. Error responses
     * are still parsed as JSON errors. Requires an `accessToken` in `options`; the API
     * does not document where it comes from.
     *
     * @param applicationId - The ID of the application.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the PDF bytes.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#download-agreement-pdf | Download Agreement PDF}
     */
    downloadAgreement(applicationId: string, options: BearerRequestOptions) {
      return request({
        method: "GET",
        path: `${applicationPath(applicationId)}/download-agreement`,
        auth: bearer(options),
        response: { kind: "binary" },
      });
    },

    /**
     * Generates and stores a transaction security key for a merchant payment gateway.
     *
     * @remarks
     * Sends `POST /api/applications/gateway/{gatewayId}/transaction-security-key`. The key
     * authenticates direct payment transactions and initializes in-person Tap to Pay SDKs.
     * Requires an `accessToken` in `options`; the API does not document where it comes from.
     *
     * @param gatewayId - The ID of the merchant's payment gateway.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the gateway ID and its transaction security key.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#generate-transaction-security-key | Generate Transaction Security Key}
     */
    generateTransactionSecurityKey(gatewayId: string, options: BearerRequestOptions) {
      return request({
        method: "POST",
        path: `${gatewayPath(gatewayId)}/transaction-security-key`,
        auth: bearer(options),
        response: { kind: "envelope", schema: TransactionSecurityKeySchema },
      });
    },

    /**
     * Configures the Apple Pay domains of a merchant's NMI gateway.
     *
     * @remarks
     * Sends `POST /api/applications/gateway/{gatewayId}/apple-pay/domains`. Replaces the
     * existing domain list with the provided domains. Requires an `accessToken` in
     * `options`; the API does not document where it comes from.
     *
     * @param gatewayId - The ID of the merchant's payment gateway.
     * @param params - The domains to configure.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the domains now configured.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#configure-nmi-apple-pay-domains | Configure NMI Apple Pay domains}
     */
    configureApplePayDomains(
      gatewayId: string,
      params: ConfigureApplePayDomainsParams,
      options: BearerRequestOptions,
    ) {
      return request({
        method: "POST",
        path: `${gatewayPath(gatewayId)}/apple-pay/domains`,
        body: { json: { domains: params.domains } },
        auth: bearer(options),
        response: { kind: "envelope", schema: ApplePayDomainsSchema },
      });
    },

    /**
     * Retrieves the Apple Pay domains configured on a merchant's NMI gateway.
     *
     * @remarks
     * Sends `GET /api/applications/gateway/{gatewayId}/apple-pay/domains`. Requires an
     * `accessToken` in `options`; the API does not document where it comes from.
     *
     * @param gatewayId - The ID of the merchant's payment gateway.
     * @param options - Per-request options, including the required `accessToken`.
     * @returns Resolves to the configured domains.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#get-nmi-apple-pay-domains | Get NMI Apple Pay domains}
     */
    getApplePayDomains(gatewayId: string, options: BearerRequestOptions) {
      return request({
        method: "GET",
        path: `${gatewayPath(gatewayId)}/apple-pay/domains`,
        auth: bearer(options),
        response: { kind: "envelope", schema: ApplePayDomainsSchema },
      });
    },
  };
}
