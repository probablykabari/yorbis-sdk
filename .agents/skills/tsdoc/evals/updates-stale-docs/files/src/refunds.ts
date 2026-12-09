import { YorbisApiError } from "./errors.js";

export interface Refund {
  readonly id: string;
  orderId: string;
  amount: number;
}

/**
 * Creates a refund.
 * @param {string} id the order id
 * @param {number} amount amount to refund
 * @returns {Promise<Refund>} the refund
 * @public
 */
export async function createRefund(baseUrl: string, id: string, amount: number): Promise<Refund> {
  const res = await fetch(`${baseUrl}/orders/${id}/refunds`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
  if (!res.ok) throw new YorbisApiError(res.status, await res.text());
  return (await res.json()) as Refund;
}
