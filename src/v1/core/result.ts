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

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
