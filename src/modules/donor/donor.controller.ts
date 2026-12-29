import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { DonorService } from "./donor.service.js";
import { DonorValidation } from "./donor.validation.js";

const searchDonors = catchAsync(async (req, res) => {
  const query = DonorValidation.searchQuery.parse(req.query);

  const { data, meta } = await DonorService.search(query, Boolean(req.user));
  sendResponse(res, {
    statusCode: 200,
    message: "Donors retrieved",
    data,
    meta,
  });
});

export const DonorController = { searchDonors };
