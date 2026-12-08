<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Screen inventory

This is a source-based inventory of routes and controls. It is **not** a claim that a full manual screen audit passed. The saved UI audit evidence (`docs/evidence/ui-quick.log`) records a Playwright request failing with `ECONNREFUSED` because port 3000 was not listening.

## Coverage labels

- **Implemented:** route/component exists and its primary data path is present in source/API.
- **Partial:** some controls or backend behavior exist, but the requested end-to-end scope is incomplete.
- **Not implemented:** the route or target workflow is absent.
- **Not exercised:** source exists, but this documentation pass has no successful manual/Playwright run to prove the rendered state.

Loading/error/empty states are implemented in most data screens through `Loading`, `ErrorState`, `Empty`, and query retries. Their visual quality and every viewport/theme combination remain unverified.

## Public and authentication routes

| Route | Source/view | Controls and states | Status/evidence |
|---|---|---|---|
| `/` | `Landing.tsx` `Landing` | Demo CTA, sign-in, anchor navigation, mobile nav toggle, seven-step interactive walkthrough, play/pause, chapter buttons, before/after toggle, FAQ disclosure, WhatsApp CTA, theme-aware public layout | **Implemented, not exercised.** Uses live `/api/v1/public/demo` data when available; walkthrough is not a rendered product film. |
| `/login` | `Auth.tsx` | Email/password, show/hide password, demo-account chips, submit/loading/error, forgot-password link, signup link | **Implemented, not exercised.** Seeded demo accounts are source-backed. |
| `/signup` | `Auth.tsx` with `type=signup` | Name/email/password, validation response, submit/loading/error, sign-in link | **Implemented, not exercised.** Creates an owner workspace; no onboarding completion beyond the created workspace. |
| `/forgot-password` | `Auth.tsx` with `type=forgot` | Email submit, success message, demo reset link when enabled, return-to-login | **Implemented, not exercised.** Writes the simulated outbox; no real email provider. |
| `/reset-password/:token` | `Auth.tsx` with `type=reset` | New password, submit/loading/error, success message | **Implemented, not exercised.** API verifies hashed, single-use, expiring token. |
| `/guides` | `PublicPage` | Seven guide cards linking to `/#film` | **Implemented, not exercised.** Cards point to the interactive walkthrough. |
| `/privacy`, `/terms` | `PublicPage` | Static explanatory copy, links, credit/WhatsApp | **Implemented, not exercised.** |
| `/humans.txt` | `client/public/humans.txt` | Static asset | **Asset present; no React route.** |
| `/invite/:token`, `/r/:token`, `/demo-stores/*` | Requirements/planned surfaces; server only has `GET /demo-stores/:slug` | Invite acceptance, shared report, and full storefront navigation are not present as client routes. | **Not implemented as requested.** The server demo-store response is a minimal HTML page with Product JSON-LD for a slug. |
| `*` | `PublicPage type="404"` | Back-to-Sajja link | **Implemented, not exercised.** `NotFound.tsx` is not the active wildcard view. |

## Workspace shell and common controls

`/app/*` and `/admin/*` render `Workspace` in `App.tsx`, which checks `/auth/me`, mounts `AppShell`, and maps the second path segment to a page. The shell provides:

- Sidebar links: Dashboard, Stores, Catalog, Bulk-edit grid, Feeds, Agent tests, Activity, Settings; platform admin link appears for `platform_admin`.
- Store selector (`All stores` plus API-returned stores), SKU count, `Demo plan, no billing`, theme toggle, command menu (`Ctrl/Cmd-K`), notifications modal, account modal, sign-out, dismissible demo banner, and mobile bottom navigation.
- Command-menu entries also point to Declarations, Onboarding/import, and Reports. These are working tools views, but the command menu itself is not a full route registry.
- Credit and contact render through `Credit`/`WhatsApp`; the shell labels adapters and shopping agents as simulated.

The shell is implemented in source but has no successful manual audit evidence in this task.

## Workspace screens

| Route/view | Main controls | Supported states | Status/evidence |
|---|---|---|---|
| `/app` | KPI links, report/import CTAs, readiness chart, issue links, store cards, activity link, next-step suggestion link | Query loading/error; populated dashboard; seeded activity/issues; empty data is possible | **Implemented, partial.** Dashboard trend currently contains one generated date and improvement is `0`; not a historical score-run chart. Not exercised. |
| `/app/stores` and `/app/stores/:id` | Store cards, add-store/onboarding link, store selector | Loading/error; store cards; simulated CSV/API notice | **Implemented, partial.** `/app/stores/:id` is mapped to catalog with the selected store, not a separate store-detail screen. Not exercised. |
| `/app/catalog` | Search, category/status filters, table/card toggle, pagination, product links, export/import CTAs, selection | Loading/error/empty; table and card modes; seeded products | **Implemented, partial.** `status=suggestions` is sent to the API but the API only filters product status/blocking, not suggestion existence. Not exercised. |
| `/app/grid` | Search/filter, select-all/row selection, editable material/colour/size cells, Fill down modal, save-on-blur/Enter, Escape, Undo | Role-disabled editing, loading/error/empty, selected/edited cells, toast success/error | **Implemented, partial.** Backend bulk/undo exists. Find/replace, redo, before/after preview, size normalization, full keyboard navigation, and a verified virtualized grid are absent. Not exercised. |
| `/app/products/:id` | Extract attributes, Edit facts modal, field selection, save/cancel, suggestion accept/reject, check list, declarations link for packaged food | Loading/error, no suggestions empty state, role-based controls, blocking/ready/review tags | **Implemented, partial.** Detail has facts/checks/suggestions but no dedicated BeforeAfter or rewrite guard. Not exercised. |
| `/app/issues` | Issue list, severity/status, “Fix in grid” links | Loading/error; issue rows from dashboard | **Implemented, partial.** Only offer, image, and attributes issue definitions are returned; no full issue taxonomy. Not exercised. |
| `/app/onboarding` | Three-step store form, platform/url, CSV file picker, create/import, continue/open catalog | Role-disabled actions, validation/error/toast, step indicator, success state | **Implemented, partial.** CSV import is supported; storefront reader/column mapper/JSON-LD import is not. Not exercised. |
| `/app/declarations` | Packaged-food table, edit product modal, declaration modal with seven required fields, accept/cancel | Loading/error/empty, origin not supplied, progress count, role-disabled acceptance | **Implemented, partial.** Backend requires all seven fields for packaged food and owner/compliance role. Not exercised. |
| `/app/feeds` | Five profile cards, generate, feed history, preview modal, download, simulated sync | Loading/error/empty, generating/syncing, warnings/errors, role-disabled action | **Implemented, partial.** Payload generation/download exists; publisher validation is only a warning and sync changes a local status. Not exercised. |
| `/app/agent-tests` | Query textarea, agent profile select, run test, history cards/picks | Loading/error/empty, running state, `Simulated` badge, no-live-assistant notice | **Implemented, partial.** Ranking uses the local product set; no real assistant or full before/after visual comparison. Not exercised. |
| `/app/exports` | Shopify/WooCommerce CSV cards, download links, platform review notice | Loading/error/empty, role-disabled download, download-only disclaimer | **Implemented, partial.** The endpoint exports current product/variant rows; it does not yet restrict output to approved fixes as the target spec requires. Not exercised. |
| `/app/reports` | Generate report, report history, download HTML | Loading/error/empty, generating state, owner/editor action guard | **Implemented, partial.** HTML only; API explicitly returns `pdfAvailable: false`. Not exercised. |
| `/app/activity` | Activity list | Loading/error/empty | **Implemented, not exercised.** |
| `/app/settings` | Light/dark/system radios, email notification checkbox, explicit save, logout | Loading/error, owner-only save, disabled role note | **Implemented, partial.** Only settings JSON is persisted; no workspace/stores/category/feed/data/account sub-settings UI. Not exercised. |
| `/app/team` | Invite email/role, invite button, members table | Loading/error/empty, owner-only invite, role note | **Implemented, partial.** Invite is stored in the simulated outbox; invite acceptance route is absent. Not exercised. |
| `/app/design-system` | Token swatches, component states, typography specimens, motion principles | Static specimen | **Implemented as a small specimen, not a full living style guide.** No contrast report, replayable motion catalog, 3D scene, film layouts, or visual baseline. Not exercised. |
| `/app/about` | About/credit/simulation explanation | Static content, credit/contact | **Implemented, not exercised.** |
| `/admin/*` | Admin console summary in `Tools.tsx` | Platform-admin-aware shell entry | **Partial.** The UI is an informational admin view; requested category/feed/agent/watermark/org/user/system admin endpoints and controls are not implemented. Not exercised. |

## Dialogs and transient surfaces

| Surface | Trigger | Current behavior |
|---|---|---|
| Command menu | `Ctrl/Cmd-K` or top-bar Search button | Filters a small list of page links; Escape closes. Implemented, not exercised. |
| Workspace/account modal | Avatar | Account details, settings/about links, credit, sign-out. Implemented, not exercised. |
| Notifications modal | Bell | Static copy and Activity link; no notification query. Implemented, partial, not exercised. |
| Product edit modal | Product detail “Edit facts” | Field select, textarea, save/cancel; owner sees price option. Implemented, not exercised. |
| Bulk edit modal | Grid “Fill down” or selected “Edit selected” | Field/value form, role guard, save batch/cancel; undo appears after save. Implemented, not exercised. |
| Declaration modal | Declaration “Review declaration” | Seven required text inputs, accept/cancel, role guard. Implemented, not exercised. |
| Product edit in declarations | Declaration “Edit product” | Five non-price fields, save/cancel. Implemented, not exercised. |
| Feed preview modal | Feed history Preview | Fetches and displays exact downloaded payload. Implemented, not exercised. |

No full manual screen audit passed. The labels above describe source support and evidence boundaries, not acceptance approval.
