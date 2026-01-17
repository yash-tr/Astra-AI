/**
 * Astra AI - Billing Tool
 * Database operations for payments, transactions, and receipts
 */

import { db } from "../core/database.js";

/**
 * Get transactions for a purchase
 */
export async function getCustomerTransactions(purchaseId: string) {
  return db.transaction.findMany({
    where: { purchaseId },
    orderBy: { processedAt: "desc" },
  });
}

/**
 * Get transaction by reference number
 */
export async function getTransactionByReference(referenceNumber: string) {
  return db.transaction.findUnique({
    where: { referenceNumber },
    include: {
      receipt: true,
      purchase: true,
    },
  });
}

/**
 * Get receipt for a transaction
 */
export async function getTransactionReceipt(transactionId: string) {
  return db.receipt.findUnique({
    where: { transactionId },
  });
}

/**
 * Check refund eligibility for a transaction
 */
export async function checkRefundEligibility(transactionId: string) {
  const transaction = await db.transaction.findUnique({
    where: { transactionId },
    select: {
      paymentStatus: true,
      processedAt: true,
    },
  });

  if (!transaction) return { eligible: false, reason: "Transaction not found" };

  // Already refunded
  if (transaction.paymentStatus === "REFUNDED") {
    return { eligible: false, reason: "Already refunded" };
  }

  if (transaction.paymentStatus === "PARTIALLY_REFUNDED") {
    return { eligible: true, reason: "Partial refund already processed" };
  }

  // Check if within 30-day refund window
  const daysSincePayment = Math.floor(
    (Date.now() - transaction.processedAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSincePayment > 30) {
    return { eligible: false, reason: "Outside 30-day refund window" };
  }

  return { eligible: true, reason: "Eligible for full refund" };
}
