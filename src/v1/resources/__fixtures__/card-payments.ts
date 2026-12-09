export const createPaymentIntentRequest = {
  amount: 5000,
  currency: "usd",
  payment_method_types: ["card"],
  payment_method_id: "pm_xxxxxxxxxxxx",
  confirm: true,
};

export const createPaymentIntentResponse = {
  id: "pi_xxxxxxxxxxxx",
  amount: 5000,
  currency: "usd",
  status: "succeeded",
  payment_method_id: "pm_xxxxxxxxxxxx",
  client_secret: "pi_xxxxxxxxxxxx_secret_xxxxxxxxxxxx",
  created_at: "2026-06-15T10:30:00Z",
  updated_at: "2026-06-15T10:30:01Z",
};

export const listPaymentIntentsResponse = {
  items: [
    {
      id: "pi_xxxxxxxxxxxx",
      amount: 5000,
      currency: "usd",
      status: "succeeded",
      payment_method_id: "pm_xxxxxxxxxxxx",
      created_at: "2026-06-15T10:30:00Z",
    },
  ],
  total: 1,
  limit: 10,
  offset: 0,
};

export const getPaymentIntentResponse = {
  id: "pi_BkJ0CESdULtSg6SYXZDKF",
  amount: 5000,
  currency: "usd",
  status: "succeeded",
  payment_method_id: "pm_xxxxxxxxxxxx",
  client_secret: "pi_BkJ0CESdULtSg6SYXZDKF_secret_xxxxxxxxxxxx",
  created_at: "2026-06-15T10:30:00Z",
  updated_at: "2026-06-15T10:30:01Z",
};

export const getPaymentMethodResponse = {
  id: "pm_CUKd5rrnLak4nvHgoGGwL",
  type: "card",
  card: {
    brand: "visa",
    last4: "4242",
    exp_month: 12,
    exp_year: 2027,
  },
  billing_details: {
    name: "John Doe",
    address: {
      zip: "80021",
      country: "US",
    },
  },
  created_at: "2026-06-15T10:25:00Z",
};
