import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { yorbis } from "../../test-helpers/client.js";
import { server, yorbisApi } from "../../test-helpers/server.js";
import { registerWebhookResponse } from "./__fixtures__/webhooks.js";
import type { RegisterWebhookParams } from "./webhooks.js";

const options = { webhookApiKey: "whk_123" };

const params: RegisterWebhookParams = {
  endpointUrl: "https://api.merchant.com/v1/yorbis-webhooks",
  eventTypes: ["application.approved", "transaction.sale.success"],
};

describe("register", () => {
  it("sends the webhook API key as a bearer token without HMAC headers", async () => {
    let headers: Headers | undefined;
    server.use(
      http.post(yorbisApi("/v1/unified/webhooks/register"), ({ request }) => {
        headers = request.headers;
        return HttpResponse.json(registerWebhookResponse);
      }),
    );

    await yorbis.webhooks.register(params, options);

    expect(headers?.get("authorization")).toBe("Bearer whk_123");
    expect(headers?.has("x-signature")).toBe(false);
    expect(headers?.has("x-user-guid")).toBe(false);
  });

  it("sends the request body as wire JSON", async () => {
    let body: unknown;
    server.use(
      http.post(yorbisApi("/v1/unified/webhooks/register"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(registerWebhookResponse);
      }),
    );

    await yorbis.webhooks.register(params, options);

    expect(body).toEqual({
      endpointUrl: "https://api.merchant.com/v1/yorbis-webhooks",
      eventTypes: ["application.approved", "transaction.sale.success"],
    });
  });

  it("returns the registration from the response envelope", async () => {
    server.use(
      http.post(yorbisApi("/v1/unified/webhooks/register"), () =>
        HttpResponse.json(registerWebhookResponse),
      ),
    );

    const result = await yorbis.webhooks.register(params, options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      webhookId: "wh_9f83a48e-28b9-4672-bf91-31412e600572",
      endpointUrl: "https://api.merchant.com/v1/yorbis-webhooks",
      eventTypes: [
        "application.approved",
        "application.updated.data.requested",
        "application.declined",
        "application.cancelled",
        "application.merchant.boarded",
      ],
      status: "ACTIVE",
      createdAt: "2026-11-19T10:00:00.000Z",
      updatedAt: "2026-11-19T10:00:00.000Z",
    });
  });

  it("parses an unknown event type in the response", async () => {
    server.use(
      http.post(yorbisApi("/v1/unified/webhooks/register"), () =>
        HttpResponse.json({
          ...registerWebhookResponse,
          data: {
            ...registerWebhookResponse.data,
            eventTypes: ["application.approved", "transaction.future.event"],
          },
        }),
      ),
    );

    const result = await yorbis.webhooks.register(params, options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.eventTypes).toEqual(["application.approved", "transaction.future.event"]);
  });

  it("parses a registration that omits the optional fields", async () => {
    server.use(
      http.post(yorbisApi("/v1/unified/webhooks/register"), () =>
        HttpResponse.json({ ...registerWebhookResponse, data: {} }),
      ),
    );

    const result = await yorbis.webhooks.register(params, options);

    expect(result).toEqual({
      ok: true,
      value: {
        webhookId: null,
        endpointUrl: null,
        eventTypes: null,
        status: null,
        createdAt: null,
        updatedAt: null,
      },
    });
  });
});
