import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyWebhook, WebhookVerificationError } from "./verify-webhook.js";

const key = "whk_123";
const body =
  '{"id":"evt_9f83a48e-28b9-4672-bf91-31412e600572","eventType":"ONRAMP.STATUS.COMPLETED","timestamp":"2026-09-22T08:30:00.000Z","companyId":"comp_654321","data":{"transactionId":"tx_87654321","status":"COMPLETED"}}';
// HMAC-SHA256 of `1717200000.${body}` with key whk_123, computed with openssl.
const signature = "286cef1136228f65cf14c31b6b3057f526ae97efa8717f7926b465beddcdb733";
const header = `t=1717200000,v1=${signature}`;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1717200000 * 1000);
});

afterEach(() => {
  vi.useRealTimers();
});

function reasonOf(fn: () => unknown) {
  try {
    fn();
  } catch (error) {
    if (error instanceof WebhookVerificationError) return error.reason;
    throw error;
  }
  throw new Error("expected verifyWebhook to throw");
}

describe("verifyWebhook", () => {
  it("returns the event for a valid string body", () => {
    expect(verifyWebhook(body, header, key)).toEqual({
      id: "evt_9f83a48e-28b9-4672-bf91-31412e600572",
      eventType: "ONRAMP.STATUS.COMPLETED",
      timestamp: "2026-09-22T08:30:00.000Z",
      companyId: "comp_654321",
      data: { transactionId: "tx_87654321", status: "COMPLETED" },
    });
  });

  it("accepts a byte body and spaces in the header", () => {
    const event = verifyWebhook(Buffer.from(body), `t=1717200000, v1=${signature}`, key);
    expect(event.id).toBe("evt_9f83a48e-28b9-4672-bf91-31412e600572");
  });

  it("accepts a timestamp at the edge of the tolerance", () => {
    vi.setSystemTime((1717200000 + 300) * 1000);
    expect(verifyWebhook(body, header, key).eventType).toBe("ONRAMP.STATUS.COMPLETED");
  });

  it("rejects a missing header", () => {
    expect(reasonOf(() => verifyWebhook(body, undefined, key))).toBe("missing_header");
    expect(reasonOf(() => verifyWebhook(body, null, key))).toBe("missing_header");
    expect(reasonOf(() => verifyWebhook(body, "", key))).toBe("missing_header");
  });

  it("rejects a header without t", () => {
    expect(reasonOf(() => verifyWebhook(body, `v1=${signature}`, key))).toBe("malformed_header");
  });

  it("rejects a non-numeric t", () => {
    expect(reasonOf(() => verifyWebhook(body, `t=abc,v1=${signature}`, key))).toBe("malformed_header");
  });

  it("rejects a v1 of the wrong length", () => {
    expect(reasonOf(() => verifyWebhook(body, "t=1717200000,v1=abcd", key))).toBe("malformed_header");
  });

  it("rejects a timestamp outside the tolerance in either direction", () => {
    vi.setSystemTime((1717200000 + 301) * 1000);
    expect(reasonOf(() => verifyWebhook(body, header, key))).toBe("timestamp");
    vi.setSystemTime((1717200000 - 301) * 1000);
    expect(reasonOf(() => verifyWebhook(body, header, key))).toBe("timestamp");
  });

  it("rejects a changed body", () => {
    expect(reasonOf(() => verifyWebhook(body.replace("COMPLETED", "FAILED"), header, key))).toBe("signature");
  });

  it("rejects a different key", () => {
    expect(reasonOf(() => verifyWebhook(body, header, "whk_other"))).toBe("signature");
  });

  it("rejects a signed body that is not an event", () => {
    // HMAC-SHA256 of `1717200000.{"id":"evt_1"}` with key whk_123, computed with openssl.
    const partial = '{"id":"evt_1"}';
    const partialHeader = "t=1717200000,v1=9d664753063e2b4f5fa62926026b799a60c6e50e0f6bbcaa39e40f5f4596d4dc";
    expect(reasonOf(() => verifyWebhook(partial, partialHeader, key))).toBe("body");
  });
});
