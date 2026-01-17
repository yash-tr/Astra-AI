/**
 * Astra AI - Billing Specialist
 * Handles payment issues, refunds, invoices, and subscription queries
 */

import type { AgentContext, AgentResponse } from "../agent.types";
import { 
  getCustomerTransactions,
  getTransactionReceipt,
  checkRefundEligibility 
} from "../../../tools/billing.tool";
import { getCustomerPurchases } from "../../../tools/orders.tool";

/**
 * Process a billing-related customer query
 * Has access to transaction records, receipts, and refund status
 */
export async function handleBillingQuery(
  message: string,
  context: AgentContext
): Promise<AgentResponse> {
  // Get customer's purchase history to find transactions
  const purchases = await getCustomerPurchases(context.customerId);

  if (purchases.length === 0) {
    return {
      specialist: "billing",
      summary: "No purchase history found for billing lookup",
      data: {
        customerMessage: message,
        transactionsFound: 0,
      },
      suggestedAction: "Ask customer to provide order number or payment reference",
    };
  }

  // Get transactions for the most recent purchase
  const latestPurchase = purchases[0];
  const transactions = await getCustomerTransactions(latestPurchase.purchaseId);

  if (transactions.length === 0) {
    return {
      specialist: "billing",
      summary: "No payment transactions found",
      data: {
        orderNumber: latestPurchase.orderNumber,
        transactionsFound: 0,
      },
      suggestedAction: "Investigate missing payment record",
    };
  }

  const latestTransaction = transactions[0];
  const receipt = await getTransactionReceipt(latestTransaction.transactionId);
  const refundStatus = await checkRefundEligibility(latestTransaction.transactionId);

  return {
    specialist: "billing",
    summary: "Retrieved billing and payment information",
    data: {
      orderNumber: latestPurchase.orderNumber,
      referenceNumber: latestTransaction.referenceNumber,
      paymentMethod: latestTransaction.paymentMethod,
      paymentStatus: latestTransaction.paymentStatus,
      paidAmount: Number(latestTransaction.paidAmount),
      currency: latestTransaction.currency,
      receiptUrl: receipt?.documentUrl ?? null,
      refundEligibility: refundStatus,
      processedAt: latestTransaction.processedAt,
    },
    suggestedAction: "Explain payment status and provide receipt/refund information",
  };
}
