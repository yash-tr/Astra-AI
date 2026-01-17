/**
 * Astra AI - LLM Provider Types
 */

export interface LLMInput {
  specialist: "support" | "orders" | "billing";
  customerMessage: string;
  summary: string;
  data: Record<string, unknown>;
  suggestedAction?: string;
}

export interface LLMProvider {
  generateStream(input: LLMInput): AsyncGenerator<string>;
}
