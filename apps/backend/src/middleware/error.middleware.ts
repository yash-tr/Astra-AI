/**
 * Astra AI - Error Handling Middleware
 * Centralized error handling for all routes
 */

import { Context, Next } from "hono";
import { AstraError } from "../core/errors";

export async function errorHandler(c: Context, next: Next) {
  try {
    await next();
  } catch (err) {
    console.error("[Astra Error]", err);

    if (err instanceof AstraError) {
      return c.json(
        {
          success: false,
          error: {
            code: err.code,
            message: err.message,
          },
        },
        err.statusCode
      );
    }

    // Unknown error
    return c.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred",
        },
      },
      500
    );
  }
}
