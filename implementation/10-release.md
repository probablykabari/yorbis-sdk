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
| 1 | createBeneficiary | `beneficiaries.create` | [ ] |
| 2 | listBeneficiaries | `beneficiaries.list` | [ ] |
| 3 | getSupportedCurrencyPairs | `beneficiaries.listCurrencyPairs` | [ ] |
| 4 | getWalletBalance | `transactions.getWalletBalance` | [ ] |
| 5 | prepareTransaction | `transactions.prepare` | [ ] |
| 6 | submitTransaction | `transactions.submit` | [ ] |
| 7 | acceptOfframpQuote | `transactions.acceptOfframpQuote` | [ ] |
| 8 | listTransactions | `transactions.list` | [ ] |
| 9 | createVirtualAccount | `virtualAccounts.create` | [ ] |
| 10 | listVirtualAccounts | `virtualAccounts.list` | [ ] |
| 11 | listOnramps | `virtualAccounts.listOnramps` | [ ] |
| 12 | createPaymentIntent | `cardPayments.createIntent` | [ ] |
| 13 | listPaymentIntents | `cardPayments.listIntents` | [ ] |
| 14 | getPaymentIntent | `cardPayments.getIntent` | [ ] |
| 15 | getPaymentMethod | `cardPayments.getPaymentMethod` | [ ] |
| 16 | initializeOnboarding | `onboarding.initialize` | [ ] |
| 17 | getKycStatus | `onboarding.getKycStatus` | [ ] |
| 18 | updateKycDocument | `onboarding.updateKycDocument` | [ ] |
| 19 | registerWebhook | `webhooks.register` | [ ] |
| 20 | createMerchantApplication | `merchants.create` | [ ] |
| 21 | getApplicationDetails | `merchants.get` | [ ] |
| 22 | uploadApplicationDocument | `merchants.uploadDocument` | [ ] |
| 23 | addApplicationInfo | `merchants.addInfo` | [ ] |
| 24 | getLegalConsentUrl | `merchants.getLegalConsentUrl` | [ ] |
| 25 | submitMerchantApplication | `merchants.submit` | [ ] |
| 26 | downloadAgreementPdf | `merchants.downloadAgreement` | [ ] |
| 27 | generateTransactionSecurityKey | `merchants.generateTransactionSecurityKey` | [ ] |
| 28 | configureApplePayDomains | `merchants.configureApplePayDomains` | [ ] |
| 29 | getApplePayDomains | `merchants.getApplePayDomains` | [ ] |
| 30 | processMerchantPayment | `payments.process` | [ ] |
| 31 | getMerchantPaymentDetails | `payments.get` | [ ] |
| 32 | getTransactionReport | `payments.transactionReport` | [ ] |
| 33 | getBillingReport | `payments.billingReport` | [ ] |
| 34 | getCommissionReport | `payments.commissionReport` | [ ] |
| 35 | voidMerchantPayment | `payments.void` | [ ] |
| 36 | refundMerchantPayment | `payments.refund` | [ ] |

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
