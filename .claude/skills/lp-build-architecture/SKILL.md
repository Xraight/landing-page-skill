---
name: lp-build-architecture
description: >-
  Phase 4 of the landing page playbook. Implements the landing page cleanly in
  the target repository's tech stack with semantic HTML, accessible landmarks,
  responsive CSS, interactive modules, and Core Web Vitals optimization. Use
  after Phases 1 to 3 artifacts are ready.
---

# Landing page build architecture

Translate `design-brief.md`, `copy-deck.md`, `design-system.md`, and `interaction-spec.md` into clean, maintainable, fast production code in whatever stack the target repository uses.

## Inputs

Read all four phase artifacts under `docs/lp/` and inspect the target repository's `package.json`, framework config, styling setup, and existing conventions.

## Procedure

1. **Adapt to the repository stack.**
   - Use the repository's existing framework, styling system, and component patterns. Do not introduce heavy new dependencies when native CSS, HTML, or existing libraries solve the requirement.
   - If starting in an empty repository with no framework requested, build with clean semantic HTML5, modern CSS (custom properties, Grid, Flexbox, `clamp()`, `@layer`), and modular vanilla JavaScript.
2. **Encode the design system first.**
   - Create a single token source (CSS custom properties or theme config) containing every color, typography, spacing, radius, and motion token from `docs/lp/design-system.md` and `docs/lp/interaction-spec.md`.
   - Never scatter hardcoded hex values or arbitrary pixel spacing across components when a token exists.
3. **Structure clean, modular sections.**
   - Organize the page into clear, single-responsibility section components matching the section map in `docs/lp/copy-deck.md`.
   - Use semantic HTML5 landmarks: `<header>`, `<nav>`, `<main>`, `<section>` with accessible headings, and `<footer>`.
   - Enforce a single `<h1>` per page with strict heading hierarchy (`h1` -> `h2` -> `h3`, never skipping levels for styling).
   - Use native interactive elements (`<button>`, `<a href>`, `<input>`, `<details>`) instead of clickable `<div>` tags.
4. **Build responsive layouts mobile-first.**
   - Ensure zero horizontal overflow from 375px up to 1440px+.
   - Keep all touch targets at least 44x44px on mobile.
   - Ensure sticky headers do not obscure focused elements (`scroll-margin-top` on anchor targets).
5. **Implement interactive modules and motion.**
   - Build every interactive module defined in `docs/lp/interaction-spec.md` with full keyboard support, ARIA attributes (`aria-expanded`, `aria-controls`, `aria-selected`, `aria-live`), and visible `:focus-visible` states.
   - Include `@media (prefers-reduced-motion: reduce)` handling in CSS and check `window.matchMedia('(prefers-reduced-motion: reduce)')` in JS animations.
6. **Optimize for Core Web Vitals and SEO.** Follow [performance-and-a11y.md](./references/performance-and-a11y.md) for LCP hero prioritization, explicit image dimensions to eliminate CLS, font loading (`font-display: swap`), metadata, and Open Graph tags.

## Exit gate

Proceed to [lp-verify-and-polish](../lp-verify-and-polish/SKILL.md) only when the project builds cleanly with zero errors, all sections from `copy-deck.md` are implemented, and the dev or preview server runs locally.
