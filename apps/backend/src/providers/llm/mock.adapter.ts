/**
 * Astra AI - Mock LLM Adapter
 * Simulated streaming for development/testing
 */

import type { LLMProvider, LLMInput } from "./llm.types";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Generate contextual mock responses based on specialist and data */
function generateMockResponse(input: LLMInput): string {
  const data = input.data as Record<string, unknown>;

  switch (input.specialist) {
    case "orders": {
      const orderNumber = data.orderNumber || "your order";
      const status = data.orderStatus || "processing";
      const tracking = data.tracking as Record<string, unknown> | undefined;
      
      let response = `I found your order ${orderNumber}! It's currently **${status}**.`;
      
      if (tracking?.trackingNumber) {
        response += `\n\nYour tracking number is **${tracking.trackingNumber}** via ${tracking.carrier || "our carrier"}.`;
      }
      if (tracking?.estimatedDelivery) {
        response += ` Expected delivery: ${tracking.estimatedDelivery}.`;
      }
      if (data.totalAmount) {
        response += `\n\nOrder total: $${data.totalAmount}`;
      }
      return response;
    }

    case "billing": {
      const refund = data.refundEligibility as Record<string, unknown> | undefined;
      const receipt = data.receiptUrl;
      
      let response = `I've checked your payment records.`;
      
      if (data.paymentStatus) {
        response += ` Payment status: **${data.paymentStatus}**.`;
      }
      if (data.paidAmount) {
        response += ` Amount: $${data.paidAmount}.`;
      }
      if (refund) {
        response += `\n\n**Refund Status**: ${refund.eligible ? "You ARE eligible for a refund!" : "Unfortunately, you're not eligible."} ${refund.reason || ""}`;
      }
      if (receipt) {
        response += `\n\nYour receipt is available at: ${receipt}`;
      }
      return response;
    }

    case "support":
    default: {
      const history = data.conversationHistory as number | undefined;
      let response = `I'm here to help! `;
      
      if (input.customerMessage.toLowerCase().includes("password")) {
        response = `To reset your password:\n1. Go to the login page\n2. Click "Forgot Password"\n3. Enter your email address\n4. Check your inbox for the reset link\n5. Create a new password\n\nNeed help with anything else?`;
      } else if (history && history > 0) {
        response += `I can see we have ${history} previous messages in our conversation. How can I assist you today?`;
      } else {
        response += `What can I help you with today?`;
      }
      return response;
    }
  }
}

export class MockAdapter implements LLMProvider {
  async *generateStream(input: LLMInput): AsyncGenerator<string> {
    const response = generateMockResponse(input);

    // Simulate streaming by yielding word by word
    const words = response.split(" ");
    
    for (const word of words) {
      yield word + " ";
      await delay(30);
    }
  }
}
