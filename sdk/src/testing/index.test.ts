import { describe, expect, it } from "vitest";
import { createMockYorbis, err, ok } from "./index.js";

const options = { userGuid: "user_1" };

describe("createMockYorbis defaults", () => {
  it("parses the envelope fixture of a method", async () => {
    const result = await createMockYorbis().beneficiaries.listCurrencyPairs(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      currencyPairs: [{ sourceCurrency: "USD", destinationCurrency: "AUD", destinationCountry: "AU" }],
    });
  });

  it("parses the raw fixture of getWalletBalance", async () => {
    const result = await createMockYorbis().transactions.getWalletBalance(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      stablecoin: {
        chains: [
          {
            chain: "ETHEREUM",
            walletAddress: "0xabc...",
            totalBalance: "988000000",
            balances: [{ currency: "USDC", balance: "988000000", displayBalance: "988" }],
          },
        ],
      },
      fiat: null,
      timestamp: 1717200000000,
    });
  });

  it("returns empty bytes from downloadAgreement", async () => {
    const result = await createMockYorbis().merchants.downloadAgreement("app_1", { ...options, accessToken: "t" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.byteLength).toBe(0);
  });

  it("returns webhooks.register without a requestId", async () => {
    const result = await createMockYorbis().webhooks.register(
      { endpointUrl: "https://example.com/hooks", eventTypes: ["application.approved"] },
      { webhookApiKey: "whk_1" },
    );

    expect(result.ok).toBe(true);
    expect("requestId" in result).toBe(false);
  });

  it("echoes the requestId option", async () => {
    const result = await createMockYorbis().beneficiaries.list({ ...options, requestId: "req_1" });

    expect(result.requestId).toBe("req_1");
  });
});

describe("createMockYorbis overrides", () => {
  it("replaces only the overridden method", async () => {
    const yorbis = createMockYorbis({
      beneficiaries: {
        list: async () => ok([]),
      },
    });

    const list = await yorbis.beneficiaries.list(options);
    const pairs = await yorbis.beneficiaries.listCurrencyPairs(options);

    expect(list).toEqual({ ok: true, value: [], requestId: "mock-request-id" });
    expect(pairs.ok).toBe(true);
  });
});

describe("ok and err", () => {
  const error = { type: "network", message: "offline", cause: null } as const;

  it("set the default requestId", () => {
    expect(ok(1)).toEqual({ ok: true, value: 1, requestId: "mock-request-id" });
    expect(err(error)).toEqual({ ok: false, error, requestId: "mock-request-id" });
  });

  it("set a given requestId", () => {
    expect(ok(1, "req_1").requestId).toBe("req_1");
    expect(err(error, "req_1").requestId).toBe("req_1");
  });
});
