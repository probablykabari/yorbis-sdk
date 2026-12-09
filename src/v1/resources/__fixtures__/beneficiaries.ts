export const createBeneficiaryResponse = {
  beneficiaryGuid: "bene-guid-uuid",
  payeeName: "John Doe",
  payoutMethod: "LOCAL",
  destinationCurrency: "AUD",
  destinationCountry: "AU",
  accountNumber: "123456789",
  status: "ACTIVE",
  createdAt: "2026-06-01T10:00:00",
};

export const listBeneficiariesResponse = [
  {
    beneficiary_id: "bene-guid-uuid",
    name: "John Doe",
    currency_code: "AUD",
    main_bank_account_number: "123456789",
    created_at: "2026-06-01T10:00:00",
  },
];

export const currencyPairsResponse = {
  currency_pairs: [
    {
      sourceCurrency: "USD",
      destinationCurrency: "AUD",
      destinationCountry: "AU",
    },
  ],
};
