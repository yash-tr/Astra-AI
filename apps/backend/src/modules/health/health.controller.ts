/**
 * Astra AI - Health Controller
 * System health and status endpoints
 */

import { Context } from "hono";
import { db } from "../../core/database";

/**
 * GET /api/health
 * Basic health check endpoint
 */
export async function healthCheck(c: Context) {
  const dbHealthy = await checkDatabase();

  return c.json({
    status: dbHealthy ? "healthy" : "degraded",
    service: "astra-ai",
    timestamp: new Date().toISOString(),
    checks: {
      database: dbHealthy ? "connected" : "disconnected",
    },
  });
}

/**
 * GET /api/agents
 * List available specialist agents
 */
export async function listSpecialists(c: Context) {
  return c.json({
    success: true,
    data: [
      {
        type: "support",
        name: "Support Specialist",
        description: "General support inquiries, FAQs, and troubleshooting",
      },
      {
        type: "orders",
        name: "Orders Specialist",
        description: "Order tracking, status updates, and modifications",
      },
      {
        type: "billing",
        name: "Billing Specialist",
        description: "Payments, refunds, invoices, and subscriptions",
      },
    ],
  });
}

/**
 * GET /api/agents/:type/info
 * Get detailed info about a specific specialist
 */
export async function getSpecialistInfo(c: Context) {
  const type = c.req.param("type");

  const capabilities: Record<string, { tools: string[]; description: string }> = {
    support: {
      description: "Handles general support inquiries and troubleshooting",
      tools: ["Query conversation history", "Access FAQs", "Escalate to human"],
    },
    orders: {
      description: "Manages order-related queries and modifications",
      tools: ["Fetch order details", "Check delivery status", "Track shipments"],
    },
    billing: {
      description: "Handles payment and billing inquiries",
      tools: ["Get invoice details", "Check refund status", "Payment history"],
    },
  };

  const info = capabilities[type];

  if (!info) {
    return c.json(
      { success: false, error: "Unknown specialist type" },
      404
    );
  }

  return c.json({
    success: true,
    data: {
      type,
      ...info,
    },
  });
}

async function checkDatabase(): Promise<boolean> {
  try {
    await db.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
