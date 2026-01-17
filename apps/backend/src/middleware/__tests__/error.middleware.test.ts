/**
 * Astra AI - Error Middleware Tests
 * Tests for centralized error handling
 */

import { describe, it, expect } from "vitest";
import { AstraError, ValidationError, NotFoundError, RateLimitError } from "../../core/errors.js";

describe("Error Classes", () => {
  describe("AstraError", () => {
    it("should create base error with message and status", () => {
      const error = new AstraError("Test error", 500);
      
      expect(error.message).toBe("Test error");
      expect(error.statusCode).toBe(500);
      expect(error.name).toBe("AstraError");
    });

    it("should be instanceof Error", () => {
      const error = new AstraError("Test", 500);
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("ValidationError", () => {
    it("should create validation error with 400 status", () => {
      const error = new ValidationError("Invalid input");
      
      expect(error.message).toBe("Invalid input");
      expect(error.statusCode).toBe(400);
      expect(error.name).toBe("ValidationError");
    });

    it("should be instanceof AstraError", () => {
      const error = new ValidationError("Test");
      expect(error).toBeInstanceOf(AstraError);
    });
  });

  describe("NotFoundError", () => {
    it("should create not found error with 404 status", () => {
      const error = new NotFoundError("User");
      
      expect(error.message).toBe("User not found");
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe("NotFoundError");
    });

    it("should format resource name in message", () => {
      const error = new NotFoundError("Order");
      expect(error.message).toBe("Order not found");
    });
  });

  describe("RateLimitError", () => {
    it("should create rate limit error with 429 status", () => {
      const error = new RateLimitError();
      
      expect(error.statusCode).toBe(429);
      expect(error.name).toBe("RateLimitError");
      expect(error.message.toLowerCase()).toContain("rate limit");
    });
  });
});
