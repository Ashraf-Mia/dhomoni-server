import { Types } from "mongoose";
import AppError from "../../utils/AppError.js";
import type { IAuthUser } from "../user/user.interface.js";
import { DonationRequest } from "./donationRequest.model.js";
import type { IDonationRequest } from "./donationRequest.interface.js";
import type {
  CreatePayload,
  ListQuery,
  PublicListQuery,
  UpdatePayload,
  UpdateStatusPayload,
} from "./donationRequest.validation.js";

type RequestDoc = IDonationRequest & { _id: Types.ObjectId };

// _id → id, ObjectId → string
const toResponse = ({ _id, requesterId, ...rest }: RequestDoc) => ({
  id: String(_id),
  requesterId: String(requesterId),
  ...rest,
});

const findOrFail = async (id: string): Promise<RequestDoc> => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid donation request id");
  }
  const doc = await DonationRequest.findById(id).lean<RequestDoc>();
  if (!doc) throw new AppError(404, "Donation request not found");
  return doc;
};

const isOwner = (doc: RequestDoc, user: IAuthUser) =>
  String(doc.requesterId) === user.id;

// edit/delete: admin সব পারে, donor শুধু নিজেরটা, volunteer পারে না
const canManage = (doc: RequestDoc, user: IAuthUser) =>
  user.role === "admin" || (user.role === "donor" && isOwner(doc, user));

// done/canceled: admin ও volunteer সব পারে, donor শুধু নিজেরটা
const canChangeStatus = (doc: RequestDoc, user: IAuthUser) =>
  user.role === "admin" || user.role === "volunteer" || isOwner(doc, user);

// my ও all দুই তালিকার জন্য একই পেজিনেশন
const paginate = async (filter: Record<string, unknown>, query: ListQuery) => {
  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    DonationRequest.find(filter)
      // _id যোগ করা হয়েছে যাতে একই সময়ে বানানো রিকোয়েস্টের ক্রম পেজ বদলে এলোমেলো না হয়
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean<RequestDoc[]>(),
    DonationRequest.countDocuments(filter),
  ]);

  return {
    data: docs.map(toResponse),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
};

const createRequest = async (user: IAuthUser, payload: CreatePayload) => {
  const doc = await DonationRequest.create({
    ...payload,
    requesterId: new Types.ObjectId(user.id),
    requesterName: user.name,
    requesterEmail: user.email,
    status: "pending",
  });
  return toResponse(doc.toObject() as RequestDoc);
};

const getMyRequests = async (userId: string, query: ListQuery) => {
  const filter: Record<string, unknown> = {
    requesterId: new Types.ObjectId(userId),
  };
  if (query.status) filter.status = query.status;
  return paginate(filter, query);
};

// admin ও volunteer: সবার রিকোয়েস্ট
const getAllRequests = async (query: ListQuery) => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  return paginate(filter, query);
};

// পাবলিক তালিকার জন্য শুধু নিরাপদ ফিল্ড (ইমেইল, ঠিকানা, মেসেজ নয়)
const toPublic = (doc: RequestDoc) => ({
  id: String(doc._id),
  recipientName: doc.recipientName,
  recipientDistrict: doc.recipientDistrict,
  recipientUpazila: doc.recipientUpazila,
  bloodGroup: doc.bloodGroup,
  donationDate: doc.donationDate,
  donationTime: doc.donationTime,
});

// লগইন ছাড়াই: শুধু pending রিকোয়েস্ট
const getPublicRequests = async (query: PublicListQuery) => {
  const filter: Record<string, unknown> = { status: "pending" };
  if (query.bloodGroup) filter.bloodGroup = query.bloodGroup;

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    DonationRequest.find(filter)
      // ডাটাবেস থেকেই শুধু এই ফিল্ডগুলো আসে
      .select(
        "recipientName recipientDistrict recipientUpazila bloodGroup donationDate donationTime",
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean<RequestDoc[]>(),
    DonationRequest.countDocuments(filter),
  ]);

  return {
    data: docs.map(toPublic),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
};

const getRequestById = async (id: string) => toResponse(await findOrFail(id));

const updateRequest = async (
  id: string,
  user: IAuthUser,
  payload: UpdatePayload,
) => {
  const doc = await findOrFail(id);
  if (!canManage(doc, user)) {
    throw new AppError(403, "You are not allowed to edit this request");
  }

  const updated = await DonationRequest.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true },
  ).lean<RequestDoc>();

  if (!updated) throw new AppError(404, "Donation request not found");
  return toResponse(updated);
};

const deleteRequest = async (id: string, user: IAuthUser) => {
  const doc = await findOrFail(id);
  if (!canManage(doc, user)) {
    throw new AppError(403, "You are not allowed to delete this request");
  }
  await DonationRequest.deleteOne({ _id: doc._id });
  return { id };
};

const updateStatus = async (
  id: string,
  user: IAuthUser,
  { status }: UpdateStatusPayload,
) => {
  const doc = await findOrFail(id);
  if (!canChangeStatus(doc, user)) {
    throw new AppError(
      403,
      "You are not allowed to change this request's status",
    );
  }
  if (doc.status !== "inprogress") {
    throw new AppError(
      400,
      "Only in-progress requests can be marked as done or canceled",
    );
  }

  // শর্তসহ আপডেট: দুজন একসাথে চাপলেও একবারই কাজ করবে
  const updated = await DonationRequest.findOneAndUpdate(
    { _id: doc._id, status: "inprogress" },
    { $set: { status } },
    { new: true },
  ).lean<RequestDoc>();

  if (!updated) {
    throw new AppError(409, "This request was just updated, please refresh");
  }
  return toResponse(updated);
};

// pending → inprogress, ডোনার হিসেবে নিজেকে বসায়
const donate = async (id: string, user: IAuthUser) => {
  const doc = await findOrFail(id);

  if (isOwner(doc, user)) {
    throw new AppError(403, "You cannot donate to your own request");
  }
  if (doc.status !== "pending") {
    throw new AppError(
      409,
      doc.status === "inprogress"
        ? "Someone has already accepted this request"
        : "This request is no longer open for donation",
    );
  }

  // শর্তসহ আপডেট: দুজন একসাথে চাপলেও শুধু একজনই সফল হবে
  const updated = await DonationRequest.findOneAndUpdate(
    { _id: doc._id, status: "pending" },
    {
      $set: {
        status: "inprogress",
        donor: { id: user.id, name: user.name, email: user.email },
      },
    },
    { new: true },
  ).lean<RequestDoc>();

  if (!updated) {
    throw new AppError(409, "Someone has already accepted this request");
  }
  return toResponse(updated);
};

export const DonationRequestService = {
  createRequest,
  getAllRequests,
  getMyRequests,
  getPublicRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  updateStatus,
  donate,
};
