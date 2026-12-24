import { Response } from "express";

type Payload<T> = {
  statusCode: number;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
};

const sendResponse = <T>(
  res: Response,
  { statusCode, message, data, meta }: Payload<T>,
) => {
  res.status(statusCode).json({ success: true, message, meta, data });
};

export default sendResponse;
