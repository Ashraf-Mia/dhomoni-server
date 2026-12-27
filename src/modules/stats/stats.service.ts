// import { ChartRange } from "../../config/constants.js";
import { DONATION_STATUSES, type ChartRange } from "../../config/constants.js";
import { DonationRequest } from "../donationRequest/donationRequest.model.js";
import { Funding } from "../funding/funding.model.js";
import { User } from "../user/user.model.js";
import { IChartPoint } from "./stats.interface.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000; // Asia/Dhaka = UTC+6, DST নেই
const BUCKET_COUNT: Record<ChartRange, number> = {
  daily: 14,
  weekly: 8,
  monthly: 6,
};

// ---------- তারিখের হেল্পার ----------
// "ঢাকার তারিখ" কে UTC মধ্যরাত হিসেবে রাখা হয়, যাতে তারিখের হিসাব সহজ হয়

const todayInDhaka = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

const toDate = (key: string) => new Date(`${key}T00:00:00Z`);
const toKey = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * DAY_MS);

// সপ্তাহ শুরু সোমবার
const mondayOf = (date: Date) => addDays(date, -((date.getUTCDay() + 6) % 7));

const fmt = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

const buildBuckets = (range: ChartRange): IChartPoint[] => {
  const today = toDate(todayInDhaka());
  const buckets: IChartPoint[] = [];

  for (let i = BUCKET_COUNT[range] - 1; i >= 0; i--) {
    if (range === "daily") {
      const day = addDays(today, -i);
      buckets.push({
        key: toKey(day),
        label: fmt(day, { day: "numeric", month: "short" }),
        tooltip: fmt(day, { day: "numeric", month: "short", year: "numeric" }),
        count: 0,
      });
    } else if (range === "weekly") {
      const monday = addDays(mondayOf(today), -7 * i);
      buckets.push({
        key: toKey(monday),
        label: fmt(monday, { day: "numeric", month: "short" }),
        tooltip: `Week of ${fmt(monday, { day: "numeric", month: "short", year: "numeric" })}`,
        count: 0,
      });
    } else {
      const first = new Date(
        Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1),
      );
      buckets.push({
        key: toKey(first).slice(0, 7),
        label: fmt(first, { month: "short" }),
        tooltip: fmt(first, { month: "long", year: "numeric" }),
        count: 0,
      });
    }
  }
  return buckets;
};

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

const getRequestsChart = async (range: ChartRange) => {
  const points = buildBuckets(range);

  // প্রথম বাকেটের ঢাকা-মধ্যরাত (UTC-তে)
  const firstKey =
    points[0].key.length === 7 ? `${points[0].key}-01` : points[0].key;
  const startUtc = new Date(toDate(firstKey).getTime() - DHAKA_OFFSET_MS);

  // ডেটাবেস থেকে শুধু দিনভিত্তিক সংখ্যা, সাপ্তাহিক/মাসিক হিসাব নিচে কোডে
  const rows = await DonationRequest.aggregate<{ _id: string; count: number }>([
    { $match: { createdAt: { $gte: startUtc } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: "Asia/Dhaka",
          },
        },
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = new Map<string, number>();
  for (const row of rows) {
    const key =
      range === "daily"
        ? row._id
        : range === "weekly"
          ? toKey(mondayOf(toDate(row._id)))
          : row._id.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + row.count);
  }

  const filled = points.map((point) => ({
    ...point,
    count: counts.get(point.key) ?? 0,
  }));

  return {
    range,
    total: filled.reduce((sum, point) => sum + point.count, 0),
    points: filled,
  };
};

const getStatusBreakdown = async () => {
  const rows = await DonationRequest.aggregate<{ _id: string; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const counts = new Map(rows.map((row) => [row._id, row.count]));

  // চারটা স্ট্যাটাসই সবসময় থাকবে, না থাকলে 0
  return DONATION_STATUSES.map((status) => ({
    status,
    count: counts.get(status) ?? 0,
  }));
};

export const StatsService = {
  getOverview,
  getRequestsChart,
  getStatusBreakdown,
};
