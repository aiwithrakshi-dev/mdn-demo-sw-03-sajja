<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Test report

At 06:19 UTC on 4 December 2026: TypeScript `pnpm check` passed; `pnpm build` passed; Vitest passed 3 files and 12 tests (1 logout, 7 starter platform integration, 4 Sajja domain tests). Build initially emitted 258.96 KB gzip main JS; splitting charts and lazy-loading dashboard reduced the main chunk to 154.83 KB gzip and charts to 111.56 KB gzip. These are bundle sizes, not measured LCP/INP/CLS or Lighthouse results.

The four domain tests cover missing offer/image blocking, text evidence extraction excluding origin/legal fields, packaged-food quantity extraction, and spreadsheet formula escaping. They do not prove full category scoring, GTIN validation, import round trips, rewriting, feed profile validity or ranking.

API smoke and populated-route browser evidence is saved under `docs/evidence/` when executed. Initial browser-run setup failures (missing package link, missing evidence directory, then temporary server unavailability during fixture correction) are retained in logs; they are not represented as application acceptance passes.

Still required: complete Vitest import/check/extractor/size/rewrite/feed/ranking/undo/credits suites; Supertest all auth/role/isolation/share/SSRF endpoints; full control crawler, all-state stress/keyboard/screen-reader/zoom/4G tests, deployed-runtime verification, film render and measured sync regression. See ACCEPTANCE.md. There is no claim of complete Section 17 test coverage.

A later stable API smoke run passed all 28 assertions in `docs/evidence/api-results.json`; it includes all six logins/session reads, agency vs owner store scope, cross-tenant 404s, viewer/editor restrictions, bulk field/tenant rejection, persisted readback and undo restoration, and empty declaration rejection. This is not a six-role/every-endpoint suite.

Final production build and 12 Vitest tests passed again after the integration fixes; static source/bundle credit guard passed. Real feed generation initially failed because the TEXT column was too small for 180–273KB payloads. Additive migration 0024 changes it to MEDIUMTEXT; subsequent generation and authenticated downloads succeeded for all five named profiles. These files remain generic and unvalidated against publisher schemas.

## Final route and build recheck — 4 December 2026

TypeScript, production build, all 12 existing Vitest tests and the scoped static source/bundle attribution guard passed after integration fixes. At 06:56:48 UTC, the merged 294-row populated-route matrix had zero axe violation rows, zero page horizontal-overflow rows and zero browser errors; credit/contact strings were present in every row. Targeted rechecks replaced only previously failing rows. This does not cover the complete Section 15 or 16 acceptance scope; see UI_AUDIT_REPORT.md.

Managed runtime restart: `/api/health` returned healthy after restarting the registered `web` command. The same owner session authenticated and the store-ID scope plus one existing product's ID/title/material/score matched the private pre-restart baseline. `docs/evidence/persistence-restart.json` contains the credential-free result. This is one readback scenario, not every create/update/delete, report or download workflow.

The 28 API smoke assertions passed again after the managed restart (`docs/evidence/api-final.log` and `api-results.json`). The smoke run restores its temporary bulk-edit value with undo; it is not the exhaustive every-control or six-role/every-endpoint crawler.
