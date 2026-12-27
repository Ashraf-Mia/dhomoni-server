import { Router } from "express";
import { UserRoutes } from "../modules/user/user.route.js";
import { DonationRequestRoutes } from "../modules/donationRequest/donationRequest.route.js";
import { StatsRoutes } from "../modules/stats/stats.route.js";
import { DonorRoutes } from "../modules/donor/donor.route.js";

const router = Router();

router.use("/users", UserRoutes);
router.use("/donation-requests", DonationRequestRoutes);
router.use("/stats", StatsRoutes);
router.use("/donors", DonorRoutes);

// router.use("/donation-requests", DonationRequestRoutes);

export default router;
