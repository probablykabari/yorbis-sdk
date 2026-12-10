import * as z from "zod/mini";
import { orNull, UnknownRecord } from "../core/schemas.js";
import type { KycDocumentUpdate, KycStatus, OnboardingInitialization } from "./onboarding.js";

export const OnboardingInitializationSchema: z.ZodMiniType<OnboardingInitialization> = z.object({
  requestId: orNull(z.string()),
  provider: orNull(z.string()),
  onboardingType: orNull(z.string()),
  localUserGuid: orNull(z.string()),
  localCompanyGuid: orNull(z.string()),
  status: orNull(z.string()),
  signedAgreementId: orNull(z.string()),
  providerUserId: orNull(z.string()),
  kycRail: orNull(z.string()),
  kycStatus: orNull(z.string()),
  kycMessage: orNull(z.string()),
});

const VerificationDetail = orNull(UnknownRecord);

export const KycStatusSchema: z.ZodMiniType<KycStatus> = z.object({
  requestId: orNull(z.string()),
  providerUserId: orNull(z.string()),
  kycRail: orNull(z.string()),
  kycStatus: orNull(z.string()),
  kycMessage: orNull(z.string()),
  nextAction: orNull(z.string()),
  reviewAnswer: orNull(z.string()),
  reviewRejectType: orNull(z.string()),
  rejectReasons: orNull(z.array(z.string())),
  reviewComment: orNull(z.string()),
  personalInfo: VerificationDetail,
  identity: VerificationDetail,
  proofOfAddress: VerificationDetail,
  questionnaire: VerificationDetail,
});

export const KycDocumentUpdateSchema: z.ZodMiniType<KycDocumentUpdate> = z.object({
  hifiDocumentId: orNull(z.string()),
  hifiFileId: orNull(z.string()),
  documentUpdated: orNull(z.boolean()),
  submitKycStatus: orNull(z.string()),
  submitKycMessage: orNull(z.string()),
  nextAction: orNull(z.string()),
  message: orNull(z.string()),
});
