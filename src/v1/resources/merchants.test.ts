import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { yorbis } from "../../test-helpers/client.js";
import { server, yorbisApi } from "../../test-helpers/server.js";
import {
  applePayDomainsResponse,
  applicationInfoResponse,
  documentUploadResponse,
  legalConsentResponse,
  merchantApplicationResponse,
  transactionSecurityKeyResponse,
} from "./__fixtures__/merchants.js";

const userGuid = "user_guid_1";
const accessToken = "token_abc";
const bearerOptions = { userGuid, accessToken };

const expectedApplication = {
  id: "app_b5e16f2e4bd1fb80",
  packageId: "pkg_merrick_tsys",
  status: "draft",
  fields: [{ id: "fld_dba_name", value: "ABC Technologies" }],
  collections: [{ col_owners: [{ fld_owner_first_name: "John" }] }],
  createdAt: "2026-11-16T11:38:07+00:00",
  updatedAt: "2026-11-16T11:38:07+00:00",
};

function expectHmacHeaders(headers: Headers) {
  expect(headers.get("X-Signature")).toBeTruthy();
  expect(headers.get("X-User-Guid")).toBe(userGuid);
}

describe("create", () => {
  it("maps params to the wire body and parses the application", async () => {
    let body: unknown;
    let headers: Headers | undefined;
    server.use(
      http.post(yorbisApi("/merchant/applications"), async ({ request }) => {
        headers = request.headers;
        body = await request.json();
        return HttpResponse.json(merchantApplicationResponse);
      }),
    );

    const result = await yorbis.merchants.create(
      {
        dbaName: "ABC Technologies",
        dbaAddress: "1 Main St",
        dbaCity: "Austin",
        dbaState: "TX",
        dbaPostalCode: "78701",
        dbaCountry: "US",
        dbaPhoneNumber: "5125550100",
        dbaEmail: "info@abc.example",
        legalName: "ABC Technologies LLC",
        legalAddress: "2 Legal Ave",
        legalCity: "Dallas",
        legalState: "TX",
        legalPostalCode: "75201",
        legalCountry: "US",
        federalTaxId: "123456789",
        typeBusiness: "LLC",
        mcc: "5734",
        monthlyVolume: 50000,
        individualWithControlFirstName: "John",
        collections: {
          owners: [
            {
              ownerFirstName: "John",
              ownerLastName: "Doe",
              ownerAddress: "3 Owner Rd",
              ownerCity: "Austin",
              ownerState: "TX",
              ownerPostalCode: "78702",
              ownerCountry: "US",
              ownerDob: "1980-01-02",
              ownerSsn: "123-45-6789",
              ownerOwnershipPercentage: 100,
              ownerEmail: "john@abc.example",
              ownerPhoneNum: "5125550101",
            },
          ],
          bankInfo: [
            {
              ddaAccountRoutingNumber: "021000021",
              ddaNameOnAccount: "ABC Technologies LLC",
              ddaAccountNumber: "000123456789",
            },
          ],
          products: [{ productId: "prod_1", productQuantity: 2, productPricePerItem: 9.99 }],
        },
      },
      { userGuid },
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(expectedApplication);
    expectHmacHeaders(headers!);
    expect(body).toEqual({
      fld_dba_name: "ABC Technologies",
      fld_dba_address: "1 Main St",
      fld_dba_city: "Austin",
      fld_dba_state: "TX",
      fld_dba_postal_code: "78701",
      fld_dba_country: "US",
      fld_dba_phone_number: "5125550100",
      fld_dba_email: "info@abc.example",
      fld_legal_name: "ABC Technologies LLC",
      fld_legal_address: "2 Legal Ave",
      fld_legal_city: "Dallas",
      fld_legal_state: "TX",
      fld_legal_postal_code: "75201",
      fld_legal_country: "US",
      fld_federal_tax_id: "123456789",
      fld_type_business: "LLC",
      fld_mcc: "5734",
      fld_monthly_volume: 50000,
      fld_individual_with_control_first_name: "John",
      collections: {
        col_owners: [
          {
            fld_owner_first_name: "John",
            fld_owner_last_name: "Doe",
            fld_owner_address: "3 Owner Rd",
            fld_owner_city: "Austin",
            fld_owner_state: "TX",
            fld_owner_postal_code: "78702",
            fld_owner_country: "US",
            fld_owner_dob: "1980-01-02",
            fld_owner_ssn: "123-45-6789",
            fld_owner_ownership_percentage: 100,
            fld_owner_email: "john@abc.example",
            fld_owner_phone_num: "5125550101",
          },
        ],
        col_bank_info: [
          {
            fld_dda_account_routing_number: "021000021",
            fld_dda_name_on_account: "ABC Technologies LLC",
            fld_dda_account_number: "000123456789",
          },
        ],
        col_products: [
          {
            fld_product_id: "prod_1",
            fld_product_quantity: 2,
            fld_product_price_per_item: 9.99,
          },
        ],
      },
    });
    expect(body).not.toHaveProperty("fld_business_website");
    expect(body).not.toHaveProperty("fld_legal_phone_number");
  });
});

describe("get", () => {
  it("requests the application by id and parses it", async () => {
    let applicationId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.get(yorbisApi("/applications/:applicationId"), ({ params, request }) => {
        applicationId = params.applicationId;
        headers = request.headers;
        return HttpResponse.json(merchantApplicationResponse);
      }),
    );

    const result = await yorbis.merchants.get("app_b5e16f2e4bd1fb80", { userGuid });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(expectedApplication);
    expect(applicationId).toBe("app_b5e16f2e4bd1fb80");
    expectHmacHeaders(headers!);
  });

  it("parses absent and null fields to null", async () => {
    server.use(
      http.get(yorbisApi("/applications/:applicationId"), () =>
        HttpResponse.json({
          ...merchantApplicationResponse,
          data: { id: "app_1", status: null, fields: [{ id: "fld_dba_name" }] },
        }),
      ),
    );

    const result = await yorbis.merchants.get("app_1", { userGuid });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      id: "app_1",
      packageId: null,
      status: null,
      fields: [{ id: "fld_dba_name", value: null }],
      collections: null,
      createdAt: null,
      updatedAt: null,
    });
  });
});

describe("uploadDocument", () => {
  function captureUpload() {
    const captured: { applicationId?: unknown; headers?: Headers; form?: FormData } = {};
    server.use(
      http.post(yorbisApi("/applications/:applicationId/documents"), async ({ params, request }) => {
        captured.applicationId = params.applicationId;
        captured.headers = request.headers;
        captured.form = await request.formData();
        return HttpResponse.json(documentUploadResponse);
      }),
    );
    return captured;
  }

  it("sends multipart type and file and sends the idempotency key header", async () => {
    const captured = captureUpload();

    const result = await yorbis.merchants.uploadDocument(
      "app_1",
      {
        type: "Void Check",
        file: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
        idempotencyKey: "idem-key-1234567",
      },
      { userGuid },
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      id: "doc_67b8e5c129a0",
      type: "Void Check",
      filename: "void_check.pdf",
    });
    expect(captured.applicationId).toBe("app_1");
    expect(captured.form!.get("type")).toBe("Void Check");
    const file = captured.form!.get("file");
    expect(file).toBeInstanceOf(Blob);
    expect(await (file as Blob).text()).toBe("%PDF-1.4");
    expect(captured.headers!.get("Idempotency-Key")).toBe("idem-key-1234567");
    expect(captured.headers!.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    expectHmacHeaders(captured.headers!);
  });

  it("omits the idempotency key header when not set", async () => {
    const captured = captureUpload();

    const result = await yorbis.merchants.uploadDocument(
      "app_1",
      { type: "Other", file: new Blob(["%PDF-1.4"], { type: "application/pdf" }) },
      { userGuid },
    );

    expect(result.ok).toBe(true);
    expect(captured.form!.get("type")).toBe("Other");
    expect(captured.form!.get("file")).not.toBeNull();
    expect(captured.headers!.has("Idempotency-Key")).toBe(false);
  });
});

describe("addInfo", () => {
  it("sends the note with bearer and HMAC headers", async () => {
    let applicationId: unknown;
    let headers: Headers | undefined;
    let body: unknown;
    server.use(
      http.post(yorbisApi("/applications/:applicationId/info"), async ({ params, request }) => {
        applicationId = params.applicationId;
        headers = request.headers;
        body = await request.json();
        return HttpResponse.json(applicationInfoResponse);
      }),
    );

    const result = await yorbis.merchants.addInfo(
      "app_d6f21adb1e4cf1f7",
      { note: "Additional bank statements provided." },
      bearerOptions,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      applicationId: "app_d6f21adb1e4cf1f7",
      note: "Additional bank statements and clarifying ownership structure provided per underwriting request.",
    });
    expect(applicationId).toBe("app_d6f21adb1e4cf1f7");
    expect(body).toEqual({ note: "Additional bank statements provided." });
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("getLegalConsentUrl", () => {
  it("returns the consent url", async () => {
    let applicationId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.get(yorbisApi("/applications/:applicationId/legal-consent"), ({ params, request }) => {
        applicationId = params.applicationId;
        headers = request.headers;
        return HttpResponse.json(legalConsentResponse);
      }),
    );

    const result = await yorbis.merchants.getLegalConsentUrl("app_1", bearerOptions);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      url: "https://sandbox.signup.yorbisapp.com/consent/apc_iRZf6kvZVIuA",
    });
    expect(applicationId).toBe("app_1");
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("submit", () => {
  it("posts to the submit path and parses the application", async () => {
    let applicationId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.post(yorbisApi("/applications/:applicationId/submit"), ({ params, request }) => {
        applicationId = params.applicationId;
        headers = request.headers;
        return HttpResponse.json(merchantApplicationResponse);
      }),
    );

    const result = await yorbis.merchants.submit("app_b5e16f2e4bd1fb80", bearerOptions);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(expectedApplication);
    expect(applicationId).toBe("app_b5e16f2e4bd1fb80");
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("downloadAgreement", () => {
  it("returns the PDF bytes", async () => {
    const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x00, 0xff]);
    let applicationId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.get(yorbisApi("/applications/:applicationId/download-agreement"), ({ params, request }) => {
        applicationId = params.applicationId;
        headers = request.headers;
        return HttpResponse.arrayBuffer(bytes.buffer, {
          headers: { "Content-Type": "application/pdf" },
        });
      }),
    );

    const result = await yorbis.merchants.downloadAgreement("app_1", bearerOptions);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(new Uint8Array(result.value)).toEqual(bytes);
    expect(applicationId).toBe("app_1");
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("generateTransactionSecurityKey", () => {
  it("posts to the gateway path and parses the key", async () => {
    let gatewayId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.post(
        yorbisApi("/applications/gateway/:gatewayId/transaction-security-key"),
        ({ params, request }) => {
          gatewayId = params.gatewayId;
          headers = request.headers;
          return HttpResponse.json(transactionSecurityKeyResponse);
        },
      ),
    );

    const result = await yorbis.merchants.generateTransactionSecurityKey("1363040", bearerOptions);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      gatewayId: "1363040",
      transactionSecurityKey: "hfQ5p5BmFYn4zfhH8J637TnQ62sKQnQw",
    });
    expect(gatewayId).toBe("1363040");
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("configureApplePayDomains", () => {
  it("sends the domains and parses the result", async () => {
    let gatewayId: unknown;
    let body: unknown;
    let headers: Headers | undefined;
    server.use(
      http.post(
        yorbisApi("/applications/gateway/:gatewayId/apple-pay/domains"),
        async ({ params, request }) => {
          gatewayId = params.gatewayId;
          headers = request.headers;
          body = await request.json();
          return HttpResponse.json(applePayDomainsResponse);
        },
      ),
    );

    const result = await yorbis.merchants.configureApplePayDomains(
      "1363040",
      { domains: ["checkout.example.com"] },
      bearerOptions,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({ domains: ["checkout.example.com"] });
    expect(gatewayId).toBe("1363040");
    expect(body).toEqual({ domains: ["checkout.example.com"] });
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});

describe("getApplePayDomains", () => {
  it("requests the gateway domains and parses them", async () => {
    let gatewayId: unknown;
    let headers: Headers | undefined;
    server.use(
      http.get(
        yorbisApi("/applications/gateway/:gatewayId/apple-pay/domains"),
        ({ params, request }) => {
          gatewayId = params.gatewayId;
          headers = request.headers;
          return HttpResponse.json(applePayDomainsResponse);
        },
      ),
    );

    const result = await yorbis.merchants.getApplePayDomains("1363040", bearerOptions);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({ domains: ["checkout.example.com"] });
    expect(gatewayId).toBe("1363040");
    expect(headers!.get("Authorization")).toBe(`Bearer ${accessToken}`);
    expectHmacHeaders(headers!);
  });
});
