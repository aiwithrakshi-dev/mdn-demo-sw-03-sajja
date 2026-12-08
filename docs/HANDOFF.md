<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Sajja handoff

## Release status

This is a substantial functional managed full-stack demonstration, not a specification-complete release. It is available in this task's Preview. No permanent live URL is provided: publication is intentionally held until the required UI/feature acceptance and narrated-film gates pass. The landing walkthrough is not a film. Sample feeds are generic and not publisher-validated; the report is HTML, not PDF.

## Working subset

Email/password sign-in for six seeded accounts; persistent managed MySQL catalog and store scope; dashboard, catalog and detail; evidence-backed text suggestions; product/bulk editing with undo; core declaration/owner-price permissions; generic feed build/download/simulated sync; clearly simulated current-snapshot agent runs; CSV export; HTML report; basic settings/team/invite outbox/activity; responsive light/dark public and workspace UI.

## Evidence

TypeScript/build and 12 existing unit tests pass. The 28-assertion API smoke verifies narrow auth/tenant/role/bulk-readback/undo contracts. The merged 294-capture populated-route matrix has zero axe findings, zero page overflow and browser errors, with credit/contact strings in every row. One owner session, store scope and product readback survived one managed runtime restart. These results do not prove all required workflows, states, security, performance or WCAG2.2AA acceptance.

See [TEST_REPORT.md](TEST_REPORT.md), [UI_AUDIT_REPORT.md](UI_AUDIT_REPORT.md), [FEATURE_AUDIT_REPORT.md](FEATURE_AUDIT_REPORT.md), [ACCEPTANCE.md](ACCEPTANCE.md), and [OUTSTANDING.md](OUTSTANDING.md). [SCREENSHOT_INDEX.md](SCREENSHOT_INDEX.md) links desktop/phone examples; all captures are in `evidence/ui/`.

## Demo accounts

Password for all: `Demo@12345`.

| Email | Role |
|---|---|
| owner@nandi.demo | Agency owner, two stores |
| editor@nandi.demo | Catalog editor |
| compliance@nandi.demo | Compliance reviewer |
| viewer@nandi.demo | Viewer |
| owner@hampi.demo | Separate single-store workspace owner |
| admin@sajja.demo | Platform admin |

## Files

[README.md](../README.md) covers setup, architecture, current definitions, environment, scripts, accounts and honest scope. [DESIGN.md](../DESIGN.md) documents the implemented visual system. The full request is in [REQUIREMENTS.md](REQUIREMENTS.md), with retained outcomes in [TODO.md](../TODO.md). `deliverables/feeds/` has one generated payload per named profile; `deliverables/reports/` has the sample HTML report. `film/README.md`, `coverage.md`, `SYNC_REPORT.md` and `QA.md` explicitly record that media was not produced or tested.

## Next work, in order

Complete exact seed/import snapshots and protected storefront reader; full checks/category/evidence/rewrite/variant-grid/size/FAQ behavior; validated publisher feeds and real before/after simulated ranking; lossless approved-only writeback/reimport and PDF/share; locked resumable jobs/admin/settings; complete role/control/state/security/design/performance/manual audits. Then produce and verify the audio-first narrated film, embed it and its clips, save the accepted checkpoint, publish, and verify the final checklist on the permanent deployment. Exact per-area actions are in OUTSTANDING.md.

Design & developed by mydesignnexus — https://www.mydesignnexus.in/

WhatsApp Contact: +91 8861 241984
