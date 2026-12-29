import { RequestHandler } from "express";
import AppError from "./AppError.js";

type Options = {
  windowMs: number;
  max: number;
  message: string;
};

export const rateLimit = ({
  windowMs,
  max,
  message,
}: Options): RequestHandler => {
  const hits = new Map<string, number[]>();

  return (req, _res, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter(
      (time) => now - time < windowMs,
    );

    if (recent.length >= max) {
      next(new AppError(429, message));
      return;
    }

    recent.push(now);
    hits.set(key, recent);

    if (hits.size > 5000) {
      for (const [ip, times] of hits) {
        if (!times.some((time) => now - time < windowMs)) hits.delete(ip);
      }
    }

    next();
  };
};
