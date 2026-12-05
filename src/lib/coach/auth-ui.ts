import type { AuthStage, LoginResponse, MfaStatus } from "./types";
import { ApiError } from "./http";

export function loginStage(response: LoginResponse): AuthStage {
  if (response.must_change_password) return "pw_change";
  if (response.mfa_enroll_required) return "mfa_enroll";
  if (response.mfa_required) return "mfa_verify";
  return "ready";
}
export function pendingStage(status: MfaStatus): AuthStage {
  if (status.must_change_password) return "pw_change";
  return status.compliant ? "mfa_verify" : "mfa_enroll";
}
export function authErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 423 || error.status === 429)
      return "Sign-in is temporarily locked. Contact your administrator or try again later.";
    if (error.status === 401 || error.status === 403)
      return "Your sign-in details or verification code could not be confirmed. Try again.";
    if (error.status === 400)
      return "Check your entries and try again. Your administrator can confirm account requirements.";
  }
  return "The sign-in service is unavailable. Please try again shortly.";
}
export function carouselIndex(index: number, direction: -1 | 1, count: number) {
  return count > 0 ? (index + direction + count) % count : 0;
}
