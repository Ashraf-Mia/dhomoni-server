import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import { authorize } from "../../middlewares/role.js";
import { StatsController } from "./stats.controller.js";

const router = Router();

router.get(
  "/overview",
  auth,
  authorize("admin", "volunteer"),
  StatsController.getOverview,
);

export const StatsRoutes = router;
