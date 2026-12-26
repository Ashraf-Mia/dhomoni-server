import { DonationRequest } from "../donationRequest/donationRequest.model.js";
import { Funding } from "../funding/funding.model.js";
import { User } from "../user/user.model.js";

const getOverview = async () => {
  const [totalUsers, totalDonors, totalRequests, funding] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: { $in: ["donor", null] } }),
    DonationRequest.countDocuments(),
    // শুধু পেমেন্ট সম্পন্ন ফান্ড যোগ করার জন্য
    Funding.aggregate<{ _id: null; total: number }>([
      { $match: { status: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    totalUsers,
    totalDonors,
    totalRequests,
    totalFunding: funding[0]?.total ?? 0,
  };
};

export const StatsService = { getOverview };
