/**
 * Astra AI - Server Entry Point
 * Multi-Agent Customer Support System
 */

import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { config } from "./core/config";
import { errorHandler } from "./middleware/error.middleware";
import { rateLimiter } from "./middleware/ratelimit.middleware";
import { routes } from "./routes";

// ============================================================
// Initialize Application
// ============================================================

const app = new Hono();

// ============================================================
// Global Middleware
// ============================================================

// Request logging
app.use("*", logger());

// CORS configuration
app.use(
  "*",
  cors({
    origin: config.corsOrigin,
    credentials: true,
  })
);

// Error handling
app.use("*", errorHandler);

// Rate limiting on chat routes
app.use("/api/chat/*", rateLimiter);

// ============================================================
// Mount Routes
// ============================================================

app.route("/api", routes);

// Root endpoint
app.get("/", (c) => {
  return c.json({
    name: "Astra AI",
    version: "1.0.0",
    description: "AI-Powered Multi-Agent Customer Support System",
    docs: "/api/health",
  });
});

// ============================================================
// Start Server
// ============================================================

serve({
  fetch: app.fetch,
  port: config.port,
});

console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║  🚀 Astra AI - Customer Support System                        ║
║                                                               ║
║   Server running at: http://localhost:${config.port}          ║
║   Environment: ${config.nodeEnv.padEnd(20)}                   ║
║   LLM Provider: ${config.llmProvider.padEnd(19)}              ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);

export default app;
export type AppType = typeof app;
