/**
 * Astra AI - Semantic Strategy Tests
 * Tests for embedding-based intent classification
 */

import { describe, it, expect } from "vitest";
import { SemanticStrategy } from "../strategies/semantic.strategy.js";

describe("SemanticStrategy", () => {
  const strategy = new SemanticStrategy();

  describe("Order Intent Classification", () => {
    it("should classify 'where is my order' as orders", () => {
      const result = strategy.classifyIntent("where is my order");
      expect(result.specialist).toBe("orders");
    });

    it("should classify 'track my package please' as orders", () => {
      const result = strategy.classifyIntent("track my package please");
      expect(result.specialist).toBe("orders");
    });

    it("should classify delivery questions as orders", () => {
      const result = strategy.classifyIntent("delivery status update");
      expect(result.specialist).toBe("orders");
    });

    it("should classify shipping queries as orders", () => {
      const result = strategy.classifyIntent("when will my shipment arrive");
      expect(result.specialist).toBe("orders");
    });
  });

  describe("Billing Intent Classification", () => {
    it("should classify 'request a refund please' as billing", () => {
      const result = strategy.classifyIntent("request a refund please");
      expect(result.specialist).toBe("billing");
    });

    it("should classify 'payment issue on my account' as billing", () => {
      const result = strategy.classifyIntent("payment issue on my account");
      expect(result.specialist).toBe("billing");
    });

    it("should classify invoice queries as billing", () => {
      const result = strategy.classifyIntent("download my invoice");
      expect(result.specialist).toBe("billing");
    });

    it("should classify receipt queries as billing", () => {
      const result = strategy.classifyIntent("receipt for my purchase");
      expect(result.specialist).toBe("billing");
    });
  });

  describe("Support Intent Classification", () => {
    it("should classify 'login problem' as support", () => {
      const result = strategy.classifyIntent("I have a login problem");
      expect(result.specialist).toBe("support");
    });

    it("should classify account help as support", () => {
      const result = strategy.classifyIntent("need help with my account");
      expect(result.specialist).toBe("support");
    });

    it("should classify technical issues as support", () => {
      const result = strategy.classifyIntent("technical issue with the app");
      expect(result.specialist).toBe("support");
    });
  });

  describe("Semantic Similarity", () => {
    it("should handle paraphrased queries", () => {
      const result1 = strategy.classifyIntent("where is my order");
      const result2 = strategy.classifyIntent("order status check");
      
      // Both should route to orders
      expect(result1.specialist).toBe("orders");
      expect(result2.specialist).toBe("orders");
    });

    it("should include reasoning with matched example", () => {
      const result = strategy.classifyIntent("track package");
      expect(result.reasoning).toContain("Semantic match");
    });
  });

  describe("Low Confidence Fallback", () => {
    it("should return a specialist even for unusual input", () => {
      const result = strategy.classifyIntent("asdfghjkl qwertyuiop");
      // Should still return a valid specialist type
      expect(["support", "orders", "billing"]).toContain(result.specialist);
    });

    it("should return valid confidence for any input", () => {
      const result = strategy.classifyIntent("xyz abc 123");
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });

  describe("Response Structure", () => {
    it("should return valid IntentClassification structure", () => {
      const result = strategy.classifyIntent("test query");
      
      expect(result).toHaveProperty("specialist");
      expect(result).toHaveProperty("reasoning");
      expect(result).toHaveProperty("confidence");
      
      expect(["support", "orders", "billing"]).toContain(result.specialist);
      expect(typeof result.reasoning).toBe("string");
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it("should have confidence capped at 0.95", () => {
      const result = strategy.classifyIntent("where is my order");
      expect(result.confidence).toBeLessThanOrEqual(0.95);
    });
  });
});
