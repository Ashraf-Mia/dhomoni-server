import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { UserService } from "./user.service.js";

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

export const UserController = { getMyProfile, updateMyProfile };
