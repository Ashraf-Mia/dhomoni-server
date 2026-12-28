export type ChatRole = "user" | "assistant";

export interface IChatMessage {
  role: ChatRole;
  content: string;
}

export interface IChatReply {
  reply: string;
  disclaimer: string;
}
