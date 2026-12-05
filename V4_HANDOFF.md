# v4 — header, account screens, and v3 completion

## Completed

- **All workspace routes / AppShell:** one-line header on tablet/desktop, home-linked logo on the left, floating centered navigation, account username and role, Logout, and companion status on the right. Phones use a second top navigation row with arrow buttons; account controls remain reachable. Added hover elevation/motion, active transitions, and hover/focus descriptions.
- **/login:** form-first account access page, integrated product/sign-in guide, and four sample-only workspace previews with captions, dots, previous/next, keyboard arrows, pause/play, and autoplay paused on hover/focus or reduced motion. Preview images use asset pointers and contain only sample content.
- **AuthForms:** username/password submission, forced password change, authenticator/recovery verification, security-key browser ceremony, server-returned TOTP enrollment QR/manual secret, server-issued recovery code download and acknowledgement, loading/errors, and account lockout messages. Inputs are uncontrolled, cleared after submission, and never logged or persisted. Password policy and challenge verification remain server responsibilities.
- **SessionProvider / root presentation boundary:** browser-only session reads through existing APIs; signed-out workspace entry goes to /login. Workspace views and /ws/ui mount only for ready sessions. Logout cancels queries, calls the backend, removes protected cache, unmounts live/chat state, and replaces history with /login. Preserves the session query observer so re-sign-in updates immediately.
- **Tutorial:** added a real top-navigation spotlight step; retained route switching, role-aware Admin omission, Back/Next/Exit/Restart, and responsive target positioning.
- **Retained v3:** floating/docked/collapsed Copilot with unchanged authenticated chat adapter, tab arrows, paged QA logs/transcripts/checklists, dashboard settings pager, and reduced-motion behavior.
- **ControlHints:** hover/focus descriptions for buttons, links, and fields without reading field values; sensitive MFA material is excluded.

## State and files

- `store.tsx`: no new v4 state. Existing `ui.copilotMode`, UI visibility, chat, and live reducer remain unchanged.
- `SessionProvider.tsx`: account stage (`login | pw_change | mfa_enroll | mfa_verify | ready`) and current server user; presentation state only, not an authentication backend.
- `AuthForms.tsx`: local loading/error, preview outcome, method selection, and temporary backend-returned enrollment material. No localStorage/sessionStorage.
- `auth-ui.ts`: stage precedence, safe error mapping, carousel wrap helper.
- `webauthn.ts`: browser ceremony and credential serialization matching the original frontend. Server still creates/verifies challenges.
- `types.ts`: adds auth response interfaces and optional MFA status fields without renaming existing backend fields.
- `api.ts`: adds contract-backed login, password change, MFA verification, TOTP, recovery, and WebAuthn begin/finish adapters. Sample sign-in outcomes are preview-only and do not validate any credentials or generate secrets.
- `http.ts`: handles empty/204 responses, including logout.

## Server integration and limitations

1. Existing backend must serve all auth/MFA routes in contract v1.1 and set/validate the same-origin `coach_session` cookie. No Lovable Cloud backend or competing authentication system was added.
2. Login request: `{ username, password }`; password change: `{ current_password, new_password }`; verification: `{ method_type: "totp" | "recovery", code }`.
3. Pending sessions resume through `/api/mfa/status`, including `compliant`, `must_change_password`, `methods`, and optional `enrolled_count` / `min_required` as used by the original bundle.
4. Security-key finish requests send `{ label, credential_json }`, using the original frontend serialization. A real deployment's RP ID/origin and physical key must be verified against the existing backend.
5. **Pre-login AI:** currently curated, local product guidance with no free-text input. It cannot accept PHI or credentials and never calls authenticated `/api/agent/chat`. A true public AI chat requires a separately defined, PHI-free public endpoint and server safeguards; no endpoint or backend behavior was invented.
6. Mock enrollment does not produce real TOTP secrets, QR codes, security keys, or recovery codes. Those controls explain that the connected service is required. Mock preview can move to the verification screen for design inspection.
7. Transcript redaction, call/audio contracts, and all WebSocket event shapes are unchanged. Existing unspecified user-audit fields remain a backend contract gap; sample mode still contains no recording.
8. Actual authentication, hardware key enrollment, real recordings, and real server policy enforcement were unavailable in this standalone preview; those are not claimed verified.

## Validation

- **27/27 Vitest tests passed**, including auth-stage precedence, safe lockout messages, carousel indexing, and a session lifecycle regression test covering ready → logout/cache clear → ready.
- Lint: **0 errors**, 9 fast-refresh warnings (8 existing and 1 for the new context hook).
- Automatic Lovable compilation/type checks: latest **build OK**; manual builds/typechecks were not run.
- Chromium + Firefox at **393×764, 744×1133, 1133×744, 1280×832**, reduced motion on/off: 16 combinations, all four workspace views, all seven Admin tabs, login/password/MFA preview states, carousel image loading, header layout, tutorial, Copilot docking and composer visibility. No page overflow, missing spotlights, dock overlap, image failure, or runtime errors.
- Complete sample flow verified: Logout → login → password change → MFA enrollment preview → verification → workspace; logo returns Dashboard to Agent Live. Hover field descriptions verified.

## Versioning

- `b639da7`: contract-backed sign-in screens and one-line account header.
- Final follow-up: verification/handoff and generated login route registration.
- No pull, force-push, branch switch, or history rewrite. Saved commits are available to Lovable's normal repository sync; remote push status cannot be inspected from this agent.
