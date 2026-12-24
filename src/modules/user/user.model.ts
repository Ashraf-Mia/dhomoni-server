import { Schema, model } from "mongoose";
import { IUser } from "./user.interface.js";

const userSchema = new Schema<IUser>(
  {
    name: String,
    email: String,
    image: String,
    role: String,
    status: String,
    bloodGroup: String,
    district: String,
    upazila: String,
    createdAt: Date,
    updatedAt: Date,
  },
  { collection: "user", strict: false },
);

export const User = model<IUser>("User", userSchema);
