---
name: tsdoc
description: How and when to write TSDoc comments in this SDK, including which parts of every exported function, method, class, interface, type alias, enum, constant and error class must be documented, and which tags to use (@param, @typeParam, @returns, @throws, @remarks, @defaultValue, @see, @deprecated, @public/@beta/@alpha/@internal). Use this skill whenever you add, change, rename or review an exported symbol in src/, write or fix doc comments, add an options type or error class, change a public signature, or the user mentions TSDoc, JSDoc, doc comments, API docs or documenting the SDK, even if they do not say "TSDoc".
---

# TSDoc for yorbis-sdk

The SDK ships to npm. Its doc comments are the API reference: consumers read them in editor hovers and in generated docs, and they never see `src/`. A missing or wrong comment on an export is a defect in the product. Internal code is different: it is read by maintainers who have the source, so it follows the global rule of "no doc comments unless usage is unclear from the types".

## When to write TSDoc

Decide by asking: *can a consumer of the published package reach this symbol?*

- **Public API (reachable from a package entry point, e.g. re-exported from `src/index.ts`)** — document it fully, following the per-kind rules below. This includes every member a consumer can touch: public methods, public properties, constructor, each property of an exported options/result type, each enum member.
- **Exported from a module but not from the package** — internal. No TSDoc, unless its usage genuinely cannot be read from its name and types (then a summary and the tags needed to remove the doubt). Test helpers in `src/test-helpers/` fall here.
- **Not exported** — no TSDoc. Use a plain `//` comment only for a non-obvious *why* (a workaround, an ordering constraint).

Write or update the comment in the **same edit** that adds or changes the symbol. A signature change with stale docs (renamed param, new throw, changed default) is worse than no docs, because hovers will state something false.

## Writing rules that apply to every comment

- **Summary first.** One sentence, ending with a period, on the first line. It says what the symbol *does or is* for the caller, not how it is implemented.
  - Functions/methods: start with a third-person verb. "Creates a payment intent." not "This method creates…" or "Create…".
  - Types/classes/constants: a noun phrase. "Options for {@link YorbisClient}."
  - Do not restate the name ("getUser — gets the user") or the types. Add what the signature cannot say: units, side effects, network calls, idempotency, which environment.
- **No types in tags.** TypeScript already has them; `@param {string} id` is JSDoc, not TSDoc, and will drift. Write `@param id - …`.
- **Hyphen after the param name.** `@param userId - The user's ID.` The TSDoc parser requires the hyphen.
- **Link, don't repeat.** Use `{@link Symbol}` or `{@link Symbol.member}` to point at other SDK symbols. Use `@see` for related reading.
- **Plain, present tense.** "Returns", "Throws", "Defaults to". No "will", "simply", "just", "basically".
- **Tag order:** summary → `@remarks` → `@typeParam` → `@param` → `@returns` → `@throws` → `@defaultValue` → `@example` → `@see` → `@deprecated` → release tag.

## Voice: document this library, not Yorbis

This SDK is a third-party client. The API reference on the docs site is generated from these comments, so they follow the same voice rules as the markdown docs (the `markdown-docs` skill). Its reader already uses Yorbis and reads a comment to learn what *this library* does.

Keep a sentence only if it states what the library does, returns, requires or does not check. If a sentence explains *why* by pointing at the Yorbis API, its schema or its docs, keep the library fact and drop the explanation. Delete the sentence if nothing is left.

| Before | After |
|---|---|
| Every field is `null` when the API omits it, because the API schema marks none of them as required. | Every field is `null` when the API omits it. |
| Requires an `accessToken` in `options`; the API does not document where it comes from. | Requires an `accessToken` in `options`. |
| The webhook API key that Yorbis provisions, separate from the HMAC credentials. | The webhook API key. |
| The API returns this cursor but declares no cursor parameter, so the SDK method cannot request the next page. | No method accepts this cursor. |
| Unlike the signed methods, the result carries no `requestId`. | The result carries no `requestId`. |

Leave out of public comments:

- How Yorbis works: its signing scheme, auth headers, retries, key provisioning. Link the Yorbis page with `@see` instead of restating it.
- Gaps or guesses about the Yorbis docs ("not documented", "the docs do not say", "per the API example", "unverified"). Record them in `notes/upstream-api.md`.
- "X, not Y" and "Unlike …" contrasts that frame a symbol by what it does not do, or as an exception to the rest of the SDK.
- Internal terms ("signed methods", "HMAC methods"). Use public type and function names.

Keep, because they are about the library: "`null` when the API omits it", "assigned by the API", "the API applies its own default", and what the SDK does not validate.

Internal `//` comments are for maintainers with the source. They MAY state an API fact when it is the reason for the code (`// Unknown event types must still parse: the API can add types before the SDK does.`).

## Release tags

Every public export carries exactly **one** release tag, as the last line of its comment. It tells consumers how stable the symbol is, and lets build tooling filter declarations.

| Tag | Meaning |
|---|---|
| `@public` | Stable. Breaking changes need a major version. Default choice for shipped API. |
| `@beta` | Usable, but the shape may change in a minor version. |
| `@alpha` | Early; may change or vanish in any release. |
| `@internal` | Exported for technical reasons (e.g. shared across entry points) but not for consumers. Name it so a consumer would not reach for it, and do not re-export it from `src/index.ts`. |

Members (methods, properties) inherit the release tag of their container; tag a member only when it differs (e.g. a `@beta` method on a `@public` class).

`@deprecated` is separate from the release tag. Its text must say what to use instead and, if known, when it will be removed: `@deprecated Use {@link YorbisClient.listOrders} instead. Removed in 2.0.`

## What each kind of symbol needs

"Required" below applies to public API. Optional tags are added when they carry information; do not add empty or obvious ones.

### Functions and methods

Required:
- Summary.
- `@param name - …` for **every** parameter, in signature order. For a destructured options object, document the parameter (`@param options - …`) and put per-field docs on the options type, not here.
- `@returns …` unless the return type is `void`. For a `Promise`, describe what it **resolves to** ("Resolves to the created order."). For `Promise<void>`, omit `@returns` and put the completion meaning in the summary.
- `@typeParam T - …` for every generic parameter.
- `@throws` once per distinct error the caller can catch, naming the class and the condition: `@throws {@link YorbisApiError} When the API responds with a 4xx or 5xx status.` For async functions, these are rejections; still use `@throws`.

Optional: `@remarks` (rate limits, retries, pagination behavior, side effects beyond the return value), `@see`, `@example` when the correct call is not obvious from the signature.

Overloads: document each overload signature; the implementation signature gets nothing.

Getters/setters: document the getter only, as a property (noun-phrase summary).

### Classes

- Summary on the class: what the instance represents and its lifetime ("A client for the Yorbis API. Create one per API key and reuse it.").
- Constructor: summary + `@param` for each param + `@throws` if construction can fail. If the constructor is not for consumers, mark it `@internal` and point to the factory in the class `@remarks`.
- Each public method and property: by its own kind rules.
- `@remarks` for thread/concurrency notes, resource cleanup, or required call order.

### Interfaces and object type aliases (options, results, payloads)

- Summary on the type saying where it is used: "Options for {@link createClient}." / "An order as returned by {@link YorbisClient.getOrder}."
- **Every property** gets its own `/** … */` with a summary. This is the part most often skipped and the part consumers hover most.
- Optional properties with a default: `@defaultValue` with the literal value in backticks: ``@defaultValue `30_000` ``. If the default is computed, describe it in words ("The production base URL.").
- Units and formats belong in the property summary: "Request timeout in milliseconds.", "ISO 8601 timestamp in UTC.", "Amount in minor currency units (cents)."
- `readonly` fields that the SDK fills in (IDs, timestamps): say so ("Assigned by the API.").

### Union and literal types, enums

- Summary on the type.
- Enum: a `/** … */` on **every member**.
- String-literal union: explain each value in `@remarks` as a list, since members of a union cannot carry their own comments:

```ts
/**
 * The environment the client sends requests to.
 *
 * @remarks
 * - `"sandbox"` — `https://test.unified.yorbisapp.com/api`; test data only.
 * - `"production"` — `https://yorbisapp.com/api`; live data.
 *
 * @public
 */
export type YorbisEnvironment = "sandbox" | "production";
```

### Error classes

- Summary: when the SDK throws it.
- Each public property (status code, error code, request ID) documented like any property, including what values to expect.
- `@see` the methods that throw it is optional; the methods' own `@throws` are required.

### Constants

- Summary + why a consumer would use it. If it is a value consumers should not depend on, it should not be public.

### Module / package entry

`src/index.ts` gets a `@packageDocumentation` comment at the top: one-paragraph overview of the SDK and the first symbol to look at.

## Example: a public method and its options type

```ts
/**
 * Options for {@link YorbisClient.listOrders}.
 *
 * @public
 */
export interface ListOrdersOptions {
  /**
   * Maximum number of orders per page.
   *
   * @defaultValue `50`
   */
  limit?: number;
  /** Cursor from a previous page's {@link OrderPage.nextCursor}. Omit for the first page. */
  cursor?: string;
}

export class YorbisClient {
  /**
   * Lists the account's orders, newest first, one page at a time.
   *
   * @remarks
   * Makes one `GET /orders` request. Call again with the returned
   * `nextCursor` to fetch the next page.
   *
   * @param options - Paging options.
   * @returns Resolves to one page of orders.
   * @throws {@link YorbisApiError} When the API responds with a non-2xx status.
   * @throws {@link YorbisNetworkError} When the request cannot reach the API.
   * @see {@link YorbisClient.getOrder} to fetch a single order.
   */
  listOrders(options?: ListOrdersOptions): Promise<OrderPage> {
    // …
  }
}
```

The method has no release tag of its own: it inherits `@public` from the class.

The names above are illustrative; use the SDK's real symbols.

## Things that are not TSDoc

- `@param {Type} name`, `@returns {Type}`, `@type`, `@typedef`, `@callback`, `@memberof`, `@function` — JSDoc-only or redundant with TypeScript. Do not use.
- `@default` — the TSDoc tag is `@defaultValue`.
- `@template` — the TSDoc tag is `@typeParam`.
- `@throws Error` with no link or condition — say which class and when.
- TODOs and implementation notes in a public comment — consumers will read them. Use `@privateRemarks` for notes meant only for maintainers, or a `//` comment inside the body.

## Checklist before finishing

For each public symbol you touched:
1. Summary present, one sentence, says something the signature does not.
2. Every parameter, generic, and (for types) every property documented; names match the current signature exactly.
3. `@returns` describes the resolved value for async functions; absent for `void`/`Promise<void>`.
4. Every error the caller can catch has a `@throws` with a linked class and condition.
5. Optional properties with defaults have `@defaultValue`.
6. Exactly one release tag on each top-level export; `@deprecated` names the replacement.
7. No JSDoc-only tags or braces types.
8. Every sentence passes "Voice: document this library, not Yorbis".
9. `pnpm typecheck` still passes (a broken `{@link}` target is not a type error, so check link targets by eye).
