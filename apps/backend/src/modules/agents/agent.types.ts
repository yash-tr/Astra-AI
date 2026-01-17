/**
 * Astra AI - Agent Type Definitions
 * Types for the multi-agent support system
 */

/** Available specialist agent types */
export type SpecialistType = "support" | "orders" | "billing";

/** Context passed to specialist agents */
export interface AgentContext {
  customerId: string;
  threadId: string;
  recentMessages: Array<{
    sender: "CUSTOMER" | "AGENT" | "SYSTEM";
    body: string;
  }>;
  conversationSummary?: string;
}

/** Response from a specialist agent */
export interface AgentResponse {
  specialist: SpecialistType;
  summary: string;
  data: Record<string, unknown>;
  suggestedAction?: string;
}

/** Intent classification result from router */
export interface IntentClassification {
  specialist: SpecialistType;
  reasoning: string;
  confidence: number;
}
