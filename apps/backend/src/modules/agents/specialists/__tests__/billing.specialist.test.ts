/**
 * Astra AI - Billing Specialist Tests
 * Tests for the billing/payment agent
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AgentContext } from "../../agent.types.js";

// Mock the tools
vi.mock("../../../../tools/billing.tool.js", () => ({
  getCustomerTransactions: vi.fn(),
  getTransactionReceipt: vi.fn(),
  checkRefundEligibility: vi.fn(),
}));

vi.mock("../../../../tools/orders.tool.js", () => ({
  getCustomerPurchases: vi.fn(),
}));

describe("Billing Specialist", () => {
  const mockContext: AgentContext = {
    customerId: "test-customer-123",
    threadId: "test-thread-456",
    recentMessages: [],
  };

  const mockPurchase = {
    purchaseId: "purchase-001",
    orderNumber: "ORD-2024-78542",
    orderStatus: "SHIPPED",
    totalAmount: 149.99,
    currency: "USD",
  };

  const mockTransaction = {
    transactionId: "txn-001",
    referenceNumber: "TXN-CC-456789",
    paymentMethod: "credit_card",
    paymentStatus: "COMPLETED",
    paidAmount: 149.99,
    currency: "USD",
    processedAt: new Date("2024-01-10"),
  };

  const mockReceipt = {
    receiptNumber: "RCP-2024-00456",
    documentUrl: "https://astra.ai/receipts/RCP-2024-00456.pdf",
  };

  const mockRefundEligibility = {
    eligible: true,
    reason: "Eligible for full refund",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("handleBillingQuery - With Transactions", () => {
    it("should return billing information when transactions exist", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions, getTransactionReceipt, checkRefundEligibility } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([mockTransaction]);
      vi.mocked(getTransactionReceipt).mockResolvedValue(mockReceipt);
      vi.mocked(checkRefundEligibility).mockResolvedValue(mockRefundEligibility);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("I need a refund", mockContext);

      expect(result.specialist).toBe("billing");
      expect(result.data.referenceNumber).toBe("TXN-CC-456789");
      expect(result.data.paymentStatus).toBe("COMPLETED");
    });

    it("should include refund eligibility", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions, getTransactionReceipt, checkRefundEligibility } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([mockTransaction]);
      vi.mocked(getTransactionReceipt).mockResolvedValue(mockReceipt);
      vi.mocked(checkRefundEligibility).mockResolvedValue(mockRefundEligibility);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("can I get a refund", mockContext);

      expect(result.data.refundEligibility).toEqual(mockRefundEligibility);
    });

    it("should include receipt URL", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions, getTransactionReceipt, checkRefundEligibility } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([mockTransaction]);
      vi.mocked(getTransactionReceipt).mockResolvedValue(mockReceipt);
      vi.mocked(checkRefundEligibility).mockResolvedValue(mockRefundEligibility);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("show me my receipt", mockContext);

      expect(result.data.receiptUrl).toBe(mockReceipt.documentUrl);
    });

    it("should include payment method", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions, getTransactionReceipt, checkRefundEligibility } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([mockTransaction]);
      vi.mocked(getTransactionReceipt).mockResolvedValue(mockReceipt);
      vi.mocked(checkRefundEligibility).mockResolvedValue(mockRefundEligibility);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("what payment method did I use", mockContext);

      expect(result.data.paymentMethod).toBe("credit_card");
    });
  });

  describe("handleBillingQuery - No Purchases", () => {
    it("should handle no purchase history", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([]);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("I need a refund", mockContext);

      expect(result.specialist).toBe("billing");
      expect(result.data.transactionsFound).toBe(0);
      expect(result.summary).toContain("No purchase history");
    });
  });

  describe("handleBillingQuery - No Transactions", () => {
    it("should handle no transactions for purchase", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([]);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("payment status", mockContext);

      expect(result.specialist).toBe("billing");
      expect(result.data.transactionsFound).toBe(0);
    });
  });

  describe("Response Structure", () => {
    it("should return valid AgentResponse structure", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      const { getCustomerTransactions, getTransactionReceipt, checkRefundEligibility } = await import("../../../../tools/billing.tool.js");
      
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getCustomerTransactions).mockResolvedValue([mockTransaction]);
      vi.mocked(getTransactionReceipt).mockResolvedValue(mockReceipt);
      vi.mocked(checkRefundEligibility).mockResolvedValue(mockRefundEligibility);

      const { handleBillingQuery } = await import("../billing.specialist.js");
      const result = await handleBillingQuery("test", mockContext);

      expect(result).toHaveProperty("specialist");
      expect(result).toHaveProperty("summary");
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("suggestedAction");
    });
  });
});
