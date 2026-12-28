import { z } from "zod";

const createCheckout = z
  .object({
    amount: z
      .number({ message: "Amount must be a number" })
      .int("Amount must be a whole number")
      .min(1, "Minimum amount is $1")
      .max(10000, "Maximum amount is $10,000"),
  })
  .strict();

const confirm = z
  .object({
    sessionId: z.string().startsWith("cs_", "Invalid checkout session id"),
  })
  .strict();

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type ListQuery = z.infer<typeof listQuery>;

export const FundingValidation = { createCheckout, confirm, listQuery };
