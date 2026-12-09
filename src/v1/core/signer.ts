import { createHash, createHmac } from "node:crypto";

export function sign(input: {
  method: string;
  path: string;
  timestamp: string;
  body: string | Uint8Array;
  apiSecret: string;
}): string {
  const bodyHash = createHash("sha256").update(input.body).digest("hex");
  const base = `${input.method.toUpperCase()}\n${input.path}\n${input.timestamp}\n${bodyHash}`;
  return createHmac("sha256", input.apiSecret).update(base).digest("base64");
}
