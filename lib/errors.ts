import { APICallError, LoadAPIKeyError } from "ai";

/**
 * Turns a raw error from the model call into a short, user-safe message.
 * Never echo the raw error to the client — it can contain request URLs,
 * provider response bodies, or other details that shouldn't leave the server.
 */
export function describeModelError(error: unknown): string {
  if (LoadAPIKeyError.isInstance(error)) {
    return "The AI service isn't configured correctly. Please contact the site administrator.";
  }

  if (APICallError.isInstance(error)) {
    const status = error.statusCode;
    if (status === 429) {
      return "You're sending messages too quickly. Please wait a moment and try again.";
    }
    if (status === 401 || status === 403) {
      return "The AI service rejected the request due to an authentication problem. Please contact the site administrator.";
    }
    if (status && status >= 500) {
      return "The AI service is temporarily unavailable. Please try again in a moment.";
    }
    return "Something went wrong while generating a response. Please try again.";
  }

  if (error instanceof TypeError && /fetch/i.test(error.message)) {
    return "Network error — please check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
}
