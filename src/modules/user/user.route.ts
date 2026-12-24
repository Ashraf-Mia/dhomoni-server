import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { UserController } from "./user.controller.js";
import { UserValidation } from "./user.validation.js";

const router = Router();

router.get("/me", auth, UserController.getMyProfile);
router.patch(
  "/me",
  auth,
  validateRequest(UserValidation.updateProfile),
  UserController.updateMyProfile,
);

export const UserRoutes = router;
