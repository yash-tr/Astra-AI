/**
 * Astra AI - LLM Provider Factory
 * Creates appropriate LLM adapter based on configuration
 */

import { config } from "../../core/config";
import type { LLMProvider } from "./llm.types";
import { GeminiAdapter } from "./gemini.adapter";
import { MockAdapter } from "./mock.adapter";

export function createLLMProvider(): LLMProvider {
  if (config.llmProvider === "gemini" && config.geminiApiKey) {
    return new GeminiAdapter();
  }
  
  // Default to mock for development
  return new MockAdapter();
}
