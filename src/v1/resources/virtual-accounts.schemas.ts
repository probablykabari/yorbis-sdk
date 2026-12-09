import * as z from "zod/mini";
import type {
  CreateVirtualAccountResult,
  OnrampList,
  VirtualAccount,
  VirtualAccountList,
} from "./virtual-accounts.js";

const BankAccount = z.object({
  routingNumber: z.optional(z.string()),
  accountNumber: z.optional(z.string()),
});

const VirtualAccountSchema = z.object({
  id: z.optional(z.string()),
  createdAt: z.optional(z.string()),
  updatedAt: z.optional(z.string()),
  provider: z.optional(z.string()),
  userId: z.optional(z.string()),
  source: z.optional(
    z.object({
      paymentRail: z.optional(z.array(z.string())),
      currency: z.optional(z.string()),
    }),
  ),
  destination: z.optional(
    z.object({
      chain: z.optional(z.string()),
      currency: z.optional(z.string()),
      walletAddress: z.optional(z.string()),
    }),
  ),
  status: z.optional(z.enum(["activated", "deactivated"])),
  depositInstructions: z.optional(
    z.object({
      bankName: z.optional(z.string()),
      bankAddress: z.optional(z.string()),
      beneficiary: z.optional(
        z.object({ name: z.optional(z.string()), address: z.optional(z.string()) }),
      ),
      ach: z.optional(BankAccount),
      wire: z.optional(BankAccount),
      rtp: z.optional(BankAccount),
      instruction: z.optional(z.string()),
    }),
  ),
}) satisfies z.ZodMiniType<VirtualAccount>;

export const CreateVirtualAccountData = z.object({
  accountInfo: z.optional(VirtualAccountSchema),
}) satisfies z.ZodMiniType<CreateVirtualAccountResult>;

export const VirtualAccountListData = z.object({
  count: z.optional(z.number()),
  data: z.optional(z.array(VirtualAccountSchema)),
  nextCursor: z.optional(z.nullable(z.string())),
}) satisfies z.ZodMiniType<VirtualAccountList>;

export const OnrampListData = z.object({
  count: z.optional(z.number()),
  records: z.optional(z.array(z.record(z.string(), z.unknown()))),
  nextCursor: z.optional(z.nullable(z.string())),
}) satisfies z.ZodMiniType<OnrampList>;
