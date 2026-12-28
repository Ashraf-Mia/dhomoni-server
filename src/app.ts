import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import config from "./config/index.js";
import { connectDB } from "./config/db.js";
import router from "./routes/index.js";
import notFound from "./middlewares/notFound.js";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";
import { FundingController } from "./modules/funding/funding.controller.js";

const app: Application = express();
// Vercel-এর প্রক্সির পেছনে থাকলে আসল IP পেতে (rate limit-এর জন্য দরকার)
app.set("trust proxy", 1);

app.use(
  cors({
    origin: config.clientUrls,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Vercel serverless-এর জন্য: প্রতি রিকোয়েস্টে কানেকশন নিশ্চিত করা
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Stripe ওয়েবহুক: signature যাচাইয়ে raw body লাগে, তাই express.json()-এর আগে বসাতে হবে
app.post(
  "/api/funding/webhook",
  express.raw({ type: "application/json" }),
  FundingController.handleWebhook,
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Dhomoni API is running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "ok", time: new Date().toISOString() });
});

app.use("/api", router);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
