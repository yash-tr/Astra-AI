/**
 * Astra AI - Context Utils Tests
 * Tests for context management and compaction
 */

import { describe, it, expect } from "vitest";
import { buildAgentContext } from "../context.utils.js";

describe("Context Utils", () => {
  describe("buildAgentContext", () => {
    it("should return all messages when under limit", () => {
      const messages = [
        { sender: "CUSTOMER" as const, body: "Hello" },
        { sender: "AGENT" as const, body: "Hi there!" },
        { sender: "CUSTOMER" as const, body: "I need help" },
      ];

      const result = buildAgentContext(messages);

      expect(result.recentMessages).toEqual(messages);
      expect(result.conversationSummary).toBeUndefined();
    });

    it("should compact messages when over limit", () => {
      // Create 15 messages (over the 12 message limit)
      const messages = Array.from({ length: 15 }, (_, i) => ({
        sender: (i % 2 === 0 ? "CUSTOMER" : "AGENT") as "CUSTOMER" | "AGENT",
        body: `Message ${i + 1}`,
      }));

      const result = buildAgentContext(messages);

      // Should keep only the 8 most recent
      expect(result.recentMessages.length).toBe(8);
      // Should have a summary of older messages
      expect(result.conversationSummary).toBeDefined();
      expect(result.conversationSummary).toContain("Previous conversation");
    });

    it("should include customer messages in summary", () => {
      const messages = Array.from({ length: 15 }, (_, i) => ({
        sender: (i % 2 === 0 ? "CUSTOMER" : "AGENT") as "CUSTOMER" | "AGENT",
        body: `Message ${i + 1} content here`,
      }));

      const result = buildAgentContext(messages);

      // Summary should contain snippets from older customer messages
      expect(result.conversationSummary).toContain("Message");
    });

    it("should preserve most recent messages", () => {
      const messages = Array.from({ length: 15 }, (_, i) => ({
        sender: "CUSTOMER" as const,
        body: `Message ${i + 1}`,
      }));

      const result = buildAgentContext(messages);

      // Most recent message should be preserved
      expect(result.recentMessages[result.recentMessages.length - 1].body).toBe("Message 15");
    });

    it("should handle empty messages array", () => {
      const result = buildAgentContext([]);

      expect(result.recentMessages).toEqual([]);
      expect(result.conversationSummary).toBeUndefined();
    });

    it("should handle exactly MAX_CONTEXT_MESSAGES", () => {
      const messages = Array.from({ length: 12 }, (_, i) => ({
        sender: "CUSTOMER" as const,
        body: `Message ${i + 1}`,
      }));

      const result = buildAgentContext(messages);

      // Should return all messages without compaction
      expect(result.recentMessages.length).toBe(12);
      expect(result.conversationSummary).toBeUndefined();
    });

    it("should truncate long messages in summary", () => {
      const longMessage = "A".repeat(200);
      const messages = Array.from({ length: 15 }, (_, i) => ({
        sender: "CUSTOMER" as const,
        body: i === 0 ? longMessage : `Message ${i + 1}`,
      }));

      const result = buildAgentContext(messages);

      // Summary should have truncated the long message (100 char limit per message)
      expect(result.conversationSummary).toBeDefined();
      if (result.conversationSummary) {
        // The summary should contain content but not the full 200 chars
        expect(result.conversationSummary.length).toBeLessThan(longMessage.length + 100);
      }
    });
  });
});
