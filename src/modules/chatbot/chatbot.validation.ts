import { z } from "zod";

const message = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z
      .string()
      .trim()
      .min(1, "Message cannot be empty")
      .max(600, "Message is too long (max 600 characters)"),
  })
  .strict();

// strict(): অজানা ফিল্ড পাঠালে 400
const chat = z
  .object({
    messages: z
      .array(message)
      .min(1, "Send at least one message")
      .max(12, "Too many messages"),
  })
  .strict()
  .refine((data) => data.messages[data.messages.length - 1].role === "user", {
    message: "The last message must be from the user",
    path: ["messages"],
  });

export type ChatPayload = z.infer<typeof chat>;

export const ChatbotValidation = { chat };
