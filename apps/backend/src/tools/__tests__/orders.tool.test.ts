/**
 * Astra AI - Orders Tool Tests
 * Tests for order database operations
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database client
vi.mock("../../core/database.js", () => ({
  db: {
    purchase: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

describe("Orders Tool", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getCustomerPurchases", () => {
    it("should return purchases for a customer", async () => {
      const { db } = await import("../../core/database.js");
      const mockPurchases = [
        { purchaseId: "1", orderNumber: "ORD-001", orderStatus: "SHIPPED" },
        { purchaseId: "2", orderNumber: "ORD-002", orderStatus: "DELIVERED" },
      ];
      vi.mocked(db.purchase.findMany).mockResolvedValue(mockPurchases as never);

      const { getCustomerPurchases } = await import("../orders.tool.js");
      const result = await getCustomerPurchases("customer-123");

      expect(db.purchase.findMany).toHaveBeenCalledWith({
        where: { customerId: "customer-123" },
        orderBy: { placedAt: "desc" },
      });
      expect(result).toEqual(mockPurchases);
    });

    it("should return empty array when no purchases", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.purchase.findMany).mockResolvedValue([]);

      const { getCustomerPurchases } = await import("../orders.tool.js");
      const result = await getCustomerPurchases("customer-456");

      expect(result).toEqual([]);
    });
  });

  describe("getPurchaseDetails", () => {
    it("should return purchase with transactions", async () => {
      const { db } = await import("../../core/database.js");
      const mockPurchase = {
        purchaseId: "1",
        orderNumber: "ORD-001",
        transactions: [{ transactionId: "txn-001" }],
      };
      vi.mocked(db.purchase.findUnique).mockResolvedValue(mockPurchase as never);

      const { getPurchaseDetails } = await import("../orders.tool.js");
      const result = await getPurchaseDetails("purchase-1");

      expect(db.purchase.findUnique).toHaveBeenCalledWith({
        where: { purchaseId: "purchase-1" },
        include: { transactions: true },
      });
      expect(result).toEqual(mockPurchase);
    });

    it("should return null for non-existent purchase", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.purchase.findUnique).mockResolvedValue(null);

      const { getPurchaseDetails } = await import("../orders.tool.js");
      const result = await getPurchaseDetails("non-existent");

      expect(result).toBeNull();
    });
  });

  describe("getTrackingInfo", () => {
    it("should return tracking information", async () => {
      const { db } = await import("../../core/database.js");
      const mockPurchase = {
        orderStatus: "SHIPPED",
        shippingInfo: {
          carrier: "FedEx",
          trackingNumber: "FX123456",
          estimatedDelivery: "2024-01-20",
        },
      };
      vi.mocked(db.purchase.findUnique).mockResolvedValue(mockPurchase as never);

      const { getTrackingInfo } = await import("../orders.tool.js");
      const result = await getTrackingInfo("purchase-1");

      expect(result).toEqual({
        status: "SHIPPED",
        carrier: "FedEx",
        trackingNumber: "FX123456",
        estimatedDelivery: "2024-01-20",
        deliveredAt: null,
      });
    });

    it("should return null for non-existent purchase", async () => {
      const { db } = await import("../../core/database.js");
      vi.mocked(db.purchase.findUnique).mockResolvedValue(null);

      const { getTrackingInfo } = await import("../orders.tool.js");
      const result = await getTrackingInfo("non-existent");

      expect(result).toBeNull();
    });

    it("should handle null shipping info", async () => {
      const { db } = await import("../../core/database.js");
      const mockPurchase = {
        orderStatus: "PROCESSING",
        shippingInfo: null,
      };
      vi.mocked(db.purchase.findUnique).mockResolvedValue(mockPurchase as never);

      const { getTrackingInfo } = await import("../orders.tool.js");
      const result = await getTrackingInfo("purchase-1");

      expect(result?.status).toBe("PROCESSING");
      expect(result?.carrier).toBeNull();
      expect(result?.trackingNumber).toBeNull();
    });
  });
});
