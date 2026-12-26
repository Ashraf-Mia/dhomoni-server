import type { Types } from "mongoose";

export type FundingStatus = "pending" | "paid";

export interface IFunding {
  userId: Types.ObjectId;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  status: FundingStatus;
  stripeSessionId: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
