import { z } from "zod";
import { CHART_RANGES } from "../../config/constants.js";

const chartQuery = z.object({
  range: z.enum(CHART_RANGES).default("daily"),
});

export type ChartQuery = z.infer<typeof chartQuery>;

export const StatsValidation = { chartQuery };
