import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import { authorize, requireActive } from "../middlewares/role.js";

const router = Router();

router.get("/me", auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// পরে এখানে যোগ হবে:
// router.use("/users", userRoutes);
router.get(
  "/admin-test",
  auth,
  requireActive,
  authorize("admin"),
  (_req, res) => {
    res.json({ success: true, message: "You are an active admin" });
  },
);
export default router;
