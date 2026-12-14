---
title: Testing
description: Mock the Yorbis client in your own tests.
---

`@probablykabari/yorbis-sdk/testing` exports `createMockYorbis`. It returns a client with the same shape as `createYorbis` returns, but it sends no requests. It works with any test runner.

## Default responses

Each method resolves to the example response from the Yorbis docs for its endpoint:

```ts
import { createMockYorbis } from "@probablykabari/yorbis-sdk/testing";

const yorbis = createMockYorbis();
const result = await yorbis.beneficiaries.list({ userGuid: "user_1" });
// result.ok === true, result.value holds the docs example as camelCase
```

The default runs the real SDK method against that example, so the value has the same shape and `null` rules as in production. `requestId` is the `requestId` option, or a new UUID. `merchants.downloadAgreement` resolves to an empty `ArrayBuffer`.

## Override a method

Pass replacement methods, grouped by namespace. Build their results with `ok` and `err`:

```ts
import { createMockYorbis, err, ok } from "@probablykabari/yorbis-sdk/testing";

const yorbis = createMockYorbis({
  beneficiaries: {
    list: async () => ok([]),
    create: async () =>
      err({ type: "api", status: 400, httpStatus: "BAD_REQUEST", code: null, message: "Invalid", body: null }),
  },
});
```

An override replaces that method only. Other methods keep their defaults. The type checker checks each override against the signature of the real method.

`ok` and `err` set `requestId` to `"mock-request-id"`. Pass a second argument to set another value.

## Spy on calls

Namespaces are plain objects, so a spy can wrap any method:

```ts
const yorbis = createMockYorbis();
const create = vi.spyOn(yorbis.beneficiaries, "create");

await createPayee(yorbis);

expect(create).toHaveBeenCalledWith(expect.objectContaining({ name: "John Doe" }), { userGuid: "user_1" });
```

Your code MUST receive the client as a parameter or from a module you can replace, so the test can pass the mock in.
