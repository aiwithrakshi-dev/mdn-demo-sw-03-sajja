<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Sajja implementation plan

Software for Indian D2C brands and commerce agencies. Follow the supplied Shelf ready design: warm paper, crisp labels, indigo action, jade readiness and turmeric review states. Instrument Serif titles, Instrument Sans interface and IBM Plex Mono data. A punched price-tag mark is the signature motif. Quiet, precise motion, no gradients or decorative stock photos, and responsive desktop workspace/mobile navigation.

## Architecture
React/TypeScript/Vite client with reusable UI, React Router, TanStack Query and server-sourced data. Express REST at /api/v1. Managed MySQL through Drizzle; no external database, queue, analytics or payment provider. Custom email/password sessions, tenant and role scoping. Shared credits and business types. Database-backed catalog, suggestions, fixes, feed versions, tests and activity.

## Build order
1. Review requested design skills and establish tokens, credits and documentation.
2. Seed two fictional catalogs and six demo accounts in the managed database.
3. Implement auth and scoped REST API, imports, scoring and evidence-based suggestions.
4. Build landing, sign-in, dashboard, stores/catalog, product detail and editable grid.
5. Add declarations, feeds, simulated agent tests, export, reports and settings.
6. Add final-interface product film and guides after validation, if the media pipeline is available.
7. Run type/build/domain tests and UI/feature checks, document exact outstanding requirements rather than falsely claiming all acceptance items pass.

## Structure
client/src/pages: public and workspace screens. client/src/components: shell and UI. client/src/styles: tokens. server/sajja: REST, seed and domain functions. drizzle: managed database schema/migrations. shared: credits/types. docs: decisions, progress and verification evidence. film: narrated film source and deliverables.

## Product honesty
Unknown origin and legal declarations remain blank until a person supplies them. Price changes require owner approval. Agents and adapters are simulated and labelled. No payments; usage reads Demo plan, no billing. Persistent records come from the database, not client demo arrays.
