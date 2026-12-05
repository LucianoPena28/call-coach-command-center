import { describe, expect, it } from "vitest";
import { authErrorMessage, carouselIndex, loginStage, pendingStage } from "@/lib/coach/auth-ui";
import { ApiError } from "@/lib/coach/http";
const user = { username: "sample", role: "agent" as const };
describe("contract-directed account stages", () => {
  it("prioritizes forced password change over MFA", () =>
    expect(
      loginStage({
        ...user,
        must_change_password: true,
        mfa_enroll_required: true,
        mfa_required: true,
      }),
    ).toBe("pw_change"));
  it("routes mandatory enrollment before verification", () =>
    expect(loginStage({ ...user, mfa_enroll_required: true, mfa_required: true })).toBe(
      "mfa_enroll",
    ));
  it("routes second-factor verification when requested", () =>
    expect(loginStage({ ...user, mfa_required: true })).toBe("mfa_verify"));
  it("enters ready only when no further stage is requested", () =>
    expect(loginStage(user)).toBe("ready"));
  it("resumes incomplete server sessions from MFA status", () => {
    expect(pendingStage({ methods: [], must_change_password: true, compliant: true })).toBe(
      "pw_change",
    );
    expect(pendingStage({ methods: [], compliant: false })).toBe("mfa_enroll");
    expect(pendingStage({ methods: [], compliant: true })).toBe("mfa_verify");
  });
  it("maps lockout statuses without reflecting response bodies", () => {
    expect(authErrorMessage(new ApiError(423, "sensitive response"))).toContain("locked");
    expect(authErrorMessage(new ApiError(429, "sensitive response"))).toContain("locked");
    expect(authErrorMessage(new ApiError(401, "sensitive response"))).not.toContain(
      "sensitive response",
    );
  });
});
describe("sample carousel navigation", () => {
  it("wraps previous and next across four previews", () => {
    expect(carouselIndex(0, -1, 4)).toBe(3);
    expect(carouselIndex(3, 1, 4)).toBe(0);
    expect(carouselIndex(1, 1, 4)).toBe(2);
  });
  it("handles an empty carousel without an invalid index", () =>
    expect(carouselIndex(0, 1, 0)).toBe(0));
});
