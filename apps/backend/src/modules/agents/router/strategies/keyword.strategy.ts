/**
 * Astra AI - Keyword-Based Router Strategy
 * Fast, deterministic routing using keyword matching
 */

import type { RouterStrategy } from "../router.types";
import type { IntentClassification } from "../../agent.types";

export class KeywordStrategy implements RouterStrategy {
  private readonly orderKeywords = [
    "order", "delivery", "track", "tracking", "ship", "shipping",
    "cancel", "package", "arrived", "where is my"
  ];

  private readonly billingKeywords = [
    "payment", "pay", "refund", "invoice", "receipt", "billing",
    "charge", "charged", "subscription", "money", "price"
  ];

  classifyIntent(message: string): IntentClassification {
    const normalizedMessage = message.toLowerCase();

    // Check for order-related intent
    if (this.orderKeywords.some((kw) => normalizedMessage.includes(kw))) {
      return {
        specialist: "orders",
        reasoning: "Detected order-related keywords in query",
        confidence: 0.85,
      };
    }

    // Check for billing-related intent
    if (this.billingKeywords.some((kw) => normalizedMessage.includes(kw))) {
      return {
        specialist: "billing",
        reasoning: "Detected billing-related keywords in query",
        confidence: 0.85,
      };
    }

    // Default to general support
    return {
      specialist: "support",
      reasoning: "No specific intent detected, routing to general support",
      confidence: 0.6,
    };
  }
}
