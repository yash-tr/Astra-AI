/**
 * Astra AI - Intent Router
 * Routes customer queries to appropriate specialist agents
 */

import type { IntentClassification } from "../agent.types";
import type { RouterStrategy, RoutingStrategy } from "./router.types";
import { KeywordStrategy } from "./strategies/keyword.strategy";
import { LLMStrategy } from "./strategies/llm.strategy";
import { SemanticStrategy } from "./strategies/semantic.strategy";

/** Get routing strategy from environment, default to LLM */
const ROUTING_STRATEGY = (process.env.ROUTING_STRATEGY as RoutingStrategy) || "llm";

/** Factory function to create router strategy instance */
function createStrategy(strategy: RoutingStrategy): RouterStrategy {
  switch (strategy) {
    case "llm":
      return new LLMStrategy();
    case "semantic":
      return new SemanticStrategy();
    case "keyword":
    default:
      return new KeywordStrategy();
  }
}

/**
 * Classify customer message intent and determine which specialist should handle it
 * Supports multiple routing strategies (LLM, semantic, keyword-based)
 */
export async function classifyIntent(message: string): Promise<IntentClassification> {
  const strategy = createStrategy(ROUTING_STRATEGY);
  const result = strategy.classifyIntent(message);

  // Handle both sync and async strategies
  if (result instanceof Promise) {
    return result;
  }

  return result;
}
