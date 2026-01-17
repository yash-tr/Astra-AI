/**
 * Astra AI - Semantic Router Strategy
 * Embedding-based intent classification using cosine similarity
 */

import type { RouterStrategy } from "../router.types";
import type { IntentClassification, SpecialistType } from "../../agent.types";

/** Example queries for each intent category */
const INTENT_EXAMPLES: Record<SpecialistType, string[]> = {
  orders: [
    "where is my order",
    "track my package",
    "delivery status",
    "when will it arrive",
    "cancel my order",
    "shipping update",
  ],
  billing: [
    "request a refund",
    "payment failed",
    "invoice download",
    "charge on my card",
    "receipt for purchase",
    "subscription billing",
  ],
  support: [
    "login problem",
    "account help",
    "how do I use",
    "technical issue",
    "general question",
    "need assistance",
  ],
};

export class SemanticStrategy implements RouterStrategy {
  /**
   * Create a simple embedding vector for text
   * Uses hash-based feature extraction (lightweight alternative to full BERT)
   */
  private createEmbedding(text: string): number[] {
    const tokens = text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const vector = new Array(64).fill(0);
    
    tokens.forEach((token, idx) => {
      const hash = this.hashString(token);
      const position = hash % 64;
      vector[position] += 1 / (idx + 1); // Position-weighted contribution
    });

    // L2 normalization
    const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    return vector.map((v) => (magnitude > 0 ? v / magnitude : 0));
  }

  private hashString(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return Math.abs(hash);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator > 0 ? dotProduct / denominator : 0;
  }

  classifyIntent(message: string): IntentClassification {
    const messageEmbedding = this.createEmbedding(message);

    let bestScore = -1;
    let bestSpecialist: SpecialistType = "support";
    let matchedExample = "";

    // Find most similar example across all categories
    for (const [specialist, examples] of Object.entries(INTENT_EXAMPLES)) {
      for (const example of examples) {
        const exampleEmbedding = this.createEmbedding(example);
        const similarity = this.cosineSimilarity(messageEmbedding, exampleEmbedding);

        if (similarity > bestScore) {
          bestScore = similarity;
          bestSpecialist = specialist as SpecialistType;
          matchedExample = example;
        }
      }
    }

    const confidence = Math.min(bestScore * 1.2, 0.95);

    // Low confidence fallback
    if (confidence < 0.35) {
      return {
        specialist: "support",
        reasoning: "Low semantic similarity, routing to general support",
        confidence: 0.5,
      };
    }

    return {
      specialist: bestSpecialist,
      reasoning: `Semantic match with "${matchedExample}"`,
      confidence: Math.round(confidence * 100) / 100,
    };
  }
}
