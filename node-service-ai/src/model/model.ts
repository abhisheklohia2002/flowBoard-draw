import { ChatOpenAI } from "@langchain/openai";
import { config } from "../../config/config.ts";

let openAI: ChatOpenAI | undefined;

export function getOpenAI() {
  if (!config.OPENAI_API_KEY) {
    throw new Error("AI provider is not configured");
  }
  openAI ??= new ChatOpenAI({
    apiKey: config.OPENAI_API_KEY,
    model: "gpt-4.1-nano",
    temperature: 0,
    timeout: 27_000,
    maxRetries: 0,
    maxTokens: 12_000,
  });
  return openAI;
}
