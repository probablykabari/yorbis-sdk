export const registerWebhookResponse = {
  success: true,
  code: "SUCCESS",
  message: "Webhook registered successfully",
  data: {
    webhookId: "wh_9f83a48e-28b9-4672-bf91-31412e600572",
    endpointUrl: "https://api.merchant.com/v1/yorbis-webhooks",
    eventTypes: [
      "application.approved",
      "application.updated.data.requested",
      "application.declined",
      "application.cancelled",
      "application.merchant.boarded",
    ],
    status: "ACTIVE",
    createdAt: "2026-11-19T10:00:00.000Z",
    updatedAt: "2026-11-19T10:00:00.000Z",
  },
};
