import { RequestHandler } from "express";
import AppError from "./AppError.js";

type Options = {
  windowMs: number;
  max: number;
  message: string;
};

// সহজ মেমরি-ভিত্তিক সীমা (IP প্রতি)। Vercel-এ প্রতিটা instance-এর নিজস্ব মেমরি,
// তাই এটা নরম সুরক্ষা, আসল সীমা Gemini-র নিজের কোটা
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

    // মেমরি ফুলে না ওঠার জন্য পুরোনো এন্ট্রি পরিষ্কার
    if (hits.size > 5000) {
      for (const [ip, times] of hits) {
        if (!times.some((time) => now - time < windowMs)) hits.delete(ip);
      }
    }

    next();
  };
};
