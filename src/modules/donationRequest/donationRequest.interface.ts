import type { Types } from "mongoose";
import type { BloodGroup, DonationStatus } from "../../config/constants.js";

export interface IDonor {
  id: string;
  name: string;
  email: string;
}

export interface IDonationRequest {
  requesterId: Types.ObjectId;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string; // YYYY-MM-DD
  donationTime: string; // HH:mm
  requestMessage: string;
  status: DonationStatus;
  donor?: IDonor;
  createdAt: Date;
  updatedAt: Date;
}
