import type { Result } from "./core/result.js";
import type { YorbisError } from "./core/errors.js";
import { createTransport, type YorbisConfig } from "./core/transport.js";
import { beneficiaries } from "./resources/beneficiaries.js";
import { cardPayments } from "./resources/card-payments.js";
import { merchants } from "./resources/merchants.js";
import { onboarding } from "./resources/onboarding.js";
import { payments } from "./resources/payments.js";
import { transactions } from "./resources/transactions.js";
import { virtualAccounts } from "./resources/virtual-accounts.js";
import { webhooks } from "./resources/webhooks.js";

/**
 * Creates a Yorbis API client from your credentials.
 *
 * @remarks
 * Makes no network requests. Create one client per set of credentials and reuse it.
 * Methods on the returned client never throw for API, network or parse failures;
 * they resolve to a {@link Result} whose error is a {@link YorbisError}.
 *
 * @param config - Credentials and connection settings.
 * @returns A {@link Yorbis} client with one namespace per API resource.
 * @see https://dev.unified.yorbisapp.com/docs/authentication
 * @public
 */
export function createYorbis(config: YorbisConfig) {
  const request = createTransport(config);
  return {
    beneficiaries: beneficiaries(request),
    transactions: transactions(request),
    virtualAccounts: virtualAccounts(request),
    cardPayments: cardPayments(request),
    onboarding: onboarding(request),
    webhooks: webhooks(request),
    merchants: merchants(request),
    payments: payments(request),
  };
}

/**
 * A Yorbis API client, as returned by {@link createYorbis}.
 *
 * @remarks
 * Exposes one namespace per API resource: `beneficiaries`, `transactions`,
 * `virtualAccounts`, `cardPayments`, `onboarding`, `webhooks`, `merchants` and
 * `payments`.
 *
 * @public
 */
export type Yorbis = ReturnType<typeof createYorbis>;
