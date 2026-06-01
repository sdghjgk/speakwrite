import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || undefined,
});

// DeepSeek-chat 同时支持对话和评分
export const CHAT_MODEL = process.env.AI_CHAT_MODEL || "deepseek-chat";
export const GRADING_MODEL = process.env.AI_GRADING_MODEL || "deepseek-chat";
