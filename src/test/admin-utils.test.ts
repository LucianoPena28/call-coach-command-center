import { describe, expect, it } from "vitest";
import { auditValue, parsePhrases, providerIconSrc } from "@/lib/coach/admin-utils";

describe("Administration helpers", () => {
  it("drops blank trigger lines and trims spoken phrases", () => {
    expect(parsePhrases("  thank you for calling \n\n have a great day  \n")).toEqual([
      "thank you for calling",
      "have a great day",
    ]);
  });

  it("maps original provider asset paths to the new public assets", () => {
    expect(providerIconSrc("assets/provider-icons/openai.svg", "openai")).toBe(
      "/provider-icons/openai.svg",
    );
  });

  it("uses a provider's bundled icon when its API icon is empty", () => {
    expect(providerIconSrc("", "ollama")).toBe("/provider-icons/ollama.svg");
  });

  it("renders structured user-audit values without discarding fields", () => {
    expect(auditValue({ count: 2 })).toBe('{"count":2}');
  });
});
