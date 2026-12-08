<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# UI audit report

**Populated-route automated subset: PASS after fixes and targeted rechecks. Full Section 15 acceptance: NOT PASSED.**

At 06:56:48 UTC on 4 December 2026, the retained matrix has 294 screenshots: 21 routes × seven viewports × two themes. It records zero page horizontal-overflow rows, zero axe WCAG2/2.1-tag violation rows, zero browser page errors, and visible credit/contact strings in all 294 rows. The original full run and subsequent affected-row rechecks are preserved. The final matrix is the merged evidence, not a new full run after every change.

Viewports: 360×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080. Captures use the populated owner workspace and managed Preview gateway; reduced motion is enabled.

| Finding | Screen | Rule / severity | Fix and evidence | Status |
|---|---|---|---|---|
| Per-product hydration timed out catalog requests | Catalog/grid | Task blocked / High | Batched related records; stable API smoke and populated captures | Fixed for captured paths |
| Chart label on role-less div | Dashboard | WCAG4.1.2 / High | Added role=img and current-score label; zero final axe findings | Fixed for captured paths |
| Demo notice/gold small labels lacked contrast | Workspace/landing/style guide | WCAG1.4.3 / High | Secondary-text token; removed denominator opacity and conflicting important gold utility | Fixed for captured paths |
| Feed/report tables expanded phone document | Feeds/reports | WCAG1.4.10 / High | Width/min-width constraints and accessible horizontal-scroll regions | Zero final page-overflow rows |
| Scroll container could not receive keyboard focus | Catalog/grid/feeds/reports | WCAG2.1.1 / High | tabindex=0 and labelled region | Zero final axe findings |
| Agent pick score contrast was 4.49:1 on muted surface | Agent tests, all light widths | WCAG1.4.3 / High | Secondary-text token for small score labels | Seven affected rows rechecked clean |
| Custom dialog lacked focus management | Shared dialogs | WCAG2.1.1/2.4.3 / High | Radix focus trap, Escape and focus restoration | Implemented; exhaustive manual sweep outstanding |
| Escape could save an edit on blur | Bulk cell | Cancellation / High | Cancellation ref prevents save | Implemented; complete keyboard flow evidence outstanding |
| Phone body lacked visible workspace credit | Workspace phone | Section14/15 / Medium | Readable phone footer and account menu | Credit/contact strings in all captured rows |

## Evidence

`docs/evidence/ui/results.json` and `SUMMARY.md` are authoritative for this subset. PNGs are beside them. `docs/evidence/initial/first-matrix-results.json` preserves the first 294-row run: 10 overflow rows, 118 contrast rows, eight scroll-focusability rows and five prohibited-ARIA rows. Initial/transient runtime and audit-setup errors remain in logs.

## Required acceptance still outstanding

Not exercised: every dialog/tab/menu/toast/state/role; all long-content and 2,000-variant/40-column stress cases; complete token geometry, clipping, overlap and focus-obscuration checks; manual keyboard/screen-reader/200% zoom/text-spacing/320px reflow; low-end Android/4G; CLS/INP and motion performance; annotated biggest-fix pairs and expert scores ≥9. No complete zero-Critical/High/Medium or WCAG2.2AA conformance claim is made. The absent narrated film is an explicit release failure.
