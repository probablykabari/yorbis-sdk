import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { yorbis } from "../../test-helpers/client.js";
import { server, yorbisApi } from "../../test-helpers/server.js";
import {
  billingReportResponse,
  commissionReportResponse,
  paymentDetailsResponse,
  processPaymentResponse,
  refundPaymentResponse,
  transactionReportResponse,
  voidPaymentResponse,
} from "../../testing/fixtures/payments.js";

const options = { userGuid: "user-guid-1" };

type Captured = { body: unknown; params: Record<string, unknown> };

function mockPost(path: string, response: object) {
  const captured: Captured[] = [];
  server.use(
    http.post(yorbisApi(path), async ({ request, params }) => {
      captured.push({ body: await request.json(), params });
      return HttpResponse.json(response);
    }),
  );
  return captured;
}

describe("payments.process", () => {
  it("sends the snake_case wire body and maps the charge", async () => {
    const captured = mockPost("/merchant/payments", processPaymentResponse);

    const result = await yorbis.payments.process(
      {
        amount: 25,
        currency: "USD",
        paymentToken: "tok_abc",
        orderId: "ORA-ORD-1001",
        customerEmail: "jane.doe@example.com",
        billingPostalCode: "94105",
      },
      options,
    );

    expect(captured).toHaveLength(1);
    expect(captured[0]!.body).toEqual({
      amount: 25,
      currency: "USD",
      payment_token: "tok_abc",
      order_id: "ORA-ORD-1001",
      customer_email: "jane.doe@example.com",
      billing_postal_code: "94105",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transactionReference: "TXN-ORA-20261116-9218",
      providerTransactionId: "7182930491",
      status: "APPROVED",
      amount: 25,
      currency: "USD",
      authCode: "123456",
      orderId: "ORA-ORD-1001",
      responseText: "Transaction Approved",
    });
  });
});

describe("payments.get", () => {
  it("sends the payment id in the path and maps the details", async () => {
    const paramsSeen: Record<string, unknown>[] = [];
    server.use(
      http.get(yorbisApi("/merchant/payments/:paymentId"), ({ params }) => {
        paramsSeen.push(params);
        return HttpResponse.json(paymentDetailsResponse);
      }),
    );

    const result = await yorbis.payments.get("7182930491", options);

    expect(paramsSeen.map((p) => p.paymentId)).toEqual(["7182930491"]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      paymentId: "7182930491",
      transactionReference: "TXN-ORA-202611161200-A1B2",
      status: "APPROVED",
      actionType: "sale",
      amount: 25,
      currency: "USD",
      authCode: "123456",
      orderId: "ORA-ORD-1001",
    });
  });
});

describe("payments.get with omitted fields", () => {
  it("maps omitted and null fields to null", async () => {
    server.use(
      http.get(yorbisApi("/merchant/payments/:paymentId"), () =>
        HttpResponse.json({ ...paymentDetailsResponse, data: { payment_id: "1", amount: null } }),
      ),
    );

    const result = await yorbis.payments.get("1", options);

    expect(result).toEqual({
      ok: true,
      requestId: expect.any(String),
      value: {
        paymentId: "1",
        transactionReference: null,
        status: null,
        actionType: null,
        amount: null,
        currency: null,
        authCode: null,
        orderId: null,
      },
    });
  });
});

describe("payments.transactionReport", () => {
  it("sends the body unchanged and parses the transactions", async () => {
    const captured = mockPost("/merchant/payments/reports", transactionReportResponse);
    const params = {
      merchantIds: ["1363040", "1363041"],
      maxResults: "100",
      offset: "0",
      statuses: ["complete", "pending"],
      actionTypes: ["sale"],
      transactionIds: ["7182930491"],
    };

    const result = await yorbis.payments.transactionReport(params, options);

    expect(captured[0]!.body).toEqual({
      merchantIds: ["1363040", "1363041"],
      maxResults: "100",
      offset: "0",
      statuses: ["complete", "pending"],
      actionTypes: ["sale"],
      transactionIds: ["7182930491"],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      total: 142,
      maxResults: "100",
      offset: "0",
      transactions: [
        {
          transactionId: "7182930491",
          merchantId: "1363040",
          transactionType: "sale",
          actionType: "sale",
          amount: "49.99",
          status: "complete",
          orderId: "ORD-2026-9081",
          date: "2026-11-24T08:30:00Z",
          cardBrand: "visa",
          last4: "4242",
          firstName: "Jane",
          lastName: "Doe",
          email: "jane.doe@example.com",
        },
      ],
    });
  });
});

describe("payments.billingReport", () => {
  it("sends the body and passes arbitrary data through unchanged", async () => {
    const data = { totals: { count: 3, fees: [1.5, 2.25] }, rows: [{ id: "a", nested: { ok: true } }] };
    const captured = mockPost("/merchant/billing/reports", { ...billingReportResponse, data });

    const result = await yorbis.payments.billingReport(
      { maxResults: "50", startDate: "2026-11-01", endDate: "2026-11-30", offset: "0" },
      options,
    );

    expect(captured[0]!.body).toEqual({
      maxResults: "50",
      startDate: "2026-11-01",
      endDate: "2026-11-30",
      offset: "0",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      totals: { count: 3, fees: [1.5, 2.25] },
      rows: [{ id: "a", nested: { ok: true } }],
    });
  });
});

describe("payments.commissionReport", () => {
  it("sends the body and passes arbitrary data through unchanged", async () => {
    const data = { month: "11", commissions: [{ partner: "p1", amount: 12.5, meta: { tier: "gold" } }] };
    const captured = mockPost("/merchant/commission/reports", { ...commissionReportResponse, data });

    const result = await yorbis.payments.commissionReport(
      { month: "11", year: "2026", offset: "0", maxResults: "25" },
      options,
    );

    expect(captured[0]!.body).toEqual({ month: "11", year: "2026", offset: "0", maxResults: "25" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      month: "11",
      commissions: [{ partner: "p1", amount: 12.5, meta: { tier: "gold" } }],
    });
  });
});

describe("payments.void", () => {
  it("sends the path param and void_reason and maps the action", async () => {
    const captured = mockPost("/merchant/payments/:paymentId/void", voidPaymentResponse);

    const result = await yorbis.payments.void(
      "7182930491",
      { voidReason: "customer_request", comments: "Duplicate order" },
      options,
    );

    expect(captured[0]!.params.paymentId).toBe("7182930491");
    expect(captured[0]!.body).toEqual({ void_reason: "customer_request", comments: "Duplicate order" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transactionReference: "TXN-ORA-20261119-9081",
      providerTransactionId: "7182930491",
      actionType: "void",
      status: "APPROVED",
      amount: 49.99,
      currency: "USD",
      authCode: "123456",
      orderId: "ORD-2026-9081",
      responseText: "Transaction voided successfully",
      createdAt: "2026-11-19T11:35:00Z",
    });
  });
});

describe("payments.refund", () => {
  it("sends the path param and body and maps the action", async () => {
    const captured = mockPost("/merchant/payments/:paymentId/refund", refundPaymentResponse);

    const result = await yorbis.payments.refund("7182930491", { amount: 49.99, reason: "Returned item" }, options);

    expect(captured[0]!.params.paymentId).toBe("7182930491");
    expect(captured[0]!.body).toEqual({ amount: 49.99, reason: "Returned item" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      transactionReference: "TXN-ORA-20261119-9081",
      providerTransactionId: "7182930491",
      actionType: "refund",
      status: "APPROVED",
      amount: 49.99,
      currency: "USD",
      authCode: "123456",
      orderId: "ORD-2026-9081",
      responseText: "Transaction voided successfully",
      createdAt: "2026-11-19T11:35:00Z",
    });
  });
});
