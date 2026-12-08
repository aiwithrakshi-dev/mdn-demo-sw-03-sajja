<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Design conformance record

This is an evidence log, not a full pass report. The target is the Shelf Ready system described in `docs/REQUIREMENTS.md`; the current repository implements a meaningful subset. No full manual screen audit passed: `docs/evidence/ui-quick.log` records a Playwright login attempt failing with `ECONNREFUSED` on port 3000.

## Status vocabulary

- **Pass (source evidence):** the requested mechanism is present in source.
- **Partial:** some source evidence exists, but the acceptance target is broader or unverified.
- **Not implemented:** no current source mechanism was found.
- **Not exercised:** source exists, but no successful browser run proves rendered behavior.

## Evidence matrix

| Requirement | Evidence inspected | Status | Exact limitation / next verification |
|---|---|---|---|
| Exact source credit headers | `README.md`, `DESIGN.md`, client/server/shared Sajja files begin with `Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/` or the exact equivalent comment. | Pass (source evidence) | Run a repository-wide header check before release; no `check:credits` script exists. |
| Shared app name and credit | `shared/credits.ts` exports `APP_NAME = 'Sajja'` and exact credit/contact constants; `Brand`, `Credit`, and `WhatsApp` consume them. | Partial | Public/auth/workspace surfaces use the components; not every planned route/video surface exists. |
| Shelf Ready light/dark colours | `client/src/styles/tokens.css` has the requested paper/surface/line/ink/primary/ready/todo/info/error values for both themes and tints. | Pass (source evidence) | No full contrast matrix or two-theme screenshot run. |
| Single token source | `tokens.css` is imported by `index.css` and mapped into Tailwind aliases. | Partial | No `lint:design` script; literal colours remain in starter/404 CSS and inline/CSS values. |
| Typography | `--serif`, `--sans`, and `--mono` declare Instrument Serif, Instrument Sans, IBM Plex Mono plus script fallbacks; type sizes are tokenized. | Partial | No local font files or `@font-face` declarations were found; Kannada/Devanagari rendering is unverified. |
| Shape, spacing, tag motif | Spacing/radius/shadow variables, `ScoreTag` with punched-hole element, borders, cards, and responsive shell styles are present. | Partial | No automated spacing/literal lint or full viewport audit. |
| Status semantics | `Status` includes icon/dot and word; ready/todo/error/info states are used in dashboard/catalog/tools. | Pass (source evidence) | Role/state combinations are not browser-exercised. |
| Focus and dialog semantics | Global focus-visible outline; Radix Dialog in `Modal`; form labels and table captions exist in main tools. | Partial | No axe run or keyboard traversal evidence; generated UI primitives and all routes are not audited. |
| Loading/empty/error | `Loading`, `Empty`, `ErrorState`, query retry paths, and role-disabled messages are present across data views. | Pass (source evidence) | Empty/error visuals are not manually verified at target viewports/themes. |
| Actual GSAP usage | `Landing.tsx` imports GSAP and `@gsap/react`, registers `useGSAP`, uses `gsap.matchMedia`, and animates hero copy/art. | Pass (source evidence) | Only two landing entrances are implemented; no verified motion audit. |
| Motion tokens/primitives | Requirement calls for `client/src/motion/tokens.ts` and reusable Reveal/Stagger/Flip/etc.; no such motion-token file/primitives were found. | Not implemented | Add the motion-token layer and route-safe primitives if the full target remains required. |
| Signature score-tag swing/count | `ScoreTag` is static apart from CSS styling. | Not implemented | Add/verify the requested GSAP score-tag choreography. |
| Suggestion Flip acceptance | Accept calls API and invalidates queries; no GSAP Flip animation. | Partial | Add visual acceptance motion only after data correctness is covered. |
| Fill-down sweep / agent-pick shelf | Fill-down and agent test controls exist, but no corresponding signature animation. | Not implemented | Add restrained animations with reduced-motion fallback. |
| Reduced motion | GSAP is wrapped in `matchMedia`; global/tools CSS shorten transitions/animations under `prefers-reduced-motion`. | Partial | No automated reduced-motion screenshot or interaction run. |
| 3D ready shelf | `@react-three/fiber`, `drei`, and `three` are dependencies, but no `Canvas`, R3F scene, instancing, scan light, pointer tilt, or demand frameloop exists in `client/src`. | Not implemented | Implement only on permitted screens if the target is still required. |
| Still-image fallback | Landing and auth use a still WebP stored under `/manus-storage/public/async-images/.../image-1.webp`; LCP does not wait for a 3D scene because no scene exists. | Partial | This is an image/DOM presentation, not a verified R3F poster fallback under WebGL/Save-Data/memory conditions. |
| Landing film | `Landing.tsx` contains an interactive walkthrough with seven chapter buttons and a DOM browser frame; watermark text is rendered. | Partial | The required 100–130 second narrated product film, audio sync, video files, captions, and film re-render command do not exist. |
| Credit/contact surface | `Credit` renders exact mydesignnexus URL and `WhatsApp Contact: +91 8861 241984`; `WhatsApp` links to the configured contact. | Pass (source evidence) | No full route coverage or video-frame check. |
| Visual regression | Playwright dependency exists; no visual baseline, design screenshots, or passing audit artifact exists. | Not implemented | Add route/theme/viewport baselines after feature stabilization. |
| Full token lint | Requirements specify `npm run lint:design`; package scripts have no such command. | Not implemented | Create and run lint before claiming conformance. |
| Full screen audit | `scripts/ui-audit.mjs` exists, but saved evidence stops at server connection refusal. | Not exercised | Start the app with managed MySQL and run the complete audit at required viewports/themes. |

## Current automated checks

- `pnpm check` passed during this documentation pass (`tsc --noEmit`).
- `pnpm test` passed: 3 files, 12 tests. This validates selected domain/platform helpers, not visual conformance.
- No full token lint, `check:credits`, Playwright/axe run, visual regression, film sync check, or 3D performance check passed in the current evidence.

## Conformance conclusion

The implemented UI has a recognizable and mostly token-driven Shelf Ready language, real GSAP landing entrance motion, usable state primitives, and visible credit/contact treatment. It must be recorded as **partial conformance**. In particular, do not mark full conformance: token lint is absent, fonts are not locally bundled, 3D is absent, signature motion is incomplete, the film is not real video, and the full UI audit was not completed.
