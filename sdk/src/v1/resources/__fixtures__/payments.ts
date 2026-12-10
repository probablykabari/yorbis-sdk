export const processPaymentResponse = {
  success: true,
  code: "SUCCESS",
  message: "Payment processed successfully",
  data: {
    transaction_reference: "TXN-ORA-20261116-9218",
    provider_transaction_id: "7182930491",
    status: "APPROVED",
    amount: 25,
    currency: "USD",
    auth_code: "123456",
    order_id: "ORA-ORD-1001",
    response_text: "Transaction Approved",
  },
  status: 200,
};

export const paymentDetailsResponse = {
  success: true,
  code: "SUCCESS",
  message: "Payment details retrieved",
  data: {
    payment_id: "7182930491",
    transaction_reference: "TXN-ORA-202611161200-A1B2",
    status: "APPROVED",
    action_type: "sale",
    amount: 25,
    currency: "USD",
    auth_code: "123456",
    order_id: "ORA-ORD-1001",
  },
  status: 200,
};

export const transactionReportResponse = {
  success: true,
  code: "SUCCESS",
  message: "Transaction report retrieved",
  details: "NMI transaction report",
  data: {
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
  },
  httpStatus: "OK",
  timestamp: 1794812345000,
  error: null,
  status: 200,
};

export const billingReportResponse = {
  success: true,
  code: "SUCCESS",
  message: "Billing report retrieved",
  details: "NMI billing report",
  data: {},
  httpStatus: "OK",
  timestamp: 1794812345000,
  error: null,
  status: 200,
};

export const commissionReportResponse = {
  success: true,
  code: "SUCCESS",
  message: "Commission report retrieved",
  details: "NMI commission report",
  data: {},
  httpStatus: "OK",
  timestamp: 1794812345000,
  error: null,
  status: 200,
};

export const voidPaymentResponse = {
  success: true,
  code: "SUCCESS",
  message: "Payment voided successfully",
  data: {
    transaction_reference: "TXN-ORA-20261119-9081",
    provider_transaction_id: "7182930491",
    action_type: "void",
    status: "APPROVED",
    amount: 49.99,
    currency: "USD",
    auth_code: "123456",
    order_id: "ORD-2026-9081",
    response_text: "Transaction voided successfully",
    created_at: "2026-11-19T11:35:00Z",
  },
  httpStatus: "OK",
};

export const refundPaymentResponse = {
  success: true,
  code: "SUCCESS",
  message: "Refund processed successfully",
  data: {
    transaction_reference: "TXN-ORA-20261119-9081",
    provider_transaction_id: "7182930491",
    action_type: "refund",
    status: "APPROVED",
    amount: 49.99,
    currency: "USD",
    auth_code: "123456",
    order_id: "ORD-2026-9081",
    response_text: "Transaction voided successfully",
    created_at: "2026-11-19T11:35:00Z",
  },
  httpStatus: "OK",
};
