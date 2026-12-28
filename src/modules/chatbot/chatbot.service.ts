import { GoogleGenAI } from "@google/genai";
import config from "../../config/index.js";
import AppError from "../../utils/AppError.js";
import type { IChatMessage, IChatReply } from "./chatbot.interface.js";
import { DISCLAIMER, SYSTEM_PROMPT } from "./chatbot.prompt.js";

const MAX_TURNS = 8;

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!config.geminiApiKey) {
    throw new AppError(
      503,
      "The chatbot is not available right now. Please try again later.",
    );
  }
  client ??= new GoogleGenAI({ apiKey: config.geminiApiKey });
  return client;
};

// কথোপকথনকে একটা টেক্সটে সাজানো: আগের বার্তাগুলো প্রসঙ্গ, শেষটা আসল প্রশ্ন
const buildInput = (messages: IChatMessage[]): string => {
  const recent = messages.slice(-MAX_TURNS);
  const latest = recent[recent.length - 1];
  if (recent.length === 1) return latest.content;

  const history = recent
    .slice(0, -1)
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  return `Conversation so far:\n${history}\n\nLatest user message (answer this one):\n${latest.content}`;
};

const chat = async (messages: IChatMessage[]): Promise<IChatReply> => {
  const ai = getClient();

  try {
    const interaction = await ai.interactions.create({
      model: config.geminiModel,
      system_instruction: SYSTEM_PROMPT,
      input: buildInput(messages),
      // Google-এর সার্ভারে কথোপকথন জমিয়ে রাখা হয় না
      store: false,
      // চিন্তার টোকেনও এই সীমার মধ্যে ধরা হয়, তাই সীমা একটু বড়
      generation_config: { max_output_tokens: 1500 },
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      throw new AppError(
        502,
        "The assistant could not produce an answer. Please rephrase and try again.",
      );
    }
    return { reply, disclaimer: DISCLAIMER };
  } catch (error) {
    if (error instanceof AppError) throw error;

    const details = error instanceof Error ? error.message : String(error);
    const status = (error as { status?: number }).status;
    console.error("Gemini request failed:", details);

    if (status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(details)) {
      throw new AppError(
        429,
        "The assistant is very busy right now. Please try again in a minute.",
      );
    }

    // ডেভেলপমেন্টে আসল কারণ দেখানো হয় (ভুল কী, ভুল মডেল ইত্যাদি ধরতে)
    throw new AppError(
      502,
      config.env === "development"
        ? `Gemini error: ${details}`
        : "The assistant is unavailable right now. Please try again later.",
    );
  }
};

export const ChatbotService = { chat };
