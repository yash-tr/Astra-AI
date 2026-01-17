/**
 * Astra AI - Billing Tool Tests
 * Tests for billing/payment database operations
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database client
vi.mock("../../core/database.js", () => ({
  db: {
    transaction: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    receipt: {
      findUnique: vi.fn(),
    },
  },
}));

describe("Billing Tool", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getCustomerTransactions", () => {
    it("should return transactions for a purchase", async () => {
      const { db } = await import("../../core/database.js");
      const mockTransactions = [
        { transactionId: "1", referenceNumber: "TXN-001", paymentStatus: "COMPLETED" },
        { transactionId: "2", referenceNumber: "TXN-002", paymentStatus: "PENDING" },
      ];
      vi.mocked(db.transaction.findMany).mockResolvedValue(mockTransactions as never);

      const { getCustomerTransactions } = await import("../billing.tool.js");
      const result = await getCustomerTransactions("purchase-123");

      expect(db.transaction.findMany).toHaveBeenCalledWith({
        where: { purchaseId: "purchase-123" },
        orderBy: { processedAt: "desc" },
      });
      expect(result).toEqual(mockTransactions);
    });

    it("should return empty array when no transactions", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.transaction.findMany).mockResolvedValue([]);

      const { getCustomerTransactions } = await import("../billing.tool.js");
      const result = await getCustomerTransactions("purchase-456");

      expect(result).toEqual([]);
    });
  });

  describe("getTransactionByReference", () => {
    it("should return transaction with receipt and purchase", async () => {
      const { db } = await import("../../core/database.js");
      const mockTransaction = {
        transactionId: "1",
        referenceNumber: "TXN-001",
        receipt: { receiptNumber: "RCP-001" },
        purchase: { orderNumber: "ORD-001" },
      };
      vi.mocked(db.transaction.findUnique).mockResolvedValue(mockTransaction as never);

      const { getTransactionByReference } = await import("../billing.tool.js");
      const result = await getTransactionByReference("TXN-001");

      expect(db.transaction.findUnique).toHaveBeenCalledWith({
        where: { referenceNumber: "TXN-001" },
        include: { receipt: true, purchase: true },
      });
      expect(result).toEqual(mockTransaction);
    });
  });

  describe("getTransactionReceipt", () => {
    it("should return receipt for transaction", async () => {
      const { db } = await import("../../core/database.js");
      const mockReceipt = {
        receiptNumber: "RCP-001",
        documentUrl: "https://example.com/receipt.pdf",
      };
      vi.mocked(db.receipt.findUnique).mockResolvedValue(mockReceipt as never);

      const { getTransactionReceipt } = await import("../billing.tool.js");
      const result = await getTransactionReceipt("txn-123");

      expect(db.receipt.findUnique).toHaveBeenCalledWith({
        where: { transactionId: "txn-123" },
      });
      expect(result).toEqual(mockReceipt);
    });

    it("should return null for non-existent receipt", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.receipt.findUnique).mockResolvedValue(null);

      const { getTransactionReceipt } = await import("../billing.tool.js");
      const result = await getTransactionReceipt("non-existent");

      expect(result).toBeNull();
    });
  });

  describe("checkRefundEligibility", () => {
    it("should return eligible for recent completed transaction", async () => {
      const { db } = await import("../../core/database.js");
      const recentDate = new Date();
      recentDate.setDate(recentDate.getDate() - 10); // 10 days ago
      
      vi.mocked(db.transaction.findUnique).mockResolvedValue({
        paymentStatus: "COMPLETED",
        processedAt: recentDate,
      } as never);

      const { checkRefundEligibility } = await import("../billing.tool.js");
      const result = await checkRefundEligibility("txn-123");

      expect(result.eligible).toBe(true);
      expect(result.reason).toContain("full refund");
    });

    it("should return ineligible for already refunded transaction", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.transaction.findUnique).mockResolvedValue({
        paymentStatus: "REFUNDED",
        processedAt: new Date(),
      } as never);

      const { checkRefundEligibility } = await import("../billing.tool.js");
      const result = await checkRefundEligibility("txn-123");

      expect(result.eligible).toBe(false);
      expect(result.reason).toContain("Already refunded");
    });

    it("should return ineligible for old transactions", async () => {
      const { db } = await import("../../core/database.js");
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 45); // 45 days ago
      
      vi.mocked(db.transaction.findUnique).mockResolvedValue({
        paymentStatus: "COMPLETED",
        processedAt: oldDate,
      } as never);

      const { checkRefundEligibility } = await import("../billing.tool.js");
      const result = await checkRefundEligibility("txn-123");

      expect(result.eligible).toBe(false);
      expect(result.reason).toContain("30-day");
    });

    it("should return ineligible for non-existent transaction", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.transaction.findUnique).mockResolvedValue(null);

      const { checkRefundEligibility } = await import("../billing.tool.js");
      const result = await checkRefundEligibility("non-existent");

      expect(result.eligible).toBe(false);
      expect(result.reason).toContain("not found");
    });

    it("should return eligible with note for partially refunded", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.transaction.findUnique).mockResolvedValue({
        paymentStatus: "PARTIALLY_REFUNDED",
        processedAt: new Date(),
      } as never);

      const { checkRefundEligibility } = await import("../billing.tool.js");
      const result = await checkRefundEligibility("txn-123");

      expect(result.eligible).toBe(true);
      expect(result.reason).toContain("Partial refund");
    });
  });
});
