import config from "../../config/index.js";
import { stripe } from "../../config/stripe.js";
import AppError from "../../utils/AppError.js";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { FundingService } from "./funding.service.js";
import { FundingValidation } from "./funding.validation.js";

const createCheckout = catchAsync(async (req, res) => {
  const data = await FundingService.createCheckoutSession(
    req.user!,
    req.body.amount,
  );
  sendResponse(res, {
    statusCode: 201,
    message: "Checkout session created",
    data,
  });
});

const confirm = catchAsync(async (req, res) => {
  const data = await FundingService.confirmSession(
    req.user!,
    req.body.sessionId,
  );
  sendResponse(res, {
    statusCode: 200,
    message: "Payment status retrieved",
    data,
  });
});

const getFunds = catchAsync(async (req, res) => {
  const query = FundingValidation.listQuery.parse(req.query);
  const { data, meta } = await FundingService.getFunds(query);
  sendResponse(res, {
    statusCode: 200,
    message: "Funds retrieved",
    data,
    meta,
  });
});

// Stripe এটা কল করে। body এখানে raw Buffer (app.ts-এ express.raw বসানো)
const handleWebhook = catchAsync(async (req, res) => {
  if (!config.stripeWebhookSecret) {
    throw new AppError(503, "Stripe webhook is not configured");
  }

  const signature = req.headers["stripe-signature"];
  if (typeof signature !== "string") {
    throw new AppError(400, "Missing stripe-signature header");
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      config.stripeWebhookSecret,
    );
  } catch {
    throw new AppError(400, "Invalid webhook signature");
  }

  await FundingService.handleWebhookEvent(event);
  res.json({ received: true });
});

export const FundingController = {
  createCheckout,
  confirm,
  getFunds,
  handleWebhook,
};
