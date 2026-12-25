import { Router } from "express";
import { UserRoutes } from "../modules/user/user.route.js";
import { DonationRequestRoutes } from "../modules/donationRequest/donationRequest.route.js";

const router = Router();

router.use("/users", UserRoutes);
router.use("/donation-requests", DonationRequestRoutes);

// router.use("/donation-requests", DonationRequestRoutes);

export default router;
