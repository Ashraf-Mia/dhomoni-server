import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import { requireActive } from "../../middlewares/role.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { FundingController } from "./funding.controller.js";
import { FundingValidation } from "./funding.validation.js";

const router = Router();

// ব্লকড ইউজার নতুন পেমেন্ট শুরু করতে পারে না
router.post(
  "/checkout",
  auth,
  requireActive,
  validateRequest(FundingValidation.createCheckout),
  FundingController.createCheckout,
);

// টাকা কেটে গেলে ব্লকড ইউজারের পেমেন্টও যেন হারিয়ে না যায়, তাই requireActive নেই
router.post(
  "/confirm",
  auth,
  validateRequest(FundingValidation.confirm),
  FundingController.confirm,
);

router.get("/", auth, FundingController.getFunds);

export const FundingRoutes = router;
