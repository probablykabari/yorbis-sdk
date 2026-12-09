import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { server, yorbisApi } from "../../test-helpers/server.js";
import { createYorbis } from "../client.js";
import {
  createBeneficiaryResponse,
  currencyPairsResponse,
  listBeneficiariesResponse,
} from "./__fixtures__/beneficiaries.js";
import type { CreateBeneficiaryParams } from "./beneficiaries.js";

const yorbis = createYorbis({
  clientId: "client_123",
  apiKey: "key_123",
  apiSecret: "secret_123",
  environment: "sandbox",
});

const options = { userGuid: "user_1" };

describe("create", () => {
  it("posts the params and returns the beneficiary", async () => {
    const params: CreateBeneficiaryParams = {
      name: "John Doe",
      beneficiaryType: "INDIVIDUAL",
      email: "john@example.com",
      phone: "+1234567890",
      country: "USA",
      addressLine1: "123 Main St",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      sourceCurrency: "USDC",
      destinationCountry: "USA",
      destinationCurrency: "USD",
      accountNumber: "12345648",
      routingCode: "021000021",
      bankName: "Chase Bank",
      bankAccountType: "Checking",
      transferType: "ach",
      bankAddress: {
        addressLine1: "270 Park Ave",
        city: "New York",
        state: "NY",
        postalCode: "10017",
        country: "USA",
      },
    };
    let body: unknown;
    let userGuid: string | null = null;
    server.use(
      http.post(yorbisApi("/v1/unified/beneficiaries"), async ({ request }) => {
        body = await request.json();
        userGuid = request.headers.get("X-User-Guid");
        return HttpResponse.json(createBeneficiaryResponse);
      }),
    );

    const result = await yorbis.beneficiaries.create(params, options);

    expect(body).toEqual(params);
    expect(userGuid).toBe("user_1");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      beneficiaryGuid: "bene-guid-uuid",
      payeeName: "John Doe",
      payoutMethod: "LOCAL",
      destinationCurrency: "AUD",
      destinationCountry: "AU",
      accountNumber: "123456789",
      status: "ACTIVE",
      createdAt: "2026-06-01T10:00:00",
    });
  });
});

describe("list", () => {
  it("maps the wire array to camelCase items", async () => {
    server.use(
      http.get(yorbisApi("/v1/unified/beneficiaries"), () => HttpResponse.json(listBeneficiariesResponse)),
    );

    const result = await yorbis.beneficiaries.list(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual([
      {
        beneficiaryId: "bene-guid-uuid",
        name: "John Doe",
        currencyCode: "AUD",
        mainBankAccountNumber: "123456789",
        createdAt: "2026-06-01T10:00:00",
      },
    ]);
  });
});

describe("listCurrencyPairs", () => {
  it("maps currency_pairs to currencyPairs", async () => {
    server.use(
      http.get(yorbisApi("/v1/unified/beneficiaries/currency-pairs"), () =>
        HttpResponse.json(currencyPairsResponse),
      ),
    );

    const result = await yorbis.beneficiaries.listCurrencyPairs(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      currencyPairs: [{ sourceCurrency: "USD", destinationCurrency: "AUD", destinationCountry: "AU" }],
    });
  });
});
