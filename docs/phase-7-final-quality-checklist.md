# Phase 7: Final Quality Validation Checklist (Member 4)

Complete this checklist before merging `feature/member-4-quality` into `main` and before the final demo:

- [ ] **Source links:** Every project comparison links to its genuine GitHub/research source.
- [ ] **Missing vs. Not stated:** `Missing` and `Not stated` are handled separately (`Not stated` is never treated as `Missing`).
- [ ] **AI label verification:** Member 3's AI-generated labels have been manually checked against each project's original README.
- [ ] **Tests pass:** All Vitest unit tests and Playwright E2E tests pass against the real integrated app.
- [ ] **GitHub Actions:** `.github/workflows/ci.yml` runs automatically on Pull Requests to `main` and fails on broken tests.
- [ ] **Secrets check:** No API keys, passwords, or Supabase `service_role` keys are committed in code or exposed in logs.
- [ ] **Error monitoring:** Sentry is configured and user-friendly error messages are shown.
- [ ] **Environments:** Vercel Preview (test Supabase) and Production (production Supabase) are configured separately.
- [ ] **Full team integration:** The app works end-to-end with Member 1, Member 2, and Member 3's actual code.
- [ ] **Honest pitch:** Presentation and demo describe only features that are actually implemented and tested.
