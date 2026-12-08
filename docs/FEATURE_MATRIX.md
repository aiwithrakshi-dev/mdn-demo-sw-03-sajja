<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Feature matrix

This matrix compares the requested product areas with the implementation visible in `server/sajja/api.ts`, `server/sajja/domain.ts`, `drizzle/sajja-schema.ts`, and `client/src`. It is evidence-oriented: **Implemented** means a current code path exists; **Partial** means the path is materially narrower than the requested scope; **Missing** means no current implementation was found. No blank cells mean “pass”.

## Status and evidence definitions

- **Implemented:** source and persistence/transport are present for the stated slice.
- **Partial:** a slice works but has known scope, fidelity, or verification limits.
- **Missing:** not present in the current source, even if the master requirements describe it.
- **Verified automated:** supported by the current `pnpm check`/`pnpm test` evidence, not a full acceptance claim.
- **Unexercised UI:** source exists, but there is no successful manual/browser evidence. The saved UI audit stopped at `ECONNREFUSED` on `localhost:3000`.

## Product and domain behavior

| Area | Current implementation | Status | Evidence / missing coverage |
|---|---|---|---|
| Product readiness score | `scoreProduct` checks identity, title, description, category, attributes, offer, image, and declarations with weights 15/15/10/10/15/15/10/10. | Implemented | `server/sajja/domain.ts`; domain tests cover blocking offer/image and feed exclusion. The full requested check taxonomy, GTIN validation, category schemas, policies, FAQs, and structured-data checks are missing. |
| Agent-ready definition | Score `>=85` and no blocking check. | Implemented | Used in `productDto`, dashboard, and catalog. No independent acceptance test for threshold edge cases. |
| Evidence-backed suggestions | Text regex extracts material, colour, pattern, size, and packaged-food quantity; stores source/confidence/evidence; origin/legal fields are excluded. | Partial | `extractSuggestions` and four domain tests. No image extraction, LLM guard, category dictionaries, or bulk review. |
| Product edits | PATCH allows title, description, category, material, color, size, origin, price, stock, image; price requires owner. | Implemented | API role guard and `sajja_fixes` insert. No dedicated legal-field workflow for origin; no complete fix lifecycle. |
| Bulk edit and undo | Transactional `/bulk` writes selected products, fixes, and an edit batch; `/bulk/undo` restores `before`. | Partial | API and catalog UI exist. No redo, find/replace, preview, size normalization, or test for partial failure/cross-store batch behavior. |
| India declarations | `/declarations/:id` requires seven non-empty fields for `packaged-food`; owner/compliance reviewer can accept. | Partial | API and declarations screen exist. No unit/API role matrix test; unit sale price is not a distinct field; no declaration audit proof beyond activity insert. |
| Imports | POST CSV parses common Shopify/WooCommerce-like headers and inserts products/variants. | Partial | API and onboarding file path exist. No storefront JSON-LD reader, mapping UI, deduplicating re-import, 50MB integration test, or verification-by-later-import. |
| Feeds | Five UI profiles create JSON/CSV-like payloads, omit products with blocking checks, persist errors/warnings, download, and mark local sync as simulated. | Partial | `/feeds` routes and `sajja_feed_versions`. No current publisher validators, exact TSV/XML/OpenAI profile compliance, JSON-LD installer notes, or real sync. |
| Agent tests | Four labelled simulated profiles persist query, before/after arrays, picks, and reasons; local ranking is based on product scores. | Partial | `/agent-tests` routes and seed data. No live assistant API, simulated market, hard-constraint ranking implementation at target scope, manual capture, or before/after comparison UI. |
| CSV export | Shopify/WooCommerce download endpoint emits product variants and escapes formula-leading cells via `escapeCsvCell`. | Partial | Domain test covers formula escaping. Current endpoint exports current rows, not only approved fixes; no round-trip/no-data-loss test. |
| Reports | HTML snapshot with store names is persisted and downloadable; API marks PDF unavailable. | Partial | `/reports` routes and `sajja_reports`. No PDF, share-link endpoint/UI, headless Chromium, or report content test. |
| Jobs | Request handlers insert `sajja_jobs` rows already marked `finished`. | Partial | Table and enqueue helper exist. No worker, queue lock, retries, concurrency, cron, progress SSE, or resumability. |
| Real integrations/payments | No real store API, assistant, email, payment, analytics, or checkout implementation. | Missing by design/current scope | UI and docs label simulated behavior; no API keys are required. |

## REST endpoint matrix (`/api/v1`)

All routes are mounted by `registerSajjaApi`; authenticated routes use the database `sj_session`, organization/store scoping, Zod parsing for request bodies/query fragments, and role checks where implemented.

| Endpoint group | Endpoints present | Status | Evidence / gap |
|---|---|---|---|
| Public demo | `GET /public/demo` | Implemented | Landing consumes aggregate demo stats/products. |
| Auth | `POST /auth/login`, `POST /auth/signup`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password` | Implemented | Custom bcrypt/session/reset flow in `api.ts`; no Supertest coverage for Sajja auth flow. |
| Stores/dashboard | `GET /stores`, `POST /stores`, `GET /dashboard` | Implemented | Scoped store cards and dashboard data. No delete/store settings endpoint. |
| Products | `GET /products`, `GET /products/:id`, `PATCH /products/:id`, `POST /products/:id/extract` | Implemented | Catalog/detail/extract UI. No variant-specific PATCH endpoint. |
| Suggestions | `POST /suggestions/:id` | Partial | Accept/reject works for editable fields; no list/bulk review endpoint. |
| Bulk | `POST /bulk`, `POST /bulk/undo` | Implemented | Transaction and restoration path. No redo or preview endpoint. |
| Declarations | `POST /declarations/:id` | Partial | Accept-only endpoint; no GET/update-draft lifecycle or dedicated unit/API coverage. |
| Feeds | `GET /feeds`, `POST /feeds`, `GET /feeds/:id/download`, `POST /feeds/:id/sync` | Partial | Local generation/download/status update; no real sync/validator service. |
| Agent tests | `GET /agent-tests`, `POST /agent-tests` | Partial | Clearly simulated local ranking; no external agent calls. |
| Exports | `GET /exports`, `GET /exports/download` | Partial | Download path exists; current CSV includes current product rows rather than only approved fixes. |
| Imports | `POST /imports` | Partial | CSV parser and row errors; no read/mapping/re-import verification. |
| Team | `GET /team`, `POST /team/invite` | Partial | Member list and simulated outbox invite; no invite acceptance endpoint. |
| Reports | `GET /reports`, `POST /reports`, `GET /reports/:id/download` | Partial | HTML only; no PDF/share routes. |
| Settings/activity | `GET /settings`, `PATCH /settings`, `GET /activity` | Implemented/partial | JSON settings and activity list work; settings scope is much smaller than requirements. |
| Platform admin | `/admin/*` domain endpoints | Missing | Client has an informational admin view, but no category/feed-profile/agent/watermark/org/user/system API group. |
| Public report/share/manual capture/video | `/r/:token`, manual captures, `/videos` | Missing | Not registered in current API. |

## Actual Sajja tables

`drizzle/sajja-schema.ts` defines these MySQL tables (all names are prefixed `sajja_`):

| Table | Current purpose | Status/evidence |
|---|---|---|
| `organizations` | Organization kind/name/settings/watermark/SKU usage | Used by auth/seed/scoping. |
| `users` | Email/name/password hash/role/theme/lockout | Used by custom auth/seed. |
| `memberships` | User/org role and permitted store IDs | Used by auth and store/product authorization. |
| `sessions` | Hashed session token and expiry | Used by custom cookie sessions. |
| `invites` | Hashed invite token, role, expiry, used time | Written by invite endpoint; no acceptance route. |
| `password_resets` | Hashed reset token and expiry/use time | Used by reset flow. |
| `stores` | Store identity, platform, URL, currency, connection, policies | Used by store/dashboard/import/feed paths. |
| `imports` | Source, row count, errors, status | Written by CSV import; no import detail route. |
| `products` | Catalog facts and raw/declaration JSON | Used throughout product flows. |
| `variants` | SKU/GTIN/MPN/options/price/stock/image | Used in scoring and exports. |
| `suggestions` | Field/value/source/confidence/evidence/status | Used in extraction/detail review. |
| `fixes` | Before/after change metadata and status | Written by product/suggestion/bulk changes. |
| `edit_batches` | Bulk change list and undo timestamp | Used by bulk undo. |
| `feed_versions` | Profile/items/errors/warnings/status/payload | Used by feed history/download/simulated sync. |
| `agents` | Name/profile/simulated flag | Seeded; not read by the current test endpoint for dynamic profiles. |
| `agent_tests` | Query/agent/simulated/picks/before/after | Used by agent-test history/run. |
| `activity` | Organization/user event text/type/metadata | Used by dashboard/activity. |
| `jobs` | Kind/payload/status/attempt/lock/error timestamps | Rows are currently completed immediately; no worker. |
| `declarations` | Product declaration JSON and acceptance identity/time | Used by declaration acceptance. |
| `reports` | HTML/period/store/share hash/expiry | HTML reports only; no current share endpoint. |
| `outbox` | Simulated password-reset/invite messages | No delivery worker. |
| `settings` | Organization JSON settings | Used by settings screen/API. |
| `seed_markers` | Idempotent seed evidence/version | Used by seed and image-fixture preparation. |

The repository also contains legacy platform tables in `drizzle/schema.ts`; they are not the Sajja domain tables above.

## Role matrix (actual server behavior)

`roleAllowed` gives `platform_admin` a bypass for guarded Sajja routes. The client also disables controls and shows a reason, but server checks are the authority.

| Capability | Platform admin | Owner | Catalog editor | Compliance reviewer | Viewer |
|---|---:|---:|---:|---:|---:|
| Read scoped stores/dashboard/products/feeds/tests/reports/settings/activity/team | Yes | Yes | Yes | Yes | Yes |
| Add a store | Yes | Yes | No | No | No |
| Import CSV | Yes | Yes | Yes | No | No |
| Edit products / extract / accept-reject suggestions / bulk / undo | Yes | Yes | Yes | No | No |
| Change price | Yes | Yes | No | No | No |
| Accept declarations | Yes | Yes | No | Yes | No |
| Generate or simulated-sync feeds | Yes | Yes | Yes | No | No |
| Run agent tests | Yes | Yes | Yes | Yes | Yes |
| Download CSV export | Yes | Yes | Yes | Yes | Yes |
| Generate reports | Yes | Yes | Yes | No | No |
| Invite team members | Yes | Yes | No | No | No |
| Edit settings | Yes | Yes | No | No | No |
| Platform-admin console controls | UI entry only; domain endpoints missing | No | No | No | No |

This matrix describes route guards, not a claim that every role permutation has been exercised. Cross-organization/store isolation, invite expiry, report sharing, and role-limit integration tests are missing.

## Automated evidence and missing tests

Current commands run during this documentation pass:

- `pnpm check` — **passed** (`tsc --noEmit`).
- `pnpm test` — **passed**: 3 files, 12 tests. `server/sajja/domain.test.ts` has four catalog-domain tests; `server/auth.logout.test.ts` has one; `server/platform.test.ts` has seven shared-platform tests. One expected stderr line logs a rejected malformed auth payload.

The current tests cover blocking score/feed eligibility, evidence-backed text extraction, origin/legal exclusion, packaged-food quantity gating, CSV formula escaping, platform helpers, and logout/session helpers. They do **not** cover:

- Sajja REST auth, Zod error shapes, password lockout/reset/invites, all role combinations, organization/store isolation, or declaration/price authorization through Supertest.
- CSV import/update round trips, row/error limits, formula-safe export round trips, GTIN check digits, feed profile validators, JSON-LD reading, image extraction, size normalization, rewrite claims, FAQ provenance, or agent ranking constraints.
- Transactions under failure, job locking/retries/concurrency, activity completeness, report HTML/share behavior, or seeded data invariants.
- Playwright screen/state/manual audits, both themes and target viewports, axe checks, visual regression, full token lint, reduced-motion screenshots, or film sync/re-render checks.

The recorded quick UI audit did not reach a screen: it attempted `POST http://localhost:3000/api/v1/auth/login` and received `ECONNREFUSED`. Therefore this matrix must not be read as “all pass.”
