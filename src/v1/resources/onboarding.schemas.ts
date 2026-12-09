import * as z from "zod/mini";
import type { KycDocumentUpdate, KycStatus, OnboardingInitialization } from "./onboarding.js";

export const OnboardingInitializationSchema: z.ZodMiniType<OnboardingInitialization> = z.object({
  requestId: z.optional(z.string()),
  provider: z.optional(z.string()),
  onboardingType: z.optional(z.string()),
  localUserGuid: z.optional(z.string()),
  localCompanyGuid: z.optional(z.string()),
  status: z.optional(z.string()),
  signedAgreementId: z.optional(z.string()),
  providerUserId: z.optional(z.string()),
  kycRail: z.optional(z.string()),
  kycStatus: z.optional(z.string()),
  kycMessage: z.optional(z.string()),
});

const VerificationDetail = z.optional(z.nullable(z.record(z.string(), z.unknown())));

export const KycStatusSchema: z.ZodMiniType<KycStatus> = z.object({
  requestId: z.optional(z.string()),
  providerUserId: z.optional(z.string()),
  kycRail: z.optional(z.string()),
  kycStatus: z.optional(z.string()),
  kycMessage: z.optional(z.string()),
  nextAction: z.optional(z.nullable(z.string())),
  reviewAnswer: z.optional(z.nullable(z.string())),
  reviewRejectType: z.optional(z.nullable(z.string())),
  rejectReasons: z.optional(z.array(z.string())),
  reviewComment: z.optional(z.nullable(z.string())),
  personalInfo: VerificationDetail,
  identity: VerificationDetail,
  proofOfAddress: VerificationDetail,
  questionnaire: VerificationDetail,
});

export const KycDocumentUpdateSchema: z.ZodMiniType<KycDocumentUpdate> = z.object({
  hifiDocumentId: z.optional(z.string()),
  hifiFileId: z.optional(z.string()),
  documentUpdated: z.optional(z.boolean()),
  submitKycStatus: z.optional(z.string()),
  submitKycMessage: z.optional(z.string()),
  nextAction: z.optional(z.string()),
  message: z.optional(z.string()),
});
