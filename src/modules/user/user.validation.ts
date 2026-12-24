import { z } from "zod";
import { BLOOD_GROUPS } from "../../config/constants.js";

// strict(): email, role, status বা অজানা ফিল্ড পাঠালে সাথে সাথে 400
const updateProfile = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(60),
    image: z.string().url("Avatar must be a valid URL").optional(),
    bloodGroup: z.enum(BLOOD_GROUPS),
    district: z.string().trim().min(1, "District is required"),
    upazila: z.string().trim().min(1, "Upazila is required"),
  })
  .strict();

export type UpdateProfilePayload = z.infer<typeof updateProfile>;

export const UserValidation = { updateProfile };
