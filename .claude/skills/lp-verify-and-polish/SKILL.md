---
name: lp-verify-and-polish
description: >-
  Phase 5 of the landing page playbook. Runs a three-layer visual verification
  workflow (Dockerized Playwright DOM/geometry/contrast probe, independent
  calibrated Vision Critic on annotated screenshots, and bounded Critic-Builder
  repair loop) and writes docs/lp/verification-report.md. Use before declaring
  any landing page done.
---

# Landing page verification and polish

Prove the landing page works and looks cohesive in a real browser before shipping. Code inspection, passing linters, and green builds do not verify layout geometry, contrast, visual hierarchy, or interactive behavior.

## Inputs

Start the target project's local preview or production build server, and keep `docs/lp/copy-deck.md`, `docs/lp/design-system.md`, and `docs/lp/interaction-spec.md` open as the verification baseline.

## Procedure

1. **Run Layer 1 deterministic visual probe in Docker.** Execute the containerized Playwright verifier against the running preview server (use `host.docker.internal` when the server runs on the host):
   ```bash
   docker compose run --rm verify-visual --url http://host.docker.internal:3000 --out ./audit-visual
   ```
   The probe renders `1440x900`, `768x1024`, and `375x812` at `deviceScaleFactor: 2`, checks horizontal overflow, broken images, console and HTTP errors, sibling overlaps, clipped text, `h1/body` scale ratio, WCAG contrast, mobile touch targets, and `prefers-reduced-motion: reduce`, and writes `audit-visual/report.json` plus clean and annotated PNG screenshots.
2. **Fix all Layer 1 blocking defects first.** Do not invoke a Vision Critic while `report.json` reports deterministic geometry, contrast, or runtime failures. Patch the code and rerun Step 1 until exit code is `0`.
3. **Test interactive controls and keyboard navigation live.**
   - Operate every CTA, navigation anchor, mobile drawer, tablist, slider, calculator, accordion, and form.
   - Tab through the entire page verifying visible `:focus-visible` outlines, logical focus order, working skip link, and `Escape` dismissal.
4. **Run Layer 2 and Layer 3 independent Vision Critic loop.** Follow [critic-protocol.md](./references/critic-protocol.md).
   - Dispatch an independent read-only Critic with `audit-visual/report.json`, the clean and annotated screenshots (`desktop-fold.png`, `desktop-annotated.png`, `mobile-fold.png`, `mobile-annotated.png`), `docs/lp/design-system.md`, and [anti-slop-checklist.md](../landing-page-playbook/references/anti-slop-checklist.md).
   - Apply concrete fixes for every blocking Critic defect, rerun Step 1 to prevent regressions, and repeat up to 3 rounds maximum.
5. **Audit Core Web Vitals and rubric.** Check the remaining polish criteria in [verification-rubric.md](./references/verification-rubric.md) (LCP < 2.5s, CLS < 0.1, INP < 200ms, metadata, and Open Graph tags).
6. **Write the report.** Record exact commands run, `report.json` summary, Critic rounds, viewports checked, and pass/fail status in `docs/lp/verification-report.md` matching [gate-artifacts.md](../landing-page-playbook/references/gate-artifacts.md).

## Exit gate

The landing page is ready to ship only when Layer 1 exits `0`, the independent Vision Critic returns `PASS` with zero blocking defects, and all blocking criteria in [verification-rubric.md](./references/verification-rubric.md) pass with live evidence in `docs/lp/verification-report.md`.
