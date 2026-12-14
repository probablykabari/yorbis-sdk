import * as z from "zod/mini";
import type { Result } from "./result.js";

/**
 * The error carried by a failed {@link Result}. SDK methods return it instead of throwing.
 *
 * @remarks
 * Check `type` to narrow the union:
 * - `"api"` — the API responded with a non-2xx status, or with a 2xx envelope whose
 *   `success` is `false`.
 * - `"network"` — the request did not complete because `fetch` rejected.
 * - `"parse"` — the response body is not JSON or does not match the expected schema.
 *   On a 2xx response, causes include an enum value the schema does not list, a
 *   success envelope without `data`, and a value of a different type than the schema declares.
 *
 * @see https://dev.unified.yorbisapp.com/docs/errors
 * @see {@link https://probablykabari.github.io/yorbis-sdk/behavior/ | How the SDK behaves}
 * @public
 */
export type YorbisError =
  | {
      /** Marks an error reported by the API. */
      type: "api";
      /** The HTTP status code of the response, such as `400`. */
      status: number;
      /** The API's status name from the error body, such as `"BAD_REQUEST"`, or `null` when the body has none. */
      httpStatus: string | null;
      /** The API's error code from the response body, or `null` when the body has none. */
      code: string | null;
      /** The API's error message, or the response text or status text when the body has none. */
      message: string;
      /** The response body, parsed as JSON when possible, otherwise the raw text. */
      body: unknown;
    }
  | {
      /** Marks a request that did not reach the API or get a response. */
      type: "network";
      /** The message of the error `fetch` rejected with. */
      message: string;
      /** The value `fetch` rejected with. */
      cause: unknown;
    }
  | {
      /** Marks a response the SDK could not read. */
      type: "parse";
      /** What went wrong while reading the response. */
      message: string;
      /** The zod issues from schema validation, or `null` when the body is not JSON. */
      issues: z.core.$ZodIssue[] | null;
      /** The response body: parsed JSON, or the raw text when it is not JSON. */
      body: unknown;
    };

const ErrorBody = z.object({
  message: z.optional(z.string()),
  httpStatus: z.optional(z.string()),
  code: z.optional(z.string()),
});

export async function apiError(response: Response): Promise<YorbisError> {
  const text = await response.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {}
  const parsed = ErrorBody.safeParse(body);
  const fields = parsed.success ? parsed.data : {};
  return {
    type: "api",
    status: response.status,
    httpStatus: fields.httpStatus ?? null,
    code: fields.code ?? null,
    message: fields.message ?? (text || response.statusText),
    body,
  };
}
