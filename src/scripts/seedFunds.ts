// import mongoose, { Types } from "mongoose";
// import { connectDB } from "../config/db.js";
// import { Funding } from "../modules/funding/funding.model.js";
// import { User } from "../modules/user/user.model.js";

// const COUNT = 25;
// const DAY_MS = 24 * 60 * 60 * 1000;

// const pick = <T>(items: readonly T[]): T =>
//   items[Math.floor(Math.random() * items.length)];
// const rand = (min: number, max: number) =>
//   Math.floor(Math.random() * (max - min + 1)) + min;

// const NAMES = [
//   "Rahim Uddin",
//   "Karima Begum",
//   "Abdul Hamid",
//   "Nusrat Jahan",
//   "Tanvir Ahmed",
//   "Sadia Islam",
// ];
// const AMOUNTS = [5, 10, 10, 25, 25, 50, 100];

// const main = async () => {
//   await connectDB();

//   if (process.argv.includes("--clear")) {
//     const result = await Funding.deleteMany({ stripeSessionId: /^seed_/ });
//     console.log(`Deleted ${result.deletedCount} sample funds`);
//     return;
//   }

//   const user = await User.findOne({ role: "admin" }).lean();
//   if (!user)
//     throw new Error(
//       "No admin user found. Make a user admin from the database first.",
//     );

//   const now = Date.now();
//   const stamp = Date.now();

//   const docs = Array.from({ length: COUNT }, (_, index) => {
//     const paidAt = new Date(now - rand(0, 120) * DAY_MS - rand(0, DAY_MS - 1));
//     return {
//       userId: new Types.ObjectId(String(user._id)),
//       donorName: pick(NAMES),
//       donorEmail: "supporter@example.com",
//       amount: pick(AMOUNTS),
//       currency: "usd",
//       status: "paid",
//       stripeSessionId: `seed_${stamp}_${index}`,
//       paidAt,
//       createdAt: paidAt,
//       updatedAt: paidAt,
//     };
//   });

//   // collection.insertMany: আমাদের দেওয়া তারিখ হুবহু রাখে
//   await Funding.collection.insertMany(docs);
//   const total = docs.reduce((sum, doc) => sum + doc.amount, 0);
//   console.log(`Created ${docs.length} sample funds worth $${total}`);
// };

// main()
//   .catch((error) => {
//     console.error(error);
//     process.exitCode = 1;
//   })
//   .finally(() => mongoose.disconnect());
