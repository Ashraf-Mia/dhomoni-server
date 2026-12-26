import { Types } from "mongoose";
import AppError from "../../utils/AppError.js";
import { User } from "./user.model.js";
import type {
  ListUsersQuery,
  UpdateProfilePayload,
  UpdateRolePayload,
  UpdateStatusPayload,
} from "./user.validation.js";
import { IAuthUser, Role } from "./user.interface.js";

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

const findUserOrFail = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) throw new AppError(400, "Invalid user id");
  const user = await User.findById(id).select(PROFILE_FIELDS).lean();
  if (!user) throw new AppError(404, "User not found");
  return user;
};

// --------------নিজের প্রোফাইল------------------
const getProfile = async (userId: string) =>
  toProfile(await findUserOrFail(userId));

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

// ---------- অ্যাডমিন: ইউজার ম্যানেজমেন্ট ----------

const getAllUsers = async (query: ListUsersQuery) => {
  const filter: Record<string, unknown> = {};
  // status ফিল্ড না থাকা পুরোনো ইউজারকেও active ধরা হয়
  if (query.status === "blocked") filter.status = "blocked";
  if (query.status === "active") filter.status = { $ne: "blocked" };

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    User.find(filter)
      .select(PROFILE_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    data: docs.map(toProfile),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
};

const updateUserStatus = async (
  actor: IAuthUser,
  targetId: string,
  { status }: UpdateStatusPayload,
) => {
  if (actor.id === targetId) {
    throw new AppError(400, "You cannot change your own status");
  }

  const target = await findUserOrFail(targetId);

  if (status === "blocked" && target.role === "admin") {
    throw new AppError(403, "Admin accounts cannot be blocked");
  }
  if ((target.status ?? "active") === status) {
    throw new AppError(400, `User is already ${status}`);
  }

  const updated = await User.findByIdAndUpdate(
    targetId,
    { $set: { status, updatedAt: new Date() } },
    { new: true },
  )
    .select(PROFILE_FIELDS)
    .lean();

  if (!updated) throw new AppError(404, "User not found");
  return toProfile(updated);
};

const updateUserRole = async (
  actor: IAuthUser,
  targetId: string,
  { role }: UpdateRolePayload,
) => {
  if (actor.id === targetId) {
    throw new AppError(400, "You cannot change your own role");
  }

  const target = await findUserOrFail(targetId);
  const from = (target.role ?? "donor") as Role;

  if (role === "volunteer" && from !== "donor") {
    throw new AppError(
      400,
      from === "admin"
        ? "An admin cannot be changed to volunteer"
        : "User is already a volunteer",
    );
  }
  if (role === "admin" && from === "admin") {
    throw new AppError(400, "User is already an admin");
  }

  // শর্তসহ আপডেট: দুই অ্যাডমিন একসাথে চাপলেও গোলমাল হবে না
  const updated = await User.findOneAndUpdate(
    { _id: targetId, role: from === "donor" ? { $in: ["donor", null] } : from },
    { $set: { role, updatedAt: new Date() } },
    { new: true },
  )
    .select(PROFILE_FIELDS)
    .lean();

  if (!updated) {
    throw new AppError(409, "This user was just updated, please refresh");
  }
  return toProfile(updated);
};

export const UserService = {
  getProfile,
  updateProfile,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
};
