/**
 * Astra AI - API Routes
 * Centralized route definitions
 */

import { Hono } from "hono";
import {
  sendMessage,
  sendMessageStream,
  listThreads,
  getThread,
  archiveThread,
} from "./modules/chat/chat.controller";
import {
  healthCheck,
  listSpecialists,
  getSpecialistInfo,
} from "./modules/health/health.controller";

export const routes = new Hono();

// ============================================================
// Chat Routes
// ============================================================

routes.post("/chat/messages", sendMessage);
routes.post("/chat/messages/stream", sendMessageStream);
routes.get("/chat/threads", listThreads);
routes.get("/chat/threads/:id", getThread);
routes.delete("/chat/threads/:id", archiveThread);

// Aliases for API compatibility
routes.get("/chat/conversations", listThreads);
routes.get("/chat/conversations/:id", getThread);
routes.delete("/chat/conversations/:id", archiveThread);

// ============================================================
// Agent Routes
// ============================================================

routes.get("/agents", listSpecialists);
routes.get("/agents/:type/capabilities", getSpecialistInfo);
routes.get("/agents/:type/info", getSpecialistInfo);

// ============================================================
// Health Routes
// ============================================================

routes.get("/health", healthCheck);
