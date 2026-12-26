import { Router } from "express";
import { auth } from "../../middlewares/auth.js";
import validateRequest from "../../middlewares/validateRequest.js";
import { UserController } from "./user.controller.js";
import { UserValidation } from "./user.validation.js";
import { authorize, requireActive } from "../../middlewares/role.js";

const router = Router();

router.get("/me", auth, UserController.getMyProfile);
router.patch(
  "/me",
  auth,
  validateRequest(UserValidation.updateProfile),
  UserController.updateMyProfile,
);

// শুধু অ্যাডমিন
router.get("/", auth, authorize("admin"), UserController.getAllUsers);
router.patch(
  "/:id/status",
  auth,
  requireActive,
  authorize("admin"),
  validateRequest(UserValidation.updateStatus),
  UserController.updateUserStatus,
);
router.patch(
  "/:id/role",
  auth,
  requireActive,
  authorize("admin"),
  validateRequest(UserValidation.updateRole),
  UserController.updateUserRole,
);

export const UserRoutes = router;
