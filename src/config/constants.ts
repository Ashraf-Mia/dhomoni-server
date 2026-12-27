export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const DONATION_STATUSES = [
  "pending",
  "inprogress",
  "done",
  "canceled",
] as const;
export type DonationStatus = (typeof DONATION_STATUSES)[number];

export const USER_STATUSES = ["active", "blocked"] as const;
export type UserStatusValue = (typeof USER_STATUSES)[number];

export const CHART_RANGES = ["daily", "weekly", "monthly"] as const;
export type ChartRange = (typeof CHART_RANGES)[number];
