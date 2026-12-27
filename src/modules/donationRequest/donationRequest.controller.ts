import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { DonationRequestService } from "./donationRequest.service.js";
import { DonationRequestValidation } from "./donationRequest.validation.js";

const createRequest = catchAsync(async (req, res) => {
  const data = await DonationRequestService.createRequest(req.user!, req.body);
  sendResponse(res, {
    statusCode: 201,
    message: "Donation request created",
    data,
  });
});

const getMyRequests = catchAsync(async (req, res) => {
  const query = DonationRequestValidation.listQuery.parse(req.query);
  const { data, meta } = await DonationRequestService.getMyRequests(
    req.user!.id,
    query,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Donation requests retrieved",
    data,
    meta,
  });
});

const getAllRequests = catchAsync(async (req, res) => {
  const query = DonationRequestValidation.listQuery.parse(req.query);
  const { data, meta } = await DonationRequestService.getAllRequests(query);
  sendResponse(res, {
    statusCode: 200,
    message: "Donation requests retrieved",
    data,
    meta,
  });
});

const getPublicRequests = catchAsync(async (req, res) => {
  const query = DonationRequestValidation.publicListQuery.parse(req.query);
  const { data, meta } = await DonationRequestService.getPublicRequests(query);
  sendResponse(res, {
    statusCode: 200,
    message: "Pending donation requests retrieved",
    data,
    meta,
  });
});

const getRequestById = catchAsync(async (req, res) => {
  const data = await DonationRequestService.getRequestById(
    String(req.params.id),
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Donation request retrieved",
    data,
  });
});

const updateRequest = catchAsync(async (req, res) => {
  const data = await DonationRequestService.updateRequest(
    String(req.params.id),
    req.user!,
    req.body,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Donation request updated",
    data,
  });
});

const deleteRequest = catchAsync(async (req, res) => {
  const data = await DonationRequestService.deleteRequest(
    String(req.params.id),
    req.user!,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Donation request deleted",
    data,
  });
});

const updateStatus = catchAsync(async (req, res) => {
  const data = await DonationRequestService.updateStatus(
    String(req.params.id),
    req.user!,
    req.body,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Donation status updated",
    data,
  });
});

const donate = catchAsync(async (req, res) => {
  const data = await DonationRequestService.donate(
    String(req.params.id),
    req.user!,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Thank you! You are now the donor for this request",
    data,
  });
});

export const DonationRequestController = {
  createRequest,
  getAllRequests,
  getPublicRequests,
  getMyRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  updateStatus,
  donate,
};
