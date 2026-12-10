# Phase 05 — Unified Onboarding

**Scope:** tag `Unified Onboarding` → namespace `yorbis.onboarding`. Depends on phase 00.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Doc |
|---|---|---|---|---|---|
| `initialize(params, options)` | POST | `/api/v1/unified/onboarding/init` | `initializeOnboarding` | envelope | [Initialize External Onboarding](https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#initialize-external-onboarding) |
| `getKycStatus(params, options)` | POST | `/api/v1/unified/onboarding/kyc/status` | `getKycStatus` | envelope | [Get KYC Status](https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#get-kyc-status) |
| `updateKycDocument(params, options)` | POST | `/api/v1/unified/onboarding/kyc/documents/update` | `updateKycDocument` | envelope | [Update KYC Document](https://dev.unified.yorbisapp.com/docs/api/unified-onboarding#update-kyc-document) |

## Schemas

All wire names in this tag are already camelCase, so the request mappers are the identity. The work in this phase is the type surface, which is large.

**`InitializeOnboardingParams`** is a discriminated union on `onboardingType` (the schema uses `oneOf` with a discriminator):
- `{ onboardingType: "INDIVIDUAL"; user: OnboardingUserProfile }`
- `{ onboardingType: "BUSINESS"; user: OnboardingUserProfile; business: OnboardingBusinessProfile }`

**Nested request types.** Copy the required and optional fields exactly from the schema:

| Type | Required fields |
|---|---|
| `OnboardingUserProfile` | `firstName`, `lastName`, `email`, `phone`, `dateOfBirth`, `nationality`, `address` |
| `OnboardingAddress` | `addressLine1`, `city`, `stateProvinceRegion`, `postalCode`, `country` |
| `OnboardingBusinessProfile` | `businessName`, `businessType`, `registrationNumber`, `registrationCountry`, `registeredAddress` |
| `OnboardingSourceOfFunds` | (none) |
| `UltimateBeneficialOwner` | `firstName`, `lastName`, `email` |
| `OnboardingBusinessDocuments` | (none) |
| `BusinessDocumentGroup` | `groupType`, `documents` |
| `KycDocument` | `category`, `type`, `subType`, `issuedCountry`, `file`, `fileExtension` |

`OnboardingBusinessDocuments` has four groups: `legalPresence`, `ownershipStructure`, `companyDetails`, and `controlStructure`. Each group is a `BusinessDocumentGroup`.

**`initialize` data:** `requestId`, `provider`, `onboardingType`, `localUserGuid`, `localCompanyGuid`, `status`, `signedAgreementId`, `providerUserId`, `kycRail`, `kycStatus`, `kycMessage`. All are strings.

**`GetKycStatusParams`:** `{ userGuid: string }`. This is the body field. It is separate from the `userGuid` header option.

**`getKycStatus` data:**
- `requestId`, `providerUserId`, `kycRail`, `kycStatus`, `kycMessage`.
- `nextAction`, `reviewAnswer`, `reviewRejectType`, `reviewComment`: each `string | null`.
- `rejectReasons`: `string[]`.
- `personalInfo`, `identity`, `proofOfAddress`, `questionnaire`: each `Record<string, unknown> | null`.

**`UpdateKycDocumentParams`:**
- Required: `userGuid`, `hifiDocumentId`, `file`, `fileExtension`.
- Optional: `issuedCountry`, `issuedDate`, `expiryDate`, `number`, `description`, `uboId`.

**`updateKycDocument` data:** `hifiDocumentId`, `hifiFileId`, `documentUpdated: boolean`, `submitKycStatus`, `submitKycMessage`, `nextAction`, `message`.

## Special cases

- `KycDocument.file` and `UpdateKycDocumentParams.file` are strings in JSON (read the schema description for URL vs base64). The SDK passes them through and does not upload files here.
- The body `userGuid` and the header `userGuid` can differ. Keep them as separate params. Do not copy one into the other.
- Do not add `.check()` refinements for the request types. The types are enough, and the API validates the values.

## Tests (test subagent)

- `initialize`:
  - Write one INDIVIDUAL test and one BUSINESS test.
  - Assert that the request body is sent unchanged, nested `address` and `ultimateBeneficialOwners` included.
  - Assert the parsed data from the example envelope.
- `getKycStatus`:
  - Use the example envelope (`kycStatus: "APPROVED"`, `rejectReasons: []`).
  - Assert that the nullable fields parse as `null`.
  - Assert that the body `userGuid` and the `X-User-Guid` header are sent independently.
- `updateKycDocument`: use the example envelope. Assert `documentUpdated` and `nextAction`.

## Docs (tsdoc subagent)

Document every method and every type, including every nested property (this is the largest type surface). Use the schema `description` values as the source text. The `initialize` docs MUST say to store `localUserGuid` for later KYC calls (see `/docs/onboarding/overview`).

## Done when

- `yorbis.onboarding` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- The three response `data` schemas declare no `required` fields, so every response field is optional (README rule: a response field is required only when the schema lists it under `required`). This overrides the field lists above, which read as required. Phase 09: every such field is typed `T | null`; an absent key parses to `null`.
- The `getKycStatus` example envelope omits `personalInfo`, `identity`, `proofOfAddress`, and `questionnaire`.
- `KycDocument.file` is "Base64-encoded file content or file URL". `UpdateKycDocumentRequest.file` is "Base64-encoded file content", but its example is a `data:` URL (`data:image/png;base64,...`). The SDK passes both through unchanged.
- The `initialize` example response has `onboardingType: "INDIVIDUAL"` and a non-empty `localCompanyGuid`. The docs do not say whether `localCompanyGuid` is present for INDIVIDUAL onboarding. The SDK types it as optional.
- `KycDocument.category` casing differs between examples (`"identity"` in the INDIVIDUAL example, `"IDENTITY"` in the BUSINESS example). The SDK types it as `string`.
- `UpdateKycDocumentRequest.fileExtension` has `maxLength: 10`. The SDK does not check it (no `.check()` refinements, per this phase file).
- The `initialize` description says to retry with the same `X-Request-Id` when only the acceptance step fails. Resolved: `RequestOptions.requestId` is sent as `X-Request-Id`, and every HMAC result (success or failure) carries the sent ID as `result.requestId`, so the caller can retry `initialize` with the same ID. `result.value.requestId` is the separate `data.requestId` field the API reports.
