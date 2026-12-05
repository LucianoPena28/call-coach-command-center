# GUI overhaul roadmap

- [x] Finish QA Review: searchable call log, scorecard, redacted transcript, audio, and all request states.
- [x] Finish all seven Administration tabs with contract-backed mock/live adapters and safe confirmations.
- [x] Polish guided onboarding across Live, Dashboard, QA, and Administration.
- [x] Run focused tests, lint, build, and browser checks across required viewports, Firefox, and reduced motion.
- [x] Commit the completed GUI work in clean increments and summarize contract mappings.

## v3 interaction pass
- [x] Replace the left menu with a top-center floating navigation widget (corrected placement).
- [x] Add left/right arrow controls to overflowing tab/filter rows and page long lists, transcripts, and checklists without requiring scrolling.
- [x] Add floating Copilot, popup/docked modes, and collapse controls without changing chat adapters.
- [x] Replace static Tutorial with route-aware spotlight walkthrough and role-aware steps.
- [x] Test helpers, lint, preview builds, and all requested browser/viewport/motion combinations.
- [x] Commit incremental versions and document frontend state and integration handoff.

## v4 header and account screens
- [x] Keep completed v3 interactions and compress desktop header to one line with centered tabs and account controls.
- [x] Add header hover motion, a home-linked logo, and hover/focus descriptions for buttons and fields.
- [x] Add login, password-change, MFA enrollment/verification UI and existing-backend REST adapters without implementing backend auth.
- [x] Add PHI/credential-free pre-login guidance and sample-only screenshot carousel.
- [x] Verify all views and account states in both browsers at requested sizes and motion preferences.
- [x] Commit increments and document backend auth and pre-login chat integration gaps.
