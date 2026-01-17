/**
 * Astra AI - Support Specialist
 * Handles general support inquiries, FAQs, and troubleshooting
 */

import type { AgentContext, AgentResponse } from "../agent.types";
import { getThreadHistory } from "../../../tools/history.tool";

/**
 * Process a support-related customer query
 * Has access to conversation history for context-aware responses
 */
export async function handleSupportQuery(
  message: string,
  context: AgentContext
): Promise<AgentResponse> {
  // Retrieve conversation history for context
  const history = await getThreadHistory(context.threadId, 10);

  const recentCustomerMessages = context.recentMessages
    .filter((m) => m.sender === "CUSTOMER")
    .map((m) => m.body);

  return {
    specialist: "support",
    summary: "Processed general support inquiry",
    data: {
      customerMessage: message,
      conversationHistory: history.length,
      recentQueries: recentCustomerMessages,
      contextSummary: context.conversationSummary,
    },
    suggestedAction: "Provide helpful troubleshooting guidance or FAQ information",
  };
}
