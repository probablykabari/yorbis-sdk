import * as z from "zod/mini";
import { UnknownRecord, orNull } from "../core/schemas.js";
import type {
  CreateVirtualAccountResult,
  OnrampList,
  VirtualAccount,
  VirtualAccountList,
} from "./virtual-accounts.js";

const BankAccount = z.object({
  routingNumber: orNull(z.string()),
  accountNumber: orNull(z.string()),
});

const VirtualAccountSchema = z.object({
  id: orNull(z.string()),
  createdAt: orNull(z.string()),
  updatedAt: orNull(z.string()),
  provider: orNull(z.string()),
  userId: orNull(z.string()),
  source: orNull(
    z.object({
      paymentRail: orNull(z.array(z.string())),
      currency: orNull(z.string()),
    }),
  ),
  destination: orNull(
    z.object({
      chain: orNull(z.string()),
      currency: orNull(z.string()),
      walletAddress: orNull(z.string()),
    }),
  ),
  status: orNull(z.enum(["activated", "deactivated"])),
  depositInstructions: orNull(
    z.object({
      bankName: orNull(z.string()),
      bankAddress: orNull(z.string()),
      beneficiary: orNull(
        z.object({ name: orNull(z.string()), address: orNull(z.string()) }),
      ),
      ach: orNull(BankAccount),
      wire: orNull(BankAccount),
      rtp: orNull(BankAccount),
      instruction: orNull(z.string()),
    }),
  ),
}) satisfies z.ZodMiniType<VirtualAccount>;

export const CreateVirtualAccountData = z.object({
  accountInfo: orNull(VirtualAccountSchema),
}) satisfies z.ZodMiniType<CreateVirtualAccountResult>;

export const VirtualAccountListData = z.object({
  count: orNull(z.number()),
  data: orNull(z.array(VirtualAccountSchema)),
  nextCursor: orNull(z.string()),
}) satisfies z.ZodMiniType<VirtualAccountList>;

export const OnrampListData = z.object({
  count: orNull(z.number()),
  records: orNull(z.array(UnknownRecord)),
  nextCursor: orNull(z.string()),
}) satisfies z.ZodMiniType<OnrampList>;
