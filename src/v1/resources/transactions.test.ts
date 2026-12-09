import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { server, yorbisApi } from "../../test-helpers/server.js";
import { createYorbis } from "../client.js";
import {
  acceptOfframpQuote,
  listTransactions,
  prepareCryptoTransfer,
  prepareOfframp,
  submitTransaction,
  walletBalanceFiat,
  walletBalanceStablecoin,
} from "./__fixtures__/transactions.js";

const yorbis = createYorbis({ clientId: "client_123", apiKey: "key_123", apiSecret: "secret_123" });
const options = { userGuid: "user_1" };

describe("getWalletBalance", () => {
  it("parses the stablecoin balance", async () => {
    let userGuid: string | null = null;
    server.use(
      http.get(yorbisApi("/v1/unified/wallet/balance"), ({ request }) => {
        userGuid = request.headers.get("X-User-Guid");
        return HttpResponse.json(walletBalanceStablecoin);
      }),
    );

    const result = await yorbis.transactions.getWalletBalance(options);

    expect(userGuid).toBe("user_1");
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

  it("parses the fiat balance", async () => {
    server.use(
      http.get(yorbisApi("/v1/unified/wallet/balance"), () => HttpResponse.json(walletBalanceFiat)),
    );

    const result = await yorbis.transactions.getWalletBalance(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      stablecoin: null,
      fiat: {
        currencies: [{ currencyCode: "USD", balance: 5000, holdBalance: 200 }],
        totalCurrencies: 1,
      },
      timestamp: 1717200000000,
    });
  });
});

describe("prepare", () => {
  it("sends only the payment type and passes the OFFRAMP form through", async () => {
    let body: unknown;
    server.use(
      http.post(yorbisApi("/v1/unified/stablecoin/prepare"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(prepareOfframp);
      }),
    );

    const result = await yorbis.transactions.prepare({ paymentType: "OFFRAMP" }, options);

    expect(body).toEqual({ paymentType: "OFFRAMP" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transactionForm: {
        purposeOfPayment: "",
        paymentType: "OFFRAMP",
        source: { amount: "", currency: "", chain: "" },
        destination: { currency: "", accountId: "" },
        autoAcceptQuote: false,
      },
    });
  });

  it("sends only the payment type and passes the CRYPTO_TRANSFER form through", async () => {
    let body: unknown;
    server.use(
      http.post(yorbisApi("/v1/unified/stablecoin/prepare"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(prepareCryptoTransfer);
      }),
    );

    const result = await yorbis.transactions.prepare({ paymentType: "CRYPTO_TRANSFER" }, options);

    expect(body).toEqual({ paymentType: "CRYPTO_TRANSFER" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transactionForm: {
        paymentType: "CRYPTO_TRANSFER",
        destination: { walletAddress: "" },
        amount: "",
        currency: "",
        chain: "",
      },
    });
  });
});

describe("submit", () => {
  it("sends the params as the body and maps the response to camelCase", async () => {
    const params = {
      paymentType: "OFFRAMP",
      purposeOfPayment: "bills",
      source: { amount: "1", currency: "usdc", chain: "POLYGON" },
      destination: { currency: "usd", accountId: "2940d1e2-aeba-496c-a14b-0349a1cad417" },
      autoAcceptQuote: false,
    } as const;
    let body: unknown;
    server.use(
      http.post(yorbisApi("/v1/unified/stablecoin/payment"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(submitTransaction);
      }),
    );

    const result = await yorbis.transactions.submit(params, options);

    expect(body).toEqual({
      paymentType: "OFFRAMP",
      purposeOfPayment: "bills",
      source: { amount: "1", currency: "usdc", chain: "POLYGON" },
      destination: { currency: "usd", accountId: "2940d1e2-aeba-496c-a14b-0349a1cad417" },
      autoAcceptQuote: false,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      paymentType: "OFFRAMP",
      provider: "HIFI",
      providerTransactionId: "0862b06a-ece3-4402-b119-43ae41a35f8c",
      status: "OPEN_QUOTE",
      quoteAccepted: false,
      transferId: "0862b06a-ece3-4402-b119-43ae41a35f8c",
      providerResponse: {
        transferType: "OFFRAMP",
        transferDetails: {
          id: "0862b06a-ece3-4402-b119-43ae41a35f8c",
          status: "OPEN_QUOTE",
          source: {
            chain: "POLYGON",
            currency: "usdc",
            amount: 1,
            walletAddress: "0x9BAF1003efB0436151F7f760442e670CF5932858",
          },
          destination: {
            amount: 1,
            currency: "usd",
            accountId: "2940d1e2-aeba-496c-a14b-0349a1cad417",
          },
          quoteInformation: {
            rate: "1",
            sendNet: { amount: "1.00", currency: "usdc" },
            expiresAt: "2026-06-02T10:15:18.103Z",
            sendGross: { amount: "1.00", currency: "usdc" },
            receiveNet: { amount: "1.00", currency: "usd" },
            receiveGross: { amount: "1.00", currency: "usd" },
            conversionFee: {
              amount: "0",
              timing: "N/A",
              currency: "usdc",
              description: "No conversion fee applicable",
            },
          },
        },
      },
    });
  });
});

describe("acceptOfframpQuote", () => {
  it("posts to the quote path without a body and parses the transfer", async () => {
    const transferId = "1529044a-b1d8-4c1a-bcab-f1c7daf66d86";
    let receivedId: string | readonly string[] | undefined;
    let body: string | undefined;
    server.use(
      http.post(
        yorbisApi("/v1/unified/stablecoin/offramp/quotes/:transferId/accept"),
        async ({ request, params }) => {
          receivedId = params.transferId;
          body = await request.text();
          return HttpResponse.json(acceptOfframpQuote);
        },
      ),
    );

    const result = await yorbis.transactions.acceptOfframpQuote(transferId, options);

    expect(receivedId).toBe(transferId);
    expect(body).toBe("");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transferType: "OFFRAMP",
      transferDetails: {
        id: "1529044a-b1d8-4c1a-bcab-f1c7daf66d86",
        status: "IN_REVIEW",
        source: {
          chain: "ETHEREUM",
          currency: "usdc",
          amount: 1,
          walletAddress: "0x72A95198...",
        },
        destination: {
          amount: 1,
          currency: "usd",
          accountId: "2940d1e2-aeba-496c-a14b-0349a1cad417",
        },
        quoteInformation: {
          rate: "1",
          sendNet: { amount: "1.00", currency: "usdc" },
          receiveNet: { amount: "1.00", currency: "usd" },
        },
      },
    });
  });
});

describe("list", () => {
  it("maps every item field to camelCase", async () => {
    server.use(
      http.get(yorbisApi("/v1/unified/transactions"), () => HttpResponse.json(listTransactions)),
    );

    const result = await yorbis.transactions.list(options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual([
      {
        transactionId: "0862b06a-ece3-4402-b119-43ae41a35f8c",
        transactionReference: "62562171-da70-4002-aef8-82bb28590e4a",
        provider: "HIFI",
        transactionType: "OFFRAMP",
        status: "OPEN_QUOTE",
        currencyCode: "USDC",
        destinationAmount: 1,
        destinationCurrency: "USD",
        beneficiaryName: "2940d1e2-aeba-496c-a14b-0349a1cad417",
        providerTransactionId: "0862b06a-ece3-4402-b119-43ae41a35f8c",
        initiatedAt: "2026-06-01T10:15:17.301",
      },
      {
        transactionId: "65f5b5fd-8477-4b28-b83e-0bee96bda2c0",
        transactionReference: "3179c16a-015c-47d4-a913-b7ca655467e2",
        provider: "HIFI",
        transactionType: "TRANSFER",
        status: "NOT_INITIATED",
        currencyCode: "USDC",
        destinationAmount: 5,
        destinationCurrency: "USDC",
        beneficiaryName: "0x388C...9297",
        description: "Transfer amount exceeds wallet balance",
        providerTransactionId: "65f5b5fd-8477-4b28-b83e-0bee96bda2c0",
        initiatedAt: "2026-05-29T14:10:52.138",
      },
    ]);
  });
});
