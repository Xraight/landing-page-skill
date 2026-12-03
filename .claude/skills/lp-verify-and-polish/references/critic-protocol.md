# Independent Vision Critic protocol

Use this protocol for Layers 2 and 3 of [lp-verify-and-polish](../SKILL.md). Never ask the agent that edited the CSS/HTML/JS to grade its own visual output.

## Role separation

- **Builder.** Edits code, runs the local preview server, and executes the Layer 1 Playwright probe.
- **Critic.** Read-only reviewer (preferably a separate subagent or a different model family). Receives only `audit-visual/report.json`, the clean and annotated screenshots (`desktop-fold.png`, `desktop-full.png`, `desktop-annotated.png`, `mobile-fold.png`, `mobile-annotated.png`), `docs/lp/design-system.md`, and [anti-slop-checklist.md](../../landing-page-playbook/references/anti-slop-checklist.md).

## Five observable evaluation axes

Do not ask the Critic for an abstract 1-to-10 beauty score. Require a Pass or Fail verdict and concrete defects across these five observable axes:

1. **Above-the-fold focal hierarchy.** Headline, subheadline, primary CTA, and hero visual have clear size and weight contrast on first paint at 1440px and 375px without clutter or clipping.
2. **Whitespace and density balance.** Sections breathe with consistent vertical padding and comfortable line measure; no cramped text walls or accidental empty voids.
3. **Surface and color cohesion.** Background, elevated surfaces, borders, and accent tokens match `docs/lp/design-system.md` with clear separation and zero muddy low-contrast zones.
4. **Section rhythm variety.** Adjacent sections alternate layout structures instead of repeating identical 3-column icon card grids.
5. **Anti-slop compliance.** Zero visual tells from [anti-slop-checklist.md](../../landing-page-playbook/references/anti-slop-checklist.md).

When curated reference screenshots for the chosen aesthetic direction exist under `docs/lp/references/`, instruct the Critic to perform a pairwise comparison against those references rather than grading in isolation.

## Required Critic output format

Every Critic finding must use this exact structure so the Builder can patch deterministically:

```json
{
  "verdict": "PASS | FAIL",
  "defects": [
    {
      "severity": "blocking | polish",
      "viewport": "desktop | tablet | mobile",
      "axis": "focal-hierarchy | whitespace | color-cohesion | rhythm | anti-slop",
      "selector": "#hero .cta-group",
      "observation": "Primary CTA wraps onto two lines at 375px and crowds the hero subheadline.",
      "fix": "Increase vertical gap to 24px and set flex-direction: column on .cta-group below 640px."
    }
  ]
}
```

## Bounded repair loop rules

1. **Maximum 3 rounds.** Run at most three Critic-Builder repair iterations.
2. **Layer 1 gate first.** Never dispatch the Vision Critic while `scripts/verify-visual.mjs` reports blocking Layer 1 geometry, overflow, contrast, or runtime errors. Fix deterministic errors first.
3. **Regression stop.** If a Builder patch re-introduces a Layer 1 failure in any viewport, revert or fix that regression before re-invoking the Critic.
4. **Non-convergence stop.** If two consecutive rounds fail to reduce the blocking defect count, stop the loop and surface the remaining tradeoffs to the user with the annotated screenshots.
