import * as z from "zod/mini";
import { orNull } from "../core/schemas.js";
import type {
  Beneficiary as BeneficiaryValue,
  BeneficiaryListItem as BeneficiaryListItemValue,
  CurrencyPair,
} from "./beneficiaries.js";

export const Beneficiary = z.object({
  beneficiaryGuid: orNull(z.string()),
  payeeName: orNull(z.string()),
  payoutMethod: orNull(z.string()),
  destinationCurrency: orNull(z.string()),
  destinationCountry: orNull(z.string()),
  accountNumber: orNull(z.string()),
  status: orNull(z.enum(["ACTIVE", "INACTIVE"])),
  createdAt: orNull(z.string()),
}) satisfies z.ZodMiniType<BeneficiaryValue>;

const BeneficiaryListItem = z.pipe(
  z.object({
    beneficiary_id: orNull(z.string()),
    name: orNull(z.string()),
    currency_code: orNull(z.string()),
    main_bank_account_number: orNull(z.string()),
    created_at: orNull(z.string()),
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
    currency_pairs: orNull(
      z.array(
        z.object({
          sourceCurrency: orNull(z.string()),
          destinationCurrency: orNull(z.string()),
          destinationCountry: orNull(z.string()),
        }),
      ),
    ),
  }),
  z.transform((wire): { currencyPairs: CurrencyPair[] | null } => ({ currencyPairs: wire.currency_pairs })),
);
