import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { StatsService } from "./stats.service.js";

const getOverview = catchAsync(async (_req, res) => {
  const data = await StatsService.getOverview();
  sendResponse(res, {
    statusCode: 200,
    message: "Overview retrieved successfully",
    data,
  });
});

export const StatsController = { getOverview };
