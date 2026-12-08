<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Sajja design system — implementation record

This document records what is implemented in the repository, not the complete target specification. The intended product language is **Shelf ready**: warm paper, crisp labels, indigo action, jade readiness, turmeric review, Instrument typography, IBM Plex Mono data, a punched price-tag motif, and restrained motion.

## Source of truth and current scope

- `client/src/styles/tokens.css` contains the light/dark colour, spacing, radius, font, type-size, and shadow variables.
- `client/src/index.css` maps those variables into Tailwind theme aliases and supplies the public/app shell styles.
- `client/src/pages/Tools.css` supplies the tools workspace styles and reduced-motion override.
- `client/src/components/SajjaUI.tsx` contains `Brand`, `Button`, `Credit`, `WhatsApp`, `Status`, `ScoreTag`, `PageHeader`, `Loading`, `Empty`, `ErrorState`, `Modal`, and `Info`.
- `client/src/components/AppShell.tsx`, `Dashboard.tsx`, `Catalog.tsx`, `Tools.tsx`, and `Landing.tsx` use these primitives and token variables extensively.

There is no `client/src/motion/tokens.ts`, no complete token lint command, and no verified visual-regression baseline. `client/src/components/ui/` also contains generated Radix/shadcn-style primitives, but the Sajja product pages mainly use the bespoke primitives above.

## Implemented tokens

### Colour

| Token | Light | Dark | Observed use |
|---|---|---|---|
| `--paper` | `#faf7f2` | `#12100e` | page/workspace background |
| `--surface` | `#ffffff` | `#1b1815` | panels, cards, tables |
| `--surface-2` | `#f1ece3` | `#24201c` | inputs, hover, edited surfaces |
| `--line` | `#e3dccf` | `#3a332c` | borders and dividers |
| `--ink` | `#1c1917` | `#f4efe8` | primary text |
| `--ink-2` | `#6b6157` | `#b5aa9c` | secondary text |
| `--primary` | `#2b4c8c` | `#8fb0f0` | action, links, focus |
| `--on-primary` | `#ffffff` | `#0b1630` | text on primary |
| `--ready` | `#1f7a55` | `#5cc99a` | ready/accepted |
| `--todo` | `#b07a00` | `#f2c14e` | review/warning |
| `--info` | `#4b5d73` | `#9fb0c6` | neutral/running |
| `--error` | `#b42318` | `#f47067` | blocking/destructive |

The file also defines light/dark tints (`--ready-tint`, `--todo-tint`, `--primary-tint`, `--error-tint`) and `--shadow-1`/`--shadow-2`. Status components include text and an icon/dot rather than colour alone. Some starter/404 CSS still contains literal colours and a gradient, so the whole repository does not currently satisfy the requested literal-free design rule.

### Type, spacing, shape

`--sans` is `Instrument Sans` with Kannada/Devanagari and sans fallbacks; `--serif` is `Instrument Serif`; `--mono` is `IBM Plex Mono`. The tokens define display, h1, h2, h3, body, small, label, and figure sizes, plus spacing `4/8/12/16/20/24/32/40/56/80px` and radii `6/10/16px`.

The CSS uses the expected title/data split: serif for brand/page/landing titles, sans for interface copy, and mono for SKUs, prices, and metadata. The repository does not include local `@font-face` declarations or font files; these names resolve only if available to the browser and otherwise use fallbacks.

The layout includes a fixed desktop sidebar, sticky top bar, mobile bottom navigation, responsive cards/tables, 12-column-style grids in tools, 40–48px controls, visible 2px focus outlines, and the tag-hole `ScoreTag` motif. This is implemented styling, not a completed WCAG or viewport audit.

## Actual motion

GSAP is imported in `client/src/pages/Landing.tsx`, with `useGSAP` registered and `gsap.matchMedia()` used for the landing entrance. The current GSAP animations are:

- `.hero-copy > *`: `y: 16`, opacity, `duration: 0.9`, `power3.out`, `stagger: 0.08`.
- `.hero-art`: opacity/y entrance, `duration: 1.1`, `power3.out`, `delay: 0.15`.
- Reduced motion skips the GSAP block through the media query.

The interactive landing walkthrough advances React state every 4.5 seconds when playing. CSS buttons and links use approximately 0.18-second colour/transform transitions; loading indicators spin with a CSS keyframe. `Tools.css` and the global stylesheet include reduced-motion overrides.

The target signature motions are **not** implemented as a system: there is no score-tag swing/count, GSAP Flip acceptance flight, fill-down sweep, agent-pick shelf choreography, page-transition hook, ScrollTrigger scene, SplitText/DrawSVG use, or motion-token file. The installed `gsap` and `@gsap/react` packages do not by themselves prove those motions exist. The current app therefore has partial GSAP usage, not full signature motion conformance.

## Imagery and 3D status

The landing hero and auth art use still WebP assets under `/manus-storage/public/async-images/.../image-1.webp`; imported/demo product images are shown in product cards and detail views. The landing walkthrough is a DOM/CSS browser-frame illustration and includes a visible `mydesignnexus` watermark.

`@react-three/fiber`, `@react-three/drei`, and `three` are present in `package.json`, but no R3F `Canvas`, drei scene, instanced shelf, pointer tilt, scanning light, demand frameloop, WebGL test, or Save-Data/memory fallback is present in `client/src`. The requested “ready shelf” is therefore currently a still-image fallback/illustration only; there is no real 3D implementation to compare against it.

## Product-facing states

Implemented shared states include loading skeleton copy (`Loading`), empty state with an optional next action (`Empty`), retryable error state (`ErrorState`), status pills with text/icon, disabled role actions with a reason, toasts through Sonner, Radix modal focus handling, and light/dark theme toggling. Catalog editing, declarations, feeds, agent tests, onboarding, reports, settings, and team views each add their own role/loading/empty/error states.

Not every target component from the master requirements exists: there is no dedicated `BeforeAfter`, `SizeChartEditor`, `CategoryMapper`, `ImportMapper`, or full virtualised bulk-grid component. The current bulk view uses TanStack Table plus `useVirtualizer` import/wiring and supports selection, editable cells, fill-down, and undo, but not the full required keyboard, find/replace, redo, preview, and visual-state system.

## Attribution

Source headers and the shared credit constants use the exact line:

> Design & developed by mydesignnexus — https://www.mydesignnexus.in/

`Credit` and `WhatsApp` are rendered on public/auth/workspace surfaces. The app shows `Demo plan, no billing`. No film source, rendered film, or film re-render pipeline is present.
