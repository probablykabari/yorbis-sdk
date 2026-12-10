import { createHash, createHmac } from "node:crypto";
import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import * as z from "zod/mini";
import { server, yorbisApi } from "../../test-helpers/server.js";
import { createYorbis } from "../client.js";
import { orNull } from "./schemas.js";
import { sign } from "./signer.js";
import { createTransport, type YorbisConfig } from "./transport.js";

const config: YorbisConfig = {
  clientId: "client_123",
  apiKey: "key_123",
  apiSecret: "secret_123",
};

const PATH = "/api/v1/unified/ping";
const Pong = z.object({ pong: z.boolean() });

function expectedSignature(method: string, path: string, timestamp: string, body: string | Uint8Array) {
  const bodyHash = createHash("sha256").update(body).digest("hex");
  return createHmac("sha256", config.apiSecret)
    .update(`${method}\n${path}\n${timestamp}\n${bodyHash}`)
    .digest("base64");
}

type Captured = { method: string; url: URL; headers: Headers; body: Uint8Array };

function capture(method: "get" | "post", respond: () => Response = () => HttpResponse.json({ pong: true })) {
  const captured: Captured[] = [];
  server.use(
    http[method](yorbisApi("/v1/unified/ping"), async ({ request }) => {
      captured.push({
        method: request.method,
        url: new URL(request.url),
        headers: request.headers,
        body: new Uint8Array(await request.arrayBuffer()),
      });
      return respond();
    }),
  );
  return captured;
}

function received(captured: Captured[]) {
  expect(captured).toHaveLength(1);
  return captured[0]!;
}

describe("sign", () => {
  it("signs a POST with a JSON body", () => {
    const body = JSON.stringify({ amount: 100, currency: "USD" });
    const timestamp = "1700000000";
    const bodyHash = createHash("sha256").update(body).digest("hex");
    const expected = createHmac("sha256", "secret")
      .update(`POST\n/api/v1/unified/payments\n${timestamp}\n${bodyHash}`)
      .digest("base64");

    expect(
      sign({ method: "post", path: "/api/v1/unified/payments", timestamp, body, apiSecret: "secret" }),
    ).toBe(expected);
  });

  it("signs a GET with an empty body", () => {
    const timestamp = "1700000000";
    const emptyHash = createHash("sha256").update("").digest("hex");
    const expected = createHmac("sha256", "secret")
      .update(`GET\n/api/v1/unified/payments\n${timestamp}\n${emptyHash}`)
      .digest("base64");

    expect(
      sign({ method: "GET", path: "/api/v1/unified/payments", timestamp, body: "", apiSecret: "secret" }),
    ).toBe(expected);
  });
});

describe("request headers", () => {
  it("sends the six HMAC headers with a valid signature", async () => {
    const captured = capture("post");
    const request = createTransport(config);

    const result = await request({
      method: "POST",
      path: PATH,
      body: { json: { hello: "world" } },
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    expect(result).toEqual({ ok: true, value: { pong: true }, requestId: req.headers.get("X-Request-Id") });
    expect(req.headers.get("X-Client-Id")).toBe("client_123");
    expect(req.headers.get("X-API-Key")).toBe("key_123");
    expect(req.headers.get("X-User-Guid")).toBe("user_1");
    expect(req.headers.get("Content-Type")).toBe("application/json");
    expect(req.headers.get("X-Timestamp")).toMatch(/^\d{10}$/);
    expect(req.headers.get("X-Request-Id")).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    expect(new TextDecoder().decode(req.body)).toBe('{"hello":"world"}');
    expect(req.headers.get("X-Signature")).toBe(
      expectedSignature(req.method, req.url.pathname, req.headers.get("X-Timestamp")!, req.body),
    );
    expect(req.headers.get("Authorization")).toBeNull();
  });

  it("signs a GET without a body over the empty string", async () => {
    const captured = capture("get");
    const request = createTransport(config);

    await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    expect(req.body.byteLength).toBe(0);
    expect(req.headers.get("X-Signature")).toBe(
      expectedSignature("GET", PATH, req.headers.get("X-Timestamp")!, ""),
    );
  });

  it("adds a bearer token next to the HMAC headers", async () => {
    const captured = capture("get");
    const request = createTransport(config);

    await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1", accessToken: "jwt_abc" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    expect(req.headers.get("Authorization")).toBe("Bearer jwt_abc");
    expect(req.headers.get("X-Signature")).not.toBeNull();
    expect(req.headers.get("X-User-Guid")).toBe("user_1");
  });

  it("sends the caller's request ID and returns it", async () => {
    const captured = capture("get");
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1", requestId: "req_retry_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(received(captured).headers.get("X-Request-Id")).toBe("req_retry_1");
    expect(result.requestId).toBe("req_retry_1");
  });

  it("returns the sent request ID with an error", async () => {
    const captured = capture("get", () => HttpResponse.json({ message: "Conflict" }, { status: 409 }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(result.ok).toBe(false);
    expect(result.requestId).toBe(received(captured).headers.get("X-Request-Id"));
  });

  it("sends only Authorization for webhook auth", async () => {
    const captured = capture("post");
    const request = createTransport(config);

    await request({
      method: "POST",
      path: PATH,
      body: { json: { url: "https://example.test/hook" } },
      auth: { kind: "webhook", webhookApiKey: "whk_123" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    expect(req.headers.get("Authorization")).toBe("Bearer whk_123");
    for (const name of ["X-Signature", "X-User-Guid", "X-Client-Id", "X-API-Key", "X-Timestamp", "X-Request-Id"]) {
      expect(req.headers.get(name)).toBeNull();
    }
  });

  it("passes extra headers through", async () => {
    const captured = capture("post");
    const request = createTransport(config);

    await request({
      method: "POST",
      path: PATH,
      body: { json: {} },
      auth: { kind: "hmac", userGuid: "user_1" },
      headers: { "Idempotency-Key": "idem_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(received(captured).headers.get("Idempotency-Key")).toBe("idem_1");
  });
});

describe("multipart", () => {
  it("signs the exact bytes received and sends the boundary", async () => {
    const captured = capture("post");
    const request = createTransport(config);
    const form = new FormData();
    form.append("name", "statement");
    form.append("file", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "doc.pdf");

    await request({
      method: "POST",
      path: PATH,
      body: { form },
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    const contentType = req.headers.get("content-type")!;
    expect(contentType).toMatch(/^multipart\/form-data; boundary=/);
    const boundary = contentType.split("boundary=")[1];
    expect(new TextDecoder().decode(req.body)).toContain(boundary);
    expect(req.headers.get("X-Signature")).toBe(
      expectedSignature("POST", PATH, req.headers.get("X-Timestamp")!, req.body),
    );
  });
});

describe("query", () => {
  it("drops undefined values and signs the path without the query string", async () => {
    const captured = capture("get");
    const request = createTransport(config);

    await request({
      method: "GET",
      path: PATH,
      query: { page: 2, status: "open", cursor: undefined },
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    const req = received(captured);
    expect(req.url.search).toBe("?page=2&status=open");
    expect(req.url.searchParams.has("cursor")).toBe(false);
    expect(req.headers.get("X-Signature")).toBe(
      expectedSignature("GET", PATH, req.headers.get("X-Timestamp")!, ""),
    );
  });
});

describe("errors", () => {
  it.each([
    [400, "BAD_REQUEST"],
    [401, "UNAUTHORIZED"],
    [404, "NOT_FOUND"],
    [409, "CONFLICT"],
    [429, "TOO_MANY_REQUESTS"],
    [500, "INTERNAL_SERVER_ERROR"],
  ])("maps a %i error envelope to an api error", async (status, httpStatus) => {
    const body = { status: "ERROR", message: `Failed with ${httpStatus}`, httpStatus, data: null };
    capture("get", () => HttpResponse.json(body, { status }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "envelope", schema: Pong },
    });

    expect(result).toEqual({
      ok: false,
      error: {
        type: "api",
        status,
        httpStatus,
        code: null,
        message: `Failed with ${httpStatus}`,
        body,
      },
      requestId: expect.any(String),
    });
  });

  it("maps a non-JSON 502 to an api error with the text as message", async () => {
    capture("get", () => HttpResponse.text("Bad Gateway from proxy", { status: 502 }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "envelope", schema: Pong },
    });

    expect(result).toMatchObject({
      ok: false,
      error: { type: "api", status: 502, httpStatus: null, code: null, message: "Bad Gateway from proxy" },
    });
  });

  it("maps a 200 envelope with success false to an api error", async () => {
    const body = { success: false, code: "E_DECLINED", message: "Card declined", data: null };
    capture("get", () => HttpResponse.json(body));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "envelope", schema: Pong },
    });

    expect(result).toMatchObject({
      ok: false,
      error: { type: "api", status: 200, httpStatus: null, code: "E_DECLINED", message: "Card declined", body },
    });
  });

  it("maps a fetch rejection to a network error", async () => {
    capture("get", () => HttpResponse.error());
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "envelope", schema: Pong },
    });

    expect(result).toMatchObject({ ok: false, error: { type: "network" }, requestId: expect.any(String) });
  });

  it("maps a body that fails the schema to a parse error with issues", async () => {
    capture("get", () => HttpResponse.json({ pong: "yes" }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.type).toBe("parse");
    expect(result.error).toMatchObject({ body: { pong: "yes" } });
    if (result.error.type !== "parse") return;
    expect(result.error.issues).toEqual([expect.objectContaining({ path: ["pong"] })]);
  });
});

describe("success responses", () => {
  it("returns data from an envelope", async () => {
    capture("get", () =>
      HttpResponse.json({ success: true, code: "OK", timestamp: "2026-01-01", data: { pong: true } }),
    );
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "envelope", schema: Pong },
    });

    expect(result).toEqual({ ok: true, value: { pong: true }, requestId: expect.any(String) });
  });

  it("returns a raw body", async () => {
    capture("get", () => HttpResponse.json({ pong: true }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(result).toEqual({ ok: true, value: { pong: true }, requestId: expect.any(String) });
  });

  it("returns binary bytes", async () => {
    const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x00, 0xff]);
    capture("get", () => new HttpResponse(bytes, { headers: { "Content-Type": "application/pdf" } }));
    const request = createTransport(config);

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "binary" },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(new Uint8Array(result.value)).toEqual(bytes);
  });
});

describe("environment", () => {
  it.each([
    ["production", "https://yorbisapp.com"],
    ["sandbox", "https://test.unified.yorbisapp.com"],
  ] as const)("sends %s requests to %s", async (environment, origin) => {
    const urls: string[] = [];
    server.use(
      http.get(`${origin}${PATH}`, ({ request }) => {
        urls.push(request.url);
        return HttpResponse.json({ pong: true });
      }),
    );
    const request = createTransport({ ...config, environment });

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(result.ok).toBe(true);
    expect(urls).toEqual([`${origin}${PATH}`]);
  });

  it("defaults to sandbox", async () => {
    const urls: string[] = [];
    server.use(
      http.get(`https://test.unified.yorbisapp.com${PATH}`, ({ request }) => {
        urls.push(request.url);
        return HttpResponse.json({ pong: true });
      }),
    );
    const request = createTransport(config);

    await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(urls).toEqual([`https://test.unified.yorbisapp.com${PATH}`]);
  });

  it("uses baseUrl over environment", async () => {
    const urls: string[] = [];
    server.use(
      http.get(`https://custom.example.test${PATH}`, ({ request }) => {
        urls.push(request.url);
        return HttpResponse.json({ pong: true });
      }),
    );
    const request = createTransport({
      ...config,
      environment: "production",
      baseUrl: "https://custom.example.test",
    });

    const result = await request({
      method: "GET",
      path: PATH,
      auth: { kind: "hmac", userGuid: "user_1" },
      response: { kind: "raw", schema: Pong },
    });

    expect(result.ok).toBe(true);
    expect(urls).toEqual([`https://custom.example.test${PATH}`]);
  });
});

describe("createYorbis", () => {
  it("returns all 8 namespaces", () => {
    const yorbis = createYorbis(config);

    expect(Object.keys(yorbis).sort()).toEqual([
      "beneficiaries",
      "cardPayments",
      "merchants",
      "onboarding",
      "payments",
      "transactions",
      "virtualAccounts",
      "webhooks",
    ]);
  });
});

describe("orNull", () => {
  it("parses an absent or null field to null and keeps a present value", () => {
    const schema = z.object({ a: orNull(z.string()), b: orNull(z.string()), c: orNull(z.string()) });

    expect(schema.parse({ b: null, c: "x" })).toStrictEqual({ a: null, b: null, c: "x" });
  });
});
