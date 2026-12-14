# Yorbis SDK

A typed Node client for the Yorbis Unified Payments API.
```sh
pnpm add @probablykabari/yorbis-sdk
```

```ts
import { createYorbis } from "@probablykabari/yorbis-sdk/v1";

const yorbis = createYorbis({
  clientId: process.env.YORBIS_CLIENT_ID!,
  apiKey: process.env.YORBIS_API_KEY!,
  apiSecret: process.env.YORBIS_API_SECRET!,
  environment: "sandbox",
});

const result = await yorbis.beneficiaries.list({ userGuid: "..." });

if (result.ok) {
  console.log(result.value);
} else {
  console.error(result.error);
}
```

**[Read the documentation](https://probablykabari.github.io/yorbis-sdk/)**

To work on the SDK, see [CONTRIBUTING.md](CONTRIBUTING.md).
