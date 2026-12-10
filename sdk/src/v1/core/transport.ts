import type { createYorbis } from "../client.js";
import { parseSuccess, type ResponseSpec, type ResponseValue } from "./envelope.js";
import { apiError, type YorbisError } from "./errors.js";
import { err, type RequestResult, type Result } from "./result.js";
import { sign } from "./signer.js";

/**
 * Credentials and connection settings for {@link createYorbis}.
 *
 * @see https://dev.unified.yorbisapp.com/docs/authentication
 * @see https://dev.unified.yorbisapp.com/docs/environments
 * @public
 */
export type YorbisConfig = {
  /** Your Yorbis client ID, sent as the `X-Client-Id` header. */
  clientId: string;
  /** Your Yorbis API key, sent as the `X-API-Key` header. */
  apiKey: string;
  /**
   * Your Yorbis API secret, used to sign every request and never sent.
   *
   * @remarks
   * Each request carries an HMAC-SHA256 signature over the HTTP method, the
   * path, the `X-Timestamp` header and the SHA-256 hash of the body.
   *
   * The signed path is URL-encoded and excludes the query string. For a multipart
   * body, the hash covers the multipart bytes that are sent. The Yorbis docs do
   * not specify these two cases.
   */
  apiSecret: string;
  /**
   * The environment to send requests to. Ignored when {@link YorbisConfig.baseUrl} is set.
   *
   * @remarks
   * - `"sandbox"` — `https://test.unified.yorbisapp.com`; test data only.
   * - `"production"` — `https://yorbisapp.com`; live data.
   *
   * @defaultValue `"sandbox"`
   */
  environment?: "sandbox" | "production";
  /**
   * Base URL for every request, overriding {@link YorbisConfig.environment}.
   * Use it to point the client at a proxy or mock server.
   *
   * @defaultValue The base URL of {@link YorbisConfig.environment}.
   */
  baseUrl?: string;
  /**
   * The `fetch` implementation used to send requests.
   *
   * @defaultValue `globalThis.fetch`
   */
  fetch?: typeof fetch;
};

/**
 * Per-request options for methods that act on behalf of a user.
 *
 * @public
 */
export type RequestOptions = {
  /** The GUID of the user the request acts for, sent as the `X-User-Guid` header. */
  userGuid: string;
  /**
   * The ID of this request, sent as the `X-Request-Id` header. Pass the ID of a failed
   * request to retry it as the same request.
   *
   * @defaultValue A new random UUID for each call.
   */
  requestId?: string;
};

/**
 * Per-request options for methods that also need a user access token.
 *
 * @public
 */
export type BearerRequestOptions = RequestOptions & {
  /**
   * The user's access token, sent as `Authorization: Bearer <accessToken>`.
   * The Yorbis API does not document how this token is issued.
   */
  accessToken: string;
};

type HmacAuth = { kind: "hmac"; accessToken?: string } & RequestOptions;
type WebhookAuth = { kind: "webhook"; webhookApiKey: string };
type Auth = HmacAuth | WebhookAuth;

type RequestInput<S extends ResponseSpec, A extends Auth = Auth> = {
  method: "GET" | "POST";
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: { json: unknown } | { form: FormData };
  auth: A;
  headers?: Record<string, string>;
  response: S;
};

const BASE_URLS = {
  sandbox: "https://test.unified.yorbisapp.com",
  production: "https://yorbisapp.com",
};

export function createTransport(config: YorbisConfig) {
  const baseUrl = config.baseUrl ?? BASE_URLS[config.environment ?? "sandbox"];

  async function send<S extends ResponseSpec>(
    input: RequestInput<S>,
    requestId: string,
  ): Promise<Result<ResponseValue<S>, YorbisError>> {
    const url = new URL(baseUrl + input.path);
    for (const [key, value] of Object.entries(input.query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    const headers = new Headers(input.headers);
    let body: string | Uint8Array<ArrayBuffer> | undefined;
    if (input.body && "json" in input.body) {
      body = JSON.stringify(input.body.json);
      headers.set("Content-Type", "application/json");
    } else if (input.body) {
      // Serialize the form once so the signed bytes and the multipart boundary match what is sent.
      const serialized = new Request(url, { method: input.method, body: input.body.form });
      body = new Uint8Array(await serialized.arrayBuffer());
      headers.set("Content-Type", serialized.headers.get("content-type") ?? "");
    }

    if (input.auth.kind === "webhook") {
      headers.set("Authorization", `Bearer ${input.auth.webhookApiKey}`);
    } else {
      const timestamp = String(Math.floor(Date.now() / 1000));
      headers.set("X-Client-Id", config.clientId);
      headers.set("X-API-Key", config.apiKey);
      headers.set("X-Timestamp", timestamp);
      headers.set("X-Request-Id", requestId);
      headers.set("X-User-Guid", input.auth.userGuid);
      headers.set(
        "X-Signature",
        sign({
          method: input.method,
          path: input.path,
          timestamp,
          body: body ?? "",
          apiSecret: config.apiSecret,
        }),
      );
      if (input.auth.accessToken) {
        headers.set("Authorization", `Bearer ${input.auth.accessToken}`);
      }
    }

    let response: Response;
    try {
      response = await (config.fetch ?? globalThis.fetch)(url, {
        method: input.method,
        headers,
        body,
      });
    } catch (cause) {
      return err({
        type: "network",
        message: cause instanceof Error ? cause.message : String(cause),
        cause,
      });
    }

    if (!response.ok) return err(await apiError(response));
    return (await parseSuccess(response, input.response)) as Result<ResponseValue<S>, YorbisError>;
  }

  function request<S extends ResponseSpec>(
    input: RequestInput<S, HmacAuth>,
  ): Promise<RequestResult<ResponseValue<S>>>;
  function request<S extends ResponseSpec>(
    input: RequestInput<S, WebhookAuth>,
  ): Promise<Result<ResponseValue<S>, YorbisError>>;
  async function request<S extends ResponseSpec>(input: RequestInput<S>) {
    if (input.auth.kind === "webhook") return send(input, "");
    const requestId = input.auth.requestId ?? crypto.randomUUID();
    return { ...(await send(input, requestId)), requestId };
  }

  return request;
}

export type Transport = ReturnType<typeof createTransport>;
