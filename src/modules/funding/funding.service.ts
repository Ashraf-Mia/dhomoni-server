import type Stripe from "stripe";
import { Types } from "mongoose";
import config from "../../config/index.js";
import { stripe } from "../../config/stripe.js";
import AppError from "../../utils/AppError.js";
import type { IAuthUser } from "../user/user.interface.js";
import type { IFunding } from "./funding.interface.js";
import { Funding } from "./funding.model.js";
import type { ListQuery } from "./funding.validation.js";

type FundingDoc = IFunding & { _id: Types.ObjectId };

// পাবলিকভাবে (লগইন করা সবাইকে) শুধু এই ফিল্ডগুলো দেখানো হয়, ইমেইল নয়
const toResponse = (doc: FundingDoc) => ({
  id: String(doc._id),
  donorName: doc.donorName,
  amount: doc.amount,
  currency: doc.currency,
  paidAt: doc.paidAt ?? doc.createdAt,
});

// ---------- চেকআউট শুরু ----------

const createCheckoutSession = async (user: IAuthUser, amount: number) => {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["card"],
    customer_email: user.email,
    client_reference_id: user.id,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          // Stripe সবসময় ক্ষুদ্রতম এককে (সেন্ট) নেয়
          unit_amount: amount * 100,
          product_data: {
            name: "Dhomoni donation",
            description: "Support Dhomoni's blood donation mission",
          },
        },
      },
    ],
    metadata: { userId: user.id, donorName: user.name, donorEmail: user.email },
    success_url: `${config.authUrl}/funding?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.authUrl}/funding?canceled=1`,
  });

  if (!session.url) {
    throw new AppError(502, "Could not start the payment. Please try again.");
  }
  return { url: session.url };
};

// ---------- পেমেন্ট রেকর্ড (ওয়েবহুক ও confirm দুই পথেই এটা চলে) ----------

// একই সেশন যতবারই আসুক, একটাই ডকুমেন্ট থাকে
const recordPaidSession = async (session: Stripe.Checkout.Session) => {
  if (session.payment_status !== "paid") return null;

  const userId = session.metadata?.userId ?? session.client_reference_id;
  // আমাদের অ্যাপের বাইরের সেশন হলে (যেমন Stripe CLI-র নমুনা ইভেন্ট) বাদ দেওয়া হয়
  if (!userId || !Types.ObjectId.isValid(userId)) return null;

  const fields = {
    userId,
    donorName: session.metadata?.donorName || "Anonymous",
    donorEmail:
      session.metadata?.donorEmail || session.customer_email || "unknown",
    amount: (session.amount_total ?? 0) / 100,
    currency: session.currency ?? "usd",
    status: "paid" as const,
    paidAt: new Date(),
  };

  try {
    const doc = await Funding.findOneAndUpdate(
      { stripeSessionId: session.id },
      { $setOnInsert: fields },
      { upsert: true, new: true },
    ).lean<FundingDoc>();

    if (!doc) throw new AppError(500, "Could not record the payment");
    return doc;
  } catch (error) {
    // ওয়েবহুক ও confirm একসাথে এলে একজন duplicate key পায়, তখন বিদ্যমানটাই ফেরত দেওয়া হয়
    if ((error as { code?: number }).code === 11000) {
      return Funding.findOne({
        stripeSessionId: session.id,
      }).lean<FundingDoc>();
    }
    throw error;
  }
};

const handleWebhookEvent = async (event: Stripe.Event) => {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await recordPaidSession(event.data.object as Stripe.Checkout.Session);
      break;
    default:
      // বাকি ইভেন্টে কিছু করার নেই
      break;
  }
};

// ইউজার সাইটে ফিরে এলে: Stripe-কে জিজ্ঞেস করে নিশ্চিত হয়ে রেকর্ড করে
const confirmSession = async (user: IAuthUser, sessionId: string) => {
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 404) {
      throw new AppError(404, "Checkout session not found");
    }
    throw new AppError(502, "Could not verify the payment with Stripe");
  }

  if (session.metadata?.userId !== user.id) {
    throw new AppError(403, "This payment does not belong to you");
  }

  if (session.payment_status !== "paid") {
    return {
      status:
        session.status === "expired"
          ? ("expired" as const)
          : ("unpaid" as const),
      funding: null,
    };
  }

  const doc = await recordPaidSession(session);
  return { status: "paid" as const, funding: doc ? toResponse(doc) : null };
};

// ---------- তালিকা ----------

const getFunds = async (query: ListQuery) => {
  const filter = { status: "paid" as const };
  const skip = (query.page - 1) * query.limit;

  const [docs, total, sums] = await Promise.all([
    Funding.find(filter)
      .select("donorName amount currency paidAt createdAt")
      .sort({ paidAt: -1, _id: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean<FundingDoc[]>(),
    Funding.countDocuments(filter),
    Funding.aggregate<{ _id: null; total: number }>([
      { $match: filter },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    data: docs.map(toResponse),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
      totalAmount: sums[0]?.total ?? 0,
    },
  };
};

export const FundingService = {
  createCheckoutSession,
  confirmSession,
  handleWebhookEvent,
  getFunds,
};
