/**
 * Astra AI - Orders Specialist Tests
 * Tests for the order management agent
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AgentContext } from "../../agent.types.js";

// Mock the orders tool
vi.mock("../../../../tools/orders.tool.js", () => ({
  getCustomerPurchases: vi.fn(),
  getPurchaseDetails: vi.fn(),
  getTrackingInfo: vi.fn(),
}));

describe("Orders Specialist", () => {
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
    placedAt: new Date("2024-01-10"),
  };

  const mockTracking = {
    status: "SHIPPED",
    carrier: "FedEx",
    trackingNumber: "FX789456123",
    estimatedDelivery: "2024-01-20",
    deliveredAt: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("handleOrderQuery - With Orders", () => {
    it("should return order information when orders exist", async () => {
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getTrackingInfo).mockResolvedValue(mockTracking);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("where is my order", mockContext);

      expect(result.specialist).toBe("orders");
      expect(result.data.orderNumber).toBe("ORD-2024-78542");
      expect(result.data.orderStatus).toBe("SHIPPED");
    });

    it("should include tracking information", async () => {
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getTrackingInfo).mockResolvedValue(mockTracking);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("track my package", mockContext);

      expect(result.data.tracking).toEqual(mockTracking);
    });

    it("should include total amount as number", async () => {
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getTrackingInfo).mockResolvedValue(mockTracking);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("order details", mockContext);

      expect(result.data.totalAmount).toBe(149.99);
      expect(typeof result.data.totalAmount).toBe("number");
    });

    it("should have appropriate suggested action", async () => {
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getTrackingInfo).mockResolvedValue(mockTracking);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("test", mockContext);

      expect(result.suggestedAction).toContain("order status");
    });
  });

  describe("handleOrderQuery - No Orders", () => {
    it("should handle no orders found", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([]);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("where is my order", mockContext);

      expect(result.specialist).toBe("orders");
      expect(result.data.purchasesFound).toBe(0);
      expect(result.summary).toContain("No orders found");
    });

    it("should suggest verifying account when no orders", async () => {
      const { getCustomerPurchases } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([]);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("test", mockContext);

      expect(result.suggestedAction).toContain("verify");
    });
  });

  describe("Response Structure", () => {
    it("should return valid AgentResponse structure", async () => {
      const { getCustomerPurchases, getTrackingInfo } = await import("../../../../tools/orders.tool.js");
      vi.mocked(getCustomerPurchases).mockResolvedValue([mockPurchase]);
      vi.mocked(getTrackingInfo).mockResolvedValue(mockTracking);

      const { handleOrderQuery } = await import("../orders.specialist.js");
      const result = await handleOrderQuery("test", mockContext);

      expect(result).toHaveProperty("specialist");
      expect(result).toHaveProperty("summary");
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("suggestedAction");
    });
  });
});
