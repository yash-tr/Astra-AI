/**
 * Astra AI - API Client
 * Type-safe API communication with backend
 */

import { hc } from "hono/client";
import type { AppType } from "@astra/api/src/server";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const api = hc<AppType>(API_BASE_URL);

export { API_BASE_URL };
