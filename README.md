# Call Coach Command Center

Review the attached frontend bundle and `FRONTEND_INTEGRATION_CONTRACT.md` for **HIPAA Call Coach & QA**, and redesign the web GUI with a **major visual, layout, and animation overhaul** that I will sync to a GitHub repository and integrate back into our existing backend.

### Scope & Boundaries
- **Focus strictly on GUI design, layout architecture, visual polish, micro-interactions, and animations**, while preserving compatibility with all existing views, states, REST routes, and WebSocket payloads described in `FRONTEND_INTEGRATION_CONTRACT.md`.
- Do **not** invent authentication flows, hardcoded user credentials, API key managers, or backend security/PII logic—keep clean typed UI props, mock/empty states, and integration hooks/adapters that map cleanly to the existing API and WebSocket contract.

### GUI & Animation Direction
- **Modern Clinical / Operational Workspace Aesthetic:** Replace sparse boxed cards and empty voids with a cohesive, high-craft interface—refined depth, subtle elevation/surface contrast, crisp typography, balanced spacing, and clear visual hierarchy suited for secondary-monitor live call coaching as well as desktop, tablet, and mobile screens (and compatible with both Chromium and Firefox).
- **Rich, Purposeful Views:**
  - **Agent Live:** High-clarity call timer + 15:00 pacing progress bar, live dual-speaker transcript stream, active coaching prompt cards, interactive engagement checklist, companion connection/download status indicator, and a clean AI Live Chat / Copilot drawer/panel.
  - **Dashboard:** Customizable widget grid/layout with clean data visualizations (call volume, duration pacing, QA trends, talk-to-listen & vocal delivery metrics) and clean empty states when no calls have occurred yet.
  - **QA Dashboard, Administration & Tutorial:** Organized, scannable layouts for QA review, multi-tab administration, and guided onboarding/tutorial steps.
- **Smooth, Tasteful Animations:** Add fluid view/tab transitions, modal/drawer motion, live status pulses, and chart/progress transitions—always keeping animations snappy and respecting `prefers-reduced-motion`.
- **Clean Integration Structure:** Organize components, styles, and API/WebSocket client hooks cleanly so exporting/pulling the project from GitHub into our existing app is straightforward.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/be5fa4cf-a4ee-44b6-8e10-1235d93d0e24).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
