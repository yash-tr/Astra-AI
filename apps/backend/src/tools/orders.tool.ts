/**
 * Astra AI - Orders Tool
 * Database operations for order/purchase management
 */

import { db } from "../core/database";

/**
 * Get all purchases for a customer
 */
export async function getCustomerPurchases(customerId: string) {
  return db.purchase.findMany({
    where: { customerId },
    orderBy: { placedAt: "desc" },
  });
}

/**
 * Get purchase details by ID
 */
export async function getPurchaseDetails(purchaseId: string) {
  return db.purchase.findUnique({
    where: { purchaseId },
    include: {
      transactions: true,
    },
  });
}

/**
 * Get purchase by order number
 */
export async function getPurchaseByOrderNumber(orderNumber: string) {
  return db.purchase.findUnique({
    where: { orderNumber },
    include: {
      transactions: {
        include: {
          receipt: true,
        },
      },
    },
  });
}

/**
 * Get tracking information for a purchase
 */
export async function getTrackingInfo(purchaseId: string) {
  const purchase = await db.purchase.findUnique({
    where: { purchaseId },
    select: {
      orderStatus: true,
      shippingInfo: true,
    },
  });

  if (!purchase) return null;

  const shipping = purchase.shippingInfo as {
    carrier?: string;
    trackingNumber?: string;
    estimatedDelivery?: string;
    deliveredAt?: string;
  } | null;

  return {
    status: purchase.orderStatus,
    carrier: shipping?.carrier ?? null,
    trackingNumber: shipping?.trackingNumber ?? null,
    estimatedDelivery: shipping?.estimatedDelivery ?? null,
    deliveredAt: shipping?.deliveredAt ?? null,
  };
}
