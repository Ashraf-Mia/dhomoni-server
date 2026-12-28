import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { ChatbotService } from "./chatbot.service.js";

const chat = catchAsync(async (req, res) => {
  const data = await ChatbotService.chat(req.body.messages);
  sendResponse(res, { statusCode: 200, message: "Chatbot replied", data });
});

export const ChatbotController = { chat };
