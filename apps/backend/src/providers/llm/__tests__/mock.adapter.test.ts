/**
 * Astra AI - Mock Adapter Tests
 * Tests for the mock LLM provider
 */

import { describe, it, expect } from "vitest";
import { MockAdapter } from "../mock.adapter.js";

describe("MockAdapter", () => {
  const adapter = new MockAdapter();

  describe("generateStream", () => {
    it("should yield tokens for orders specialist", async () => {
      const input = {
        specialist: "orders" as const,
        customerMessage: "where is my order",
        summary: "Order lookup",
        data: {
          orderNumber: "ORD-001",
          orderStatus: "SHIPPED",
          totalAmount: 99.99,
          tracking: {
            trackingNumber: "FX123",
            carrier: "FedEx",
            estimatedDelivery: "2024-01-20",
          },
        },
      };

      const tokens: string[] = [];
      for await (const token of adapter.generateStream(input)) {
        tokens.push(token);
      }

      const response = tokens.join("");
      expect(response).toContain("ORD-001");
      expect(response).toContain("SHIPPED");
    });

    it("should yield tokens for billing specialist", async () => {
      const input = {
        specialist: "billing" as const,
        customerMessage: "I need a refund",
        summary: "Refund request",
        data: {
          paymentStatus: "COMPLETED",
          paidAmount: 99.99,
          refundEligibility: {
            eligible: true,
            reason: "Within 30 days",
          },
          receiptUrl: "https://example.com/receipt.pdf",
        },
      };

      const tokens: string[] = [];
      for await (const token of adapter.generateStream(input)) {
        tokens.push(token);
      }

      const response = tokens.join("");
      expect(response).toContain("COMPLETED");
      expect(response).toContain("eligible");
    });

    it("should yield tokens for support specialist", async () => {
      const input = {
        specialist: "support" as const,
        customerMessage: "how do I reset my password",
        summary: "Support inquiry",
        data: {
          conversationHistory: 3,
        },
      };

      const tokens: string[] = [];
      for await (const token of adapter.generateStream(input)) {
        tokens.push(token);
      }

      const response = tokens.join("");
      expect(response).toContain("password");
    });

    it("should handle password reset specifically", async () => {
      const input = {
        specialist: "support" as const,
        customerMessage: "How do I reset my PASSWORD?",
        summary: "Password reset request",
        data: {},
      };

      const tokens: string[] = [];
      for await (const token of adapter.generateStream(input)) {
        tokens.push(token);
      }

      const response = tokens.join("");
      expect(response.toLowerCase()).toContain("reset");
      expect(response).toContain("login");
    });

    it("should be an async generator", async () => {
      const input = {
        specialist: "support" as const,
        customerMessage: "hello",
        summary: "Greeting",
        data: {},
      };

      const generator = adapter.generateStream(input);
      expect(generator[Symbol.asyncIterator]).toBeDefined();
    });

    it("should yield multiple tokens (simulating streaming)", async () => {
      const input = {
        specialist: "support" as const,
        customerMessage: "hello",
        summary: "Greeting",
        data: {},
      };

      const tokens: string[] = [];
      for await (const token of adapter.generateStream(input)) {
        tokens.push(token);
      }

      // Should yield multiple words
      expect(tokens.length).toBeGreaterThan(1);
    });
  });
});
