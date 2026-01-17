/**
 * Astra AI - Rate Limiting Middleware
 * Protects API from abuse with per-customer limits
 */

import { Context, Next } from "hono";
import { config } from "../core/config";
import { RateLimitError } from "../core/errors";

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

// In-memory store (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>();

export async function rateLimiter(c: Context, next: Next) {
  // Extract customer ID from request body or query
  let customerId = "anonymous";

  if (c.req.method === "POST") {
    try {
      const body = await c.req.json();
      customerId = body.customerId ?? "anonymous";
      // Re-assign body for downstream handlers
      c.set("parsedBody", body);
    } catch {
      // If body parsing fails, continue with anonymous
    }
  } else {
    customerId = c.req.query("customerId") ?? "anonymous";
  }

  const now = Date.now();
  const entry = rateLimitStore.get(customerId);

  // New window or expired window
  if (!entry || now - entry.windowStart > config.rateLimit.windowMs) {
    rateLimitStore.set(customerId, { count: 1, windowStart: now });
    return next();
  }

  // Within window but under limit
  if (entry.count < config.rateLimit.maxRequests) {
    entry.count++;
    return next();
  }

  // Rate limit exceeded
  throw new RateLimitError();
}
