# Phase 10 — Release readiness

**Scope:** final package checks. This phase adds no new endpoints. Depends on phases 00–09.

## Entry point

`src/v1/index.ts` MUST export:
- `createYorbis`, `Yorbis`, `YorbisConfig`, `RequestOptions`, `BearerRequestOptions`
- `Result`, `RequestResult`, `YorbisError`
- every public params type and result type from phases 01–08

Nothing from `core/transport.ts`, `core/signer.ts`, or `core/envelope.ts` is public. Only the types listed above are exported.

## Build

- `pnpm build` (`tsc -p tsconfig.build.json`) MUST emit `dist/v1/index.js` and `dist/v1/index.d.ts`.
- Check that the `exports["./v1"]` paths in `package.json` point at those files.
- Check that `dist/` contains no test files or test helpers.

## Coverage check

Tick each row when the method exists, has a test, and has an `@see` doc link.

| # | operationId | SDK method | Done |
|---|---|---|---|
| 1 | createBeneficiary | `beneficiaries.create` | [x] |
| 2 | listBeneficiaries | `beneficiaries.list` | [x] |
| 3 | getSupportedCurrencyPairs | `beneficiaries.listCurrencyPairs` | [x] |
| 4 | getWalletBalance | `transactions.getWalletBalance` | [x] |
| 5 | prepareTransaction | `transactions.prepare` | [x] |
| 6 | submitTransaction | `transactions.submit` | [x] |
| 7 | acceptOfframpQuote | `transactions.acceptOfframpQuote` | [x] |
| 8 | listTransactions | `transactions.list` | [x] |
| 9 | createVirtualAccount | `virtualAccounts.create` | [x] |
| 10 | listVirtualAccounts | `virtualAccounts.list` | [x] |
| 11 | listOnramps | `virtualAccounts.listOnramps` | [x] |
| 12 | createPaymentIntent | `cardPayments.createIntent` | [x] |
| 13 | listPaymentIntents | `cardPayments.listIntents` | [x] |
| 14 | getPaymentIntent | `cardPayments.getIntent` | [x] |
| 15 | getPaymentMethod | `cardPayments.getPaymentMethod` | [x] |
| 16 | initializeOnboarding | `onboarding.initialize` | [x] |
| 17 | getKycStatus | `onboarding.getKycStatus` | [x] |
| 18 | updateKycDocument | `onboarding.updateKycDocument` | [x] |
| 19 | registerWebhook | `webhooks.register` | [x] |
| 20 | createMerchantApplication | `merchants.create` | [x] |
| 21 | getApplicationDetails | `merchants.get` | [x] |
| 22 | uploadApplicationDocument | `merchants.uploadDocument` | [x] |
| 23 | addApplicationInfo | `merchants.addInfo` | [x] |
| 24 | getLegalConsentUrl | `merchants.getLegalConsentUrl` | [x] |
| 25 | submitMerchantApplication | `merchants.submit` | [x] |
| 26 | downloadAgreementPdf | `merchants.downloadAgreement` | [x] |
| 27 | generateTransactionSecurityKey | `merchants.generateTransactionSecurityKey` | [x] |
| 28 | configureApplePayDomains | `merchants.configureApplePayDomains` | [x] |
| 29 | getApplePayDomains | `merchants.getApplePayDomains` | [x] |
| 30 | processMerchantPayment | `payments.process` | [x] |
| 31 | getMerchantPaymentDetails | `payments.get` | [x] |
| 32 | getTransactionReport | `payments.transactionReport` | [x] |
| 33 | getBillingReport | `payments.billingReport` | [x] |
| 34 | getCommissionReport | `payments.commissionReport` | [x] |
| 35 | voidMerchantPayment | `payments.void` | [x] |
| 36 | refundMerchantPayment | `payments.refund` | [x] |

## Final docs pass (tsdoc subagent)

Run one tsdoc subagent (`general-purpose`, `model: "sonnet"`) over all of `src/v1`, using the checklist at the end of `.agents/skills/tsdoc/SKILL.md`. The subagent checks:
- that every public export has exactly one release tag (`@public`);
- that no `{@link}` target is broken;
- that every method has an `@see` endpoint link.

## Report to the user

When this phase is done, list these unverified assumptions:

1. The signed `PATH` excludes the query string. This affects `cardPayments.listIntents`.
2. Multipart signing hashes the serialized multipart bytes. This affects `merchants.uploadDocument`.
3. The source of the bearer `accessToken` for the 7 merchant endpoints is not documented.
4. Every entry under "Findings → Assumptions and API notes" in phase files 01–08.

## Done when

- `pnpm test --run`, `pnpm typecheck`, and `pnpm build` pass.
- All 36 rows are ticked.
