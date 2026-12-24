import { Router } from "express";
import { auth } from "../middlewares/auth.js";

const router = Router();

router.get("/me", auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// পরে এখানে যোগ হবে:
// router.use("/users", userRoutes);

export default router;
