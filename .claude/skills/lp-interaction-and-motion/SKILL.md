---
name: lp-interaction-and-motion
description: >-
  Phase 3 of the landing page playbook. Designs high-value interactive modules,
  tactile micro-interactions, GPU-composited motion choreography, and
  prefers-reduced-motion fallbacks in docs/lp/interaction-spec.md. Use after
  art direction and before implementation.
---

# Landing page interaction and motion

Make the page feel alive and responsive through purposeful interactivity and restrained motion choreography. Every animation must clarify state, guide attention, or reward direct manipulation.

## Inputs

Read `docs/lp/copy-deck.md` and `docs/lp/design-system.md`.

## Procedure

1. **Design at least one high-value interactive module.** Pick a concrete interaction from [motion-spec.md](./references/motion-spec.md) that lets visitors experience the product directly on the landing page (interactive product preview, live pricing or ROI calculator, tabbed code-to-output switcher, before-and-after comparison slider, or interactive configurator).
   - Define every state: default, hover, focus-visible, active/pressed, loading (if async), and empty or error state (for forms).
   - Require full keyboard parity (`Tab`, `Enter`, `Space`, arrow keys for tabs or sliders) alongside pointer input.
2. **Define motion tokens.** Specify exact durations and easing curves in `docs/lp/interaction-spec.md`.
   - Micro-interactions (buttons, toggles, inputs): 120ms to 200ms.
   - Layout transitions (tabs, accordions, drawers): 200ms to 320ms.
   - Section entrances: 350ms to 550ms with subtle 12px to 24px translation.
   - Use natural deceleration curves (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances and crisp easing for exits. Avoid linear easing on UI movement except continuous indicators.
3. **Constrain animated properties for 60fps performance.**
   - Animate only compositor-friendly properties: `transform`, `opacity`, and `clip-path`.
   - Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` on scroll or hover.
   - Keep above-the-fold hero content immediately visible on first paint. Never hide the primary headline behind a slow entrance delay.
4. **Set a choreography budget.**
   - Limit simultaneous moving elements per viewport to three or fewer.
   - Cap staggered reveals at 40ms to 60ms per item and 300ms total stagger window.
   - Trigger scroll reveals once (`once: true`) so scrolling back up never feels sluggish.
   - Never hijack native browser scroll speed.
5. **Specify `prefers-reduced-motion` behavior.**
   - Replace translations, parallax, and continuous loops with instant state switches or short opacity crossfades (<= 150ms).
   - Keep all interactive functionality intact when motion is reduced.
6. **Write the spec.** Save the complete specification to `docs/lp/interaction-spec.md` following [gate-artifacts.md](../landing-page-playbook/references/gate-artifacts.md).

## Exit gate

Proceed to [lp-build-architecture](../lp-build-architecture/SKILL.md) only when `docs/lp/interaction-spec.md` names concrete interactive states, keyboard controls, GPU-safe motion tokens, and reduced-motion rules.
