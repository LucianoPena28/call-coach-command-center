import { api } from "./api";
function decode(value: string) {
  const bytes = Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );
  return bytes.buffer;
}
function encode(value: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(value)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
/** Browser ceremony only. The existing server owns challenge creation and verification. */
export async function performSecurityKey(enroll: boolean) {
  if (!window.PublicKeyCredential || !navigator.credentials)
    throw new Error("Security keys are unavailable in this browser.");
  const { options } = await api.beginSecurityKey(enroll);
  const challenge = options["challenge"];
  if (typeof challenge !== "string") throw new Error("Missing server challenge");
  let credential: Credential | null;
  if (enroll) {
    const user = options["user"];
    if (!user || typeof user !== "object" || !("id" in user) || typeof user.id !== "string")
      throw new Error("Missing server user");
    const publicKey = {
      ...options,
      challenge: decode(challenge),
      user: { ...user, id: decode(user.id) },
    } as unknown as PublicKeyCredentialCreationOptions;
    credential = await navigator.credentials.create({ publicKey });
  } else {
    const allowed = options["allowCredentials"];
    const allowCredentials = Array.isArray(allowed)
      ? allowed.map((entry: Record<string, unknown>) => ({
          ...entry,
          id: decode(String(entry["id"])),
        }))
      : undefined;
    const publicKey = {
      ...options,
      challenge: decode(challenge),
      ...(allowCredentials ? { allowCredentials } : {}),
    } as unknown as PublicKeyCredentialRequestOptions;
    credential = await navigator.credentials.get({ publicKey });
  }
  if (!(credential instanceof PublicKeyCredential))
    throw new Error("Security key request cancelled");
  const response = credential.response;
  let payload: Record<string, unknown>;
  if (response instanceof AuthenticatorAttestationResponse)
    payload = {
      attestationObject: encode(response.attestationObject),
      clientDataJSON: encode(response.clientDataJSON),
    };
  else if (response instanceof AuthenticatorAssertionResponse)
    payload = {
      authenticatorData: encode(response.authenticatorData),
      clientDataJSON: encode(response.clientDataJSON),
      signature: encode(response.signature),
      userHandle: response.userHandle ? encode(response.userHandle) : null,
    };
  else throw new Error("Unsupported security key response");
  await api.finishSecurityKey(
    enroll,
    JSON.stringify({
      id: credential.id,
      rawId: encode(credential.rawId),
      type: credential.type,
      response: payload,
    }),
  );
}
