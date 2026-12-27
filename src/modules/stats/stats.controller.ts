import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { StatsService } from "./stats.service.js";
import { StatsValidation } from "./stats.validation.js";

const getOverview = catchAsync(async (_req, res) => {
  const data = await StatsService.getOverview();
  sendResponse(res, {
    statusCode: 200,
    message: "Overview retrieved successfully",
    data,
  });
});

const getRequestsChart = catchAsync(async (req, res) => {
  const { range } = StatsValidation.chartQuery.parse(req.query);
  const data = await StatsService.getRequestsChart(range);
  sendResponse(res, {
    statusCode: 200,
    message: "Chart data retrieved successfully",
    data,
  });
});

const getStatusBreakdown = catchAsync(async (_req, res) => {
  const data = await StatsService.getStatusBreakdown();
  sendResponse(res, {
    statusCode: 200,
    message: "Status breakdown retrieved",
    data,
  });
});
export const StatsController = {
  getOverview,
  getRequestsChart,
  getStatusBreakdown,
};
