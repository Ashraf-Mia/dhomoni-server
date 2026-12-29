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

const canManage = (doc: RequestDoc, user: IAuthUser) =>
  user.role === "admin" || (user.role === "donor" && isOwner(doc, user));

const canChangeStatus = (doc: RequestDoc, user: IAuthUser) =>
  user.role === "admin" || user.role === "volunteer" || isOwner(doc, user);

const paginate = async (filter: Record<string, unknown>, query: ListQuery) => {
  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    DonationRequest.find(filter)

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

const getAllRequests = async (query: ListQuery) => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  return paginate(filter, query);
};

const toPublic = (doc: RequestDoc) => ({
  id: String(doc._id),
  recipientName: doc.recipientName,
  recipientDistrict: doc.recipientDistrict,
  recipientUpazila: doc.recipientUpazila,
  bloodGroup: doc.bloodGroup,
  donationDate: doc.donationDate,
  donationTime: doc.donationTime,
});

const getPublicRequests = async (query: PublicListQuery) => {
  const filter: Record<string, unknown> = { status: "pending" };
  if (query.bloodGroup) filter.bloodGroup = query.bloodGroup;

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    DonationRequest.find(filter)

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
