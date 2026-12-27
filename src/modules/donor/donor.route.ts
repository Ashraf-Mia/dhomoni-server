import { Router } from "express";
import { optionalAuth } from "../../middlewares/auth.js";
import { DonorController } from "./donor.controller.js";

const router = Router();

router.get("/", optionalAuth, DonorController.searchDonors);

export const DonorRoutes = router;
