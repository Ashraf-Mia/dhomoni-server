import { Router } from "express";
import validateRequest from "../../middlewares/validateRequest.js";
import { rateLimit } from "../../utils/rateLimit.js";
import { ChatbotController } from "./chatbot.controller.js";
import { ChatbotValidation } from "./chatbot.validation.js";

const router = Router();

// লগইন লাগে না, তবে কোটা বাঁচাতে IP প্রতি মিনিটে ১০টা বার্তা
router.post(
  "/",
  rateLimit({
    windowMs: 60_000,
    max: 10,
    message: "You are sending messages too quickly. Please wait a moment.",
  }),
  validateRequest(ChatbotValidation.chat),
  ChatbotController.chat,
);

export const ChatbotRoutes = router;
