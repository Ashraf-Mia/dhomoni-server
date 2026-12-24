import { Router } from "express";
import { UserRoutes } from "../modules/user/user.route.js";

const router = Router();

router.use("/users", UserRoutes);

// পরে এখানে যোগ হবে:
// router.use("/donation-requests", DonationRequestRoutes);

export default router;
