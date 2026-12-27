import { z } from "zod";
import { BLOOD_GROUPS, DONATION_STATUSES } from "../../config/constants.js";

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

const requestFields = {
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name is too short")
    .max(80),
  recipientDistrict: z.string().trim().min(1, "Recipient district is required"),
  recipientUpazila: z.string().trim().min(1, "Recipient upazila is required"),
  hospitalName: z.string().trim().min(2, "Hospital name is required").max(120),
  fullAddress: z.string().trim().min(5, "Full address is too short").max(200),
  bloodGroup: z.enum(BLOOD_GROUPS),
  donationDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine(isRealDate, "Invalid date"),
  donationTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format"),
  requestMessage: z
    .string()
    .trim()
    .min(10, "Please explain why blood is needed (at least 10 characters)")
    .max(1000),
};

// strict(): status বা অন্য কোনো বাড়তি ফিল্ড পাঠালে 400
const create = z
  .object(requestFields)
  .strict()
  .refine((data) => data.donationDate >= todayInDhaka(), {
    message: "Donation date cannot be in the past",
    path: ["donationDate"],
  });

// edit-এ পুরোনো তারিখের রিকোয়েস্টও সম্পাদনা করা যাবে, তাই অতীত-চেক নেই
const update = z.object(requestFields).strict();

const updateStatus = z
  .object({ status: z.enum(["done", "canceled"]) })
  .strict();

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(DONATION_STATUSES).optional(),
});

const publicListQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(9),
  bloodGroup: z.enum(BLOOD_GROUPS).optional(),
});

export type CreatePayload = z.infer<typeof create>;
export type UpdatePayload = z.infer<typeof update>;
export type UpdateStatusPayload = z.infer<typeof updateStatus>;
export type ListQuery = z.infer<typeof listQuery>;
export type PublicListQuery = z.infer<typeof publicListQuery>;

export const DonationRequestValidation = {
  create,
  update,
  updateStatus,
  listQuery,
  publicListQuery,
};
