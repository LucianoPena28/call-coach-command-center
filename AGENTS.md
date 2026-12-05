<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- `src/lib/coach/types.ts` mirrors FRONTEND_INTEGRATION_CONTRACT.md v1.1; keep backend field names unchanged so the UI ports back cleanly.
- All REST calls go through `src/lib/coach/api.ts` and all `/ws/ui` events through `reduceLive` in `live-reducer.ts`: one adapter seam for the existing backend.
- `VITE_COACH_DATA_MODE=live` switches to the real backend; sample data is the default so the UI previews standalone.
- Data is fetched in the browser with useQuery, not route loaders, because the backend uses same-origin cookie sessions that SSR can't send.
- The theme is dark-first (`dark` class on `<html>`); colors are tokens in src/styles.css, and every animation is gated by prefers-reduced-motion.
- Presentation-only Copilot mode lives in CoachProvider; keep its open flag and conversation shared across popup, docked, collapsed, and route transitions so no REST or WebSocket contract changes are needed.
- Walkthrough definitions and geometry helpers live in workspace-ui.ts; attach stable data-tour targets to real controls and keep route changes in the tutorial component so guidance never mutates live call data.
- Dock Copilot alongside the workspace on desktop and stack it inline below desktop width; constrained workspaces stack Live/QA columns to avoid tool/content overlap.
- Overflowing control rows use ArrowRow and long reading panels use PageViewport; shared geometry preserves all backend text and allows touch or keyboard/button navigation without manual vertical scrolling.
- Browser session presentation is managed by SessionProvider using the existing cookie REST adapters; WorkspaceBoundary mounts protected views and the UI stream only after the backend reports ready, without introducing a new authentication backend.
- Auth forms keep passwords/codes in uncontrolled fields and clear submissions; only backend-provided MFA setup material is displayed temporarily, with no generated preview secrets or credential persistence.
- Pre-login guidance uses curated local product questions only, never the authenticated agent-chat endpoint; a public server assistant requires a separately specified contract before free-text input is enabled.
- Login carousel assets are captured from sample-mode workspace views, stored as asset pointers, and autoplay pauses on engagement and reduced motion to avoid exposing real call data.
