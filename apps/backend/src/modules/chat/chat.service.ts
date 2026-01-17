/**
 * Astra AI - Chat Service
 * Orchestrates message processing, routing, and agent execution
 */

import { classifyIntent } from "../agents/router/router.agent";
import { handleSupportQuery } from "../agents/specialists/support.specialist";
import { handleOrderQuery } from "../agents/specialists/orders.specialist";
import { handleBillingQuery } from "../agents/specialists/billing.specialist";
import { getThreadWithMessages, createMessage } from "../../tools/history.tool";
import { buildAgentContext } from "../../shared/context.utils";
import { createLLMProvider } from "../../providers/llm/llm.provider";
import { NotFoundError } from "../../core/errors";
import type { AgentContext, AgentResponse } from "../agents/agent.types";
import type { ProcessMessageInput, ProcessMessageResult } from "./chat.types";

/**
 * Process a customer message through the multi-agent system
 */
export async function processMessage(input: ProcessMessageInput): Promise<ProcessMessageResult> {
  const { customerId, threadId, message } = input;

  // Validate thread exists
  const thread = await getThreadWithMessages(threadId);
  if (!thread) {
    throw new NotFoundError("Thread");
  }

  // Persist customer message
  await createMessage(threadId, "CUSTOMER", message);

  // Build conversation context
  const messages = thread.messages.map((m) => ({
    sender: m.sender,
    body: m.body,
  }));
  const { recentMessages, conversationSummary } = buildAgentContext(messages);

  // Classify intent using router
  const intent = await classifyIntent(message);

  // Prepare agent context
  const agentContext: AgentContext = {
    customerId,
    threadId,
    recentMessages,
    conversationSummary,
  };

  // Route to appropriate specialist
  let agentResponse: AgentResponse;

  switch (intent.specialist) {
    case "orders":
      agentResponse = await handleOrderQuery(message, agentContext);
      break;
    case "billing":
      agentResponse = await handleBillingQuery(message, agentContext);
      break;
    case "support":
    default:
      agentResponse = await handleSupportQuery(message, agentContext);
      break;
  }

  // Persist agent response summary
  await createMessage(
    threadId,
    "SYSTEM",
    `[${agentResponse.specialist}] ${agentResponse.summary}`,
    agentResponse.specialist
  );

  return { intent, agentResponse };
}

/**
 * Process message and stream LLM response
 */
export async function* processMessageStream(
  input: ProcessMessageInput
): AsyncGenerator<string> {
  // First, process through agents
  const result = await processMessage(input);

  // Then stream LLM response with full context
  const llm = createLLMProvider();

  for await (const token of llm.generateStream({
    specialist: result.agentResponse.specialist,
    customerMessage: input.message,
    summary: result.agentResponse.summary,
    data: result.agentResponse.data,
    suggestedAction: result.agentResponse.suggestedAction,
  })) {
    yield token;
  }
}
