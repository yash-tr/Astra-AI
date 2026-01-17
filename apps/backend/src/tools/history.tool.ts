/**
 * Astra AI - History Tool
 * Database operations for conversation history
 */

import { db } from "../core/database";

/**
 * Get recent messages from a conversation thread
 */
export async function getThreadHistory(threadId: string, limit = 10) {
  return db.chatMessage.findMany({
    where: { threadId },
    orderBy: { timestamp: "desc" },
    take: limit,
  });
}

/**
 * Get thread with all messages
 */
export async function getThreadWithMessages(threadId: string) {
  return db.thread.findUnique({
    where: { threadId },
    include: {
      messages: {
        orderBy: { timestamp: "asc" },
      },
    },
  });
}

/**
 * Create a new message in a thread
 */
export async function createMessage(
  threadId: string,
  sender: "CUSTOMER" | "AGENT" | "SYSTEM",
  body: string,
  agentType?: string
) {
  return db.chatMessage.create({
    data: {
      threadId,
      sender,
      body,
      agentType,
    },
  });
}
