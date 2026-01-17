/**
 * Astra AI - Keyword Strategy Tests
 * Tests for keyword-based intent classification
 */

import { describe, it, expect } from "vitest";
import { KeywordStrategy } from "../strategies/keyword.strategy.js";

describe("KeywordStrategy", () => {
  const strategy = new KeywordStrategy();

  describe("Order Intent Classification", () => {
    it("should classify 'where is my order' as orders", () => {
      const result = strategy.classifyIntent("where is my order");
      expect(result.specialist).toBe("orders");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should classify 'track my package' as orders", () => {
      const result = strategy.classifyIntent("track my package");
      expect(result.specialist).toBe("orders");
    });

    it("should classify 'when will my delivery arrive' as orders", () => {
      const result = strategy.classifyIntent("when will my delivery arrive");
      expect(result.specialist).toBe("orders");
    });

    it("should classify 'I want to cancel my order' as orders", () => {
      const result = strategy.classifyIntent("I want to cancel my order");
      expect(result.specialist).toBe("orders");
    });

    it("should classify shipping-related queries as orders", () => {
      const result = strategy.classifyIntent("what is the shipping status");
      expect(result.specialist).toBe("orders");
    });
  });

  describe("Billing Intent Classification", () => {
    it("should classify 'I need a refund' as billing", () => {
      const result = strategy.classifyIntent("I need a refund");
      expect(result.specialist).toBe("billing");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should classify 'show me my invoice' as billing", () => {
      const result = strategy.classifyIntent("show me my invoice");
      expect(result.specialist).toBe("billing");
    });

    it("should classify 'show me my receipt' as billing", () => {
      const result = strategy.classifyIntent("show me my receipt");
      expect(result.specialist).toBe("billing");
    });

    it("should classify 'I was charged twice' as billing", () => {
      const result = strategy.classifyIntent("I was charged twice");
      expect(result.specialist).toBe("billing");
    });

    it("should classify payment queries as billing", () => {
      const result = strategy.classifyIntent("my payment failed");
      expect(result.specialist).toBe("billing");
    });

    it("should classify subscription queries as billing", () => {
      const result = strategy.classifyIntent("my subscription billing");
      expect(result.specialist).toBe("billing");
    });
  });

  describe("Support Intent Classification", () => {
    it("should classify general questions as support", () => {
      const result = strategy.classifyIntent("how do I reset my password");
      expect(result.specialist).toBe("support");
    });

    it("should classify 'hello' as support", () => {
      const result = strategy.classifyIntent("hello");
      expect(result.specialist).toBe("support");
    });

    it("should classify 'I need help' as support", () => {
      const result = strategy.classifyIntent("I need help");
      expect(result.specialist).toBe("support");
    });

    it("should have lower confidence for support fallback", () => {
      const result = strategy.classifyIntent("random question here");
      expect(result.specialist).toBe("support");
      expect(result.confidence).toBeLessThan(0.7);
    });
  });

  describe("Case Insensitivity", () => {
    it("should be case insensitive for order keywords", () => {
      const result = strategy.classifyIntent("WHERE IS MY ORDER");
      expect(result.specialist).toBe("orders");
    });

    it("should be case insensitive for billing keywords", () => {
      const result = strategy.classifyIntent("I NEED A REFUND");
      expect(result.specialist).toBe("billing");
    });
  });

  describe("Response Structure", () => {
    it("should return valid IntentClassification structure", () => {
      const result = strategy.classifyIntent("test message");
      
      expect(result).toHaveProperty("specialist");
      expect(result).toHaveProperty("reasoning");
      expect(result).toHaveProperty("confidence");
      
      expect(["support", "orders", "billing"]).toContain(result.specialist);
      expect(typeof result.reasoning).toBe("string");
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });
});
