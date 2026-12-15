---
name: markdown-docs
description: Voice and content rules for this repo's markdown docs — CONTRIBUTING.md, sdk/README.md, the root README.md and the docs site pages in docs/src/content/docs (behavior.md, getting-started.md, testing.md). Use this skill whenever you write, edit, review or add a section to any of these files, including when you update behavior.md after a code change, document a new method or feature, or record something you learned about the Yorbis API, even if the user only says "update the docs" or "add a note".
---

# Markdown docs for yorbis-sdk

This SDK is a **third-party** client for the Yorbis API. We do not work for Yorbis. The docs are written by a library author, for developers who already use Yorbis and already know how it works. They come to these docs to learn how *this library* behaves, not how Yorbis behaves.

That one fact decides most questions. If a sentence would also make sense in Yorbis's own docs, it does not belong in ours.

## What each file is for

| File | Purpose | Reader |
|---|---|---|
| `CONTRIBUTING.md` | How to contribute: layout, coding rules, design decisions, how to test, how to write docs. | Maintainers and contributors. |
| `sdk/README.md`, `docs/src/content/docs/getting-started.md` | Install, create a client, handle results, common tasks. | Library users. |
| `docs/src/content/docs/behavior.md` | Rules that apply across methods: null fields, enums, parse errors, validation, request IDs, signing. | Library users. |
| `docs/src/content/docs/testing.md` | The `/testing` entry: mocks, overrides, spies. | Library users. |

## The test for every sentence

Keep a sentence only if it states what **this library** does, returns, requires or does not check. Then:

- If the sentence explains *why* by pointing at the Yorbis API, its schema or its docs, keep the library fact and drop the explanation.
- If nothing is left once the explanation goes, delete the sentence.

| Before | After |
|---|---|
| Most Yorbis response schemas mark no field as required, so most response fields can be `null`. | Most response fields can be `null`. |
| The SDK sends your params as you give them, and the API validates them. | The SDK sends your params as you give them. |
| Seven `merchants` methods take an `accessToken`. The Yorbis API does not document an endpoint that issues this token, so you must get it from Yorbis. | Seven `merchants` methods take an `accessToken`. The SDK sends it as a bearer token. |
| `merchants.uploadDocument` does not need an `accessToken`. The API schema does not require one for this endpoint. | *(delete: the signature already shows it)* |
| `webhooks.register` registers an endpoint. It is authenticated with a webhook API key, not with `apiSecret`. | *(delete the second sentence: it re-explains Yorbis auth and says what the method does not do)* |

## Leave out

- **Yorbis product or API facts** that a user cannot act on through this library: how Yorbis signs requests, how it retries webhooks, what its sandbox does, which keys it issues.
- **Anything already in Yorbis's docs.** Link to it with `@see` in TSDoc if needed; do not restate it.
- **How to use a Yorbis account** ("get this token from Yorbis", "ask Yorbis for a key"). The reader already knows.
- **Gaps in Yorbis's docs**: "the API does not document…", "the schema does not declare…", "the docs do not say…". These go in `notes/upstream-api.md`, which no doc links to.
- **Unverified assumptions** and "report the issue if this fails" notes. Record the assumption in `notes/upstream-api.md`.
- **"X, not Y" contrasts** that say what a function does not do, when the text already says what it does.
- **Code or examples from Yorbis's docs**, including critiques of them. Write the library's own examples.
- **Callouts that frame a feature as an exception** to the rest of the library ("unlike the other methods, this one throws"). Document each feature plainly on its own terms.
- **Internal terms.** Say "methods that return a `RequestResult`", not "signed methods" or "HMAC methods". Use the public type and function names a user can see.

## Keep

These are about the library, so they stay even when they mention the API:

- What a user receives: "`null` when the API omits it", "assigned by the API", "the API applies its own default of `10`".
- What the SDK does **not** check, so the user knows to check it: "The SDK does not check that `endpointUrl` is HTTPS."
- How the SDK builds a request when that changes what the user sees or must do: path escaping, what the signature covers.
- In `CONTRIBUTING.md`, references to the OpenAPI schema and Yorbis docs as *sources* for contributors, and API facts that are the reason for a contributor rule ("Do not add `.check()` refinements. The API validates input.").

## Where things go

| You learned… | Put it in |
|---|---|
| A new consumer-visible rule | `behavior.md` |
| A new method or feature | TSDoc on the symbol (see the `tsdoc` skill); a short section in `getting-started.md` and `sdk/README.md` only for a common task |
| A coding rule or layout change | `CONTRIBUTING.md` |
| A gap, contradiction or guess about the Yorbis API | `notes/upstream-api.md` |

## Before you finish

1. Read every sentence you added or changed against "The test for every sentence".
2. Search the files you touched for phrases that usually mean API commentary: `rg -n -i 'not document|does not say|do not say|API schema|Yorbis docs|unverified|provisions|unlike' <files>`. Every hit MUST be a library fact from "Keep".
3. `pnpm docs:build` passes.
