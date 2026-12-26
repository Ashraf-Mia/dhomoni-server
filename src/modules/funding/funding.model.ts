import { Schema, model } from "mongoose";
import type { IFunding } from "./funding.interface.js";

const fundingSchema = new Schema<IFunding>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    donorName: { type: String, required: true },
    donorEmail: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "usd" },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
      index: true,
    },
    stripeSessionId: { type: String, required: true, unique: true },
    paidAt: Date,
  },
  { timestamps: true, versionKey: false, collection: "fundings" },
);

export const Funding = model<IFunding>("Funding", fundingSchema);
