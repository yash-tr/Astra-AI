/**
 * Astra AI - Custom Error Classes
 * Standardized error handling across the application
 */

export class AstraError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = "INTERNAL_ERROR"
  ) {
    super(message);
    this.name = "AstraError";
  }
}

export class NotFoundError extends AstraError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AstraError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class RateLimitError extends AstraError {
  constructor() {
    super("Rate limit exceeded. Please try again later.", 429, "RATE_LIMIT_EXCEEDED");
    this.name = "RateLimitError";
  }
}
