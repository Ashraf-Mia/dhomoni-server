import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { UserService } from "./user.service.js";
import { UserValidation } from "./user.validation.js";

const getMyProfile = catchAsync(async (req, res) => {
  const data = await UserService.getProfile(req.user!.id);
  sendResponse(res, {
    statusCode: 200,
    message: "Profile retrieved successfully",
    data,
  });
});

const updateMyProfile = catchAsync(async (req, res) => {
  const data = await UserService.updateProfile(req.user!.id, req.body);
  sendResponse(res, {
    statusCode: 200,
    message: "Profile updated successfully",
    data,
  });
});

const getAllUsers = catchAsync(async (req, res) => {
  const query = req.query as Parameters<typeof UserService.getAllUsers>[0];
  const { data, meta } = await UserService.getAllUsers(query);
  sendResponse(res, {
    statusCode: 200,
    message: "Users retrieved successfully",
    data,
    meta,
  });
});

const updateUserStatus = catchAsync(async (req, res) => {
  const data = await UserService.updateUserStatus(
    req.user!,
    String(req.params.id),
    req.body,
  );
  sendResponse(res, {
    statusCode: 200,
    message: data.status === "blocked" ? "User blocked" : "User unblocked",
    data,
  });
});

const updateUserRole = catchAsync(async (req, res) => {
  const data = await UserService.updateUserRole(
    req.user!,
    String(req.params.id),
    req.body,
  );
  sendResponse(res, {
    statusCode: 200,
    message: `User is now ${data.role}`,
    data,
  });
});

export const UserController = {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
};
