export const walletBalanceStablecoin = {
  "stablecoin": {
    "chains": [
      {
        "chain": "ETHEREUM",
        "walletAddress": "0xabc...",
        "totalBalance": "988000000",
        "balances": [
          {
            "currency": "USDC",
            "balance": "988000000",
            "displayBalance": "988"
          }
        ]
      }
    ]
  },
  "fiat": null,
  "timestamp": 1717200000000
};

export const walletBalanceFiat = {
  "stablecoin": null,
  "fiat": {
    "currencies": [
      {
        "currencyCode": "USD",
        "balance": 5000,
        "holdBalance": 200
      }
    ],
    "totalCurrencies": 1
  },
  "timestamp": 1717200000000
};

export const prepareOfframp = {
  "success": true,
  "code": "SUCCESS",
  "message": "Transaction form prepared successfully",
  "data": {
    "transactionForm": {
      "purposeOfPayment": "",
      "paymentType": "OFFRAMP",
      "source": {
        "amount": "",
        "currency": "",
        "chain": ""
      },
      "destination": {
        "currency": "",
        "accountId": ""
      },
      "autoAcceptQuote": false
    }
  },
  "httpStatus": "OK",
  "status": 200
};

export const prepareCryptoTransfer = {
  "success": true,
  "code": "SUCCESS",
  "message": "Transaction form prepared successfully",
  "data": {
    "transactionForm": {
      "paymentType": "CRYPTO_TRANSFER",
      "destination": {
        "walletAddress": ""
      },
      "amount": "",
      "currency": "",
      "chain": ""
    }
  },
  "httpStatus": "OK",
  "status": 200
};

export const submitTransaction = {
  "success": true,
  "code": "SUCCESS",
  "message": "Offramp submitted — accept quote to complete",
  "details": "SUCCESS",
  "data": {
    "payment_type": "OFFRAMP",
    "provider": "HIFI",
    "provider_transaction_id": "0862b06a-ece3-4402-b119-43ae41a35f8c",
    "status": "OPEN_QUOTE",
    "quote_accepted": false,
    "transfer_id": "0862b06a-ece3-4402-b119-43ae41a35f8c",
    "provider_response": {
      "transferType": "OFFRAMP",
      "transferDetails": {
        "id": "0862b06a-ece3-4402-b119-43ae41a35f8c",
        "status": "OPEN_QUOTE",
        "source": {
          "chain": "POLYGON",
          "currency": "usdc",
          "amount": 1,
          "walletAddress": "0x9BAF1003efB0436151F7f760442e670CF5932858"
        },
        "destination": {
          "amount": 1,
          "currency": "usd",
          "accountId": "2940d1e2-aeba-496c-a14b-0349a1cad417"
        },
        "quoteInformation": {
          "rate": "1",
          "sendNet": {
            "amount": "1.00",
            "currency": "usdc"
          },
          "expiresAt": "2026-06-02T10:15:18.103Z",
          "sendGross": {
            "amount": "1.00",
            "currency": "usdc"
          },
          "receiveNet": {
            "amount": "1.00",
            "currency": "usd"
          },
          "receiveGross": {
            "amount": "1.00",
            "currency": "usd"
          },
          "conversionFee": {
            "amount": "0",
            "timing": "N/A",
            "currency": "usdc",
            "description": "No conversion fee applicable"
          }
        }
      }
    }
  },
  "httpStatus": "OK",
  "timestamp": 1780308918894,
  "error": null,
  "status": 200
};

export const acceptOfframpQuote = {
  "success": true,
  "code": "SUCCESS",
  "message": "Offramp quote accepted successfully",
  "data": {
    "transferType": "OFFRAMP",
    "transferDetails": {
      "id": "1529044a-b1d8-4c1a-bcab-f1c7daf66d86",
      "status": "IN_REVIEW",
      "source": {
        "chain": "ETHEREUM",
        "currency": "usdc",
        "amount": 1,
        "walletAddress": "0x72A95198..."
      },
      "destination": {
        "amount": 1,
        "currency": "usd",
        "accountId": "2940d1e2-aeba-496c-a14b-0349a1cad417"
      },
      "quoteInformation": {
        "rate": "1",
        "sendNet": {
          "amount": "1.00",
          "currency": "usdc"
        },
        "receiveNet": {
          "amount": "1.00",
          "currency": "usd"
        }
      }
    }
  },
  "httpStatus": "OK",
  "status": 200
};

export const listTransactions = {
  "success": true,
  "code": "SUCCESS",
  "message": "Transactions fetched successfully",
  "details": "SUCCESS",
  "data": [
    {
      "transaction_id": "0862b06a-ece3-4402-b119-43ae41a35f8c",
      "transaction_reference": "62562171-da70-4002-aef8-82bb28590e4a",
      "provider": "HIFI",
      "transaction_type": "OFFRAMP",
      "status": "OPEN_QUOTE",
      "currency_code": "USDC",
      "destination_amount": 1,
      "destination_currency": "USD",
      "beneficiary_name": "2940d1e2-aeba-496c-a14b-0349a1cad417",
      "provider_transaction_id": "0862b06a-ece3-4402-b119-43ae41a35f8c",
      "initiated_at": "2026-06-01T10:15:17.301"
    },
    {
      "transaction_id": "65f5b5fd-8477-4b28-b83e-0bee96bda2c0",
      "transaction_reference": "3179c16a-015c-47d4-a913-b7ca655467e2",
      "provider": "HIFI",
      "transaction_type": "TRANSFER",
      "status": "NOT_INITIATED",
      "currency_code": "USDC",
      "destination_amount": 5,
      "destination_currency": "USDC",
      "beneficiary_name": "0x388C...9297",
      "description": "Transfer amount exceeds wallet balance",
      "provider_transaction_id": "65f5b5fd-8477-4b28-b83e-0bee96bda2c0",
      "initiated_at": "2026-05-29T14:10:52.138"
    }
  ],
  "httpStatus": "OK",
  "timestamp": 1780309118257,
  "error": null,
  "status": 200
};
