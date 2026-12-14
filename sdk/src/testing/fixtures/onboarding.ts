import type { InitializeOnboardingParams } from "../../v1/resources/onboarding.js";

export const initializeIndividualRequest = {
  onboardingType: "INDIVIDUAL",
  user: {
    firstName: "Aarav",
    lastName: "Mehta",
    email: "aarav.mehta.8472@example.com",
    phone: "+14155550782",
    dateOfBirth: "1997-08-21",
    nationality: "USA",
    parentCompanyId: 289,
    taxIdentificationNumber: "731946285",
    govIdType: "PASSPORT",
    proofOfAddressType: "UTILITY_BILL",
    govIdNumber: "P84729163",
    govIdCountry: "USA",
    address: {
      addressLine1: "742 Evergreen Terrace",
      addressLine2: "Unit 12",
      city: "Austin",
      stateProvinceRegion: "TX",
      postalCode: "78701",
      country: "USA",
    },
    documents: [
      {
        category: "identity",
        type: "PASSPORT",
        subType: "SINGLE_SIDE",
        issuedCountry: "USA",
        fileExtension: "pdf",
        file: "file url",
      },
      {
        category: "proofOfResidence",
        type: "UTILITY_BILL",
        subType: "SINGLE_SIDE",
        issuedCountry: "USA",
        issuedDate: "2025-06-15",
        description: "Electricity bill",
        fileExtension: "pdf",
        file: "file url",
      },
    ],
  },
} satisfies InitializeOnboardingParams;

export const initializeBusinessRequest = {
  onboardingType: "BUSINESS",
  user: {
    firstName: "Jyothsna",
    lastName: "company",
    email: "towcompanyone@test.com",
    phone: "+14155550449",
    dateOfBirth: "1989-04-20",
    nationality: "USA",
    taxIdentificationNumber: "123456700",
    address: {
      addressLine1: "100 Market St",
      addressLine2: "Suite 500",
      city: "San Francisco",
      stateProvinceRegion: "US-CA",
      postalCode: "94105",
      country: "USA",
    },
  },
  business: {
    businessName: "test two Payments LLC",
    businessType: "limited_liability_company",
    registrationNumber: "C1234567",
    registrationCountry: "USA",
    businessRegistrationDate: "2021-06-15",
    businessDescription: "Payment software and transaction processing services.",
    businessIndustry: "522299",
    website: "https://testcompany2.com",
    taxIdentificationNumber: "92-8502659",
    taxIdentificationNumberType: "EIN",
    incorporationCountry: "USA",
    incorporationState: "US-CA",
    incorporationDate: "2021-06-15",
    email: "compliance@test.com",
    phone: "+14155550199",
    registeredAddress: {
      addressLine1: "100 Market St",
      city: "San Francisco",
      stateProvinceRegion: "US-CA",
      postalCode: "94105",
      country: "USA",
    },
    operatingAddress: {
      addressLine1: "100 Market St",
      city: "San Francisco",
      stateProvinceRegion: "US-CA",
      postalCode: "94105",
      country: "USA",
    },
    postalAddress: {
      addressLine1: "100 Market St",
      city: "San Francisco",
      stateProvinceRegion: "US-CA",
      postalCode: "94105",
      country: "USA",
    },
    sourceOfFunds: {
      sourceOfFunds: "sales_of_goods_and_services",
      primaryPurpose: "ecommerce_retail_payments",
      transmitsCustomerFunds: false,
      conductsMoneyServices: false,
      highRiskActivities: [],
      estimatedAnnualRevenueUsd: "50000000_249999999",
      expectedMonthlyPaymentsUsd: 100000,
      customerFundsDescription: "Customer subscription payments.",
    },
    ultimateBeneficialOwners: [
      {
        roles: ["DIRECTOR"],
        businessTitle: "CEO",
        firstName: "Jane",
        lastName: "Doe",
        email: "jane.doe@test.com",
        phone: "+14155550199",
        dateOfBirth: "1988-04-20",
        nationality: "USA",
        isSigner: false,
        hasControl: false,
        taxIdentificationNumber: "12-3456789",
        shareProportion: 60,
        relationshipEstablishedAt: "2021-06-15",
        address: {
          addressLine1: "100 Market St",
          city: "San Francisco",
          stateProvinceRegion: "US-CA",
          postalCode: "94105",
          country: "USA",
        },
        documents: [
          {
            category: "IDENTITY",
            type: "PASSPORT",
            subType: "FRONT",
            issuedCountry: "USA",
            file: "file url",
            fileExtension: "jpg",
          },
        ],
      },
    ],
    businessDocuments: {
      legalPresence: {
        groupType: "LEGAL_PRESENCE",
        documents: [
          {
            category: "BUSINESS",
            type: "INCORPORATION_CERT",
            subType: "PRIMARY",
            issuedCountry: "USA",
            file: "file url",
            fileExtension: "pdf",
          },
        ],
      },
      ownershipStructure: {
        groupType: "OWNERSHIP_STRUCTURE",
        documents: [
          {
            category: "BUSINESS",
            type: "SHAREHOLDER_REGISTRY",
            subType: "PRIMARY",
            issuedCountry: "USA",
            file: "file url",
            fileExtension: "pdf",
          },
        ],
      },
      companyDetails: {
        groupType: "COMPANY_DETAILS",
        documents: [
          {
            category: "BUSINESS",
            type: "PROOF_OF_ADDRESS",
            subType: "PRIMARY",
            issuedCountry: "USA",
            file: "file url",
            fileExtension: "pdf",
          },
        ],
      },
      controlStructure: {
        groupType: "CONTROL_STRUCTURE",
        documents: [
          {
            category: "BUSINESS",
            type: "DIRECTORS_REGISTRY",
            subType: "PRIMARY",
            issuedCountry: "USA",
            file: "file url",
            fileExtension: "pdf",
          },
        ],
      },
    },
  },
} satisfies InitializeOnboardingParams;

export const initializeResponse = {
  success: true,
  code: "SUCCESS",
  message: "Onboarding initialized successfully",
  data: {
    requestId: "550e8400-e29b-41d4-a716-446655440000",
    provider: "HIFI",
    onboardingType: "INDIVIDUAL",
    localUserGuid: "usr_xxxxxxxxxxxx",
    localCompanyGuid: "comp_xxxxxxxxxxxx",
    status: "COMPLETED",
    signedAgreementId: "agr_xxxxxxxxxxxx",
    providerUserId: "hifi_usr_xxxxxxxxxxxx",
    kycRail: "HIFI",
    kycStatus: "PENDING",
    kycMessage: "KYC submission in progress",
  },
};

export const getKycStatusRequest = {
  userGuid: "usr_xxxxxxxxxxxx",
};

export const getKycStatusResponse = {
  success: true,
  code: "SUCCESS",
  message: "KYC status retrieved",
  data: {
    requestId: "550e8400-e29b-41d4-a716-446655440000",
    providerUserId: "hifi_usr_xxxxxxxxxxxx",
    kycRail: "HIFI",
    kycStatus: "APPROVED",
    kycMessage: "KYC verification complete",
    nextAction: null,
    reviewAnswer: "GREEN",
    reviewRejectType: null,
    rejectReasons: [],
    reviewComment: null,
  },
};

export const updateKycDocumentRequest = {
  userGuid: "usr_xxxxxxxxxxxx",
  hifiDocumentId: "doc_xxxxxxxxxxxx",
  file: "data:image/png;base64,iVBORw0KGgo...",
  fileExtension: "png",
  issuedCountry: "US",
  issuedDate: "2020-01-15",
  expiryDate: "2030-01-15",
  number: "A12345678",
  description: "Updated passport front page",
};

export const updateKycDocumentResponse = {
  success: true,
  code: "SUCCESS",
  message: "KYC document updated and submitted",
  data: {
    hifiDocumentId: "doc_xxxxxxxxxxxx",
    hifiFileId: "file_xxxxxxxxxxxx",
    documentUpdated: true,
    submitKycStatus: "SUBMITTED",
    submitKycMessage: "KYC resubmitted successfully",
    nextAction: "AWAIT_REVIEW",
    message: "Document updated and KYC submitted for review",
  },
};
