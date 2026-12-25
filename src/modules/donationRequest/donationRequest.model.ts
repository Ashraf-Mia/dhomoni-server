import { Schema, model } from "mongoose";
import { BLOOD_GROUPS, DONATION_STATUSES } from "../../config/constants.js";
import type { IDonationRequest, IDonor } from "./donationRequest.interface.js";

const donorSchema = new Schema<IDonor>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false },
);

const donationRequestSchema = new Schema<IDonationRequest>(
  {
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    requesterName: { type: String, required: true },
    requesterEmail: { type: String, required: true },
    recipientName: { type: String, required: true, trim: true },
    recipientDistrict: { type: String, required: true },
    recipientUpazila: { type: String, required: true },
    hospitalName: { type: String, required: true, trim: true },
    fullAddress: { type: String, required: true, trim: true },
    bloodGroup: { type: String, enum: [...BLOOD_GROUPS], required: true },
    donationDate: { type: String, required: true },
    donationTime: { type: String, required: true },
    requestMessage: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: [...DONATION_STATUSES],
      default: "pending",
      index: true,
    },
    donor: { type: donorSchema, default: undefined },
  },
  { timestamps: true, versionKey: false, collection: "donation_requests" },
);

export const DonationRequest = model<IDonationRequest>(
  "DonationRequest",
  donationRequestSchema,
);
