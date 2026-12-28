// import { Types } from "mongoose";
// import mongoose from "mongoose";
// import { connectDB } from "../config/db.js";
// import { DonationRequest } from "../modules/donationRequest/donationRequest.model.js";
// import { User } from "../modules/user/user.model.js";

// const COUNT = 80;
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
// const UPAZILAS = ["Savar", "Dhamrai", "Keraniganj", "Nawabganj", "Dohar"];
// const GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
// const HOSPITALS = [
//   "Dhaka Medical College Hospital",
//   "Square Hospital",
//   "United Hospital",
// ];
// const STATUSES = [
//   "done",
//   "done",
//   "done",
//   "pending",
//   "pending",
//   "inprogress",
//   "canceled",
// ];

// const dateKey = (date: Date) => date.toISOString().slice(0, 10);

// const main = async () => {
//   await connectDB();

//   if (process.argv.includes("--clear")) {
//     const result = await DonationRequest.deleteMany({
//       requestMessage: /^\[seed\]/,
//     });
//     console.log(`Deleted ${result.deletedCount} sample requests`);
//     return;
//   }

//   const admin = await User.findOne({ role: "admin" }).lean();
//   if (!admin)
//     throw new Error(
//       "No admin user found. Make a user admin from the database first.",
//     );

//   const now = Date.now();

//   const docs = Array.from({ length: COUNT }, () => {
//     // ৬০% সাম্প্রতিক ১৪ দিনে, বাকিগুলো আগের মাসগুলোতে
//     const daysAgo = Math.random() < 0.6 ? rand(0, 13) : rand(14, 170);
//     const createdAt = new Date(now - daysAgo * DAY_MS - rand(0, DAY_MS - 1));
//     const status = pick(STATUSES);

//     return {
//       requesterId: new Types.ObjectId(String(admin._id)),
//       requesterName: admin.name,
//       requesterEmail: admin.email,
//       recipientName: pick(NAMES),
//       recipientDistrict: "Dhaka",
//       recipientUpazila: pick(UPAZILAS),
//       hospitalName: pick(HOSPITALS),
//       fullAddress: "Sample address, Dhaka",
//       bloodGroup: pick(GROUPS),
//       donationDate: dateKey(
//         new Date(createdAt.getTime() + rand(1, 10) * DAY_MS),
//       ),
//       donationTime: `${String(rand(8, 20)).padStart(2, "0")}:${pick(["00", "30"])}`,
//       requestMessage: "[seed] Sample request created for dashboard charts.",
//       status,
//       ...(status === "inprogress" && {
//         donor: {
//           id: String(admin._id),
//           name: "Sample Donor",
//           email: "donor@example.com",
//         },
//       }),
//       createdAt,
//       updatedAt: createdAt,
//     };
//   });

//   // collection.insertMany: Mongoose-এর timestamp বাইপাস করে আমাদের দেওয়া createdAt রাখে
//   await DonationRequest.collection.insertMany(docs);
//   console.log(`Created ${docs.length} sample requests`);
// };

// main()
//   .catch((error) => {
//     console.error(error);
//     process.exitCode = 1;
//   })
//   .finally(() => mongoose.disconnect());
