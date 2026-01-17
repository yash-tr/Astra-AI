/**
 * Astra AI - Chat Module Types
 */

import type { IntentClassification, AgentResponse } from "../agents/agent.types";

export interface ProcessMessageInput {
  customerId: string;
  threadId: string;
  message: string;
}

export interface ProcessMessageResult {
  intent: IntentClassification;
  agentResponse: AgentResponse;
}
