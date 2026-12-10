# Phase 00 — Foundation

**Scope:** the core that phases 01–08 depend on. This phase adds no endpoints.

## Package setup

- `pnpm add zod`. Let pnpm resolve the version. Do not hand-write a version.
- In `package.json`:
  - Set `name` to `@deck/yorbis-sdk`.
  - Remove `main`.
  - Add `exports`:
    ```json
    { "./v1": { "types": "./dist/v1/index.d.ts", "default": "./dist/v1/index.js" } }
    ```
  - Add a `build` script: `tsc -p tsconfig.build.json`.
- Keep `vitest.config.ts`, `src/test-helpers/server.ts`, and `src/test-helpers/setup.ts` as they are.

## `src/v1/core/result.ts`

```ts
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
```

Add no `map` / `andThen` helpers until two real callers need one.

## `src/v1/core/errors.ts`

`YorbisError` is a discriminated union on `type`:

| `type` | When | Fields |
|---|---|---|
| `"api"` | The response status is not 2xx, or a 2xx envelope has `success: false` | `status: number` (HTTP status), `httpStatus: string | null` (e.g. `BAD_REQUEST`), `code: string | null`, `message: string`, `body: unknown` |
| `"network"` | `fetch` rejected | `message: string`, `cause: unknown` |
| `"parse"` | The body is not JSON, or zod rejected it | `message: string`, `issues: z.core.$ZodIssue[] | null`, `body: unknown` |

The source of `"api"` errors is the documented error envelope:

```json
{ "status": "ERROR", "message": "…", "httpStatus": "BAD_REQUEST", "data": null }
```

If a non-2xx body is not JSON (for example, a 502 from a proxy), return `"api"` with the HTTP status and the text body as `message`. Do not return `"parse"` in that case.

## `src/v1/core/signer.ts`

This module implements the algorithm from `/docs/authentication`:

```
body_sha256 = SHA256_HEX(raw_body)            // "" when there is no body
base_string = "{METHOD}\n{PATH}\n{X-Timestamp}\n{body_sha256}"
X-Signature = Base64(HMAC-SHA256(base_string, apiSecret))
```

- Use `node:crypto` (`createHash`, `createHmac`).
- `METHOD` is uppercase. `PATH` starts with `/api/…` and excludes the query string. This is an unverified assumption (see README).
- The function takes `body: string | Uint8Array` and hashes the exact bytes that the transport sends.

## `src/v1/core/transport.ts`

`createTransport(config)` returns one `request()` function. The resource modules call it. Export its type as `Transport` (`ReturnType<typeof createTransport>`). Do not name it `Request`, because that name shadows the global fetch `Request`.

Phases 01–08 cannot change this module. It MUST support every request kind they need: JSON body, no body, query string, path params, multipart, binary response, the bearer token, webhook auth, and the `Idempotency-Key` header.

**Config (`YorbisConfig`):**

| Field | Type | Notes |
|---|---|---|
| `clientId` | `string` | `X-Client-Id` |
| `apiKey` | `string` | `X-API-Key` |
| `apiSecret` | `string` | Signs requests. Never sent. |
| `environment` | `"sandbox" \| "production"` | Optional. Defaults to `"sandbox"`. |
| `baseUrl` | `string` | Optional. Overrides `environment`. |
| `fetch` | `typeof fetch` | Optional. Defaults to `globalThis.fetch`. |

Base URLs:
- `sandbox`: `https://test.unified.yorbisapp.com`
- `production`: `https://yorbisapp.com`

**Request input:**

| Field | Notes |
|---|---|
| `method` | `"GET"` or `"POST"` |
| `path` | Wire path with params filled in, e.g. `/api/v1/unified/payment-intents/pi_123`. Encode path params with `encodeURIComponent`. |
| `query?` | `Record<string, string \| number \| undefined>`. Drop `undefined` values. |
| `body?` | `{ json: unknown }`, or `{ form: FormData }` for multipart |
| `auth` | `{ kind: "hmac"; userGuid; accessToken? }` or `{ kind: "webhook"; webhookApiKey }` |
| `headers?` | Extra headers, e.g. `Idempotency-Key` |
| `response` | `{ kind: "raw"; schema }`, `{ kind: "envelope"; schema }`, or `{ kind: "binary" }` |

**Behavior:**

1. Serialize a JSON body once with `JSON.stringify`. Send that same string and sign it.
2. For multipart, run `const req = new Request(url, { method, body: form })`. Read `await req.arrayBuffer()` and `req.headers.get("content-type")`. Sign those bytes, and send them with that `content-type` so the boundary matches.
3. For `auth.kind === "hmac"`, set these headers:
   - `X-Client-Id`
   - `X-API-Key`
   - `X-Timestamp`: `Math.floor(Date.now() / 1000)` as a string
   - `X-Request-Id`: `crypto.randomUUID()`
   - `X-Signature`
   - `X-User-Guid`
   - `Authorization: Bearer <accessToken>`, only when `accessToken` is set
4. For `auth.kind === "webhook"`, send only `Authorization: Bearer <webhookApiKey>`. Do not sign.
5. Set `Content-Type: application/json` for JSON bodies.
6. Catch a `fetch` rejection and return `err({ type: "network", … })`.
7. When the status is not 2xx, parse the error body (see `errors.ts`) and return `err({ type: "api", … })`.
8. When the status is 2xx, return the result of `parseSuccess` from `envelope.ts`.

## `src/v1/core/envelope.ts`

`parseSuccess(response, spec)` handles the three success shapes:

| Kind | Body | Returns |
|---|---|---|
| `raw` | The payload itself (Beneficiaries, wallet balance, Card Payments) | `spec.schema.safeParse(json)` |
| `envelope` | `{ success: boolean, code?: string, message?: string, data: … }`. Other keys (`details`, `httpStatus`, `timestamp`, `error`, `status`) MAY be present and are ignored. | When `success` is `false`: an `"api"` error. Otherwise `spec.schema.safeParse(json.data)`. |
| `binary` | PDF bytes | `ok(await response.arrayBuffer())` |

Any zod failure becomes `err({ type: "parse", issues, body })`.

Do not add a shared casing helper in this phase. Phases 01–08 map fields per field in each `z.transform`, and they run in parallel without access to a shared helper. Phase 09 decides whether a shared helper is worth extracting.

## `src/v1/client.ts`

```ts
export function createYorbis(config: YorbisConfig) {
  const request = createTransport(config);
  return {
    beneficiaries: beneficiaries(request),
    transactions: transactions(request),
    virtualAccounts: virtualAccounts(request),
    cardPayments: cardPayments(request),
    onboarding: onboarding(request),
    webhooks: webhooks(request),
    merchants: merchants(request),
    payments: payments(request),
  };
}
export type Yorbis = ReturnType<typeof createYorbis>;
```

## Resource stubs

Phases 01–08 run in parallel worktrees, so this phase creates every shared wiring point up front. For each of the 8 tags, create `src/v1/resources/<tag>.ts`:

```ts
import type { Transport } from "../core/transport.js";

export function beneficiaries(request: Transport) {
  return {};
}
```

Each resource phase replaces the body of its own stub. It does not touch `client.ts` or `index.ts`.

## `src/v1/index.ts`

The entry re-exports `createYorbis`, `Yorbis`, `YorbisConfig`, `RequestOptions`, `BearerRequestOptions`, `Result`, and `YorbisError`. It also has one line per tag:

```ts
export type * from "./resources/beneficiaries.js";
```

With these lines, each resource phase exports its public types from its own `<tag>.ts`, and they reach the package entry without an edit to `index.ts`. `export type *` keeps the namespace factory functions out of the public API.

## Tests (test subagent)

File: `src/v1/core/core.test.ts`. Use a throwaway `request()` call against a dummy path such as `/api/v1/unified/ping`, so these tests do not depend on any resource.

- **Signer:** compute the expected signature in the test with `node:crypto`, then compare it with `sign()`. Cover both cases:
  - POST with a JSON body;
  - GET with an empty body (`sha256("")`).
- **Headers:** capture the request in an msw resolver. Assert:
  - all six HMAC headers are present;
  - `X-Timestamp` is a 10-digit seconds value;
  - `X-Request-Id` is a UUID;
  - `X-Signature` equals the signature recomputed from the captured method, path, timestamp, and body.
- **Bearer:** `accessToken` adds `Authorization: Bearer …` next to the HMAC headers.
- **Webhook auth:** only `Authorization` is sent; no `X-Signature` is present.
- **Multipart:** the signature equals the HMAC of the exact bytes that msw received, and `content-type` contains the boundary.
- **Query:** `undefined` values are dropped, and the query string is not part of the signed path.
- **Error handler:**
  - the documented error envelope at 400, 401, 404, 409, 429, and 500 maps to `"api"` with the matching `status`, `httpStatus`, and `message`;
  - a non-JSON 502 maps to `"api"` with the text as `message`;
  - a 200 envelope with `success: false` maps to `"api"`;
  - `HttpResponse.error()` maps to `"network"`;
  - a 200 body that fails the schema maps to `"parse"` with `issues`.
- **Environment:** `production` sends to `https://yorbisapp.com`, `sandbox` sends to `https://test.unified.yorbisapp.com`, and `baseUrl` overrides both.

## Docs (tsdoc subagent)

Document `createYorbis`, `Yorbis`, `YorbisConfig` (every property, with `@defaultValue` for `environment`), `RequestOptions`, `Result`, and each `YorbisError` variant. Add `@packageDocumentation` to `src/v1/index.ts`, pointing at `createYorbis`. Link `/docs/authentication`, `/docs/errors`, and `/docs/environments` with `@see`.

## Done when

- `pnpm test --run` and `pnpm typecheck` pass.
- `createYorbis({...})` returns an object with all 8 namespaces, each empty.
- The work is committed on the main branch, so the 8 worktrees can branch from it.
