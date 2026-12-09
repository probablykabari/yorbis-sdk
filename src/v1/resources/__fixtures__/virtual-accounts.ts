export const createVirtualAccountResponse = {
  success: true,
  code: "SUCCESS",
  message: "Virtual account created successfully",
  data: {
    accountInfo: {
      id: "ede15d03-585e-5da1-ad78-671d87458a92",
      provider: "CROSS_RIVER",
      source: {
        paymentRail: ["ach", "wire", "rtp"],
        currency: "usd",
      },
      destination: {
        chain: "POLYGON",
        currency: "usdc",
        walletAddress: "0x4cF9882a...",
      },
      status: "activated",
      depositInstructions: {
        bankName: "Cross River Bank",
        bankAddress: "885 Teaneck Road, Teaneck, NJ 07666",
        ach: {
          routingNumber: "021214891",
          accountNumber: "321428325286",
        },
        wire: {
          routingNumber: "021214891",
          accountNumber: "321428325286",
        },
        instruction: "Please deposit usd to the bank account provided.",
      },
    },
  },
  httpStatus: "OK",
  status: 200,
};

export const listVirtualAccountsResponse = {
  success: true,
  code: "SUCCESS",
  message: "Virtual accounts retrieved successfully",
  details: "SUCCESS",
  data: {
    count: 2,
    data: [
      {
        id: "90330e1d-9fc3-558b-a97e-8b7f34bced37",
        createdAt: "2026-05-25T04:56:00.819Z",
        provider: "CROSS_RIVER",
        source: {
          paymentRail: ["ach", "wire", "rtp"],
          currency: "usd",
        },
        destination: {
          chain: "POLYGON",
          currency: "usdc",
          walletAddress: "0x9BAF1003efB0436151F7f760442e670CF5932858",
        },
        status: "activated",
        depositInstructions: {
          bankName: "Cross River Bank",
          bankAddress: "885 Teaneck Road, Teaneck, NJ 07666",
          beneficiary: {
            name: "Acme Inc",
            address: "123 Main Street, Suite 1, New York, NY, 10001, US",
          },
          ach: {
            routingNumber: "021214891",
            accountNumber: "397513113316",
          },
          wire: {
            routingNumber: "021214891",
            accountNumber: "397513113316",
          },
          rtp: {
            routingNumber: "021214891",
            accountNumber: "397513113316",
          },
          instruction: "Please deposit usd to the bank account provided.",
        },
      },
    ],
    nextCursor: "2026-05-13T11:13:20.984Z",
  },
  httpStatus: "OK",
  timestamp: 1780309273854,
  status: 200,
};

export const listOnrampsResponse = {
  success: true,
  code: "SUCCESS",
  message: "Onramp transactions retrieved successfully",
  data: {
    count: 0,
    records: [],
    nextCursor: null,
  },
  httpStatus: "OK",
  timestamp: 1780309529295,
  status: 200,
};
