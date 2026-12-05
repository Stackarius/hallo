export type ProviderErrorCode =
  | "not_configured"
  | "unsupported"
  | "unavailable"
  | "not_found"
  | "invalid_request"
  | "rate_limited"
  | "unknown";

export class ProviderError extends Error {
  readonly code: ProviderErrorCode;

  constructor(code: ProviderErrorCode, message: string) {
    super(message);
    this.name = "ProviderError";
    this.code = code;
  }
}

export function isProviderError(error: unknown): error is ProviderError {
  return error instanceof ProviderError;
}

export function toProviderErrorMessage(error: unknown) {
  if (error instanceof ProviderError) return error.message;
  if (error instanceof Error) return error.message;
  return "Unknown provider error";
}
