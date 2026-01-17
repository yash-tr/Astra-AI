/**
 * Astra AI - Configuration
 * Centralized configuration management
 */

export const config = {
  // Server
  port: parseInt(process.env.PORT || "3001", 10),
  nodeEnv: process.env.NODE_ENV || "development",

  // CORS
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",

  // LLM Provider
  llmProvider: process.env.LLM_PROVIDER || "gemini",
  geminiApiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-3-flash-preview",

  // Rate Limiting
  rateLimit: {
    windowMs: 60_000, // 1 minute
    maxRequests: 30,
  },
} as const;

export type Config = typeof config;
