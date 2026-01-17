/**
 * Astra AI - LLM-Based Router Strategy
 * AI-powered intent classification using structured outputs
 */

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { config } from "../../../../core/config";
import type { RouterStrategy } from "../router.types";
import type { IntentClassification } from "../../agent.types";

/** Zod schema for structured LLM output */
const intentSchema = z.object({
  specialist: z.enum(["support", "orders", "billing"]).describe(
    "The specialist to route to: 'orders' for delivery/tracking, 'billing' for payment/refund, 'support' for general help"
  ),
  reasoning: z.string().describe("Brief explanation for this classification"),
  confidence: z.number().min(0).max(1).describe("Confidence score between 0 and 1"),
});

export class LLMStrategy implements RouterStrategy {
  private readonly model = config.geminiModel;

  async classifyIntent(message: string): Promise<IntentClassification> {
    const systemPrompt = `You are an intent classifier for a customer support system.

Classify the customer's message into ONE of these categories:

1. "orders" - Questions about orders, delivery, tracking, shipping status, cancellations
2. "billing" - Questions about payments, refunds, invoices, receipts, charges
3. "support" - General support, FAQs, account issues, technical help, other inquiries

Focus on the core intent. Ignore filler words and pleasantries.

Customer Message: "${message}"`;

    try {
      const result = await generateObject({
        model: google(this.model),
        schema: intentSchema,
        prompt: systemPrompt,
        temperature: 0.2,
      });

      // Log routing decision for debugging
      console.log(`[Router] Message: "${message.substring(0, 30)}..." → ${result.object.specialist} (${result.object.confidence.toFixed(2)} confidence)`);

      return {
        specialist: result.object.specialist,
        reasoning: result.object.reasoning,
        confidence: result.object.confidence,
      };
    } catch (error) {
      console.error("[LLMStrategy] Classification failed:", error);
      
      // Fallback to support on error
      return {
        specialist: "support",
        reasoning: "LLM classification unavailable, defaulting to support",
        confidence: 0.5,
      };
    }
  }
}
