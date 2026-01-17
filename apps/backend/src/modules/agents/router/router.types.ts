/**
 * Astra AI - Router Types
 * Types for the intent classification router
 */

import { IntentClassification } from "../agent.types";

/** Router strategy interface */
export interface RouterStrategy {
  classifyIntent(message: string): IntentClassification | Promise<IntentClassification>;
}

/** Available routing strategies */
export type RoutingStrategy = "llm" | "semantic" | "keyword";
