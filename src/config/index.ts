import dotenv from "dotenv";

dotenv.config();

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export default {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  mongodbUri: required("MONGODB_URI"),
  dbName: process.env.DB_NAME || "dhomoni",
  authUrl: required("AUTH_URL").replace(/\/$/, ""),
  clientUrls: required("CLIENT_URL")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
  stripeSecretKey: required("STRIPE_SECRET_KEY"),

  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",

  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
};
