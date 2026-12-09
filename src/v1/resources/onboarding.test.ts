import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";
import { server, yorbisApi } from "../../test-helpers/server.js";
import { createYorbis } from "../client.js";
import {
  getKycStatusRequest,
  getKycStatusResponse,
  initializeBusinessRequest,
  initializeIndividualRequest,
  initializeResponse,
  updateKycDocumentRequest,
  updateKycDocumentResponse,
} from "./__fixtures__/onboarding.js";

const yorbis = createYorbis({ clientId: "client_123", apiKey: "key_123", apiSecret: "secret_123" });

type Captured = { headers: Headers; body: unknown };

function mockPost(path: string, response: object) {
  const captured: Captured[] = [];
  server.use(
    http.post(yorbisApi(path), async ({ request }) => {
      captured.push({ headers: request.headers, body: await request.json() });
      return HttpResponse.json(response);
    }),
  );
  return captured;
}

function received(captured: Captured[]) {
  expect(captured).toHaveLength(1);
  return captured[0]!;
}

describe("initialize", () => {
  const expected = {
    requestId: "550e8400-e29b-41d4-a716-446655440000",
    provider: "HIFI",
    onboardingType: "INDIVIDUAL",
    localUserGuid: "usr_xxxxxxxxxxxx",
    localCompanyGuid: "comp_xxxxxxxxxxxx",
    status: "COMPLETED",
    signedAgreementId: "agr_xxxxxxxxxxxx",
    providerUserId: "hifi_usr_xxxxxxxxxxxx",
    kycRail: "HIFI",
    kycStatus: "PENDING",
    kycMessage: "KYC submission in progress",
  };

  it("sends an INDIVIDUAL request unchanged and parses the envelope", async () => {
    const captured = mockPost("/v1/unified/onboarding/init", initializeResponse);

    const result = await yorbis.onboarding.initialize(initializeIndividualRequest, { userGuid: "usr_operator" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(expected);
    const request = received(captured);
    expect(request.body).toEqual(initializeIndividualRequest);
    expect(request.headers.get("X-User-Guid")).toBe("usr_operator");
  });

  it("sends a BUSINESS request unchanged, including nested address and ultimateBeneficialOwners", async () => {
    const captured = mockPost("/v1/unified/onboarding/init", initializeResponse);

    const result = await yorbis.onboarding.initialize(initializeBusinessRequest, { userGuid: "usr_operator" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(expected);
    const request = received(captured);
    expect(request.body).toEqual(initializeBusinessRequest);
    expect(request.body).toMatchObject({
      user: { address: { addressLine1: "100 Market St", stateProvinceRegion: "US-CA" } },
      business: {
        ultimateBeneficialOwners: [
          { firstName: "Jane", lastName: "Doe", email: "jane.doe@test.com", shareProportion: 60 },
        ],
      },
    });
    expect(request.headers.get("X-User-Guid")).toBe("usr_operator");
  });
});

describe("getKycStatus", () => {
  it("parses nullable fields as null and sends body and header userGuid independently", async () => {
    const captured = mockPost("/v1/unified/onboarding/kyc/status", getKycStatusResponse);

    const result = await yorbis.onboarding.getKycStatus(getKycStatusRequest, { userGuid: "usr_operator" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      requestId: "550e8400-e29b-41d4-a716-446655440000",
      providerUserId: "hifi_usr_xxxxxxxxxxxx",
      kycRail: "HIFI",
      kycStatus: "APPROVED",
      kycMessage: "KYC verification complete",
      nextAction: null,
      reviewAnswer: "GREEN",
      reviewRejectType: null,
      rejectReasons: [],
      reviewComment: null,
    });
    expect(result.value.nextAction).toBeNull();
    expect(result.value.reviewRejectType).toBeNull();
    expect(result.value.reviewComment).toBeNull();
    expect(result.value.rejectReasons).toEqual([]);
    const request = received(captured);
    expect(request.body).toEqual({ userGuid: "usr_xxxxxxxxxxxx" });
    expect(request.headers.get("X-User-Guid")).toBe("usr_operator");
  });
});

describe("updateKycDocument", () => {
  it("sends the request unchanged and parses documentUpdated and nextAction", async () => {
    const captured = mockPost("/v1/unified/onboarding/kyc/documents/update", updateKycDocumentResponse);

    const result = await yorbis.onboarding.updateKycDocument(updateKycDocumentRequest, { userGuid: "usr_operator" });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({
      hifiDocumentId: "doc_xxxxxxxxxxxx",
      hifiFileId: "file_xxxxxxxxxxxx",
      documentUpdated: true,
      submitKycStatus: "SUBMITTED",
      submitKycMessage: "KYC resubmitted successfully",
      nextAction: "AWAIT_REVIEW",
      message: "Document updated and KYC submitted for review",
    });
    const request = received(captured);
    expect(request.body).toEqual(updateKycDocumentRequest);
    expect(request.headers.get("X-User-Guid")).toBe("usr_operator");
  });
});
