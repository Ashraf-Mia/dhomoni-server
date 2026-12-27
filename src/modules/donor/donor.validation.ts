import { z } from "zod";
import { BLOOD_GROUPS } from "../../config/constants.js";

const searchQuery = z
  .object({
    bloodGroup: z.enum(BLOOD_GROUPS),
    district: z.string().trim().min(1).optional(),
    upazila: z.string().trim().min(1).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(30).default(12),
  })

  .refine((query) => !query.upazila || query.district, {
    message: "District is required when upazila is given",
    path: ["upazila"],
  });

export type SearchQuery = z.infer<typeof searchQuery>;

export const DonorValidation = { searchQuery };
