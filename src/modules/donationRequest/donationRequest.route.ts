import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import { authorize, requireActive } from "../../middlewares/role.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { DonationRequestController } from "./donationRequest.controller.js";
import { DonationRequestValidation } from "./donationRequest.validation.js";

const router = Router();

router.post(
  "/",
  auth,
  requireActive,
  validateRequest(DonationRequestValidation.create),
  DonationRequestController.createRequest,
);

// শুধু admin ও volunteer: সব রিকোয়েস্ট
router.get(
  "/",
  auth,
  authorize("admin", "volunteer"),
  DonationRequestController.getAllRequests,
);

router.get("/my", auth, DonationRequestController.getMyRequests);
router.get("/public", DonationRequestController.getPublicRequests);
router.get("/:id", auth, DonationRequestController.getRequestById);

router.patch(
  "/:id",
  auth,
  requireActive,
  validateRequest(DonationRequestValidation.update),
  DonationRequestController.updateRequest,
);

router.patch(
  "/:id/status",
  auth,
  requireActive,
  validateRequest(DonationRequestValidation.updateStatus),
  DonationRequestController.updateStatus,
);

router.patch(
  "/:id/donate",
  auth,
  requireActive,
  DonationRequestController.donate,
);

router.delete(
  "/:id",
  auth,
  requireActive,
  DonationRequestController.deleteRequest,
);

export const DonationRequestRoutes = router;
