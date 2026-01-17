/**
 * Astra AI - Chat Service Tests
 * Integration tests for the chat orchestration service
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock all dependencies
vi.mock("../../../tools/history.tool.js", () => ({
  getThreadWithMessages: vi.fn(),
  createMessage: vi.fn(),
  getThreadHistory: vi.fn().mockResolvedValue([]),
}));

vi.mock("../../../tools/orders.tool.js", () => ({
  getCustomerPurchases: vi.fn(),
  getPurchaseDetails: vi.fn(),
  getTrackingInfo: vi.fn(),
}));

vi.mock("../../../tools/billing.tool.js", () => ({
  getCustomerTransactions: vi.fn(),
  getTransactionReceipt: vi.fn(),
  checkRefundEligibility: vi.fn(),
}));

vi.mock("../../agents/router/router.agent.js", () => ({
  classifyIntent: vi.fn(),
}));

vi.mock("../../../providers/llm/llm.provider.js", () => ({
  createLLMProvider: vi.fn(() => ({
    generateStream: async function* () {
      yield "Hello! ";
      yield "I can help you.";
    },
  })),
}));

describe("Chat Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("processMessage", () => {
    const mockInput = {
      customerId: "customer-123",
      threadId: "thread-456",
      message: "where is my order",
    };

    const mockThread = {
      threadId: "thread-456",
      customerId: "customer-123",
      messages: [
        { sender: "CUSTOMER", body: "Previous message" },
      ],
    };

    it("should throw NotFoundError for invalid thread", async () => {
      const { getThreadWithMessages } = await import("../../../tools/history.tool.js");
      vi.mocked(getThreadWithMessages).mockResolvedValue(null);

      const { processMessage } = await import("../chat.service.js");

      await expect(processMessage(mockInput)).rejects.toThrow("Thread");
    });

    it("should persist customer message", async () => {
      const { getThreadWithMessages, createMessage } = await import("../../../tools/history.tool.js");
      const { classifyIntent } = await import("../../agents/router/router.agent.js");
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../tools/orders.tool.js");

      vi.mocked(getThreadWithMessages).mockResolvedValue(mockThread as never);
      vi.mocked(classifyIntent).mockResolvedValue({
        specialist: "orders",
        reasoning: "Order query",
        confidence: 0.9,
      });
      vi.mocked(getCustomerPurchases).mockResolvedValue([
        { purchaseId: "1", orderNumber: "ORD-001", orderStatus: "SHIPPED", totalAmount: 99.99, currency: "USD", placedAt: new Date() },
      ] as never);
      vi.mocked(getTrackingInfo).mockResolvedValue({
        status: "SHIPPED",
        carrier: "FedEx",
        trackingNumber: "FX123",
        estimatedDelivery: "2024-01-20",
        deliveredAt: null,
      });

      const { processMessage } = await import("../chat.service.js");
      await processMessage(mockInput);

      expect(createMessage).toHaveBeenCalledWith(
        mockInput.threadId,
        "CUSTOMER",
        mockInput.message
      );
    });

    it("should route to correct specialist based on intent", async () => {
      const { getThreadWithMessages, createMessage } = await import("../../../tools/history.tool.js");
      const { classifyIntent } = await import("../../agents/router/router.agent.js");
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../tools/orders.tool.js");

      vi.mocked(getThreadWithMessages).mockResolvedValue(mockThread as never);
      vi.mocked(classifyIntent).mockResolvedValue({
        specialist: "orders",
        reasoning: "Order query",
        confidence: 0.9,
      });
      vi.mocked(getCustomerPurchases).mockResolvedValue([
        { purchaseId: "1", orderNumber: "ORD-001", orderStatus: "SHIPPED", totalAmount: 99.99, currency: "USD", placedAt: new Date() },
      ] as never);
      vi.mocked(getTrackingInfo).mockResolvedValue({
        status: "SHIPPED",
        carrier: "FedEx",
        trackingNumber: "FX123",
        estimatedDelivery: "2024-01-20",
        deliveredAt: null,
      });

      const { processMessage } = await import("../chat.service.js");
      const result = await processMessage(mockInput);

      expect(result.intent.specialist).toBe("orders");
      expect(result.agentResponse.specialist).toBe("orders");
    });

    it("should return ProcessMessageResult structure", async () => {
      const { getThreadWithMessages } = await import("../../../tools/history.tool.js");
      const { classifyIntent } = await import("../../agents/router/router.agent.js");
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../tools/orders.tool.js");

      vi.mocked(getThreadWithMessages).mockResolvedValue(mockThread as never);
      vi.mocked(classifyIntent).mockResolvedValue({
        specialist: "orders",
        reasoning: "Order query",
        confidence: 0.9,
      });
      vi.mocked(getCustomerPurchases).mockResolvedValue([
        { purchaseId: "1", orderNumber: "ORD-001", orderStatus: "SHIPPED", totalAmount: 99.99, currency: "USD", placedAt: new Date() },
      ] as never);
      vi.mocked(getTrackingInfo).mockResolvedValue({
        status: "SHIPPED",
        carrier: "FedEx",
        trackingNumber: "FX123",
        estimatedDelivery: "2024-01-20",
        deliveredAt: null,
      });

      const { processMessage } = await import("../chat.service.js");
      const result = await processMessage(mockInput);

      expect(result).toHaveProperty("intent");
      expect(result).toHaveProperty("agentResponse");
      expect(result.intent).toHaveProperty("specialist");
      expect(result.intent).toHaveProperty("reasoning");
      expect(result.intent).toHaveProperty("confidence");
      expect(result.agentResponse).toHaveProperty("specialist");
      expect(result.agentResponse).toHaveProperty("summary");
      expect(result.agentResponse).toHaveProperty("data");
    });
  });

  describe("processMessageStream", () => {
    const mockInput = {
      customerId: "customer-123",
      threadId: "thread-456",
      message: "hello",
    };

    const mockThread = {
      threadId: "thread-456",
      customerId: "customer-123",
      messages: [],
    };

    it("should yield streaming tokens", async () => {
      const { getThreadWithMessages } = await import("../../../tools/history.tool.js");
      const { classifyIntent } = await import("../../agents/router/router.agent.js");
      const { getThreadHistory } = await import("../../../tools/history.tool.js");

      vi.mocked(getThreadWithMessages).mockResolvedValue(mockThread as never);
      vi.mocked(classifyIntent).mockResolvedValue({
        specialist: "support",
        reasoning: "General support",
        confidence: 0.8,
      });
      vi.mocked(getThreadHistory).mockResolvedValue([]);

      const { processMessageStream } = await import("../chat.service.js");
      const tokens: string[] = [];

      for await (const token of processMessageStream(mockInput)) {
        tokens.push(token);
      }

      expect(tokens.length).toBeGreaterThan(0);
      expect(tokens.join("")).toContain("Hello");
    });

    it("should be an async generator", async () => {
      const { getThreadWithMessages } = await import("../../../tools/history.tool.js");
      const { classifyIntent } = await import("../../agents/router/router.agent.js");
      const { getThreadHistory } = await import("../../../tools/history.tool.js");

      vi.mocked(getThreadWithMessages).mockResolvedValue(mockThread as never);
      vi.mocked(classifyIntent).mockResolvedValue({
        specialist: "support",
        reasoning: "General support",
        confidence: 0.8,
      });
      vi.mocked(getThreadHistory).mockResolvedValue([]);

      const { processMessageStream } = await import("../chat.service.js");
      const generator = processMessageStream(mockInput);

      // Check it's an async generator
      expect(generator[Symbol.asyncIterator]).toBeDefined();
    });
  });
});
