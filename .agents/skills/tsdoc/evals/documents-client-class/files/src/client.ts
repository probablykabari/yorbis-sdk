import { YorbisApiError, YorbisNetworkError } from "./errors.js";
import type { ClientOptions, Order, OrderPage } from "./types.js";

const BASE_URLS = {
  sandbox: "https://test.unified.yorbisapp.com/api",
  production: "https://yorbisapp.com/api",
} as const;

function toQuery(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined);
  return new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
}

export class YorbisClient {
  readonly baseUrl: string;
  #apiKey: string;
  #timeoutMs: number;

  constructor(options: ClientOptions) {
    if (!options.apiKey) throw new TypeError("apiKey is required");
    this.#apiKey = options.apiKey;
    this.#timeoutMs = options.timeoutMs ?? 30_000;
    this.baseUrl = BASE_URLS[options.environment ?? "production"];
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.#request<Order>(`/orders/${orderId}`);
  }

  async listOrders(options?: { limit?: number; cursor?: string }): Promise<OrderPage> {
    return this.#request<OrderPage>(`/orders?${toQuery({ limit: options?.limit ?? 50, cursor: options?.cursor })}`);
  }

  async cancelOrder(orderId: string): Promise<void> {
    await this.#request<unknown>(`/orders/${orderId}/cancel`, { method: "POST" });
  }

  async #request<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: { authorization: `Bearer ${this.#apiKey}` },
        signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (cause) {
      throw new YorbisNetworkError("Request failed", { cause });
    }
    if (!res.ok) throw new YorbisApiError(res.status, await res.text());
    return (await res.json()) as T;
  }
}
