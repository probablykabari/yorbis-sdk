import { setupServer } from "msw/node";

/**
 * Shared msw server. `setup.ts` starts it with `onUnhandledFrame: "error"`, so
 * any request without a handler fails the test. Register handlers per test.
 *
 * @example
 * ```ts
 * import { HttpResponse, http } from "msw/http";
 * import { expect, test } from "vitest";
 * import { server, yorbisApi } from "../test-helpers/server.js";
 *
 * test("fetches a ping", async () => {
 *   server.use(
 *     http.get(yorbisApi("/ping/:id"), ({ params }) => HttpResponse.json({ id: params.id })),
 *   );
 *
 *   const res = await fetch("https://test.unified.yorbisapp.com/api/ping/1");
 *   expect(await res.json()).toEqual({ id: "1" });
 * });
 * ```
 */
export const server = setupServer();

/**
 * URL pattern for a Yorbis API path. The wildcard matches both the sandbox
 * (`https://test.unified.yorbisapp.com`) and production (`https://yorbisapp.com`) hosts.
 *
 * @example
 * ```ts
 * http.post(yorbisApi("/users/:id"), resolver);
 * ```
 */
export const yorbisApi = (path: string) => `https://*yorbisapp.com/api${path}`;
