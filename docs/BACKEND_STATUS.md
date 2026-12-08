<!--
 Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 mydesignnexus
-->
# Backend status

## Implemented

The backend is mounted at `/api/v1` from `server/_core/index.ts`. Startup applies additive Drizzle migrations one statement per migration file (required by the managed TiDB/MySQL-compatible service), waits for the migration/seed preparation to finish, and only then listens. `X-Built-By: mydesignnexus` is emitted by the REST API.

The new relational model is in `drizzle/sajja-schema.ts` and covers organizations, users, memberships, sessions, invites, password resets, stores, imports, products, variants, suggestions, fixes, edit batches, feed versions, agents, agent tests, activity, jobs, declarations, reports, outbox, settings, and seed markers. All private queries scope by organization and membership store IDs. The session token is a random 32-byte value; only SHA-256 is stored. The cookie is `sj_session`, HttpOnly, 14 days, `Secure; SameSite=None` for HTTPS proxy requests and non-Secure `SameSite=Lax` for local HTTP. Login lockout is five failed attempts for 15 minutes. Signup and simulated forgot/reset outbox flows are included.

The implemented routes include public demo data and demo storefront JSON-LD, auth login/signup/me/logout/reset, stores, dashboard, products and product detail, PATCH/edit/extract, suggestion accept/reject, transactional bulk edit/undo, declarations with owner/compliance permissions and mandatory non-empty packaged-food fields, feeds/download/simulated sync, agent tests, imports with Papa Parse CSV persistence, exports with formula-injection escaping, team/invites, reports as honest downloadable HTML when PDF is unavailable, settings, and activity. Product price changes are owner-only. Suggestions for fields without a persisted product column (for example quantity) cannot be silently written and return a validation error.

The deterministic seed is idempotent via `sajja_seed_markers` and uses bcrypt cost 12 for all six demo accounts. Current managed-database evidence after boot is:

| Record | Count |
|---|---:|
| Organizations | 2 |
| Users | 6 |
| Stores | 3 |
| Products | 1,000 (420 Hampi + 160 Malnad in Nandi; 420 Hampi owner copy) |
| Variants | 2,840 (1,260 + 320 + 1,260) |
| Suggestions | 300 seeded suggestions |
| Fixes | 120 seeded fixes |
| Feed versions | 15 |
| Agent tests | 40 |

Nandi owner sees Hampi Handloom (420 products / 1,260 variants) and Malnad Spice Co. (160 / 320). `owner@hampi.demo` sees only its separate 420-product workspace. The image fixture repair marker is idempotent and targets only seeded demo records; seed CSV fixtures are in `seed/files/`.

## Validation evidence

- `pnpm test -- --runInBand`: 3 files, 12 tests passed (existing auth/platform tests plus Sajja domain tests).
- Backend TypeScript code passes `pnpm check`; the repository-wide check currently reports three pre-existing/frontend contract errors in `client/src/pages/Tools.tsx` caused by frontend feed ID typing and `updatedAt`, which are outside the backend ownership boundary.
- HTTP smoke tests against the managed listener returned `200` for `/api/health`, `200` for `/api/v1/public/demo`, successful owner login and `/auth/me`, and correct cross-workspace store isolation for `owner@hampi.demo`.
- Public demo stats are derived from the full Nandi catalog. Dashboard trend contains the current persisted score point only; `improvement` is `0` rather than fabricated historical data, and trend `ready` is a percentage.

## Intentionally incomplete / next work

This is a backend-only breadth implementation, not a claim that the full master prompt is complete. The following remain for a later backend hardening phase: a first-class `score_runs` history table and historical trend calculations; a worker process with row-lock claiming, retries, concurrency limits, and SSE job progress; storefront sitemap/JSON-LD crawling with robots and SSRF enforcement; strict GTIN check-digit validation and the full category schema/check matrix; image dimension/three-image validation; full rewriting guard and size-chart/FAQ persistence; complete Shopify/WooCommerce round-trip column preservation and import verification; real feed validators/profile tables and all profile-specific formats; report share-link hashing/revocation and real Chromium PDF generation; request IDs, strict CSP/write-header enforcement, rate limiting, type-sniffed multipart uploads, privacy export/deletion, and exhaustive route-level Supertest/Playwright isolation coverage. Public demo CSV fixtures are representative rows for exercising the import path, not full 420/160-file exports.

No external database, Supabase, payment provider, analytics service, or fake client-side business data was added. Product origin and legal declarations remain empty until a person supplies and accepts them; extraction never proposes origin or legal fields.

Parent integration follow-up: product hydration and feed generation were batched; a medium-text payload migration fixes real feed files above 64KB. Fresh sample feeds and the current HTML report are in deliverables/. The narrow 28-assertion API smoke suite passed. Full publisher validators, lossless round trips, PDF/share links and full category scoring remain incomplete.
