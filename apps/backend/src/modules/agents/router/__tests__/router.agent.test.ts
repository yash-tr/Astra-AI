/**
 * Astra AI - Router Agent Tests
 * Tests for the main router agent orchestration
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock environment to control routing strategy
vi.stubEnv("ROUTING_STRATEGY", "keyword");

describe("Router Agent", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe("classifyIntent", () => {
    it("should export classifyIntent function", async () => {
      const { classifyIntent } = await import("../router.agent.js");
      expect(typeof classifyIntent).toBe("function");
    });

    it("should return IntentClassification for order query", async () => {
      const { classifyIntent } = await import("../router.agent.js");
      const result = await classifyIntent("where is my order");
      
      expect(result).toHaveProperty("specialist");
      expect(result).toHaveProperty("reasoning");
      expect(result).toHaveProperty("confidence");
      expect(result.specialist).toBe("orders");
    });

    it("should return IntentClassification for billing query", async () => {
      const { classifyIntent } = await import("../router.agent.js");
      const result = await classifyIntent("I need a refund");
      
      expect(result.specialist).toBe("billing");
    });

    it("should return IntentClassification for support query", async () => {
      const { classifyIntent } = await import("../router.agent.js");
      const result = await classifyIntent("how do I reset my password");
      
      expect(result.specialist).toBe("support");
    });

    it("should handle async classification", async () => {
      const { classifyIntent } = await import("../router.agent.js");
      const result = classifyIntent("test message");
      
      // Should be a Promise
      expect(result).toBeInstanceOf(Promise);
      
      const resolved = await result;
      expect(resolved).toHaveProperty("specialist");
    });
  });

  describe("Strategy Selection", () => {
    it("should use keyword strategy when ROUTING_STRATEGY=keyword", async () => {
      vi.stubEnv("ROUTING_STRATEGY", "keyword");
      vi.resetModules();
      
      const { classifyIntent } = await import("../router.agent.js");
      const result = await classifyIntent("where is my delivery");
      
      // Keyword strategy has 0.85 confidence for matches
      expect(result.specialist).toBe("orders");
    });
  });
});
