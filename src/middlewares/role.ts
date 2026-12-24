import { RequestHandler } from "express";
import AppError from "../utils/AppError.js";
import { Role } from "../modules/user/user.interface.js";

// ব্যবহার: authorize("admin", "volunteer")
export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(new AppError(401, "Unauthorized"));
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "Forbidden: you do not have permission"));
    }
    next();
  };

// লেখার কাজে (create, donate, fund) ব্লকড ইউজার আটকাতে
export const requireActive: RequestHandler = (req, _res, next) => {
  if (req.user?.status === "blocked") {
    return next(new AppError(403, "Your account is blocked"));
  }
  next();
};
