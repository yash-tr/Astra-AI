/**
 * Astra AI - Context Utilities
 * Context management and compaction for conversations
 */

interface Message {
  sender: "CUSTOMER" | "AGENT" | "SYSTEM";
  body: string;
}

const MAX_CONTEXT_MESSAGES = 12;
const KEEP_RECENT_COUNT = 8;

/**
 * Build context for an agent, with compaction for long conversations
 * Implements context management to prevent token overflow
 */
export function buildAgentContext(messages: Message[]): {
  recentMessages: Message[];
  conversationSummary?: string;
} {
  // If within limit, return all messages
  if (messages.length <= MAX_CONTEXT_MESSAGES) {
    return { recentMessages: messages };
  }

  // Compact older messages into a summary
  const olderMessages = messages.slice(0, messages.length - KEEP_RECENT_COUNT);
  const recentMessages = messages.slice(-KEEP_RECENT_COUNT);

  // Create a simple summary of older context
  const summaryParts = olderMessages
    .filter((m) => m.sender === "CUSTOMER")
    .map((m) => m.body.substring(0, 100));

  return {
    recentMessages,
    conversationSummary: `Previous conversation topics: ${summaryParts.join(" | ")}`,
  };
}
