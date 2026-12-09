export const merchantApplicationResponse = {
  success: true,
  code: "SUCCESS",
  message: "Merchant application created",
  details: "Application submitted to Payment Processor",
  data: {
    id: "app_b5e16f2e4bd1fb80",
    package_id: "pkg_merrick_tsys",
    status: "draft",
    fields: [{ id: "fld_dba_name", value: "ABC Technologies" }],
    collections: [{ col_owners: [{ fld_owner_first_name: "John" }] }],
    created_at: "2026-11-16T11:38:07+00:00",
    updated_at: "2026-11-16T11:38:07+00:00",
  },
  httpStatus: "OK",
  timestamp: 1794829087179,
  error: null,
  status: 200,
};

export const documentUploadResponse = {
  success: true,
  code: "SUCCESS",
  message: "Application document uploaded",
  details: "Document submitted to Payment Processor",
  data: {
    id: "doc_67b8e5c129a0",
    type: "Void Check",
    filename: "void_check.pdf",
  },
  httpStatus: "OK",
  timestamp: 1794812345000,
  error: null,
  status: 200,
};

export const applicationInfoResponse = {
  success: true,
  code: "SUCCESS",
  message: "Application information added",
  details: "Additional information submitted to Payment Processor",
  data: {
    applicationId: "app_d6f21adb1e4cf1f7",
    note: "Additional bank statements and clarifying ownership structure provided per underwriting request.",
  },
  httpStatus: "OK",
  timestamp: 1794812345000,
  error: null,
  status: 200,
};

export const legalConsentResponse = {
  success: true,
  code: "SUCCESS",
  message: "Legal consent retrieved",
  details: "Fresh data from Payment Processor",
  data: {
    url: "https://sandbox.signup.yorbisapp.com/consent/apc_iRZf6kvZVIuA",
  },
  httpStatus: "OK",
  timestamp: 1794811946754,
  error: null,
  status: 200,
};

export const transactionSecurityKeyResponse = {
  success: true,
  code: "SUCCESS",
  message: "Transaction security key generated",
  details: "NMI transaction security key was generated and stored",
  data: {
    gatewayId: "1363040",
    transactionSecurityKey: "hfQ5p5BmFYn4zfhH8J637TnQ62sKQnQw",
  },
  httpStatus: "OK",
  timestamp: 1795681440374,
  error: null,
  status: 200,
};

export const applePayDomainsResponse = {
  success: true,
  code: "SUCCESS",
  message: "Apple Pay domains configured",
  details: "NMI Apple Pay domains",
  data: {
    domains: ["checkout.example.com"],
  },
  httpStatus: "OK",
  timestamp: 1795681440374,
  error: null,
  status: 200,
};
