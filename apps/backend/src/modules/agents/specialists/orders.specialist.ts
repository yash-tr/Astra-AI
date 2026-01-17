/**
 * Astra AI - Orders Specialist
 * Handles order status, tracking, modifications, and cancellations
 */

import type { AgentContext, AgentResponse } from "../agent.types";
import { 
  getCustomerPurchases, 
  getPurchaseDetails,
  getTrackingInfo 
} from "../../../tools/orders.tool";

/**
 * Process an order-related customer query
 * Has access to purchase records and shipping information
 */
export async function handleOrderQuery(
  message: string,
  context: AgentContext
): Promise<AgentResponse> {
  // Fetch customer's orders
  const purchases = await getCustomerPurchases(context.customerId);

  if (purchases.length === 0) {
    return {
      specialist: "orders",
      summary: "No orders found for customer",
      data: {
        customerMessage: message,
        purchasesFound: 0,
      },
      suggestedAction: "Ask customer to verify their account or provide order number",
    };
  }

  // Get the most recent order with details
  const latestPurchase = purchases[0];
  const trackingInfo = await getTrackingInfo(latestPurchase.purchaseId);

  return {
    specialist: "orders",
    summary: "Retrieved order and shipping information",
    data: {
      orderNumber: latestPurchase.orderNumber,
      orderStatus: latestPurchase.orderStatus,
      totalAmount: Number(latestPurchase.totalAmount),
      currency: latestPurchase.currency,
      tracking: trackingInfo,
      placedAt: latestPurchase.placedAt,
    },
    suggestedAction: "Inform customer about their order status and tracking details",
  };
}
