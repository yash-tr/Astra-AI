/**
 * Astra AI - Support Specialist Tests
 * Tests for the general support agent
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AgentContext } from "../../agent.types.js";

// Mock the history tool
vi.mock("../../../../tools/history.tool.js", () => ({
  getThreadHistory: vi.fn().mockResolvedValue([
    { sender: "CUSTOMER", body: "Previous message" },
    { sender: "AGENT", body: "Previous response" },
  ]),
}));

describe("Support Specialist", () => {
  const mockContext: AgentContext = {
    customerId: "test-customer-123",
    threadId: "test-thread-456",
    recentMessages: [
      { sender: "CUSTOMER", body: "Hello, I need help" },
      { sender: "AGENT", body: "Sure, how can I assist?" },
    ],
    conversationSummary: "Customer asked for general help",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("handleSupportQuery", () => {
    it("should return a valid AgentResponse", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("how do I reset my password", mockContext);

      expect(result).toHaveProperty("specialist", "support");
      expect(result).toHaveProperty("summary");
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("suggestedAction");
    });

    it("should include customerMessage in data", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const message = "how do I reset my password";
      const result = await handleSupportQuery(message, mockContext);

      expect(result.data.customerMessage).toBe(message);
    });

    it("should include conversation history count", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("test", mockContext);

      expect(result.data).toHaveProperty("conversationHistory");
      expect(typeof result.data.conversationHistory).toBe("number");
    });

    it("should include recent customer queries", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("test", mockContext);

      expect(result.data).toHaveProperty("recentQueries");
      expect(Array.isArray(result.data.recentQueries)).toBe(true);
    });

    it("should include conversation summary if provided", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("test", mockContext);

      expect(result.data.contextSummary).toBe(mockContext.conversationSummary);
    });

    it("should have appropriate suggested action", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("help please", mockContext);

      expect(result.suggestedAction).toContain("troubleshooting");
    });
  });

  describe("Response Structure", () => {
    it("should always return specialist as 'support'", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("any message", mockContext);

      expect(result.specialist).toBe("support");
    });

    it("should have non-empty summary", async () => {
      const { handleSupportQuery } = await import("../support.specialist.js");
      const result = await handleSupportQuery("test", mockContext);

      expect(result.summary.length).toBeGreaterThan(0);
    });
  });
});
