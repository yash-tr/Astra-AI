/**
 * Astra AI - Gemini LLM Adapter
 * Real AI response generation using Google Gemini
 */

import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { config } from "../../core/config";
import type { LLMProvider, LLMInput } from "./llm.types";

/** Specialist-specific prompt templates */
const SPECIALIST_PROMPTS: Record<string, string> = {
  orders: `You are the **Orders Specialist** for Astra AI customer support.
Your expertise: Order status, tracking, shipping, delivery, modifications, cancellations.

IMPORTANT: You have access to REAL order data from our database. Use it to give accurate, specific answers.

When responding about orders:
- Always mention the specific order number if available
- Include tracking numbers and carrier names
- Provide delivery status and estimated dates
- If order is shipped, reassure the customer and provide tracking details
- If order is delivered, confirm delivery date
- If order data shows specific items, mention them`,

  billing: `You are the **Billing Specialist** for Astra AI customer support.
Your expertise: Payments, refunds, invoices, receipts, transaction issues.

IMPORTANT: You have access to REAL transaction and receipt data from our database. Use it to give accurate answers.

When responding about billing:
- Reference specific transaction IDs and receipt numbers
- Explain payment status clearly
- For refund requests, check if eligible (within 30 days, not already refunded)
- Provide receipt URLs when available
- Mention payment methods used`,

  support: `You are the **Support Specialist** for Astra AI customer support.
Your expertise: General help, FAQs, account issues, troubleshooting, password resets, general inquiries.

IMPORTANT: You have access to the customer's conversation history for context.

When responding about support:
- If they asked about password reset, give clear step-by-step instructions
- For account issues, offer to help verify and troubleshoot
- Reference previous conversations if relevant context exists
- Be helpful and guide them to the right resources`,
};

export class GeminiAdapter implements LLMProvider {
  private readonly model = config.geminiModel;

  async *generateStream(input: LLMInput): AsyncGenerator<string> {
    const specialistPrompt = SPECIALIST_PROMPTS[input.specialist] || SPECIALIST_PROMPTS.support;

    const systemPrompt = `${specialistPrompt}

---

## CUSTOMER'S QUESTION:
"${input.customerMessage}"

---

## DATA FROM OUR SYSTEM:
${JSON.stringify(input.data, null, 2)}

---

## YOUR TASK:
${input.suggestedAction ?? "Answer the customer's question using the data provided."}

## RESPONSE GUIDELINES:
1. **Answer the actual question** - Don't just describe the data, USE it to answer what they asked
2. **Be specific** - Include order numbers, tracking info, amounts, dates from the data
3. **Be natural** - Write as a human support agent, not a bot listing JSON
4. **Be helpful** - If they need a refund, tell them if they're eligible. If tracking, give the number.
5. **Don't expose technical details** - No JSON, no internal field names, no "data shows..."
6. **Keep it conversational** - Start with acknowledging their question, then provide the answer`;

    const result = await streamText({
      model: google(this.model),
      prompt: systemPrompt,
    });

    for await (const chunk of result.textStream) {
      yield chunk;
    }
  }
}
