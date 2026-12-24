import { ZodType } from "zod";
import catchAsync from "../utils/catchAsync.js";

const validateRequest = (schema: ZodType) =>
  catchAsync(async (req, _res, next) => {
    req.body = await schema.parseAsync(req.body);
    next();
  });

export default validateRequest;
