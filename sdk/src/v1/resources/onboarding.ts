import type { createYorbis } from "../client.js";
import type { YorbisError } from "../core/errors.js";
import type { RequestResult } from "../core/result.js";
import type { RequestOptions, Transport } from "../core/transport.js";
import { KycDocumentUpdateSchema, KycStatusSchema, OnboardingInitializationSchema } from "./onboarding.schemas.js";

/**
 * A postal address, used for users, businesses and beneficial owners.
 *
 * @public
 */
export type OnboardingAddress = {
  /** Street address line 1. */
  addressLine1: string;
  /** Street address line 2. */
  addressLine2?: string;
  /** City name. */
  city: string;
  /** State, province, or region. */
  stateProvinceRegion: string;
  /** Postal or ZIP code. */
  postalCode: string;
  /** ISO country code. */
  country: string;
};

/**
 * A KYC document submitted during onboarding, for a user, a beneficial owner or a business document group.
 *
 * @remarks
 * The SDK does not upload files. `file` is sent to the API unchanged.
 *
 * @public
 */
export type KycDocument = {
  /** Document category. The API examples use both `"identity"` and `"IDENTITY"`; the SDK sends the value unchanged. */
  category: string;
  /** Document type. */
  type: string;
  /** Document sub-type. */
  subType: string;
  /** Country that issued the document. */
  issuedCountry: string;
  /** Date the document was issued. */
  issuedDate?: string;
  /** Document expiry date. */
  expiryDate?: string;
  /** Document number. */
  number?: string;
  /** Optional description. */
  description?: string;
  /** Base64-encoded file content or file URL. Passed through unchanged. */
  file: string;
  /** File extension, for example `pdf`, `png` or `jpg`. At most 10 characters; the SDK does not check the length. */
  fileExtension: string;
  /** Ultimate Beneficial Owner ID, for business onboarding. */
  uboId?: string;
};

/**
 * The person being onboarded, or the contact person for a business onboarding.
 *
 * @public
 */
export type OnboardingUserProfile = {
  /** The user's first name. */
  firstName: string;
  /** The user's last name. */
  lastName: string;
  /** The user's email address. */
  email: string;
  /** Phone number with country code. */
  phone: string;
  /** Date of birth in `YYYY-MM-DD` format. */
  dateOfBirth: string;
  /** ISO country code of nationality. */
  nationality: string;
  /** Tax ID, for example an SSN for US residents. */
  taxIdentificationNumber?: string;
  /** Type of government-issued ID, for example `PASSPORT` or `DRIVERS_LICENSE`. */
  govIdType?: string;
  /** URL of the front image of the government ID. */
  govIdFrontUrl?: string;
  /** URL of the back image of the government ID. */
  govIdBackUrl?: string;
  /** Government ID number. */
  govIdNumber?: string;
  /** Country that issued the government ID. */
  govIdCountry?: string;
  /** URL of a selfie holding the government ID. */
  govIdHandHoldUrl?: string;
  /** Type of proof of address document, for example `UTILITY_BILL` or `BANK_STATEMENT`. */
  proofOfAddressType?: string;
  /** URL of the proof of address document. */
  proofOfAddressUrl?: string;
  /** Additional KYC documents. */
  documents?: KycDocument[];
  /** The user's address. */
  address: OnboardingAddress;
  /** Parent company ID, for business onboarding. */
  parentCompanyId?: number;
};

/**
 * Declared source of funds and expected activity for a business.
 *
 * @public
 */
export type OnboardingSourceOfFunds = {
  /** Primary source of company funds. */
  sourceOfFunds?: string;
  /** Primary business purpose for using the platform. */
  primaryPurpose?: string;
  /** Whether the business transmits customer funds. */
  transmitsCustomerFunds?: boolean;
  /** Whether the business conducts money services. */
  conductsMoneyServices?: boolean;
  /** List of high-risk activities. */
  highRiskActivities?: string[];
  /** Estimated annual revenue bracket in USD. */
  estimatedAnnualRevenueUsd?: string;
  /** Expected monthly payment volume in USD. */
  expectedMonthlyPaymentsUsd?: number;
  /** Description of customer funds handling. */
  customerFundsDescription?: string;
};

/**
 * An ultimate beneficial owner or control person of a business.
 *
 * @public
 */
export type UltimateBeneficialOwner = {
  /** Roles held by the beneficial owner. */
  roles?: string[];
  /** Title within the organization. */
  businessTitle?: string;
  /** First name of the beneficial owner. */
  firstName: string;
  /** Last name of the beneficial owner. */
  lastName: string;
  /** Email address. */
  email: string;
  /** Phone number with country code. */
  phone?: string;
  /** Date of birth in `YYYY-MM-DD` format. */
  dateOfBirth?: string;
  /** ISO country code of nationality. */
  nationality?: string;
  /** Whether the person is an authorized signer. */
  isSigner?: boolean;
  /** Whether the person exercises control over the entity. */
  hasControl?: boolean;
  /** Tax Identification Number. */
  taxIdentificationNumber?: string;
  /** Ownership percentage share. */
  shareProportion?: number;
  /** Date the relationship was established, in `YYYY-MM-DD` format. */
  relationshipEstablishedAt?: string;
  /** The beneficial owner's address. */
  address?: OnboardingAddress;
  /** Verification documents for the beneficial owner. */
  documents?: KycDocument[];
};

/**
 * A group of related business documents.
 *
 * @public
 */
export type BusinessDocumentGroup = {
  /** Type of document group. */
  groupType: string;
  /** Documents within the group. */
  documents: KycDocument[];
};

/**
 * Business documents, grouped by purpose.
 *
 * @public
 */
export type OnboardingBusinessDocuments = {
  /** Documents proving the business's legal presence. */
  legalPresence?: BusinessDocumentGroup;
  /** Documents describing the ownership structure. */
  ownershipStructure?: BusinessDocumentGroup;
  /** Documents with company details. */
  companyDetails?: BusinessDocumentGroup;
  /** Documents describing the control structure. */
  controlStructure?: BusinessDocumentGroup;
};

/**
 * The business being onboarded, used when `onboardingType` is `"BUSINESS"`.
 *
 * @public
 */
export type OnboardingBusinessProfile = {
  /** Legal business name. */
  businessName: string;
  /** Type of business entity, for example `limited_liability_company`. */
  businessType: string;
  /** Company registration or incorporation number. */
  registrationNumber: string;
  /** Country of business registration. */
  registrationCountry: string;
  /** Date of business registration in `YYYY-MM-DD` format. */
  businessRegistrationDate?: string;
  /** Description of business activity. */
  businessDescription?: string;
  /** Industry code or classification. */
  businessIndustry?: string;
  /** Company website URL. */
  website?: string;
  /** Tax Identification Number, such as an EIN or VAT number. */
  taxIdentificationNumber?: string;
  /** Type of Tax ID, for example `EIN`. */
  taxIdentificationNumberType?: string;
  /** Country of incorporation. */
  incorporationCountry?: string;
  /** State or region of incorporation. */
  incorporationState?: string;
  /** Date of incorporation in `YYYY-MM-DD` format. */
  incorporationDate?: string;
  /** Business contact email. */
  email?: string;
  /** Business contact phone number. */
  phone?: string;
  /** The business's registered address. */
  registeredAddress: OnboardingAddress;
  /** The business's operating address. */
  operatingAddress?: OnboardingAddress;
  /** The business's postal address. */
  postalAddress?: OnboardingAddress;
  /** Declared source of funds and expected activity. */
  sourceOfFunds?: OnboardingSourceOfFunds;
  /** List of ultimate beneficial owners and control persons. */
  ultimateBeneficialOwners?: UltimateBeneficialOwner[];
  /** Business documents, grouped by purpose. */
  businessDocuments?: OnboardingBusinessDocuments;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.onboarding.initialize`.
 *
 * @remarks
 * - `onboardingType: "INDIVIDUAL"` onboards a single user. `user` is the
 *   {@link OnboardingUserProfile} of the person being onboarded.
 * - `onboardingType: "BUSINESS"` onboards a business entity. `user` is the
 *   {@link OnboardingUserProfile} of the contact person and `business` is the
 *   {@link OnboardingBusinessProfile} of the business being onboarded.
 *
 * @public
 */
export type InitializeOnboardingParams =
  | {
      /** Type of onboarding for individual users. */
      onboardingType: "INDIVIDUAL";
      /** Profile of the person being onboarded. */
      user: OnboardingUserProfile;
    }
  | {
      /** Type of onboarding for business entities. */
      onboardingType: "BUSINESS";
      /** Profile of the business's contact person. */
      user: OnboardingUserProfile;
      /** Profile of the business being onboarded. */
      business: OnboardingBusinessProfile;
    };

/**
 * The result of a successful onboarding initialization.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type OnboardingInitialization = {
  /**
   * The request identifier the API reports in the response body. `null` when the API omits it.
   * To retry the call, use `result.requestId` instead: the `X-Request-Id` the SDK sent.
   */
  requestId: string | null;
  /** Onboarding provider used, for example `HIFI`. `null` when the API omits it. */
  provider: string | null;
  /** Type of onboarding, `INDIVIDUAL` or `BUSINESS`. `null` when the API omits it. */
  onboardingType: string | null;
  /** Yorbis-local user GUID. Store it and pass it as `userGuid` to later KYC calls. `null` when the API omits it. */
  localUserGuid: string | null;
  /** Yorbis-local company GUID. `null` when the API omits it. The Yorbis docs do not say whether it is set for `INDIVIDUAL` onboarding. */
  localCompanyGuid: string | null;
  /** Current onboarding status. `null` when the API omits it. */
  status: string | null;
  /** ID of the signed Terms of Service agreement. `null` when the API omits it. */
  signedAgreementId: string | null;
  /** User ID on the provider's system. `null` when the API omits it. */
  providerUserId: string | null;
  /** KYC provider rail used. `null` when the API omits it. */
  kycRail: string | null;
  /** Current KYC status. `null` when the API omits it. */
  kycStatus: string | null;
  /** Human-readable KYC status message. `null` when the API omits it. */
  kycMessage: string | null;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.onboarding.getKycStatus`.
 *
 * @public
 */
export type GetKycStatusParams = {
  /** The Yorbis user GUID to check KYC status for. */
  userGuid: string;
};

/**
 * The live KYC status of a user.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type KycStatus = {
  /** The request identifier the API reports. `null` when the API omits it. */
  requestId: string | null;
  /** User ID on the provider's system. `null` when the API omits it. */
  providerUserId: string | null;
  /** KYC provider rail. `null` when the API omits it. */
  kycRail: string | null;
  /** Current KYC status, for example `PENDING`, `APPROVED`, `INCOMPLETE`, `RFI_PENDING` or `REJECTED`. `null` when the API omits it. */
  kycStatus: string | null;
  /** Human-readable KYC status message. `null` when the API omits it. */
  kycMessage: string | null;
  /** Action to take when the status is `INCOMPLETE` or `RFI_PENDING`, for example `UPDATE_DOCUMENT` or `RESUBMIT`. `null` when the API omits it. */
  nextAction: string | null;
  /** Review outcome, for example `GREEN` or `RED`. `null` when the API omits it. */
  reviewAnswer: string | null;
  /** Type of rejection, if applicable. `null` when the API omits it. */
  reviewRejectType: string | null;
  /** List of rejection reasons. `null` when the API omits it. */
  rejectReasons: string[] | null;
  /** Reviewer comment. `null` when the API omits it. */
  reviewComment: string | null;
  /** Personal information verification status. An opaque provider object; `null` when the API omits it. */
  personalInfo: Record<string, unknown> | null;
  /** Identity verification status. An opaque provider object; `null` when the API omits it. */
  identity: Record<string, unknown> | null;
  /** Proof of address verification status. An opaque provider object; `null` when the API omits it. */
  proofOfAddress: Record<string, unknown> | null;
  /** Questionnaire completion status. An opaque provider object; `null` when the API omits it. */
  questionnaire: Record<string, unknown> | null;
};

/**
 * Parameters for {@link createYorbis | yorbis}`.onboarding.updateKycDocument`.
 *
 * @remarks
 * The SDK does not upload files. `file` is sent to the API unchanged.
 *
 * @public
 */
export type UpdateKycDocumentParams = {
  /** The Yorbis user GUID whose document is updated. */
  userGuid: string;
  /** The HiFi document ID to update. */
  hifiDocumentId: string;
  /** Base64-encoded file content, either raw or as a `data:` URL such as `data:image/png;base64,...`. Passed through unchanged. */
  file: string;
  /** File extension, for example `pdf`, `png` or `jpg`. At most 10 characters; the SDK does not check the length. */
  fileExtension: string;
  /** Country that issued the document. */
  issuedCountry?: string;
  /** Date the document was issued. */
  issuedDate?: string;
  /** Document expiry date. */
  expiryDate?: string;
  /** Document number. */
  number?: string;
  /** Optional description for the document. */
  description?: string;
  /** Ultimate Beneficial Owner ID, for business onboarding. */
  uboId?: string;
};

/**
 * The result of a successful KYC document update.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type KycDocumentUpdate = {
  /** The HiFi document ID. `null` when the API omits it. */
  hifiDocumentId: string | null;
  /** The HiFi file ID for the uploaded file. `null` when the API omits it. */
  hifiFileId: string | null;
  /** Whether the document was successfully updated. `null` when the API omits it. */
  documentUpdated: boolean | null;
  /** KYC submission status after the document update. `null` when the API omits it. */
  submitKycStatus: string | null;
  /** Human-readable KYC submission message. `null` when the API omits it. */
  submitKycMessage: string | null;
  /** Next action to take, for example `AWAIT_REVIEW`. `null` when the API omits it. */
  nextAction: string | null;
  /** Summary message. `null` when the API omits it. */
  message: string | null;
};

export function onboarding(request: Transport) {
  return {
    /**
     * Initializes onboarding for an individual or a business.
     *
     * @remarks
     * Creates a local Yorbis user and company, generates the HiFi Terms of
     * Service link, and completes the HiFi acceptance step. Store
     * `localUserGuid` from the result and pass it as `userGuid` in later KYC
     * calls such as `getKycStatus` and `updateKycDocument`. When only the HiFi
     * acceptance step fails, retry with the same `options.requestId` to resume
     * the flow; the result carries the `requestId` that was sent, also on
     * failure. Use `result.requestId` for the retry, not `result.value.requestId`. Never throws for API, network or parse failures.
     *
     * @param params - The onboarding type and the user, and for a business the business profile.
     * @param options - Per-request options, including the `userGuid` sent as the `X-User-Guid` header and an optional `requestId` sent as `X-Request-Id`. A UUID is generated when `requestId` is not set.
     * @returns Resolves to a {@link RequestResult} holding the {@link OnboardingInitialization}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#initialize-external-onboarding | Initialize External Onboarding}
     * @see {@link https://dev.unified.yorbisapp.com/docs/onboarding/overview | Onboarding overview}
     */
    initialize: (params: InitializeOnboardingParams, options: RequestOptions) =>
      request({
        method: "POST",
        path: "/api/v1/unified/onboarding/init",
        body: { json: params },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: OnboardingInitializationSchema },
      }),

    /**
     * Gets the live KYC status of a user.
     *
     * @remarks
     * Persists the updated `kycStatus` and `complianceStatus` on the Yorbis
     * side. When the status is `INCOMPLETE` or `RFI_PENDING`, use `nextAction`
     * in the result to decide what to do. The body `params.userGuid` is the
     * user whose KYC is checked and is separate from `options.userGuid`, which
     * is sent as the `X-User-Guid` header. The SDK does not copy one into the
     * other. Never throws for API, network or parse failures.
     *
     * @param params - The user whose KYC status is checked.
     * @param options - Per-request options, including the `userGuid` sent as the `X-User-Guid` header and an optional `requestId` sent as `X-Request-Id`. A UUID is generated when `requestId` is not set.
     * @returns Resolves to a {@link RequestResult} holding the {@link KycStatus}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#get-kyc-status | Get KYC Status}
     */
    getKycStatus: (params: GetKycStatusParams, options: RequestOptions) =>
      request({
        method: "POST",
        path: "/api/v1/unified/onboarding/kyc/status",
        body: { json: params },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: KycStatusSchema },
      }),

    /**
     * Replaces an existing KYC document and resubmits KYC.
     *
     * @remarks
     * Uploads the document to S3 and to HiFi, updates the existing HiFi KYC
     * document, and submits KYC. If the update succeeded earlier but the
     * submit failed, later calls retry the submit only, so the call is
     * idempotent. The SDK does not upload files; `params.file` is sent
     * unchanged. The body `params.userGuid` is the user whose document is
     * updated and is separate from `options.userGuid`, which is sent as the
     * `X-User-Guid` header. The SDK does not copy one into the other. Never
     * throws for API, network or parse failures.
     *
     * @param params - The document to update, its Base64-encoded content and metadata.
     * @param options - Per-request options, including the `userGuid` sent as the `X-User-Guid` header and an optional `requestId` sent as `X-Request-Id`. A UUID is generated when `requestId` is not set.
     * @returns Resolves to a {@link RequestResult} holding the {@link KycDocumentUpdate}, or a {@link YorbisError}.
     * @see {@link https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#update-kyc-document | Update KYC Document}
     */
    updateKycDocument: (params: UpdateKycDocumentParams, options: RequestOptions) =>
      request({
        method: "POST",
        path: "/api/v1/unified/onboarding/kyc/documents/update",
        body: { json: params },
        auth: { kind: "hmac", ...options },
        response: { kind: "envelope", schema: KycDocumentUpdateSchema },
      }),
  };
}
