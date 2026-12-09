export type YorbisEnvironment = "sandbox" | "production";

export interface ClientOptions {
  apiKey: string;
  environment?: YorbisEnvironment;
  timeoutMs?: number;
  maxRetries?: number;
}

export enum OrderStatus {
  Pending = "pending",
  Paid = "paid",
  Shipped = "shipped",
  Cancelled = "cancelled",
}

export interface Order {
  readonly id: string;
  status: OrderStatus;
  amount: number;
  currency: string;
  readonly createdAt: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export type OrderPage = Page<Order>;

export class YorbisApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`Yorbis API responded with ${status}`);
    this.name = "YorbisApiError";
  }
}
