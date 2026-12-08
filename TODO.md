<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Sajja outcome tracker

Original acceptance clauses below remain open where their complete condition has not been demonstrated. Detailed implemented/partial/missing results are in docs/ACCEPTANCE.md. This preserves the user requirements rather than silently reducing scope.

- [x] Managed React/Express/MySQL project initialized; substantive public and workspace UI implemented.
- [x] Six seeded bcrypt demo identities and persistent catalog model implemented.
- [x] TypeScript checks, production build and 12 initial tests passed at 06:19 UTC (rerun after integration).
- [ ] Full original functional requirements and data quantities (partial).
- [ ] Clean seven-viewport/two-theme all-state expert and accessibility audits.
- [ ] Exhaustive feature/control/role/persistence audits.
- [ ] Narrated product film and all Section 13 deliverables.
- [ ] Acceptance gates and deployed-app verification.

## Current requested addition

- [x] Add the delivered 130-second recorded demo directly after the landing-page hero in the “See Sajja in action” section; use managed media storage, a poster-led accessible player, no autoplay, English captions, chapter seeking and transcript, with a smaller mobile source. Preserve current-demo disclosures and hold publication.

## Preserved original criteria

# MASTER PROMPT: Build "Sajja", a production-ready catalog optimizer that makes online stores ready for AI shopping agents

You are the full engineering, product, design, motion, video and QA team. Read this whole prompt before writing code. Then plan, build and test; **apply the mydesignnexus credit, watermark and WhatsApp contact everywhere (Section 14)**; **audit the UI screen by screen (Section 15) and every feature against the backend and database (Section 16)**; **produce the narrated product film in the exact format of Section 13 and place it right after the landing introduction**; fix, and repeat until every item in the Final Acceptance Checklist (Section 20) passes. This is production code: no placeholder screens, dead buttons, "coming soon", lorem ipsum, TODOs, hard-coded demo arrays in the UI or leftover mocks.

**Product:** Sajja (ಸಜ್ಜ / सज्ज, "ready"). Keep the name in one constant (`APP_NAME`).

**Pitch:** AI shopping assistants (ChatGPT shopping, Google's AI Mode and Gemini, Perplexity, Copilot) choose products from structured data, and messy catalogs get skipped: vague titles, no colour or size, no GTIN, wrong category, no country of origin. Sajja imports a Shopify or WooCommerce catalog, scores each product's readiness for AI agents, extracts missing attributes from text and images, fixes everything in a bulk-edit grid with before-and-after previews, checks India's mandatory online declarations, generates feeds for every assistant, and tests whether simulated shopping agents now pick the product.

**Credits and contact:** Design & developed by mydesignnexus (https://www.mydesignnexus.in/); contact on WhatsApp +91 8861 241984. Section 14 says exactly where these must appear.

---

## 0. How to work

1. Read Sections 1 to 21 fully. Do Section 2 (skills), Section 6 (design system) and Section 14 (credits) before any feature code.
2. Write `docs/PLAN.md` mapping each phase in Section 18 to tasks; tick them off as you go.
3. Build in the Section 18 order. After each phase, run the app, click through it, run the design conformance check (Section 6.9), the credits check (Section 14) and the quick UI audit (Section 15), fix what is broken, then continue.
4. When feature-complete, run the full UI audit (Section 15) and the feature execution audit (Section 16) until both are clean, then produce the product film (Section 13) on the final interface, pass its sync check, embed it after the introduction, and deliver Section 21.
5. When something is ambiguous, choose what a careful senior engineer would (for any product fact a shopper could rely on, the cautious option: leave it empty and ask), log it in `docs/DECISIONS.md`, and keep going.

---

## 1. Non-negotiable constraints

These win over anything else in this prompt.

1. **Frontend:** React 18+ with TypeScript and Vite, Tailwind CSS driven only by the Section 6 tokens, shadcn/ui (Radix) restyled to the tokens, React Router, TanStack Query and Table (virtualised, editable cells), React Hook Form with Zod, Recharts, lucide-react, **GSAP 3 with `@gsap/react`** (ScrollTrigger, Flip, SplitText, DrawSVG; all free in the standard `gsap` package) for motion and the product film, **React Three Fiber with drei** for 3D, and Lenis on the landing page only.
2. **Backend:** Node.js 20+, Express with TypeScript, REST under `/api/v1`, Zod on every input, pino, node-cron, a database-backed job queue (row locking, retries, concurrency) for imports, scoring, extraction, feeds and agent tests, `papaparse` for CSV, `cheerio` for storefront pages, `sharp` for images, headless Chromium (Playwright) for PDFs and the film, and `ffmpeg` (via `ffmpeg-static`) for video.
3. **Database: use the database that Manus provisions and manages for this web app (Manus's built-in database).** Do not use Supabase. Do not use Firebase, MongoDB Atlas, PlanetScale, Neon, Redis or any other external database or queue service. Never ask the user to create a database account, paste a connection string or connect anything. Use Drizzle ORM with the dialect matching the SQL engine Manus provides, with real migrations and a real seed script. Store files in Manus's built-in file storage.
4. **Works with dummy data from the first minute:** a seeded agency with two stores (about 600 products and 2,000 variants), demo storefronts served by the app, scores, fixes, feeds and agent tests (Section 8), so every screen is meaningful and every button does something real.
5. **Working login:** email-and-password authentication built into this app (Section 10) with seeded demo accounts.
6. **No payments:** no Stripe, Razorpay, payment gateway, checkout, billing or subscriptions; Sajja prepares data for agent checkout but never takes or processes payments. Show usage (SKUs tracked), labelled "Demo plan, no billing".
7. **No API keys required:** catalogs come in through the store's own product CSV exports (Shopify and WooCommerce formats) and by reading product JSON-LD from public storefront pages; fixes go back as import-ready CSV files. Shopify and WooCommerce API connections are **simulated adapters** with a "Simulated" badge, and so are the shopping agents in the test harness (Section 9.7). If Manus's built-in LLM is available it may suggest wording and read product images, always under the Section 9.4 guard; everything works without it.
8. **Honest catalog data:** never invent an attribute, material, size, certification, review, rating, country of origin or legal declaration; unknown stays empty and is flagged for a person. Never change a price without explicit approval.
9. **Production quality:** strict TypeScript, no console errors, responsive from 360 px to 1920 px (the bulk grid is desktop-first, every page works on phones), keyboard accessible, WCAG 2.2 AA, light and dark themes, loading, empty and error states everywhere, 60 fps motion, good Core Web Vitals, and a clean Section 15 audit.
10. **Multi-tenant, one repository:** every agency or store owner is an organisation, every row carries `org_id`, and every query is scoped on the server. npm workspaces `client/`, `server/`, `film/` (Section 13) and `shared/` (schemas, types, category attribute schemas, feed profiles); Express serves client and API from one origin.
11. **Product film:** a narrated 100 to 130 second product video in the exact layout, pacing and audio standard of Section 13, voiced by Manus, with picture and sound checked against each other, stored in the app and embedded on the landing page directly after the introduction.
12. **mydesignnexus credit, watermark and contact:** "Design & developed by mydesignnexus — https://www.mydesignnexus.in/" in all code and on every page, the "mydesignnexus" watermark badge on every frame of every video, and "WhatsApp Contact: +91 8861 241984" on the landing page, public pages and videos (Section 14).

---

## 2. Install and use the design skills (first)

Use the open-source skill library **https://github.com/aiwithrakshi-dev/claude-design-skills**. Each skill is a folder with a `SKILL.md`, at `plugins/<plugin>/skills/<skill>/SKILL.md`.

### 2.1 Install into the Manus Skills library

1. On the Skills page, click **+ Add → Import from GitHub** and paste each skill folder URL: `https://github.com/aiwithrakshi-dev/claude-design-skills/tree/main/plugins/<plugin>/skills/<skill>`
2. If a folder URL is not accepted, clone the repository, zip each skill folder on its own (with `SKILL.md` at the top of the zip), and add it with **+ Add → Upload a Skill**.
3. Review each `SKILL.md` and any scripts before use; never run a script you have not read.
4. Also clone the repo into your sandbox and read each listed `SKILL.md` in full before the phase that uses it.

### 2.2 Skills to install, by phase (paths relative to `plugins/`)

**Design foundations:** `website-dev-ux-product/skills/ux-design-from-scratch`, `ux-color`, `ux-typography`, `ux-layout-spacing-grids`, `ux-iconography` (all in `website-dev-ux-product/skills/`), `website-dev-design-taste/skills/design-taste-frontend`, `website-dev-mengto-collection/skills/no-ai-design-slop` (a quality gate on every screen), `website-dev-mengto-collection/skills/beautiful-shadows`.

**Motion and 3D:** from `website-dev-gsap/skills/`: `gsap-core`, `gsap-react`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-performance`; from `website-dev-mengto-collection/skills/`: `animation-systems`, `cinematic-gsap-lenis-motion-system`, `gsap-scrolltrigger-storytelling`, `masked-reveal`, `3d-feature-objects`, `build-threejs-scroll-worlds`, `optimize-web-animations`; from `website-dev-emil-motion/skills/`: `emil-design-eng`, `animation-performance`, `choreograph`, `remove-animations`.

**Screens and components** (in `website-dev-ux-product/skills/`): `ux-login-signup`, `ux-onboarding`, `ux-dashboard`, `ux-tables`, `ux-cards`, `ux-inputs-and-forms`, `ux-selection-controls`, `ux-buttons`, `ux-navigation`, `ux-menus`, `ux-search`, `ux-modals-and-dialogs`, `ux-tooltips`, `ux-empty-states`, `ux-loaders-and-progress`, `ux-error-recovery`, `ux-notifications-and-toasts`, `ux-activity-feed`, `ux-settings`, `ux-microcopy`, `ux-contact-support`, `ux-landing-page`; plus `website-dev-mengto-collection/skills/product-proof-saas`.

**Audit and verification (used in Sections 15 and 16):** `ux-heuristics-audit`, `ux-accessibility-audit`, `ux-aesthetics-audit`, `ux-mobile-responsiveness-audit`, `ux-microcopy-audit`, `ux-information-architecture-audit`, `ux-dark-patterns-audit`, `ux-design-review` (in `website-dev-ux-product/skills/`); `website-dev-interface-guidelines/skills/web-interface-guidelines`; `improve-ui`, `baseline-ui`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance` (in `website-dev-ui-polish/skills/`); `website-dev-emil-motion/skills/break-ui`; and from `website-dev-mengto-collection/skills/`: `audit-ai-design-slop`, `stitched-full-page-capture` (reliable full-page screenshots), `workflow-score-to-target` (score every screen out of 10 and raise it), `audit-verify-explain-grade-5` (prove every claim with evidence) and `iterate-until-verified` (the final loop).

Skip `ux-checkout-payment`. Record in `docs/SKILLS_USED.md` each skill, how it was installed, and which screens or systems it shaped.

---

## 3. The product

**Problem:** a handloom label in Bengaluru or a spice brand in Sakleshpur sells well on its own site, but when a shopper asks an assistant for "a pure cotton indigo kurta, size M, under ₹1,500", its products never appear: the colour is only in a photo, the size chart is an image, the fabric is buried in a paragraph, and there is no GTIN, category or country of origin.

### 3.1 Key definitions (use these exact meanings everywhere)

- **Category schema:** the required and recommended attributes for a category (for example apparel: colour, size, size system, gender, age group, material, pattern, fit; packaged food: net quantity, ingredients, shelf life, veg or non-veg mark), stored in `shared/categories/` and mapped to the Google product taxonomy.
- **Readiness score (0 to 100):** the weighted share of a product's checks that pass (Section 9.2), shown per product, per category and for the store, with the weights in an info tooltip. **Agent-ready** means a score of at least 85 with no blocking issue.
- **Blocking issue:** a problem that keeps a product out of feeds: no price or availability, no image, a broken link, or a missing India declaration on a packaged product.
- **Suggestion:** a proposed value for a field, with its source (text, image, rule, store data, person) and a confidence. Suggestions under 0.9 confidence, and every legal field, need a person to accept them.
- **Fix:** an accepted change waiting to be written back: Draft, Approved, Exported (CSV or feed) or Synced (simulated), then Verified when a later import shows it live.
- **Feed:** a generated file in a versioned feed profile (Section 9.6). **Agent test:** a shopper query asked to a simulated shopping agent, recording whether and where the product is picked.

### 3.2 Roles and permissions (enforce on the server for every endpoint)

| Permission | Platform admin | Owner | Catalog editor | Compliance reviewer | Viewer |
|---|---|---|---|---|---|
| Admin console, category schemas, feed profiles, watermark | Yes | No | No | No | No |
| Stores, imports, team, settings | No | Yes | Imports only | No | No |
| Edit products, accept suggestions, bulk edits | No | Yes | Yes | View | View |
| Accept India declarations and legal fields | No | Yes | No | Yes | View |
| Approve price changes | No | Yes | No | No | No |
| Generate feeds and CSV exports | No | Yes | Yes | View | View |
| Run agent tests, view reports | No | Yes | Yes | Yes | Yes |
| Reset demo data, delete workspace | No | Yes | No | No | No |

Hide controls a role cannot use, or disable them with a tooltip saying why.

---

## 4. Routes

**Public:** `/` landing (Section 12.1) with the product film right after the introduction (Section 13), `/login`, `/signup`, `/forgot-password`, `/reset-password/:token`, `/invite/:token`, `/r/:token` (shared readiness report), `/demo-stores/*` (Section 8), `/guides` (feature clips), `/privacy`, `/terms`, `/humans.txt`, 404.

**App:** `/app` dashboard, `/app/onboarding`, `/app/stores/:id` with tabs Catalog, Grid (bulk edit), Issues, Declarations, Feeds, Agent tests, Exports and Reports; `/app/products/:id` (detail with before and after), `/app/imports/:id`, `/app/activity`, `/app/design-system`, `/app/about`, and settings (workspace, stores, category mapping, feed profiles, team, data, account).

**Platform admin:** `/admin`, `/admin/categories`, `/admin/feed-profiles`, `/admin/agents` (simulator profiles), `/admin/watermark`, `/admin/organizations`, `/admin/users`, `/admin/system` (health, job runs, queue, simulated outbox).

**App shell:** collapsible sidebar (bottom bar on phones): Dashboard, Stores, Catalog, Grid, Feeds, Agent tests, then Settings; top bar with store switcher, command menu (Ctrl or Cmd + K), SKU meter, notifications, user menu and a dismissible demo banner; the Section 14 credit at the foot of the sidebar.

---

## 5. Core flows that must work end to end

1. **Demo sign-in:** "Try a demo account" chips fill the form and land on the dashboard.
2. **Onboarding:** add a store (name, platform, storefront URL, default country of origin left empty); import a Shopify or WooCommerce product CSV or read the demo storefront; map columns; see the first readiness scores within a minute.
3. **Find what blocks agents:** the dashboard and Issues tab rank problems by how many products and how much revenue potential they affect (from the price × stock in the import, labelled as an estimate).
4. **Extract and suggest:** run extraction on a category; review suggestions with their source and confidence; accept, edit or reject one by one or in bulk.
5. **Bulk edit:** filter the grid, edit cells, fill down, find and replace, normalise sizes, and preview the before and after for titles and descriptions; undo any change.
6. **Declarations:** for packaged goods, complete the mandatory India declarations; only a Compliance reviewer or Owner can accept them.
7. **Feeds and structured data:** generate the Google Merchant Center feed, the OpenAI product feed and product JSON-LD; validate them; download or "sync" (simulated).
8. **Agent tests:** run shopper queries against the simulated agents before and after fixes, and see which products are picked and why.
9. **Write back:** export an import-ready Shopify or WooCommerce CSV containing only changed fields; re-import later to mark fixes Verified.
10. **Reports, invites, password reset and reset demo data** work end to end in demo mode (Section 10, item 4).

---

## 6. Design system (follow it exactly)

The source of truth for every pixel and motion. Write it into `DESIGN.md` before feature code, implement it as tokens (Section 6.9), and build every screen only from these tokens and components. If a skill suggests a change, log it in `docs/DECISIONS.md` and update `DESIGN.md` first.

### 6.1 Theme: "Shelf ready"

A well-kept stockroom: warm paper, crisp labels, indigo-dye blue for action, jade for ready, turmeric for work to do. Product photos carry the colour; the interface stays quiet so a 2,000-row grid never feels noisy. Light is the default; dark is a full theme. No surface gradients, glass, neon, purple, emoji icons or stock photos.

### 6.2 Colour tokens

| Token | Light (default) | Dark | Use |
|---|---|---|---|
| `--paper` | `#FAF7F2` | `#12100E` | App background |
| `--surface` | `#FFFFFF` | `#1B1815` | Panels, cards, grid |
| `--surface-2` | `#F1ECE3` | `#24201C` | Hover, inputs at rest, edited cells |
| `--line` | `#E3DCCF` | `#3A332C` | Hairlines, grid lines |
| `--ink` | `#1C1917` | `#F4EFE8` | Text |
| `--ink-2` | `#6B6157` | `#B5AA9C` | Secondary text |
| `--primary` | `#2B4C8C` | `#8FB0F0` | Primary buttons, links, focus ring, selected rows |
| `--on-primary` | `#FFFFFF` | `#0B1630` | Text on primary |
| `--ready` | `#1F7A55` | `#5CC99A` | Agent-ready, valid, accepted |
| `--todo` | `#B07A00` | `#F2C14E` | Suggestions waiting, warnings |
| `--info` | `#4B5D73` | `#9FB0C6` | Neutral notices, running jobs |
| `--error` | `#B42318` | `#F47067` | Blocking issues, invalid feeds, destructive actions |

Rules: text meets WCAG 2.2 AA and graphics 3:1 in both themes; every status shows a word and an icon; edited-but-unsaved cells use `--surface-2` with a 2 px `--todo` left edge; product photos sit on `--surface` with no tint.

### 6.3 Typography

**Instrument Serif** (400) for the product name, landing display lines and page titles; **Instrument Sans** (400 to 700) for the interface and the film's headlines; **IBM Plex Mono** (400, 500) for SKUs, GTINs, prices in the grid and feed code; **Noto Sans Kannada** and **Noto Sans Devanagari** (400, 600) for product names in those scripts. Only these weights, `font-display: swap`.

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| `display` | 64 / 68 (clamp 40 to 64) | Serif 400 | Landing hero only |
| `h1` | 30 / 36 | Serif 400 | Page titles |
| `h2` | 20 / 28 | Sans 600 | Section titles |
| `h3` | 16 / 24 | Sans 600 | Card titles |
| `body` | 15 / 24 | 400 | Default text |
| `body-sm` | 13 / 20 | 400 | Grid cells, meta |
| `label` | 12 / 16 | 600 | Labels, pills (sentence case) |
| `figure-xl` | 44 / 48 | Sans 700, tabular | Scores and KPIs |

Money "₹1,499", MRP "MRP ₹1,799 incl. of all taxes", scores "86 / 100", SKUs in mono; sentence case.

### 6.4 Space, layout, shape and depth

- Spacing tokens 4, 8, 12, 16, 20, 24, 32, 40, 56, 80. Page padding 24 (16 on phones); 24 between page header and content; 32 between sections; 16 inside cards; 8 between an icon and its label.
- 12-column grid, 24 px gutters (16 on phones), max width 1440 px; the bulk grid is full width with a frozen image, SKU and title column and 36 px rows.
- Product images keep their aspect ratio in fixed 1:1 boxes with `object-fit: contain` on `--surface`.
- Control heights 32, 40 and 48; touch targets at least 44 × 44 on phones. Radius 6 (inputs, cells, pills), 10 (buttons, cards), 16 (dialogs, browser frames). Shadows from `beautiful-shadows`: `shadow-1` (popovers), `shadow-2` (dialogs, browser frames).
- **Tag motif:** a small price tag shape (rounded rectangle with a punched hole): the ReadinessTag, section markers on the landing page and the divider under page titles; no other decorative shapes.

### 6.5 Components and states

Build once in `client/src/components/ui/`: Button (four variants, three sizes), form controls, Tabs, Dialog, Sheet, Popover, Tooltip, Toast, CommandMenu, Skeleton, EmptyState, ErrorState, StatusPill, KPI, ChartCard, DataTable, PageHeader, and **ReadinessTag**, **IssueRow**, **ProductCard**, **BeforeAfter**, **SuggestionChip** (value, source, confidence), **BulkGrid** (editable cells, fill down, find and replace, multi-select, undo and redo, keyboard navigation), **SizeChartEditor**, **DeclarationForm**, **CategoryMapper**, **ImportMapper**, **FeedPreview** (with line-level validation), **AgentTestRow** and **AgentPickList**, **ExportDialog**, **BrowserFrame** (used in the film), **Credit** and **WhatsAppButton** (Section 14). Every interactive component has hover, active, focus-visible (2 px `--primary` ring, 2 px offset), disabled and loading states.

### 6.6 Motion system (GSAP)

Motion feels like tidy hands sorting a shelf: quick, precise, nothing bouncy. Tokens in `client/src/motion/tokens.ts` (the film uses `film/tokens.ts`): durations `xs` 0.1 s, `sm` 0.18 s, `md` 0.3 s, `lg` 0.5 s, `hero` 0.9 to 1.2 s (landing only); eases `power3.out` (enter) and `power2.in` (exit); stagger 0.03 s (max 20 items); entrance offsets 8 to 16 px.

**Primitives** in `client/src/motion/` (scoped `useGSAP`): `<Reveal>`, `<Stagger>`, `usePageTransition`, `useFlipList`, `<DrawLine>`, `useCountTo`.

**Signature moments:**
1. **Score tag:** a ReadinessTag swings in on its string and settles as the number counts up.
2. **Suggestion accepted:** the SuggestionChip flies into its field with Flip and the field flashes `--ready` once.
3. **Fill down:** edited cells light up in a quick top-to-bottom sweep.
4. **Agent pick:** chosen ProductCards rise into the "picked" shelf in order.

**Rules:** animate only `transform`, `opacity` and SVG strokes; nothing in the app over 0.6 s; no animation in the grid while scrolling or typing; `gsap.matchMedia()` makes everything instant under reduced motion; kill ScrollTriggers on route change.

### 6.7 3D system (React Three Fiber)

Only on the landing page, the sign-in and sign-up side panel, and the onboarding finish screen; never in working screens.

- **"The ready shelf":** a softly lit wooden shelf of simple product shapes (boxes, folded cloth, jars), each with a small tag; a thin scanning light sweeps along it and each item it passes gets a jade tag. Scrubbed on the landing page, a slow drift with pointer tilt (up to 6°) on sign-in, settling once at onboarding finish.
- **Build:** instanced primitives, one key light, a contact shadow, token colours; lazy (under 200 KB gzip); `<Canvas dpr={[1, 1.5]} frameloop="demand">`; paused off screen.
- **Fallbacks:** a WebP poster without WebGL, under reduced motion or Save-Data, or with 4 GB of memory or less. LCP never waits for 3D.

### 6.8 Icons and imagery

lucide-react at 1.5 px stroke, 16 or 20 px. Product photos come only from imports; shopping assistants are named in plain text with neutral monogram badges, never their logos.

### 6.9 Enforcement and the living style guide

1. **Single source:** `client/src/styles/tokens.css` holds every variable for both themes; `tailwind.config.ts` **replaces** (not extends) the colour, font size, radius, shadow and spacing scales; the film reads the same tokens through `film/tokens.ts`.
2. **Lint:** `npm run lint:design` fails on colour literals and pixel font sizes outside the token files, on Tailwind arbitrary values, and on `gsap` calls that skip the motion tokens.
3. **Living style guide** at `/app/design-system`: colours with contrast ratios, type in three scripts, spacing, radius, shadows, every component in every state (the BulkGrid with edited, invalid and suggested cells), motion with replay, the 3D scene, the film layouts and the Credit component.
4. **Visual regression:** Playwright screenshots of the style guide, twelve key screens and one frame of each film layout in both themes, locked after the Section 15 audit.
5. **Design conformance check** after every phase, logged in `docs/DESIGN_CONFORMANCE.md`.

---

## 7. Data model (Manus database through Drizzle ORM)

Tables in `server/src/db/schema/`, migrations with drizzle-kit applied on boot. Every tenant table has `id`, indexed `org_id`, `created_at`, `updated_at`; soft delete on stores, products and fixes.

**Identity and tenancy:** `users` (email unique, name, password_hash, platform_role, theme, failed_logins, locked_until), `sessions` (token_hash, expires_at), `organizations` (kind (agency, store owner), name, watermark_on, skus_used), `memberships` (role, store_ids), `invites` and `password_resets` (token_hash, expires_at, used_at).

**Catalog:** `stores` (name, platform (shopify, woocommerce, other), storefront_url, currency, default_policies JSON (shipping, returns), connection (csv, storefront, simulated_api)), `imports` (store_id, source, file_path, column_map JSON, rows, created, updated, errors JSON, status), `products` (store_id, external_id, handle, title, description_html, brand, product_type, tags JSON, category_id, google_category_id, images JSON, status, raw JSON), `variants` (product_id, sku, gtin, mpn, options JSON, price, compare_at_price, mrp, stock, weight), `attributes` (product_id or variant_id, key, value, unit, source (store, text, image, rule, person), confidence, status (suggested, accepted, rejected)), `size_charts` (store_id, category_id, system (IN, UK, US, EU, letter), rows JSON with body measurements in cm), `faqs` (product_id, question, answer, source_fields JSON, status), `declarations` (product_id, maker or importer name and address, country_of_origin, generic_name, net_quantity, unit_sale_price, mrp_incl_taxes, consumer_care, accepted_by, accepted_at).

**Quality and fixes:** `categories` (global: key, name, google_taxonomy_id, schema JSON of required and recommended attributes, packaged boolean), `checks` (product_id, run_id, key, status (pass, warn, fail, blocking), weight, evidence JSON), `scores` (product_id, run_id, score, blocking), `score_runs` (store_id, avg_score, agent_ready_count, created_at), `fixes` (product_id or variant_id, field, before, after, source (suggestion, bulk edit, person), status, approved_by, exported_in, verified_at), `edit_batches` (user_id, description, changes JSON, undone_at).

**Feeds and tests:** `feed_profiles` (global: key (google_merchant, openai_product_feed, product_json_ld, shopify_csv, woocommerce_csv), version, spec_date, mapping JSON, validators JSON), `feed_versions` (store_id, profile_key, profile_version, file_path, items, errors, warnings, created_at), `agents` (key, name, profile JSON, simulated), `agent_queries` (store_id, text, language, filters JSON (price cap, size, colour, material)), `agent_tests` (query_id, agent_key, run_at, picked JSON (product ids with rank and reasons), store_products_picked, simulated), `reports` (store_id, period, pdf_path, share_token_hash, expires_at).

**System:** `integrations` (kind (shopify_api, woocommerce_api, email), status, simulated, settings JSON), `outbox`, `usage_events`, `notifications`, `audit_log`, `jobs`, `job_runs`, `videos` (kind (film, feature_clip), chapter, file paths JSON, captions and chapters paths, poster_path, duration_s, app_version, sync_passed).

**Invariants (unit-tested):** no attribute, declaration or FAQ answer is accepted without a source; legal declarations are accepted only by a Compliance reviewer or Owner; country of origin is never filled by extraction or default; price fields change only with Owner approval; exports contain only approved fixes; a feed is never generated from a product with a blocking issue; every bulk edit can be undone.

---

## 8. Seed data

`npm run seed` is idempotent (demo organisations only), deterministic (`faker.seed(15)`) and dates everything relative to today; Settings → Data → "Reset demo data" re-runs it for one organisation. Everything is fictional; phones are `+91 90000 0XXXX`, emails use `.demo`, and barcodes use GS1 restricted-circulation prefixes (200 to 299) with valid check digits, so they never collide with real products.

**Demo storefronts (`/demo-stores/`):** two small storefronts served by the app with product pages carrying product JSON-LD of mixed quality, for the storefront reader and the agent tests:
- **Hampi Handloom** (Shopify-style, Bengaluru): 420 apparel and home products (kurtas, sarees, dupattas, bedsheets) with 1,600 variants; colour often only in photos, sizes as images, fabric in prose, missing GTINs, inconsistent titles.
- **Malnad Spice Co.** (WooCommerce-style, Sakleshpur): 160 packaged foods (coffee, pepper, cardamom, spice blends) with 400 variants; net quantity in titles only, several missing country of origin, manufacturer address or consumer care details.

**Matching files:** a Shopify product CSV export for Hampi Handloom and a WooCommerce product CSV export for Malnad Spice Co. in `seed/files/`, so the CSV import path is exercised on first run.

**Simulated market:** 8,000 fictional competing products across the same categories, so simulated agents choose among realistic options. Each agent profile weights structured fields differently (one leans on GTIN and category, one on attributes and size, one on descriptions and FAQs), and every pick records its reasons.

**Workspaces:** (1) **Nandi Commerce Studio, Bengaluru (agency)** with both stores, three score runs showing improvement, 300 suggestions waiting, 120 approved fixes (some exported, some verified), feeds in every profile with a few validation errors, 40 agent queries with before-and-after tests, and a monthly report with a share link; (2) **Hampi Handloom (store owner)** with its own copy of that store, to show the single-store experience.

**Demo accounts (password `Demo@12345` for all):**

| Email | Role | Scope |
|---|---|---|
| `owner@nandi.demo` | Owner | Nandi Commerce Studio |
| `editor@nandi.demo` | Catalog editor | Both stores |
| `compliance@nandi.demo` | Compliance reviewer | Both stores |
| `viewer@nandi.demo` | Viewer | Both stores |
| `owner@hampi.demo` | Owner | Hampi Handloom workspace |
| `admin@sajja.demo` | Platform admin | All (admin console) |

With `DEMO_MODE=true` the sign-in page shows "Try a demo account" chips, and a seeded report share link is shown on the reports tab.

---

## 9. Imports, checks, extraction, fixes, feeds and agent tests

Business logic lives in `server/src/domain/` and `shared/` as pure, unit-tested functions; routes only validate, authorise and call them.

### 9.1 Imports

- **CSV:** Shopify and WooCommerce export formats with preset column maps (options, variants and image rows grouped correctly) and a mapper for any other CSV; up to 50 MB with row-level errors.
- **Storefront reader:** follow the product sitemap and read each page's JSON-LD (`Product`, `Offer`) at one request per second, with SSRF protection (no private, loopback or link-local addresses), `robots.txt` respected and a 10-second timeout.
- **Simulated API:** Shopify and WooCommerce "connect" flows that load the demo stores, badged "Simulated".
- Every import is a versioned snapshot; re-imports update by external ID and mark fixes Verified when the live value matches.

### 9.2 Checks and the readiness score

Each check returns pass, warn, fail or blocking with evidence; weights come from the category schema:
- **Identity:** a valid GTIN (check digit verified) or brand plus MPN; unique SKU per variant.
- **Title:** brand, product type and key attributes (colour, material, size or quantity), 30 to 150 characters, no promotional words or all-caps. **Description:** at least 50 words stating the key attributes, no keyword stuffing.
- **Category** mapped to a Sajja category and a Google product taxonomy ID; every **required attribute** for it present and valid.
- **Variants:** options complete; each with price, availability and an image. **Images:** at least three; main at least 800 × 800; alt text.
- **Offer:** price present; compare-at price and MRP not below the selling price; availability consistent with stock. **Policies:** shipping and returns at store level.
- **FAQs:** three to five questions answered only from accepted facts.
- **India declarations (packaged goods, blocking):** the declarations e-commerce listings must display under the Legal Metrology (Packaged Commodities) Rules: name and address of the manufacturer, packer or importer; country of origin; common or generic name; net quantity; MRP inclusive of all taxes; unit sale price where applicable; consumer care details.
- **Structured data:** product page JSON-LD with `Product` and `Offer`, matching the catalog values.

### 9.3 Attribute extraction

- **Text:** per-category dictionaries and patterns, including Indian names mapped to standard values (colours such as rani pink, mustard and peacock blue to colour families; fabrics such as pure cotton, khadi, mulberry silk and linen; patterns such as ikat, block print and kalamkari; quantities such as "250 g" and "1 kg").
- **Images:** dominant colours from the main photo with `sharp` (product region separated from the background), mapped to colour families; if Manus's built-in LLM can read images it may suggest other visible attributes and transcribe size-chart images, always as suggestions.
- **Rules:** gender and age group from collections, size system from values.
- Every suggestion carries its value, source, evidence (text snippet or image crop) and confidence. Country of origin and every legal declaration are never extracted: they are entered or accepted by a person.

### 9.4 Rewriting guard (hard rule, tested)

Titles, descriptions and FAQ answers are rebuilt from category templates (and optionally polished by Manus's built-in LLM) using only accepted facts. The guard rejects any new number, material, origin, certification, "handmade", "organic", GI or health claim, superlative or comparison not present in accepted facts, and never produces reviews or ratings. Every rewrite shows a BeforeAfter view and needs approval.

### 9.5 Sizes

Store size charts in centimetres per category; normalise letter and numeric sizes to them; map between IN, UK, US and EU systems; set size and size system per variant; flag variants without a chart entry.

### 9.6 Feeds and structured data (versioned profiles)

Each profile in `shared/feeds/` holds its field mapping, validators and the date of the specification it follows; the README tells users to check the publisher's current documentation before submitting. Profiles:
- **Google Merchant Center** product data (TSV and XML): `id`, `title`, `description`, `link`, `image_link`, `availability`, `price`, `brand`, `gtin` or `mpn` with `identifier_exists`, `condition`, `google_product_category`, `item_group_id`, and for apparel `color`, `size`, `size_system`, `gender`, `age_group`, `material`, `pattern`.
- **OpenAI product feed** (JSON and CSV) following OpenAI's published product feed specification, with the flag that allows discovery in ChatGPT on and checkout off by default, since Sajja handles no payments.
- **Product JSON-LD** per product (`Product`, `Offer`, `brand`, `gtin`, `color`, `size`, `material`, `countryOfOrigin`) with a copy button and theme install notes; and the **write-back CSVs** (Section 9.8).
Products with a blocking issue are left out and listed; every feed version is stored with its errors and warnings.

### 9.7 Agent test harness

Simulated shopping agents (named in plain text: ChatGPT shopping, Google AI Mode, Perplexity, Copilot; each badged "Simulated") take a shopper query in English, Kannada or Hindi, filter the store's feed and the simulated market by hard constraints (price cap, size in stock, colour family, material), rank by match and data completeness with their own weights, and return the top five with reasons ("size unknown", "no GTIN", "colour only in photo"). Tests run before and after fixes and show the change. **Manual capture:** paste an answer from a real assistant and Sajja matches product names and links to the catalog. Never automate or scrape an assistant's web interface.

### 9.8 Write-back and verification

Export an import-ready Shopify CSV (every original column kept, with original values plus the approved changes, so blank cells never wipe data) or a WooCommerce CSV keyed by ID and SKU, with a dry-run diff of exactly what will change. A later import that shows the new values marks those fixes Verified.

### 9.9 Reports and jobs

Monthly PDF readiness reports (headless Chromium `page.pdf()`) with a share link. Jobs (database queue and node-cron, logged in `job_runs`) for imports, reads, scoring, extraction, feeds, agent tests, reports and clean-up are idempotent and locked. Simulated adapters: Shopify API, WooCommerce API and email into the outbox.

---

## 10. Authentication and security

1. **Passwords:** bcrypt (cost 12) or argon2id; at least 10 characters with a letter and a number; reject common passwords.
2. **Sessions:** random 32-byte token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie `sj_session`, 14 days with sliding renewal; only its SHA-256 hash is stored.
3. **Lockout:** 15 minutes after 5 failed attempts; all sign-ins audit-logged.
4. **Reset and invites:** random, hashed, single-use tokens (reset 30 minutes, invites 7 days), sent to the simulated outbox; with `DEMO_MODE=true` the link is also shown on screen, labelled "Demo mode: this link would be emailed."
5. **Isolation:** `requireOrg` scopes every query; memberships limit users to their stores; report share links are hashed 32-byte tokens, expiring and revocable; tests try cross-workspace and cross-store access and expect 404.
6. **Authorisation** matches Section 3.2; accepted declarations, price approvals, bulk edits and exports are audit-logged with before and after values.
7. **Headers and limits:** strict CSP; `X-Requested-With` on writes; type-sniffed CSV uploads up to 50 MB; formula injection blocked in every CSV export (text cells starting with `=`, `+`, `-` or `@` are escaped); SSRF protection and rate limits on storefront reads; no personal data in logs or URLs.
8. **Privacy:** workspace export and deletion in Settings → Data.

---

## 11. API (`/api/v1`)

REST JSON with shared Zod schemas; errors as `{ error: { code, message, fields? } }`; cursor pagination (max 100); job progress over Server-Sent Events (`GET /jobs/stream`); bulk edits as batched PATCH requests with an undo token.

Resource groups: `auth`, `orgs`, `stores`, `imports` (upload, map, run), `storefront-reads`, `products`, `variants`, `attributes` (suggestions: accept, reject, bulk), `size-charts`, `faqs`, `declarations`, `categories`, `checks`, `scores`, `fixes`, `edit-batches` (undo, redo), `feeds` (build, validate, download, simulated sync), `agent-queries`, `agent-tests`, `manual-captures`, `exports` (dry run, CSV), `reports` (PDF, share links), `integrations`, `team`, `notifications`, `activity`, `videos` (public metadata, captions, chapters, clips), `admin/*`; public `r/:token`.

---

## 12. Screens

Every screen has loading skeletons, an empty state with one clear next action, an error state with retry, and works at 360 px (on phones the grid becomes a card list with the same filters).

- **Dashboard:** store readiness tags, agent-ready count and change, blocking issues, suggestions waiting, last feed and agent test results.
- **Catalog:** ProductCards or a table with ReadinessTags, filters by category, score, issue and status.
- **Product detail:** images, BeforeAfter for title, description and attributes, SuggestionChips with evidence, variants, size chart, FAQs, declarations, structured data preview, checks and history.
- **Grid:** the BulkGrid with frozen columns, saved views, fill down, find and replace, size normalisation, suggestion acceptance in bulk, undo and redo, and a change summary before saving.
- **Issues:** problems ranked by products affected, each with "Fix in grid".
- **Declarations:** packaged products with missing fields, the DeclarationForm and the reviewer's accept action.
- **Feeds:** profiles, FeedPreview with line-level errors, versions, download and simulated sync.
- **Agent tests:** queries, AgentTestRows per agent, the picked shelf with reasons, before and after comparison, manual capture.
- **Exports:** dry-run diff and CSV download. **Reports, settings, team, admin, about and design system:** as in Sections 4, 6.9 and 14.

### 12.1 Landing page (for D2C brands and commerce agencies)

Sections in order:

1. **Introduction (hero):** "Get your products picked by AI shopping agents." with the ready-shelf 3D scene, a one-line explanation, "Try the demo" and "Watch the product film" (smooth-scrolls to the film and focuses its play button).
2. **Product film, immediately after the introduction** (Section 13.8). Nothing may be placed between the hero and this section.
3. The problem in three short statements.
4. The pinned scroll story: import, score, extract, fix in bulk, declare, publish feeds, test with agents.
5. An interactive before and after: one messy demo product transformed field by field (demo data, labelled).
6. What "agent-ready" means, check by check, in plain words.
7. India-ready: the mandatory online declarations, handled with a person's approval.
8. Honest by design: no invented attributes, reviews or origins; simulated agents clearly labelled.
9. For agencies; FAQ; final call to action.
10. Contact us: WhatsApp +91 8861 241984 (Section 14.3).
11. Footer with the mydesignnexus credit and contact (Section 14).

Use SplitText for the hero line once and Lenis for smooth scroll. No invented customer logos, testimonials, statistics or assistant logos.

---

## 13. Product film (professional narrated SaaS video)

Make one polished product film that explains every main feature: narrated, chapter by chapter, with the message on the left and the real app in a browser frame on the right, in the format of mydesignnexus's product videos. **If a reference video (for example `swagata-desk-demo.mp4`) is attached to this task, study it frame by frame and match its layout, pacing and sound; this section describes it.** Produce the film after the Section 15 and 16 audits pass. Everything lives in the `film/` workspace; `npm run film` runs the whole pipeline, sync check included.

### 13.1 Format

| Property | Requirement |
|---|---|
| Size and rate | 1920 × 1080, 30 fps (plus a 1280 × 720 version) |
| Length | 100 to 130 seconds |
| Structure | Introduction, seven feature chapters numbered "02 / 08" to "08 / 08", then a contact outro |
| Chapter length | 11 to 15 seconds, cut on the first word of the chapter's narration |
| Narration | Generated by Manus, about 140 words a minute, about 250 to 300 words in total |
| Sound | Voice over a soft royalty-free music bed, mixed continuously from first frame to the fade-out |
| Persistent elements | Logo and product name top left, chapter counter top right, the "mydesignnexus" badge bottom right on every frame |

### 13.2 Layouts (pixel positions at 1920 × 1080; build them as React scenes in `film/`)

**Introduction (01, about 12 seconds):** `--paper` background with two large soft circles (pale indigo cut off at the top right, pale turmeric at the bottom left). Left column from x 110: logo tile (60 px) and "Sajja" in Instrument Serif 44 px; an uppercase eyebrow pill ("AGENT-READY CATALOGS FOR INDIA"); a 72 px Instrument Sans bold headline, at most four lines ("Get your products picked by AI shopping agents."); a 30 px subline in `--ink-2`; outlined chips ("Shopify · WooCommerce · CSV", "Apparel · Home · Packaged food", "India declarations"). Right: a BrowserFrame (about 860 × 620, radius 16, `shadow-2`, window dots, URL pill "sajja.app/app") showing the dashboard. At about 4 seconds a `--primary` callout card pops in over the frame's lower left corner ("Readiness score for every product" / "Fix 2,000 variants in one grid").

**Feature chapter (02 to 08):** same background without circles. Logo tile (40 px) and name at x 80, y 44; counter pill "03 / 08" top right. Left column x 80 to 620: eyebrow pill; a 52 px Instrument Sans bold headline, at most three lines; three 26 px bullets with 28 px filled `--primary` check circles, each at most two lines; at y 840 a highlight card (525 × 110, white, 2 px `--primary` border, 8 px accent bar inside the left edge, 26 px bold `--primary` title, 20 px subline). Right: a BrowserFrame from x 660, y 132 to x 1840, y 940, URL pill showing the real route, playing the chapter's screen clip.

**Contact outro (about 10 seconds):** full-bleed `--primary` darkened 60 % with two large, slightly lighter circles. Centred: white logo tile (76 px) and "Sajja" in white Instrument Serif 60 px; the two-line tagline (56 px, white, bold); a 26 px line "Shopify · WooCommerce | Apparel · Home · Packaged food | Made for India"; a white pill (about 980 × 78): "WhatsApp Contact: +91 8861 241984 · Start Free Today" in `--primary` Instrument Sans 30 px bold; below it "Design & developed by mydesignnexus — https://www.mydesignnexus.in/" in 24 px bold light indigo.

**Badge:** 192 × 52, radius 8, 24 px from the bottom and right edges, `--primary` darkened 40 %, "mydesignnexus" in white 20 px bold over "mydesignnexus.in" in 14 px, on every frame (semi-transparent white outline on the outro).

### 13.3 Chapters

| # | Eyebrow | Headline | Highlight card | Screen clip (real route) |
|---|---|---|---|---|
| 02 | IMPORT IN MINUTES | Bring in your whole catalog | Shopify, WooCommerce or CSV | Onboarding import and column mapper |
| 03 | READINESS SCORE | See which products agents skip | Every product scored 0 to 100 | Catalog, Issues tab |
| 04 | ATTRIBUTE EXTRACTION | Find the facts hiding in photos and prose | Suggestions with evidence | Product detail, SuggestionChips |
| 05 | BULK-EDIT GRID | Fix 2,000 variants in one place | Undo anything | Grid: fill down, sizes, before and after |
| 06 | INDIA DECLARATIONS | Mandatory details, approved by a person | Never guessed | Declarations tab, reviewer accepts |
| 07 | FEEDS FOR EVERY ASSISTANT | Publish clean feeds and structured data | Validated line by line | Feeds tab, FeedPreview |
| 08 | AGENT TESTS | Check that agents now pick you | Before and after picks | Agent tests, picked shelf |

Write three bullets per chapter from the real features in Sections 3 to 12 (each under 60 characters). Every feature in the feature matrix (Section 16) must appear in a headline, bullet, highlight or narration line; record this in `film/coverage.md`, and fail the build if any row is missing.

### 13.4 Narration (generated by Manus)

- Write `film/script.json`: per chapter, its on-screen text and narration beats, each beat one sentence tied to one on-screen event (the cut, a bullet, a click in the clip, the highlight card).
- The first line: "Welcome to Sajja, the catalog optimizer that gets your products ready for AI shopping agents." Then the value line, two or three sentences per chapter, a credit line ("Designed and developed by MyDesignNexus.") and the close: "Contact us on WhatsApp at plus nine one, eight eight six one, two four one nine eight four, to get started free today."
- Speak only what is on screen, in the order it appears; plain, warm, confident Indian-English; no claims the product cannot back up.
- Generate the speech with **Manus's own voice output (text to speech)**, one WAV per beat at 48 kHz, with correct pronunciation of Sajja ("saj-ja"), Hampi, Malnad, Sakleshpur and product terms such as ikat and kalamkari. Only if Manus voice output is unavailable, use a bundled offline Piper voice; never an API key, never a real person's voice. Note the voice and settings in `film/README.md`.

### 13.5 Timing: audio first, then picture

1. Measure each beat's duration and word timestamps (Manus speech to text, or bundled offline whisper.cpp) into `film/timeline.json`; leave 0.5 to 1.2 seconds between chapters.
2. Build one paused GSAP master timeline from `timeline.json`: the chapter cut lands on its first word; the headline rises in over 0.4 seconds; each bullet fades and slides in (12 px) as its phrase begins; the highlight card appears with the chapter's final clause; the browser frame eases from 0.98 to 1.0 scale over the chapter; cuts between chapters are hard cuts (or a 6-frame crossfade); the intro callout card pops in with its sentence; the outro holds until the audio has faded.
3. Record each chapter's screen clip from the real app and seeded workspace (headed Chromium under Xvfb at 1440 × 934, the frame's aspect ratio, captured with ffmpeg `x11grab` at 30 fps; Playwright `recordVideo` only as a noted fallback), driven by the same timeline so each click lands on the word that names it; frozen clock, cursor dot with click ripples, no demo banner; log each action's time, route and anchor text.

### 13.6 Render and mix

- Render frame by frame: open the film page in headless Chromium at 1920 × 1080, seek the master timeline and each embedded clip (`currentTime`, wait for `seeked`) for every frame at 30 fps, capture, and pipe the frames to ffmpeg.
- Music: a calm royalty-free bed the project owns (generated by Manus if it can make music, otherwise a soft pad synthesised in code), continuous, 10 to 12 dB under the voice while speaking and never louder than the voice.
- Master to −16 to −17 LUFS integrated with true peak at or below −1.5 dBTP; fade the voice and music out over the last 1.5 seconds.

| File | Format |
|---|---|
| `sajja-product-film-1080p.mp4`, `-720p.mp4` | H.264 High, CRF 20, yuv420p, AAC 160 kbps at 48 kHz, `+faststart`; 1080p under 40 MB |
| `sajja-product-film-1080p.webm` | VP9 with Opus |
| `clips/<chapter>.mp4` | Each chapter on its own with a 3-second mini outro (contact pill and credit), for `/guides` |
| `poster.webp`, `captions.en.vtt`, `chapters.vtt`, `transcript.md` | Poster from the intro once the callout card is visible; text from the script and measured timings |

MP4 metadata on every file: `title`, `artist` ("mydesignnexus") and `comment` ("Design & developed by mydesignnexus — https://www.mydesignnexus.in/").

### 13.7 Sync and quality check (must pass before publishing)

1. Transcribe the final mix with word timestamps and compare with `script.json`, the timeline and the recorder log: word error rate under 5 %; chapter cuts within ±200 ms of their first word; bullets and clicks within ±250 ms of their words; highlight cards within ±300 ms; the counter matching the chapter.
2. Sample one frame per second: the badge is present on every sample; OCR finds "+91 8861 241984" and "mydesignnexus.in" on the outro and the right headline on each chapter.
3. Sound: loudness and true peak within target; no clipping; no silence over 1.4 seconds before the final fade; music at least 10 dB under speech.
4. Watch and listen to the whole film with Manus's video understanding and confirm, chapter by chapter, that what is said is what is shown, in the same order, and that text is readable at 720p.
5. Write `film/SYNC_REPORT.md` (one row per beat: expected, actual, offset, status) and `film/QA.md`; fix and re-render until every row passes. Re-run `npm run film` whenever the interface changes.

### 13.8 On the landing page, directly after the introduction

- A section `id="film"` headed "See Sajja in 2 minutes" (duration from the metadata) with a reserved 16:9 frame (max width 1120 px, radius 16, `shadow-2`), the poster and a large tag-shaped play button.
- `<video controls playsinline preload="none">` with WebM then MP4 sources (720p below 768 px), English captions on by default and chapters; loads only when played; never autoplays with sound.
- Chapter chips that seek, "Read the transcript", "Voiceover generated with AI", and a "Questions? Chat on WhatsApp" button (Section 14.3).
- `/guides` shows the chapter clips; each landing feature section links to its clip. Store everything in Manus file storage with metadata in `videos`, served with range requests and immutable caching; `VideoObject` JSON-LD for each video; the hero, never the film, is the LCP element.

---

## 14. mydesignnexus credit, watermark and contact (in all code, every page and every video)

Sajja is designed and developed by mydesignnexus. Add the credit, the "mydesignnexus" watermark and the WhatsApp contact in Phase 2, before feature code, so every file, screen and video starts with them.

### 14.1 One source of truth

`shared/credits.ts` holds the only copy of the wording and the contact; every other place imports it or is generated from it:

```ts
export const CREDIT = {
  name: 'mydesignnexus',
  url: 'https://www.mydesignnexus.in/',
  line: 'Design & developed by mydesignnexus — https://www.mydesignnexus.in/',
  watermark: 'mydesignnexus',
  watermarkSub: 'mydesignnexus.in',
  contact: {
    label: 'WhatsApp Contact',
    whatsapp: '+91 8861 241984',
    link: 'https://wa.me/918861241984?text=Hi%2C%20I%20would%20like%20to%20know%20more%20about%20Sajja',
  },
} as const;
```

### 14.2 Watermark in all code

**Header in every hand-written source file** (`.ts`, `.tsx`, `.js`, `.css`, `.html`, migrations, scripts, Markdown), as its first lines, in that language's comment syntax:

```ts
/*!
 * Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */
```

Use `/*!` so minifiers keep it, `<!-- … -->` in HTML and emails, `--` in SQL and `#` in shell and YAML; add it to file generators too. Then:

1. **Built bundles:** a Vite and Rollup `banner` on every JS and CSS chunk, with esbuild `legalComments` set to keep it.
2. **Package and project files:** `"author": "mydesignnexus (https://www.mydesignnexus.in/)"` in every `package.json`; a Credits section in `README.md`; a `NOTICE` file; `/humans.txt`; `<meta name="author" content="mydesignnexus">` and `<link rel="author" href="/humans.txt">` on every page; an `X-Built-By: mydesignnexus` header on API responses; one `console.info` line at start-up with the credit.
3. **Guard:** `npm run check:credits` fails the build if any source file lacks the header, any bundle lacks the banner, any route lacks the visible credit or contact (checked by Playwright), any film frame sample lacks the badge, or the wording or number anywhere differs from `shared/credits.ts`. It runs in every build and in the Section 15 audit.

### 14.3 Visible credit, watermark and contact

| Where | What |
|---|---|
| Landing, sign-in, sign-up, password pages, shared reports, demo stores, `/guides`, privacy, terms, 404 | Footer line "Design & developed by mydesignnexus — https://www.mydesignnexus.in/" (the URL is a link that opens in a new tab with `rel="noopener"`) and "WhatsApp Contact: +91 8861 241984" |
| App shell | The credit at the foot of the sidebar (a tooltip icon when collapsed) and in the phone "More" sheet; credits, contact and version on `/app/about` |
| Every video (product film and chapter clips) | The "mydesignnexus" badge from first frame to last (Section 13.2) and the contact outro or mini outro with the WhatsApp pill and the credit line |
| PDF reports, emails, feeds and exports | The credit line in PDF and email footers; a `CREDITS.txt` in every zip; never inside feed or CSV data, which must stay clean for import |
| Social share image | Small "mydesignnexus" text on the Open Graph image |
| Contact us | A "Contact us" section on the landing page just before the footer, with the number shown as text, a WhatsApp button (`CREDIT.contact.link`, click-to-chat with the message pre-filled, no API or tracking) and a `tel:+918861241984` link; a 56 px floating WhatsApp button on public pages that never covers video controls, page content or the phone bottom bar; the same contact in the help menu |

### 14.4 Rules

- The credit and contact use `body-sm` in `--ink-2` with at least 4.5:1 contrast in both themes, are keyboard-focusable, have accessible names ("Chat with mydesignnexus on WhatsApp"), and follow the spacing tokens; the Section 15 audit checks them on every route and viewport.
- Never hide them: no `display: none`, zero opacity, text smaller than 12 px, background-coloured text or covering elements.
- The `Credit` and `WhatsAppButton` components appear in the living style guide in both themes.

---

## 15. Post-build UI audit (after development, before delivery)

When every feature is built, stop and audit the whole interface; nothing ships until this passes. During development, run `npm run audit:ui -- --quick` on changed routes after each phase.

### 15.1 Screen inventory

`docs/SCREEN_INVENTORY.md`: every route, tab, dialog, sheet, menu and toast (shared report, demo stores and `/guides` included) with its states (loading, empty, error, populated, long content, permission-limited), its roles and an ID (S-01 …) used in every finding.

### 15.2 Capture matrix

Capture every inventory item at 360 × 740, 390 × 844, 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080, light and dark, with seeded data (full pages via `stitched-full-page-capture`), plus `break-ui` worst cases: 150-character titles, Kannada and Hindi product names, 2,000 variants in the grid, 40 columns, products with 20 images or none, zero items, counts over 99, slow 4G.

### 15.3 Automated layout checks (`scripts/ui-audit.ts`, Playwright)

It visits every item at every viewport and theme, writes JSON and Markdown results, boxes offending elements in red on the screenshots, and fails on:

1. **Overflow:** page `scrollWidth` wider than the viewport; elements past the viewport or their scroll container; flex or grid children wider than their parent (usually a missing `min-width: 0`); fixed widths that do not fit at 360 px.
2. **Clipping:** text overflowing its box unless deliberately truncated with an ellipsis and a tooltip; line clamps only where designed.
3. **Overlap:** interactive elements, labels or icons whose boxes intersect; sticky headers, the phone bottom bar, toasts or floating buttons covering content or the focused element (WCAG 2.4.11).
4. **Spacing:** every computed margin, padding and gap is a spacing token (Section 6.4); equal siblings have identical gaps; page, header and section gaps match Section 6.4; no content touches a container edge.
5. **Alignment:** header, content and cards share grid edges; row items share a centre line or baseline; icons are optically centred; table numbers are right-aligned; form labels and inputs line up.
6. **Sizing:** buttons 32, 40 or 48 px high; icon-only buttons square; touch targets at least 44 × 44 px on phones and 24 × 24 px on desktop (WCAG 2.5.8); inputs 40 px; loading buttons keep their width.
7. **Typography:** family, size, weight and line height come from the type scale; at most three sizes in one card; body lines 45 to 80 characters; headings use `text-wrap: balance`.
8. **Colour and focus:** every computed colour is a token value; axe-core contrast passes; every focusable element shows the focus ring.
9. **Images and media:** every image, logo, poster and canvas has dimensions or `aspect-ratio` set; aspect ratio matches the file within 2 % unless `object-fit: cover` is intended; no upscaling beyond 1.25 ×; `srcset` and `sizes` on raster images; lazy below the fold, eager with `fetchpriority="high"` for the LCP image; meaningful `alt` or `alt=""`; token spacing between images and their text.
10. **Flex and grid health:** `gap`, not margins, between children; wrapped rows keep their gaps; equal-height cards in a row; grids collapse at the documented breakpoints without orphan cards; no nested scroll areas on phones except tables and the grid's card list.
11. **Stability:** CLS under 0.05 per screen, both on load and when data arrives; skeletons match the final layout's dimensions; no interaction causes a long task over 50 ms.
12. **States:** the loading, empty, error and long-content versions of each inventory item exist and render correctly.
13. **Grid and media:** frozen columns stay aligned while scrolling both ways; edited, invalid and suggested cells are distinguishable without colour alone; product images keep their 1:1 boxes; Kannada and Hindi text shapes correctly (no broken conjuncts); the product film sits directly after the introduction in a reserved 16:9 frame with poster, captions, chapters and controls, and never autoplays with sound.
14. **Credits and contact:** the mydesignnexus credit and the WhatsApp contact are present, linked, readable (4.5:1) and evenly spaced on every route, viewport and theme; the floating WhatsApp button never overlaps content or controls (Section 14).

### 15.4 Component audit (by eye, against Sections 6.4 and 6.5)

- **Buttons:** one primary per view; sentence-case verb labels; 16 px icons with an 8 px gap; destructive actions styled and confirmed; consistent placement (page actions top right, dialog primary bottom right with Cancel to its left, the main phone action sticky above the safe area); disabled buttons explain why.
- **Forms:** labels above fields, helper text below, errors replace helper text with an icon and a fix; 16 px between fields and 32 px between groups; field widths match the expected input.
- **Cards, tables, dialogs:** consistent card padding; 44 px table rows with sticky headers and truncation tooltips; dialogs 480, 640 or 800 px wide with 24 px padding and a scrolling body, never a scrolling footer.
- **Navigation, toasts and empty states:** clear active states, one toast position, and every empty state with an illustration, one sentence and one action.

### 15.5 Expert review and scores

Run the Section 2.2 audit skills on every screen, then score each out of 10 with `workflow-score-to-target` on layout and spacing, alignment, hierarchy, typography, colour, components and states, responsiveness, accessibility, motion and copy. Target: at least 9 on every line.

### 15.6 Manual passes

Keyboard only through every Section 5 flow; a screen reader on sign-in, the dashboard (scores and charts have text equivalents), the BulkGrid (cell position, value and state announced; editing by keyboard), the DeclarationForm and the landing film (captions, chapters and transcript); 200 % zoom and 320 px reflow (WCAG 1.4.10); the text-spacing override (WCAG 1.4.12); and the product detail and shared report on a low-end Android profile (4 × CPU slowdown, slow 4G).

### 15.7 Report and fix loop

Log every finding in `docs/UI_AUDIT_REPORT.md`: ID, screen, viewport, theme, issue, the rule it breaks (a section here or a WCAG criterion), severity (Critical: blocks a task or breaks layout; High: obvious defect or accessibility failure; Medium: off the design system; Low: polish), annotated screenshot, fix and status. Fix every Critical, High and Medium finding; fix or justify each Low. Re-run and re-capture with `iterate-until-verified` until a full run shows zero failures, then lock the visual baselines. Include before-and-after pairs for the 15 biggest fixes and a plain-language summary written with `audit-verify-explain-grade-5`.

---

## 16. Feature execution audit (frontend, backend and database)

After the UI audit, prove that every feature really works end to end.

1. **Feature matrix:** `docs/FEATURE_MATRIX.md` lists every feature, screen control and Section 5 flow with its API endpoints, the tables it reads and writes, the roles allowed, and the automated test that proves it. No row may have an empty cell.
2. **Click-every-control crawler (`scripts/click-audit.ts`):** as each role in a freshly seeded sandbox organisation, it visits every route, opens every tab, menu and dialog, and uses every enabled button, link, toggle, option and row action. It fails on a dead control (no request, navigation or visible change), an unexpected 4xx or 5xx, a console error or unhandled rejection, a spinner over 10 seconds, a form that accepts invalid or rejects valid data, and a disabled control with no reason.
3. **Persistence:** after every create, update and delete, reload the page and see the change, read it back through the API, then restart the server and see it again. This proves the data lives in the Manus database, not in memory or `localStorage`. Reports, downloads and the product film must still open and play after a restart.
4. **No fake data:** remove hard-coded business data, `Math.random` in components and placeholder text from the client; change seed values and confirm every number changes with them.
5. **Roles and isolation:** generated tests call every endpoint as every role and from another organisation, and expect exactly the 200, 403 or 404 that Section 3.2 implies.
6. **Flow runs:** Playwright runs every Section 5 flow on desktop and phone viewports, including both CSV imports, a storefront read, a blocked private-address read, extraction and bulk acceptance, a bulk edit with undo, a declaration accepted by the reviewer and refused for the editor, every feed profile, agent tests before and after, a write-back export re-imported to verify fixes, and a PDF report with its share link; it triggers every scheduled job by hand and checks its effect in the database.
7. **Scores, files and media:** recompute every readiness score from raw checks and compare with the dashboards; validate every generated feed and CSV against its profile and re-import the CSVs into a fresh store to confirm nothing is lost; `ffprobe` the film and every clip (duration, resolution, frame rate, audio, `faststart`); confirm `film/SYNC_REPORT.md` and `film/coverage.md` pass and the stored film version matches the deployed app; confirm the WhatsApp link opens `wa.me/918861241984` with the pre-filled message.
8. **Report:** `docs/FEATURE_AUDIT_REPORT.md` shows every matrix row passing; fix failures and re-run until clean.

---

## 17. Production readiness

- **Tests:** Vitest for both CSV importers, the JSON-LD reader, every check and the score, GTIN check digits, every extractor, size normalisation, the rewriting guard, declaration rules, every feed validator, agent ranking, write-back round trips (no data loss, formula injection escaped), undo and the credits check; Supertest for auth, isolation, share links, SSRF and role limits on declarations and prices; Playwright for Sections 15 and 16, a short film run with the sync check, and visual regression. Results in `docs/TEST_REPORT.md`.
- **Performance budgets:** app JS under 250 KB gzip on first load with the grid lazy; the grid scrolls 2,000 rows at 60 fps and saves a 500-cell bulk edit in under 2 seconds; a 600-product import and score in under 1 minute; 3D under 200 KB and lazy; landing LCP under 2.5 s, INP under 200 ms, CLS under 0.1 with the film section in place; Lighthouse 90+ on the landing page and 95+ Accessibility on app screens.
- **Reliability and code:** error boundaries; request IDs; transactions; idempotent, resumable jobs; validated environment variables (`SESSION_SECRET`, `APP_URL`, `DEMO_MODE`, `JOB_CONCURRENCY`, `AI_PROVIDER`); ESLint, Prettier, `lint:design` and `check:credits` clean; zero TypeScript errors; scripts `audit:ui`, `audit:click` and `film`.
- **Deploy** on Manus hosting with migrations and seed on first deploy; confirm ffmpeg and headless Chromium run in the deployed environment, and show both on `/admin/system`.

---

## 18. Build phases

1. Skills and plan. 2. Design system (tokens, fonts in three scripts, components including the BulkGrid, motion, 3D, style guide, `lint:design`) and the credits module with headers, banner, footer, contact and `check:credits` (Section 14). 3. Data and seed, including the demo storefronts, CSV files and simulated market. 4. Auth, roles and isolation. 5. Imports and the storefront reader. 6. Category schemas, checks and scores. 7. Extraction and suggestions. 8. Product detail, BulkGrid, sizes, FAQs and the rewriting guard. 9. India declarations. 10. Feed profiles and structured data. 11. Agent test harness and manual capture. 12. Write-back exports, verification and reports. 13. Settings, team, admin and jobs. 14. Landing page with the film section, `/guides` and Contact us. 15. Tests, performance and hardening. 16. Post-build UI audit (Section 15) until clean. 17. Feature execution audit (Section 16) until clean. 18. Product film (Section 13): script, Manus voiceover, timing, screen clips, render, sync check, embed after the introduction. 19. Checklist and deliverables.

---

## 19. Do not

Use Supabase or any external database, or ask the user to connect one. Add payments, checkout, subscriptions or third-party analytics. Require any API key. Invent attributes, certifications, origins, reviews, ratings or legal declarations, or let extraction fill country of origin. Change prices without Owner approval. Write into a store except through downloaded exports (or the clearly simulated sync). Present simulated agents as real, or scrape an assistant's web interface. Crawl private addresses or pages `robots.txt` disallows. Use assistants' or platforms' logos. Remove, hide or shorten the mydesignnexus credit, badge or WhatsApp contact. Publish a film that skips a feature, lacks the badge, or whose sound and picture are out of step; autoplay it with sound, or put anything between the hero and the film. Skip or shorten the Section 13, 15 or 16 work. Ship placeholders, dead buttons, hard-coded demo data in components, "coming soon" or lorem ipsum. Use emoji icons, purple gradients, glassmorphism or decorative 01/02/03 markers outside the film's chapter counter.

---

## 20. Final acceptance checklist

Verify on the deployed app, tick in `docs/ACCEPTANCE.md`, and fix any failure before reporting completion.

- [ ] All six demo accounts sign in; a sixth wrong password locks the account for 15 minutes; `owner@hampi.demo` sees only its own workspace.
- [ ] Both seed CSVs import with variants and images grouped correctly; the storefront reader imports a demo store; a private-address URL is refused.
- [ ] Every product has a readiness score that matches a recomputation from its checks; blocking issues keep products out of feeds.
- [ ] Extraction suggests colour, fabric, pattern, size and quantity with evidence, never origin or declarations; bulk acceptance works; the grid edits 2,000 variants smoothly with fill down, find and replace, sizes and undo; rewrites pass the guard with before and after.
- [ ] Only the Compliance reviewer or Owner can accept declarations; only the Owner can approve price changes.
- [ ] Every feed profile builds and validates; agent tests show more picks after fixes, each with reasons, all badged Simulated.
- [ ] Write-back CSVs re-import into a fresh store with no data lost and mark fixes Verified; a PDF report and share link work.
- [ ] **Product film:** 100 to 130 seconds in the Section 13 layouts; Manus voiceover in sync (`film/SYNC_REPORT.md` all passing, every feature in `film/coverage.md`); sound within limits; the badge on every frame; directly after the landing introduction with poster, captions, chapters and transcript; clips on `/guides`; no sound autoplay or layout shift.
- [ ] **Credits and contact:** `check:credits` passes; the credit line shows on every public page and in the app shell; Contact us, the footer and the floating button show +91 8861 241984 and open WhatsApp pre-filled; PDFs, emails and zips carry the credit while feeds and CSVs stay clean.
- [ ] `docs/UI_AUDIT_REPORT.md`: the layout checks pass at all seven viewports in both themes, every screen scores at least 9 on every line, and no Critical, High or Medium finding is open.
- [ ] `docs/FEATURE_AUDIT_REPORT.md`: every feature matrix row passes, the crawler finds no dead controls or errors, and data survives a server restart.
- [ ] `lint:design`, the style guide and visual regression pass; reduced motion is respected; 3D only on the three allowed screens with fallbacks; performance targets met; all tests pass; zero serious or critical axe violations.
- [ ] The repository contains no Supabase, payment, analytics or third-party database code or dependency.

---

## 21. Deliverables

Report back with: (1) the live URL and demo accounts; (2) the product film files, links to `/#film` and `/guides`, and `film/coverage.md`, `SYNC_REPORT.md` and `QA.md`; (3) screenshots of the landing hero, film and Contact us sections, and every main app screen; (4) one generated file per feed profile and a sample report; (5) `README.md` (setup, environment, scripts, architecture, Section 3.1 definitions, Section 9.4 rules, checking feed profiles against current publisher specifications, connecting real store APIs and agents later, re-rendering the film); (6) `DESIGN.md` and every `docs/` file named above; (7) anything not completed, why, and the exact next step, or a statement that nothing is outstanding.
