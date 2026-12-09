import dotenv from "dotenv";
const envFile =
  process.env.NODE_ENV === "test" ? ".env.test" : ".env";
dotenv.config({path:envFile});

interface ConfigEnv {
  port: string;
  OPENAI_API_KEY:string;
  LLM_SERVICE_TOKEN: string;
}

function getEnv(key: string): string {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

function loadEnv(): ConfigEnv {
  return {
    port: getEnv("PORT"),
    OPENAI_API_KEY: process.env.OPENAI_API_KEY?.trim() ?? "",
    LLM_SERVICE_TOKEN: process.env.LLM_SERVICE_TOKEN ?? ""
  };
}

export const config = loadEnv();