# Sajja

**MDN-DEMO-SW-03** · demo project by [MyDesignNexus](https://github.com/aiwithrakshi-dev)

| | |
|---|---|
| Demo number | MDN-DEMO-SW-03 |
| Live demo | https://sajja-h4gca2zy.manus.space/ |
| Prompt | https://sajja-h4gca2zy.manus.space/ |
| Source archive | https://drive.google.com/file/d/1KCy0xxKhBnJeaCD6ChMdpS0kKCmt6NRK/view?usp=sharing |
| Platform | manus.im |
| Developer | Rakshith |
| Licence | [MIT](LICENSE) |

---

<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Sajja

Sajja is a React/TypeScript catalog-readiness workspace for Indian D2C brands and commerce agencies. It scores imported products, surfaces evidence-backed suggestions, supports scoped edits, prepares feed-shaped exports, and records simulated agent tests. The current repository is a working demo slice, not the full production scope in `docs/REQUIREMENTS.md`.

**Attribution:** Design & developed by mydesignnexus — https://www.mydesignnexus.in/

## Current implementation

Implemented and database-backed today:

- Public landing, guides, privacy, terms, sign-in, sign-up, password reset, and a wildcard 404 view.
- Custom email/password sessions using the `sj_session` HttpOnly cookie, bcrypt password hashes, 14-day expiry/sliding renewal, failed-login lockout, and hashed reset/invite tokens.
- Multi-tenant organizations, memberships, store scoping, five roles, activity records, and server-side role checks.
- Dashboard, stores, catalog/card/table views, virtualized-ready TanStack table wiring, product detail, evidence-backed text suggestions, product edits, bulk edits with undo, India declaration review, feed history/generation/download/simulated sync, simulated agent-test history/run, CSV export, HTML report generation, team invites, settings, and activity.
- Deterministic demo seed: two organizations, three stores, six accounts, 1,000 products, 2,840 variants, 300 suggestions, 120 fixes, 15 feed versions, and 40 seeded agent tests. The seed is run idempotently during server startup by `prepareSajjaDatabase`; there is no separate `pnpm seed` script.

Not implemented or not equivalent to the requested production scope:

- There are no real Shopify, WooCommerce, shopping-agent, payment, email, analytics, or external AI connections. Store adapters, feed sync, and agent tests are explicitly simulated; exports are download-only.
- The job table is populated with finished records by the request handlers. A worker, locking/retry scheduler, SSE progress stream, and background processing system are not present.
- Reports are downloadable HTML. PDF generation, share-link UI, and report rendering are not implemented.
- The requested narrated product film, film source/deliverables, and a film re-render command do not exist. The landing page has an interactive CSS/React walkthrough, not a rendered film.
- The requested R3F 3D shelf and 3D fallback logic do not exist; the landing and auth views use still WebP imagery.
- Full design lint, visual regression, API/UI audit coverage, the complete category schema, JSON-LD reader, image extraction, rewriting guard, size charts, FAQs, manual assistant capture, and several admin flows are absent or partial. See [DESIGN_CONFORMANCE.md](docs/DESIGN_CONFORMANCE.md), [SCREEN_INVENTORY.md](docs/SCREEN_INVENTORY.md), and [FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md).

## Local setup

Use Node.js 20+ (the current sandbox also runs Node 22), pnpm 10, and the MySQL database provisioned and managed by Manus. Do not create a Supabase, Firebase, PlanetScale, Neon, Redis, or other external service for this repository.

```bash
pnpm install
# Set DATABASE_URL to the Manus-managed MySQL connection string.
pnpm db:migrate
pnpm dev
```

The server refuses to start without `DATABASE_URL`. On boot it applies the checked-in Drizzle migrations, prepares the Sajja tables, and runs the idempotent demo seed. The default development port is `3000`; set `PORT` to use another port.

### Environment variables actually read

| Variable | Required | Used for |
|---|---:|---|
| `DATABASE_URL` | Yes | Managed MySQL connection used by Drizzle/mysql2. |
| `PORT` | No | HTTP port; defaults to `3000`. |
| `NODE_ENV` | No | Development Vite middleware versus production static serving. |
| `DEMO_MODE` | No | Controls whether reset/invite demo links are returned; signup defaults the workspace flag to demo unless this is `false`. |
| `MANUS_PROJECT_ID` | No | Platform app identifier in the shared starter layer. |
| `MANUS_JWT_SECRET` | No | Shared platform auth helper value; Sajja custom sessions use the database and `sj_session`. |
| `MANUS_OAUTH_API_URL` | No | Platform OAuth helper value. |
| `OWNER_OPEN_ID` | No | Legacy platform-user helper value. |
| `MANUS_API_URL`, `MANUS_API_KEY` | No | Shared platform API helper values. |

The variables named in the master requirements as `SESSION_SECRET`, `APP_URL`, `JOB_CONCURRENCY`, and `AI_PROVIDER` are not read by the current Sajja implementation.

## Scripts

| Command | Current behavior |
|---|---|
| `pnpm dev` | Starts the Express server with Vite development middleware. |
| `pnpm build` | Builds the Vite client and bundles `server/_core/index.ts` to `dist`. |
| `pnpm start` | Serves the production bundle. |
| `pnpm check` | Runs `tsc --noEmit`. Current evidence: passes. |
| `pnpm test` | Runs Vitest. Current evidence: 3 files and 12 tests pass. |
| `pnpm db:migrate` | Applies checked-in Drizzle migrations. |
| `pnpm db:push` | Generates and applies Drizzle changes; use cautiously for schema work. |
| `pnpm dev:static` / `pnpm build:static` | Runs/builds Vite without the Express server. |
| `pnpm format` | Formats the repository with Prettier. |

`pnpm audit:api` exercises 28 auth/session/tenant/role/field/bulk-undo smoke assertions; all passed in the stable run. `pnpm audit:ui` captures populated main routes with axe and horizontal overflow checks at seven widths in both themes. This is not an all-state/manual/expert acceptance pass. See docs/evidence/ and docs/ACCEPTANCE.md. `pnpm check:credits` checks the declared static source/bundle scope, not every route or video frame.

## Architecture and data flow

`server/_core/index.ts` creates Express, requires `DATABASE_URL`, runs Drizzle migrations, calls `prepareSajjaDatabase()`, mounts the Sajja REST router at `/api/v1`, mounts the platform tRPC router at `/api/trpc`, and serves Vite in development or static assets in production. The Sajja client calls `/api/v1` through `client/src/lib/api.ts` with `credentials: include` and `X-Requested-With` on requests.

Sajja custom auth and domain code live in `server/sajja/api.ts` and `server/sajja/domain.ts`. `drizzle/sajja-schema.ts` defines the Sajja MySQL tables; migrations are under `drizzle/`. `client/src/pages/` contains public, catalog, dashboard, and tools views; `client/src/components/` contains the shell and shared UI; `client/src/styles/tokens.css` is the visual token source. The legacy platform tables and tRPC helpers remain in the starter layer and are separate from Sajja custom email/password identity.

## Status definitions

- **Readiness score:** the current domain scorer returns 0–100 from eight weighted checks: identity 15, title 15, description 10, category 10, attributes 15, offer 15, images 10, declarations 10. Passes receive full weight, warnings half weight, and fail/blocking checks zero.
- **Agent-ready:** score `>= 85` and no blocking check.
- **Blocking issue:** currently missing/invalid offer or availability, or missing image; packaged-food products also block when required declaration fields are incomplete.
- **Suggestion:** a text-derived proposed field value with source, confidence, and evidence. Origin and declaration fields are not extracted by the current domain function.
- **Fix:** a recorded product change with before/after values, source, approval/status, and optional bulk batch. The current UI writes product values directly; it does not implement the complete Draft → Approved → Exported → Synced → Verified lifecycle.
- **Feed:** a persisted generated payload in one of the UI profiles (`google_merchant`, `openai_product_feed`, `product_json_ld`, `shopify_csv`, or `woocommerce_csv`). Blocking products are excluded and listed as errors; publisher-spec compliance is not guaranteed.
- **Agent test:** a persisted, clearly simulated ranking run. It does not call ChatGPT, Google, Perplexity, Copilot, or any other live assistant.
- **Demo plan:** the UI displays `Demo plan, no billing`. Sajja does not take payments or process checkout.

## Demo accounts

All seeded accounts use password `Demo@12345`:

| Email | Role | Workspace/scope |
|---|---|---|
| `owner@nandi.demo` | Owner | Nandi Commerce Studio; both stores |
| `editor@nandi.demo` | Catalog editor | Nandi Commerce Studio; both stores |
| `compliance@nandi.demo` | Compliance reviewer | Nandi Commerce Studio; both stores |
| `viewer@nandi.demo` | Viewer | Nandi Commerce Studio; both stores |
| `owner@hampi.demo` | Owner | Hampi Handloom workspace |
| `admin@sajja.demo` | Platform admin | Seeded organizations; platform bypass role |

## Attribution and contact

The exact source header is used in Sajja source files:

```text
Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
```

The `Credit` component exposes `Design & developed by mydesignnexus — https://www.mydesignnexus.in/` and `WhatsApp Contact: +91 8861 241984` on public/auth/workspace surfaces. The interactive landing walkthrough includes a `mydesignnexus` watermark. There is no rendered video whose every frame can be watermarked, and therefore no film re-render workflow to document yet.

## Documentation map

- [DESIGN.md](DESIGN.md): implemented Shelf Ready tokens, typography, motion, imagery, and explicit gaps.
- [docs/SCREEN_INVENTORY.md](docs/SCREEN_INVENTORY.md): route/view inventory and exercised versus unexercised states.
- [docs/FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md): endpoint/table/role/test evidence and missing coverage.
- [docs/SKILLS_USED.md](docs/SKILLS_USED.md): local clone and requested skill-path evidence; account-wide installation status.
- [docs/DESIGN_CONFORMANCE.md](docs/DESIGN_CONFORMANCE.md): conformance evidence and unresolved design requirements.
- `docs/REQUIREMENTS.md`: master requested scope; it is not a claim that every item is implemented.

## Measured delivery scope

The main JavaScript chunk is approximately 155 KB gzip; the chart chunk is approximately 112 KB gzip. Their combined transfer can exceed the 250 KB app-first-load budget, so performance acceptance is not claimed. LCP/INP/CLS, Lighthouse, 2,000-row grid FPS, and 500-cell latency remain unmeasured.
