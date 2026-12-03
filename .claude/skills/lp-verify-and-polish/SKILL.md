---
name: lp-verify-and-polish
description: >-
  Phase 5 of the landing page playbook. Verifies the live rendered landing page
  across desktop, tablet, and mobile viewports, audits accessibility, contrast,
  interactive modules, reduced motion, and Core Web Vitals, and writes
  docs/lp/verification-report.md. Use before declaring any landing page done.
---

# Landing page verification and polish

Prove the landing page works in a real browser before shipping. Code inspection, passing linters, and green builds do not verify visual craft, responsive layout, or interactive behavior.

## Inputs

Start the project's local preview or production build server, and keep `docs/lp/copy-deck.md`, `docs/lp/design-system.md`, and `docs/lp/interaction-spec.md` open as the verification baseline.

## Procedure

1. **Inspect live rendered viewports.** Open the running page in a real browser or headless browser tool (Playwright, Puppeteer, or browser automation) at three widths:
   - Desktop: `1440 x 900`
   - Tablet: `768 x 1024`
   - Mobile: `375 x 812`
   Check for zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), clean above-the-fold composition, readable type scale, and intact images.
2. **Test every interactive control live.**
   - Click and operate every CTA, navigation anchor, mobile drawer, tablist, slider, calculator, accordion, and form.
   - Verify form validation, loading state, and confirmation feedback.
   - Confirm zero console errors, zero uncaught exceptions, and zero failed network requests (4xx/5xx) on load and during interaction.
3. **Run keyboard and accessibility checks.**
   - Tab through the entire page from top to bottom. Verify visible `:focus-visible` outlines, logical focus order, working skip link, and `Escape` dismissal for drawers or dialogs.
   - Verify single `<h1>`, non-skipped heading levels, non-empty `alt` text on meaningful images, and contrast ratios (>= 4.5:1 body, >= 3:1 large text and UI controls).
4. **Verify reduced motion and performance.**
   - Emulate `prefers-reduced-motion: reduce` and confirm all content renders cleanly without stuck `opacity: 0` elements or distracting loops.
   - Measure or audit Core Web Vitals targets (LCP < 2.5s, CLS < 0.1, INP < 200ms) using Lighthouse or browser performance traces when available.
5. **Run the anti-slop and quality rubric.** Score the live page against [verification-rubric.md](./references/verification-rubric.md) and [anti-slop-checklist.md](../landing-page-playbook/references/anti-slop-checklist.md).
6. **Fix defects and re-verify.** Fix every blocking issue found in steps 1 through 5, then rerun the failed checks until they pass.
7. **Write the report.** Record exact commands run, viewports checked, metrics observed, and pass/fail status in `docs/lp/verification-report.md` matching [gate-artifacts.md](../landing-page-playbook/references/gate-artifacts.md).

## Exit gate

The landing page is ready to ship only when all blocking criteria in [verification-rubric.md](./references/verification-rubric.md) pass with live evidence recorded in `docs/lp/verification-report.md`.
