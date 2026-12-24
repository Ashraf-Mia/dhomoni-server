import AppError from "../../utils/AppError.js";
import { User } from "./user.model.js";
import type { UpdateProfilePayload } from "./user.validation.js";

const PROFILE_FIELDS =
  "name email image role status bloodGroup district upazila createdAt";

type ProfileDoc = {
  _id: unknown;
  name: string;
  email: string;
  image?: string;
  role: string;
  status: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt?: Date;
};

const toProfile = (user: ProfileDoc) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  image: user.image,
  role: user.role,
  status: user.status,
  bloodGroup: user.bloodGroup,
  district: user.district,
  upazila: user.upazila,
  createdAt: user.createdAt,
});

const getProfile = async (userId: string) => {
  const user = await User.findById(userId).select(PROFILE_FIELDS).lean();
  if (!user) throw new AppError(404, "User not found");
  return toProfile(user);
};

const updateProfile = async (userId: string, payload: UpdateProfilePayload) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { ...payload, updatedAt: new Date() } },
    { new: true },
  )
    .select(PROFILE_FIELDS)
    .lean();

  if (!user) throw new AppError(404, "User not found");
  return toProfile(user);
};

export const UserService = { getProfile, updateProfile };
