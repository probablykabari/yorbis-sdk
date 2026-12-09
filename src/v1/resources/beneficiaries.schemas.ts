import * as z from "zod/mini";
import type { BeneficiaryListItem as BeneficiaryListItemValue, CurrencyPair } from "./beneficiaries.js";

export const Beneficiary = z.object({
  beneficiaryGuid: z.optional(z.string()),
  payeeName: z.optional(z.string()),
  payoutMethod: z.optional(z.string()),
  destinationCurrency: z.optional(z.string()),
  destinationCountry: z.optional(z.string()),
  accountNumber: z.optional(z.string()),
  status: z.optional(z.enum(["ACTIVE", "INACTIVE"])),
  createdAt: z.optional(z.string()),
});

const BeneficiaryListItem = z.pipe(
  z.object({
    beneficiary_id: z.optional(z.string()),
    name: z.optional(z.string()),
    currency_code: z.optional(z.string()),
    main_bank_account_number: z.optional(z.string()),
    created_at: z.optional(z.string()),
  }),
  z.transform(
    (wire): BeneficiaryListItemValue => ({
      beneficiaryId: wire.beneficiary_id,
      name: wire.name,
      currencyCode: wire.currency_code,
      mainBankAccountNumber: wire.main_bank_account_number,
      createdAt: wire.created_at,
    }),
  ),
);

export const BeneficiaryList = z.array(BeneficiaryListItem);

export const CurrencyPairs = z.pipe(
  z.object({
    currency_pairs: z.optional(
      z.array(
        z.object({
          sourceCurrency: z.optional(z.string()),
          destinationCurrency: z.optional(z.string()),
          destinationCountry: z.optional(z.string()),
        }),
      ),
    ),
  }),
  z.transform((wire): { currencyPairs?: CurrencyPair[] } => ({ currencyPairs: wire.currency_pairs })),
);
