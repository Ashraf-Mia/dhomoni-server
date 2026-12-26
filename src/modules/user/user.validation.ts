import { z } from "zod";
import { BLOOD_GROUPS, USER_STATUSES } from "../../config/constants.js";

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

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(USER_STATUSES).optional(),
});

export type UpdateProfilePayload = z.infer<typeof updateProfile>;

export type ListUsersQuery = z.infer<typeof listQuery>;

export type UpdateStatusPayload = z.infer<typeof updateStatus>;
export type UpdateRolePayload = z.infer<typeof updateRole>;

// export const UserValidation = { updateProfile };

const updateStatus = z.object({ status: z.enum(USER_STATUSES) }).strict();

// শুধু উপরে ওঠানো যায়: donor → volunteer, donor/volunteer → admin
const updateRole = z.object({ role: z.enum(["volunteer", "admin"]) }).strict();
export const UserValidation = {
  updateProfile,
  listQuery,
  updateStatus,
  updateRole,
};
