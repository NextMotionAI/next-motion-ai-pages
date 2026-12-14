# Purposeful Motion Implementation Plan

**Goal:** Add restrained homepage and navigation motion while keeping the learning-loop diagram static.

**Spec:** `docs/superpowers/specs/2026-12-02-purposeful-motion-design.md`

## Completed scope

- [x] Preserve existing content edits and public URLs.
- [x] Add one-time entrances to the homepage First Project and Platform Approach sections.
- [x] Polish link color feedback and the Research menu while keeping text and keyboard focus stable. Remove decorative action/back-link arrows and their unused styles after the user's visual audit.
- [x] Replace the perpetual hero drift with a brief settling movement.
- [x] Remove the learning-loop interaction at the user's request; restore the original desktop/mobile SVGs and picture markup; remove the component, controller, and its tests.
- [x] Add no dependencies and retain reduced-motion/static fallbacks.

## Verification

The initial motion pass was reviewed and checked on desktop and phone widths. After removing the loop interaction, all 17 site tests passed, Astro typecheck reported no errors/warnings/hints, and no interaction references remained in source/assets/tests. Platform markup and both SVGs exactly match their original static versions. No deployment was requested.

## Approved text-entrance refinement

- [x] Extract the existing enhancement into a shared TextEntrances component, with independent opt-in targets, 380ms/8px entrance, and optional short desktop delays. Preserve default visibility, above-fold/fragment/focus skips, reduced-motion cancellation, and missing-API fallback.
- [x] Split homepage large targets into heading, supporting-copy and note/card blocks. Apply the same explicit opt-ins to Platform introductions and Research project text; avoid article bodies, research milestones and the static diagram.
- [x] Run behavior checks, Astro typecheck and the full site suite; inspect desktop/mobile first-entry and repeat-scroll behavior; obtain a focused review. No publication.

Text refinement verified: all 25 tests pass, Astro typecheck has zero errors/warnings/hints, and diff whitespace checks are clean. Homepage, Platform and Research were checked at 1280px desktop and 390px phone widths with no horizontal overflow. Browser observations confirmed independent first entrances and no repeat on scrolling back. Focused review found no actionable issues and confirmed unchanged public copy. No deployment performed.
