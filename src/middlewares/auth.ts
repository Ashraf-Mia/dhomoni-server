import { createRemoteJWKSet, jwtVerify } from "jose";
import { Types } from "mongoose";
import config from "../config/index.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import { User } from "../modules/user/user.model.js";
import type {
  IAuthUser,
  Role,
  UserStatus,
} from "../modules/user/user.interface.js";

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}

// পাবলিক কী ক্লায়েন্টের বেটার অথ থেকে আসে এবং cache হয়
const jwks = createRemoteJWKSet(new URL(`${config.authUrl}/api/auth/jwks`));

const resolveUser = async (header?: string): Promise<IAuthUser> => {
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Unauthorized: token missing");
  }

  let userId: string | undefined;
  try {
    const { payload } = await jwtVerify(header.slice(7), jwks, {
      issuer: config.authUrl,
      audience: config.authUrl,
    });
    userId = payload.sub;
  } catch (error) {
    if (config.env === "development")
      console.error("JWT verify failed:", error);
    throw new AppError(401, "Unauthorized: invalid or expired token");
  }

  if (!userId || !Types.ObjectId.isValid(userId)) {
    throw new AppError(401, "Unauthorized: invalid token");
  }

  // role ও status সবসময় ডাটাবেস থেকে (টোকেন থেকে নয়)
  const user = await User.findById(userId)
    .select("name email role status")
    .lean();
  if (!user) throw new AppError(401, "Unauthorized: user not found");

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: (user.role ?? "donor") as Role,
    status: (user.status ?? "active") as UserStatus,
  };
};

// প্রাইভেট রুটের জন্য: টোকেন না থাকলে বা ভুল হলে 401
export const auth = catchAsync(async (req, _res, next) => {
  req.user = await resolveUser(req.headers.authorization);
  next();
});

// পাবলিক রুটের জন্য: টোকেন থাকলে ইউজার বসায়, না থাকলে বা ভুল হলে বেনামী হিসেবে চলে
export const optionalAuth = catchAsync(async (req, _res, next) => {
  if (req.headers.authorization) {
    try {
      req.user = await resolveUser(req.headers.authorization);
    } catch {
      // ভুল টোকেন হলে বেনামী ধরা হবে, এখানে আটকানো হয় না
    }
  }
  next();
});
