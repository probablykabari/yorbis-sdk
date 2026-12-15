# Yorbis SDK

A typed Node client for the Yorbis Unified Payments API.

**[Read the documentation](https://projects.probablykabari.fyi/yorbis-sdk/)**

## Install

```sh
pnpm add @probablykabari/yorbis-sdk
```

## Create a client

```ts
import { createYorbis } from "@probablykabari/yorbis-sdk/v1";

const yorbis = createYorbis({
  clientId: process.env.YORBIS_CLIENT_ID!,
  apiKey: process.env.YORBIS_API_KEY!,
  apiSecret: process.env.YORBIS_API_SECRET!,
  environment: "sandbox",
});
```

`environment` is `"sandbox"` by default. Set `baseUrl` to send requests to a proxy or mock server.
The client groups methods by resource:

| Property | Resource |
|---|---|
| `beneficiaries` | Beneficiaries and supported currency pairs |
| `transactions` | Wallet balance, transfers and off-ramp quotes |
| `virtualAccounts` | Virtual accounts and on-ramps |
| `cardPayments` | Payment intents and payment methods |
| `onboarding` | User onboarding and KYC |
| `webhooks` | Webhook registration |
| `merchants` | Merchant applications |
| `payments` | Online payments and reports |

## Handle results

Methods do not throw. Each method returns a `Result`: check `ok` before you read `value`.

```ts
const result = await yorbis.beneficiaries.list({ userGuid: "..." });

if (!result.ok) {
  switch (result.error.type) {
    case "api":
      console.error(result.error.status, result.error.message);
      break;
    case "network":
    case "parse":
      console.error(result.error);
      break;
  }
  return;
}

console.log(result.value);
```

`YorbisError` has three variants:

- `api` — the API returned an error response.
- `network` — the request did not complete.
- `parse` — the response did not match the expected shape.

## Retry a request

Methods that return a `RequestResult` also return `requestId`, on success and on failure. To retry a failed call as the same request, pass it back as the `requestId` option:

```ts
const retry = await yorbis.beneficiaries.list({
  userGuid: "...",
  requestId: result.requestId,
});
```

## Verify webhooks

`verifyWebhook` checks the `X-Yorbis-Signature` header and returns the parsed event. Pass the raw body, not a parsed one. It throws a `WebhookVerificationError` when the delivery is not valid.

```ts
import { verifyWebhook } from "@probablykabari/yorbis-sdk/v1";

app.post("/webhooks/yorbis", express.raw({ type: "application/json" }), (req, res) => {
  const event = verifyWebhook(req.body, req.get("x-yorbis-signature"), process.env.YORBIS_WEBHOOK_API_KEY!);
  console.log(event.eventType, event.data);
  res.status(200).json({ received: true });
});
```

See [How the SDK behaves](https://projects.probablykabari.fyi/yorbis-sdk/behavior/) for `null` fields, strict enums and signing rules, and the [API reference](https://projects.probablykabari.fyi/yorbis-sdk/api/readme/) for every method and type.
