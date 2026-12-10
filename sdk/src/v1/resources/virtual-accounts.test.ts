import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { yorbis } from "../../test-helpers/client.js";
import { server, yorbisApi } from "../../test-helpers/server.js";
import {
  createVirtualAccountResponse,
  listOnrampsResponse,
  listVirtualAccountsResponse,
} from "./__fixtures__/virtual-accounts.js";

const VIRTUAL_ACCOUNTS = "/v1/unified/stablecoin/virtual-accounts";
const ONRAMPS = "/v1/unified/stablecoin/onramps";

describe("create", () => {
  it("posts the params and parses the account with deposit instructions", async () => {
    let body: unknown;
    let userGuid: string | null = null;
    server.use(
      http.post(yorbisApi(VIRTUAL_ACCOUNTS), async ({ request }) => {
        body = await request.json();
        userGuid = request.headers.get("X-User-Guid");
        return HttpResponse.json(createVirtualAccountResponse);
      }),
    );

    const result = await yorbis.virtualAccounts.create(
      { sourceCurrency: "USD", destinationCurrency: "USDC", destinationChain: "ETHEREUM" },
      { userGuid: "user_1" },
    );

    expect(body).toEqual({
      sourceCurrency: "USD",
      destinationCurrency: "USDC",
      destinationChain: "ETHEREUM",
    });
    expect(userGuid).toBe("user_1");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      accountInfo: {
        id: "ede15d03-585e-5da1-ad78-671d87458a92",
        createdAt: null,
        updatedAt: null,
        provider: "CROSS_RIVER",
        userId: null,
        source: { paymentRail: ["ach", "wire", "rtp"], currency: "usd" },
        destination: { chain: "POLYGON", currency: "usdc", walletAddress: "0x4cF9882a..." },
        status: "activated",
        depositInstructions: {
          bankName: "Cross River Bank",
          bankAddress: "885 Teaneck Road, Teaneck, NJ 07666",
          beneficiary: null,
          ach: { routingNumber: "021214891", accountNumber: "321428325286" },
          wire: { routingNumber: "021214891", accountNumber: "321428325286" },
          rtp: null,
          instruction: "Please deposit usd to the bank account provided.",
        },
      },
    });
    expect(result.value.accountInfo?.depositInstructions?.ach).toEqual({
      routingNumber: "021214891",
      accountNumber: "321428325286",
    });
    expect(result.value.accountInfo?.depositInstructions?.wire).toEqual({
      routingNumber: "021214891",
      accountNumber: "321428325286",
    });
  });
});

describe("list", () => {
  it("parses the count, cursor and virtual account", async () => {
    server.use(
      http.get(yorbisApi(VIRTUAL_ACCOUNTS), () => HttpResponse.json(listVirtualAccountsResponse)),
    );

    const result = await yorbis.virtualAccounts.list({ userGuid: "user_1" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.count).toBe(2);
    expect(result.value.nextCursor).toBe("2026-05-13T11:13:20.984Z");
    expect(result.value).toEqual({
      count: 2,
      nextCursor: "2026-05-13T11:13:20.984Z",
      data: [
        {
          id: "90330e1d-9fc3-558b-a97e-8b7f34bced37",
          createdAt: "2026-05-25T04:56:00.819Z",
          updatedAt: null,
          provider: "CROSS_RIVER",
          userId: null,
          source: { paymentRail: ["ach", "wire", "rtp"], currency: "usd" },
          destination: {
            chain: "POLYGON",
            currency: "usdc",
            walletAddress: "0x9BAF1003efB0436151F7f760442e670CF5932858",
          },
          status: "activated",
          depositInstructions: {
            bankName: "Cross River Bank",
            bankAddress: "885 Teaneck Road, Teaneck, NJ 07666",
            beneficiary: {
              name: "Acme Inc",
              address: "123 Main Street, Suite 1, New York, NY, 10001, US",
            },
            ach: { routingNumber: "021214891", accountNumber: "397513113316" },
            wire: { routingNumber: "021214891", accountNumber: "397513113316" },
            rtp: { routingNumber: "021214891", accountNumber: "397513113316" },
            instruction: "Please deposit usd to the bank account provided.",
          },
        },
      ],
    });
  });

  it("parses items whose fields are absent", async () => {
    server.use(
      http.get(yorbisApi(VIRTUAL_ACCOUNTS), () =>
        HttpResponse.json({
          ...listVirtualAccountsResponse,
          data: { data: [{ status: "deactivated", depositInstructions: {} }] },
        }),
      ),
    );

    const result = await yorbis.virtualAccounts.list({ userGuid: "user_1" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      count: null,
      nextCursor: null,
      data: [
        {
          id: null,
          createdAt: null,
          updatedAt: null,
          provider: null,
          userId: null,
          source: null,
          destination: null,
          status: "deactivated",
          depositInstructions: {
            bankName: null,
            bankAddress: null,
            beneficiary: null,
            ach: null,
            wire: null,
            rtp: null,
            instruction: null,
          },
        },
      ],
    });
  });
});

describe("listOnramps", () => {
  it("parses an empty page", async () => {
    server.use(http.get(yorbisApi(ONRAMPS), () => HttpResponse.json(listOnrampsResponse)));

    const result = await yorbis.virtualAccounts.listOnramps({ userGuid: "user_1" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({ count: 0, records: [], nextCursor: null });
  });

  it("returns records unchanged without renaming keys", async () => {
    server.use(
      http.get(yorbisApi(ONRAMPS), () =>
        HttpResponse.json({
          ...listOnrampsResponse,
          data: {
            count: 1,
            records: [{ id: "r1", amount_usd: "10.00", meta: { tx_hash: "0xabc" } }],
            nextCursor: null,
          },
        }),
      ),
    );

    const result = await yorbis.virtualAccounts.listOnramps({ userGuid: "user_1" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      count: 1,
      records: [{ id: "r1", amount_usd: "10.00", meta: { tx_hash: "0xabc" } }],
      nextCursor: null,
    });
  });
});
