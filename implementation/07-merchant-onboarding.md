# Phase 07 — Merchant Onboarding

**Scope:** tag `Merchant Onboarding` → namespace `yorbis.merchants`. Depends on phase 00. This is the largest phase.

## Endpoints

| SDK method | HTTP | Path | operationId | Shape | Auth | Doc |
|---|---|---|---|---|---|---|
| `create(params, options)` | POST | `/api/merchant/applications` | `createMerchantApplication` | envelope | HMAC | [Create Merchant Application](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#create-merchant-application) |
| `get(applicationId, options)` | GET | `/api/applications/{applicationId}` | `getApplicationDetails` | envelope | HMAC | [Retrieve Application Details](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#retrieve-application-details) |
| `uploadDocument(applicationId, params, options)` | POST | `/api/applications/{applicationId}/documents` | `uploadApplicationDocument` | envelope | HMAC | [Upload Application Document](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#upload-application-document) |
| `addInfo(applicationId, params, options)` | POST | `/api/applications/{applicationId}/info` | `addApplicationInfo` | envelope | HMAC + bearer | [Add Information to Application](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#add-information-to-application) |
| `getLegalConsentUrl(applicationId, options)` | GET | `/api/applications/{applicationId}/legal-consent` | `getLegalConsentUrl` | envelope | HMAC + bearer | [Retrieve Legal Consent URL](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#retrieve-legal-consent-url) |
| `submit(applicationId, options)` | POST | `/api/applications/{applicationId}/submit` | `submitMerchantApplication` | envelope | HMAC + bearer | [Submit Merchant Application](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#submit-merchant-application) |
| `downloadAgreement(applicationId, options)` | GET | `/api/applications/{applicationId}/download-agreement` | `downloadAgreementPdf` | binary | HMAC + bearer | [Download Agreement PDF](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#download-agreement-pdf) |
| `generateTransactionSecurityKey(gatewayId, options)` | POST | `/api/applications/gateway/{gatewayId}/transaction-security-key` | `generateTransactionSecurityKey` | envelope | HMAC + bearer | [Generate Transaction Security Key](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#generate-transaction-security-key) |
| `configureApplePayDomains(gatewayId, params, options)` | POST | `/api/applications/gateway/{gatewayId}/apple-pay/domains` | `configureApplePayDomains` | envelope | HMAC + bearer | [Configure NMI Apple Pay domains](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#configure-nmi-apple-pay-domains) |
| `getApplePayDomains(gatewayId, options)` | GET | `/api/applications/gateway/{gatewayId}/apple-pay/domains` | `getApplePayDomains` | envelope | HMAC + bearer | [Get NMI Apple Pay domains](https://dev.unified.yorbisapp.com/docs/api/merchant-onboarding#get-nmi-apple-pay-domains) |

- For **HMAC** methods, `options` is `RequestOptions` (`{ userGuid }`).
- For **HMAC + bearer** methods, `options` is `BearerRequestOptions` (`{ userGuid; accessToken }`). The type makes `accessToken` required for these methods.
- The paths do not share a prefix: `create` uses `/api/merchant/applications`, and the others use `/api/applications/…`. Copy them exactly.

## Schemas

The wire fields use a `fld_` prefix. Mapping rule: drop `fld_` or `col_`, then convert to camelCase. Examples:

| Wire | SDK |
|---|---|
| `fld_dba_name` | `dbaName` |
| `fld_federal_tax_id` | `federalTaxId` |
| `fld_individual_with_control_ssn` | `individualWithControlSsn` |
| `collections.col_owners` | `collections.owners` |
| `fld_owner_first_name` | `ownerFirstName` |
| `fld_dda_account_number` | `ddaAccountNumber` |

Write the mapping per field in the request mapper. Do not generate it at runtime from key strings, so that the TypeScript types stay exact. Write a `Record<keyof MerchantApplicationParams, string>` table, so that the type checker catches a missing field.

**`MerchantApplicationParams`** (from `MerchantApplicationRequest`):
- 48 `fld_*` fields plus `collections`. Copy them from the schema.
- Required: `dbaName`, `dbaAddress`, `dbaCity`, `dbaState`, `dbaPostalCode`, `dbaCountry`, `dbaPhoneNumber`, `dbaEmail`, `legalName`, `legalAddress`, `legalCity`, `legalState`, `legalPostalCode`, `legalCountry`, `federalTaxId`, `typeBusiness`.
- `collections`: `{ owners?: MerchantOwner[]; bankInfo?: MerchantBank[]; products?: MerchantProduct[] }`.

**Nested request types:**

| Type | Source | Required fields | Notes |
|---|---|---|---|
| `MerchantOwner` | `MerchantOwnerRecord` | all except `ownerMiddleName` and `ownerTitle` | 14 `fld_owner_*` fields |
| `MerchantBank` | `MerchantBankRecord` | all | `ddaAccountRoutingNumber`, `ddaNameOnAccount`, `ddaAccountNumber` |
| `MerchantProduct` | `MerchantProductRecord` | `productId` | also `productQuantity`, `productPricePerItem` |

**`MerchantApplication`** (from `MerchantApplicationData`). Used by `create`, `get`, and `submit`:

| Wire | SDK |
|---|---|
| `id` | `id` |
| `package_id` | `packageId` |
| `status` | `status` |
| `fields` | `fields`: `{ id, value }[]`. Pass through; `id` holds wire names such as `fld_dba_name`. |
| `collections` | `collections`: `Record<string, unknown>[]` (opaque) |
| `created_at` | `createdAt` |
| `updated_at` | `updatedAt` |

**`UploadDocumentParams`:**
- `type`: `"Void Check" | "Marketing Materials" | "3 Months of Statements" | "Driver License" | "SSN Card" | "Form SS4" | "Other"`.
- `file`: `Blob`. PNG, JPG, JPEG, or PDF; at most 9 MB.
- `idempotencyKey?`: `string`, 10–100 characters. Send it as the `Idempotency-Key` header.

**`uploadDocument` data:** `{ id, type, filename }`.

**`AddInfoParams`:** `{ note: string }`. Its data is opaque: `Record<string, unknown>`.

**`getLegalConsentUrl` data:** `{ url: string }`.

**`downloadAgreement`** returns `ArrayBuffer`, the PDF bytes.

**`generateTransactionSecurityKey` data:** `{ gatewayId, transactionSecurityKey }`.

**`ConfigureApplePayDomainsParams`:** `{ domains: string[] }`. The data of both Apple Pay methods is `{ domains: string[] }`.

## Special cases

- **Multipart.** Build the `FormData` with the fields `type` and `file`, and send it with `body: { form }`. The transport signs the serialized bytes (an unverified assumption; see README). Do not set `Content-Type` by hand.
- **Binary.** `downloadAgreement` uses `response: { kind: "binary" }`. Error responses still parse as JSON errors.
- **No inline examples.** No response in this tag has an example. Build each fixture from the property `example` values, e.g. `id: "app_b5e16f2e4bd1fb80"`, `package_id: "pkg_merrick_tsys"`, `status: "draft"`. Wrap it in `{ success: true, code: "SUCCESS", message, data, status: 200 }`.

## Tests (test subagent)

- `create`:
  - Send a params object with every required field plus one owner, one bank, and one product.
  - Assert that the captured wire body uses the `fld_*` / `col_*` names. This is the main test of the mapping table.
  - Assert the parsed `MerchantApplication` (`packageId`, `createdAt`).
- `get` and `submit`: assert the path param and the parsed application.
- `uploadDocument`:
  - Pass a `new Blob(["%PDF-1.4"], { type: "application/pdf" })`.
  - In the resolver, read `await request.formData()` and assert `type` and that the file is present.
  - Assert that the `Idempotency-Key` header is sent when it is set and absent when it is not.
- `addInfo`:
  - Assert that `Authorization: Bearer <token>` is sent next to the HMAC headers.
  - Assert the body `{ note }`.
- `getLegalConsentUrl`: assert `url`.
- `downloadAgreement`: return `HttpResponse.arrayBuffer(bytes, { headers: { "Content-Type": "application/pdf" } })`. Assert that the returned bytes are equal.
- `generateTransactionSecurityKey`: assert the `gatewayId` path param and the parsed key.
- `configureApplePayDomains` and `getApplePayDomains`: assert the request body `domains` and the parsed `domains`.

## Docs (tsdoc subagent)

- Document every method and type.
- Document every one of the ~48 application properties and 14 owner properties. Use the schema descriptions, and say which wire field each one maps to (e.g. "Sent as `fld_dba_name`.") so that support conversations with Yorbis stay traceable.
- Bearer methods: in `@remarks`, state that an `accessToken` is required and that the API does not document where it comes from.
- `uploadDocument`: state the accepted file types and the 9 MB limit.

## Done when

- `yorbis.merchants` methods are implemented, and every public type is exported from the tag's `<tag>.ts`. No file outside this phase's ownership (see README) is changed.
- `pnpm test --run` and `pnpm typecheck` pass.

## Findings

The implementer of this phase writes here, and only here. Do not write findings to the README or to another phase file. Leave a subsection empty when there is nothing to record.

### Core gaps

Capabilities that `core/` lacks for this phase. Each entry stops the phase until phase 00 is fixed on main.

### Shared-helper candidates

Local helpers in this phase that look shared with other tags. Phase 09 reads this list.

- `renameKeys(value, table)` in `merchants.schemas.ts`: renames camelCase keys to wire keys from a `Record<keyof T, string>` table and drops `undefined` values. Any tag with a request mapper can use it.
- `applicationPath` / `gatewayPath` / `bearer` closures in `merchants.ts`: build an `encodeURIComponent`-escaped path and the `{ kind: "hmac", userGuid, accessToken }` auth object. Other bearer tags (payments) likely repeat the `bearer` mapping.

### Assumptions and API notes

Doc gaps, schema contradictions, and unverified behavior found in this phase. Phase 10 reads this list.

- `MerchantApplicationData`, `MerchantDocumentUploadData`, `MerchantConsentData`, the `fields[]` items and the Apple Pay `data` declare no `required` properties. Per the README rule (a response field is required only when the schema lists it under `required`), every response field of these is typed `T | null` (phase 09), so callers must check for `null` (e.g. `application.id`). Only `TransactionSecurityKeyData` declares required fields (`gatewayId`, `transactionSecurityKey`). No response schema in this tag declares an enum.
- No `ApiResponse*` envelope in this tag lists `data` under `required`. `core/envelope.ts` passes `data` to the method's schema as-is, so a success response without `data` fails with a `parse` error instead of resolving to `undefined`. Decision (option A): this is a recorded exception to the required-fields rule (README, Decisions). A success envelope without `data` stays a `parse` error, and `core/envelope.ts` does not change.
- `MerchantApplicationData.fields[].value` is typed `string` in the schema, although some request fields are numbers (`fld_years_in_business`, `fld_monthly_volume`, …). If the API echoes them as JSON numbers, parsing fails with a `parse` error. Unverified.
- `MerchantApplicationData.status` is a free `string` in the schema, not an enum. Operation descriptions mention `draft`, `submitted` and `underwriter_requested_information`. The SDK keeps `string`.
- `uploadDocument` has no `security` override in the schema, so it uses HMAC only, unlike the other `/api/applications/{id}/…` writes (`info`, `submit`), which need a bearer token. This looks inconsistent, but the SDK follows the schema.
- The "No inline examples" note in this phase file is wrong for one operation: `ApiResponseMerchantApplicationInfo.data` (`addInfo`) has an `example` (`{ applicationId, note }`), and `applicationInfoResponse` copies it. The other responses have no example, so their fixtures come from per-property `example` values. The `fields` and `collections` entries of `merchantApplicationResponse` are invented, because the schema gives no example for them; in particular, the `col_owners` nesting inside the `collections` array is a guess at the response shape.
- `addInfo` data is declared as an untyped `object` ("Raw processor response confirmation"), so the SDK returns it as `Record<string, unknown>` without renaming keys.
- `downloadAgreement` declares both `application/octet-stream` and `application/pdf` responses. The SDK returns the bytes as `ArrayBuffer` for either.
- Path params are escaped with `encodeURIComponent`, and the escaped path is what is signed.
