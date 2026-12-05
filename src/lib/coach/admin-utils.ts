/** Normalize the original bundle's asset paths without changing provider payload fields. */
export function providerIconSrc(icon: string, providerId: string): string {
  if (icon.startsWith("assets/provider-icons/")) return icon.replace("assets/", "/");
  if (icon) return icon;
  return `/provider-icons/${providerId}.svg`;
}

export function parsePhrases(value: string): string[] {
  return value
    .split("\n")
    .map((phrase) => phrase.trim())
    .filter(Boolean);
}

export function auditValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean")
    return String(value);
  return JSON.stringify(value);
}
