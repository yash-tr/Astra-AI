/**
 * Astra AI - Chat Controller
 * HTTP handlers for chat-related endpoints
 */

import { Context } from "hono";
import { stream } from "hono/streaming";
import { processMessage, processMessageStream } from "./chat.service";
import { db } from "../../core/database";
import { ValidationError, NotFoundError } from "../../core/errors";

/**
 * POST /api/chat/messages
 * Send a new message and get structured response
 */
export async function sendMessage(c: Context) {
  const body = c.get("parsedBody") ?? (await c.req.json());
  const { customerId, threadId, message } = body;

  if (!customerId || !threadId || !message) {
    throw new ValidationError("customerId, threadId, and message are required");
  }

  const result = await processMessage({ customerId, threadId, message });

  return c.json({
    success: true,
    data: result,
  });
}

/**
 * POST /api/chat/messages/stream
 * Send a message and stream AI response
 */
export async function sendMessageStream(c: Context) {
  const body = c.get("parsedBody") ?? (await c.req.json());
  const { customerId, threadId, message } = body;

  if (!customerId || !threadId || !message) {
    throw new ValidationError("customerId, threadId, and message are required");
  }

  return stream(c, async (streamWriter) => {
    for await (const chunk of processMessageStream({ customerId, threadId, message })) {
      await streamWriter.write(chunk);
    }
  });
}

/**
 * GET /api/chat/threads
 * List all threads for a customer
 */
export async function listThreads(c: Context) {
  const customerId = c.req.query("customerId");

  if (!customerId) {
    throw new ValidationError("customerId query parameter is required");
  }

  const threads = await db.thread.findMany({
    where: { customerId },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: {
        select: { messages: true },
      },
    },
  });

  return c.json({
    success: true,
    data: threads,
  });
}

/**
 * GET /api/chat/threads/:id
 * Get a specific thread with messages
 */
export async function getThread(c: Context) {
  const threadId = c.req.param("id");

  const thread = await db.thread.findUnique({
    where: { threadId },
    include: {
      messages: {
        orderBy: { timestamp: "asc" },
      },
    },
  });

  if (!thread) {
    throw new NotFoundError("Thread");
  }

  return c.json({
    success: true,
    data: thread,
  });
}

/**
 * DELETE /api/chat/threads/:id
 * Archive/delete a thread
 */
export async function archiveThread(c: Context) {
  const threadId = c.req.param("id");

  // Soft delete by updating status
  await db.thread.update({
    where: { threadId },
    data: { status: "ARCHIVED" },
  });

  return c.json({
    success: true,
    message: "Thread archived successfully",
  });
}
