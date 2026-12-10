import type { YorbisError } from "./errors.js";

/**
 * The outcome of an SDK call: either a value or an error, never a throw.
 *
 * @remarks
 * Check `ok` to narrow the union:
 * - `ok: true` — the call succeeded and `value` holds the result.
 * - `ok: false` — the call failed and `error` describes why.
 *
 * @typeParam T - The success value.
 * @typeParam E - The error value; a {@link YorbisError} for SDK methods.
 * @public
 */
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

/**
 * The {@link Result} of an SDK method that signs its request, plus the ID the request was sent with.
 *
 * @remarks
 * `requestId` is the `X-Request-Id` header of the request: the `requestId` option when the
 * caller set one, otherwise a UUID the SDK generated. It is present on success and on failure.
 * To retry a failed call as the same request, pass it back as the `requestId` option.
 *
 * @typeParam T - The success value.
 * @public
 */
export type RequestResult<T> = Result<T, YorbisError> & {
  /** The `X-Request-Id` the request was sent with. */
  requestId: string;
};

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
