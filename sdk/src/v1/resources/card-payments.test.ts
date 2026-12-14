import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { yorbis } from "../../test-helpers/client.js";
import { server, yorbisApi } from "../../test-helpers/server.js";
import * as fixtures from "../../testing/fixtures/card-payments.js";

const options = { userGuid: "user_123" };

describe("createIntent", () => {
  it("sends the snake_case body and parses the intent", async () => {
    let body: unknown;
    server.use(
      http.post(yorbisApi("/v1/unified/payment-intents"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(fixtures.createPaymentIntentResponse);
      }),
    );

    const result = await yorbis.cardPayments.createIntent(
      {
        amount: 5000,
        currency: "usd",
        paymentMethodTypes: ["card"],
        paymentMethodId: "pm_xxxxxxxxxxxx",
        confirm: true,
      },
      options,
    );

    expect(body).toEqual(fixtures.createPaymentIntentRequest);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      id: "pi_xxxxxxxxxxxx",
      amount: 5000,
      currency: "usd",
      status: "succeeded",
      paymentMethodId: "pm_xxxxxxxxxxxx",
      clientSecret: "pi_xxxxxxxxxxxx_secret_xxxxxxxxxxxx",
      createdAt: "2026-06-15T10:30:00Z",
      updatedAt: "2026-06-15T10:30:01Z",
    });
  });
});

describe("listIntents", () => {
  it("sends limit and offset as query params and parses the list", async () => {
    let url: URL | undefined;
    server.use(
      http.get(yorbisApi("/v1/unified/payment-intents"), ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json(fixtures.listPaymentIntentsResponse);
      }),
    );

    const result = await yorbis.cardPayments.listIntents({ limit: 5, offset: 10 }, options);

    expect(url?.search).toBe("?limit=5&offset=10");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      items: [
        {
          id: "pi_xxxxxxxxxxxx",
          amount: 5000,
          currency: "usd",
          status: "succeeded",
          paymentMethodId: "pm_xxxxxxxxxxxx",
          clientSecret: null,
          createdAt: "2026-06-15T10:30:00Z",
          updatedAt: null,
        },
      ],
      total: 1,
      limit: 10,
      offset: 0,
    });
  });

  it("sends no query string when params are empty", async () => {
    let url: URL | undefined;
    server.use(
      http.get(yorbisApi("/v1/unified/payment-intents"), ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json(fixtures.listPaymentIntentsResponse);
      }),
    );

    const result = await yorbis.cardPayments.listIntents({}, options);

    expect(url?.search).toBe("");
    expect(result.ok).toBe(true);
  });
});

describe("getIntent", () => {
  it("sends the id as a path param and parses the intent", async () => {
    let id: string | readonly string[] | undefined;
    server.use(
      http.get(yorbisApi("/v1/unified/payment-intents/:paymentIntentId"), ({ params }) => {
        id = params.paymentIntentId;
        return HttpResponse.json(fixtures.getPaymentIntentResponse);
      }),
    );

    const result = await yorbis.cardPayments.getIntent("pi_BkJ0CESdULtSg6SYXZDKF", options);

    expect(id).toBe("pi_BkJ0CESdULtSg6SYXZDKF");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      id: "pi_BkJ0CESdULtSg6SYXZDKF",
      amount: 5000,
      currency: "usd",
      status: "succeeded",
      paymentMethodId: "pm_xxxxxxxxxxxx",
      clientSecret: "pi_BkJ0CESdULtSg6SYXZDKF_secret_xxxxxxxxxxxx",
      createdAt: "2026-06-15T10:30:00Z",
      updatedAt: "2026-06-15T10:30:01Z",
    });
  });

  it("percent-encodes reserved characters in the id", async () => {
    let pathname: string | undefined;
    server.use(
      http.get(yorbisApi("/v1/unified/payment-intents/*"), ({ request }) => {
        pathname = new URL(request.url).pathname;
        return HttpResponse.json(fixtures.getPaymentIntentResponse);
      }),
    );

    await yorbis.cardPayments.getIntent("pi/1", options);

    expect(pathname).toBe("/api/v1/unified/payment-intents/pi%2F1");
  });
});

describe("getPaymentMethod", () => {
  it("parses a card payment method", async () => {
    let id: string | readonly string[] | undefined;
    server.use(
      http.get(yorbisApi("/v1/unified/payment-methods/:paymentMethodId"), ({ params }) => {
        id = params.paymentMethodId;
        return HttpResponse.json(fixtures.getPaymentMethodResponse);
      }),
    );

    const result = await yorbis.cardPayments.getPaymentMethod("pm_CUKd5rrnLak4nvHgoGGwL", options);

    expect(id).toBe("pm_CUKd5rrnLak4nvHgoGGwL");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      id: "pm_CUKd5rrnLak4nvHgoGGwL",
      type: "card",
      card: { brand: "visa", last4: "4242", expMonth: 12, expYear: 2027 },
      achDebit: null,
      billingDetails: {
        name: "John Doe",
        address: { street: null, city: null, state: null, zip: "80021", country: "US" },
      },
      createdAt: "2026-06-15T10:25:00Z",
    });
  });
});
