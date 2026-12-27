import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import { authorize } from "../../middlewares/role.js";
import { StatsController } from "./stats.controller.js";

const router = Router();
router.use(auth, authorize("admin", "volunteer"));

router.get("/overview", StatsController.getOverview);
router.get("/requests-chart", StatsController.getRequestsChart);
router.get("/requests-by-status", StatsController.getStatusBreakdown);

export const StatsRoutes = router;
