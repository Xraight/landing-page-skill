---
name: lp-art-direction
description: >-
  Phase 2 of the landing page playbook. Establishes a distinctive visual
  identity, typography pairing, WCAG-verified color tokens, surface system,
  and responsive layout grid in docs/lp/design-system.md. Use after copy is
  locked and before writing UI code.
---

# Landing page art direction

Commit to a deliberate visual identity before writing markup or styles. Avoid default templates and unstyled component library looks.

## Inputs

Read `docs/lp/design-brief.md` and `docs/lp/copy-deck.md`. Check if the repository already defines brand fonts, logos, or color tokens; honor existing brand assets unless the user requested a rebrand.

## Procedure

1. **Pick one visual direction.** Open [aesthetic-directions.md](./references/aesthetic-directions.md) and commit to one coherent visual archetype that fits the audience and product. State three explicit visual rules the page will follow (for example: sharp 0px corners, warm paper ground `#F7F5F0`, oversized serif display type).
2. **Design the typography system.**
   - Pair a distinctive display face with a highly readable body face. Add a monospace face for code, metrics, or tabular data.
   - Define a clear modular scale from `h1` down to `caption` using fluid responsive sizing (`clamp()`).
   - Set explicit line heights (1.05 to 1.15 for display headlines, 1.5 to 1.65 for body copy) and negative letter-spacing (-0.02em to -0.04em) on large display headings.
   - Cap readable prose measure at 55 to 70 characters (`max-width: 65ch`).
3. **Define semantic color tokens.**
   - Choose either a deliberate light ground or a deliberate dark ground as the primary canvas.
   - Apply a 60-30-10 visual balance: 60% primary canvas, 30% secondary surfaces and typography, 10% high-contrast accent reserved for primary CTAs and active states.
   - Specify semantic tokens (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--ink-primary`, `--ink-secondary`, `--border-subtle`, `--accent-primary`, `--accent-ink`).
   - Verify contrast mathematically before finalizing: body text >= 4.5:1, large text (>= 24px or 18.66px bold) and UI controls >= 3:1.
4. **Define spatial rhythm and layout variety.**
   - Use an 8px spacing scale (4px for micro adjustments) and generous vertical section padding (80px to 140px on desktop, 48px to 72px on mobile).
   - Break monotony across adjacent sections. Alternate full-bleed bands, asymmetric 2-column splits, editorial callouts, and structured comparison tables instead of repeating identical card grids.
   - Define container max-width (1200px to 1360px) and explicit breakpoints (`375px`, `768px`, `1024px`, `1280px`, `1440px`).
5. **Define media and visual assets.**
   - Specify what real visual occupies the hero (interactive product frame, high-resolution photograph, custom SVG diagram, or live code preview). Never leave vague placeholders.
   - Keep visual style unified across all illustrations, screenshots, and icons.
6. **Write the spec.** Save the complete design system to `docs/lp/design-system.md` matching [gate-artifacts.md](../landing-page-playbook/references/gate-artifacts.md), including a ready-to-use CSS custom properties block.
7. **Run the anti-slop check.** Verify the design system against the visual tells in [anti-slop-checklist.md](../landing-page-playbook/references/anti-slop-checklist.md).

## Exit gate

Proceed to [lp-interaction-and-motion](../lp-interaction-and-motion/SKILL.md) only when `docs/lp/design-system.md` specifies exact font families, modular scale, contrast-checked semantic color tokens, and distinct layouts for every section in `docs/lp/copy-deck.md`.
