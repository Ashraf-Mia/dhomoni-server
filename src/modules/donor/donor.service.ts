import { User } from "../user/user.model.js";
import type { IDonorResult } from "./donor.interface.js";
import type { SearchQuery } from "./donor.validation.js";

type DonorDoc = {
  _id: unknown;
  name: string;
  email?: string;
  image?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

const PUBLIC_FIELDS = "name image bloodGroup district upazila";

const toResult = (doc: DonorDoc, canSeeEmail: boolean): IDonorResult => ({
  id: String(doc._id),
  name: doc.name,
  image: doc.image,
  bloodGroup: doc.bloodGroup,
  district: doc.district,
  upazila: doc.upazila,
  ...(canSeeEmail && doc.email ? { email: doc.email } : {}),
});

const search = async (query: SearchQuery, canSeeEmail: boolean) => {
  const filter: Record<string, unknown> = {
    bloodGroup: query.bloodGroup,

    status: { $ne: "blocked" },
  };
  if (query.district) filter.district = query.district;
  if (query.upazila) filter.upazila = query.upazila;

  const skip = (query.page - 1) * query.limit;

  const [docs, total] = await Promise.all([
    User.find(filter)

      .select(canSeeEmail ? `${PUBLIC_FIELDS} email` : PUBLIC_FIELDS)
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    data: docs.map((doc) => toResult(doc, canSeeEmail)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
};

export const DonorService = { search };
