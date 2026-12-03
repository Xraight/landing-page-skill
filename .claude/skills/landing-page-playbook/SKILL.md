---
name: landing-page-playbook
description: >-
  Orchestrates an end-to-end, stack-agnostic workflow for building high-impact,
  visually distinctive, interactive landing pages. Use when the user asks to
  design, build, or overhaul a landing page, marketing site, product launch
  page, or waitlist page from scratch.
---

# Landing page playbook

Run this workflow in sequence to build a landing page with clear positioning, intentional visual identity, purposeful interaction, and verified browser output. Do not skip directly to writing page code before locking positioning and art direction.

## Mode selection

Classify the request before starting.

- **Full build or complete redesign.** Run Phases 1 through 5 in order.
- **Copy or positioning refresh.** Run Phase 1, then Phase 5 on affected sections.
- **Visual or motion upgrade.** Run Phases 2 and 3, apply changes in Phase 4, then run Phase 5.
- **Pre-launch audit.** Run Phase 5 directly.

## Workflow sequence

Delegate each phase to its dedicated skill. Do not duplicate phase instructions here.

1. **Phase 1. Discovery and copy.** Follow [lp-discovery-and-copy](../lp-discovery-and-copy/SKILL.md).
   - Gate artifact: `docs/lp/design-brief.md` and `docs/lp/copy-deck.md`.
   - Pass criteria: One primary conversion goal, named target audience, concrete proof points, and zero placeholder copy.
2. **Phase 2. Art direction.** Follow [lp-art-direction](../lp-art-direction/SKILL.md).
   - Gate artifact: `docs/lp/design-system.md`.
   - Pass criteria: Committed aesthetic direction, paired typography scale, contrast-verified color tokens, and layout rhythm.
3. **Phase 3. Interaction and motion.** Follow [lp-interaction-and-motion](../lp-interaction-and-motion/SKILL.md).
   - Gate artifact: `docs/lp/interaction-spec.md`.
   - Pass criteria: At least one high-value interactive module, GPU-composited motion tokens, and explicit `prefers-reduced-motion` behavior.
4. **Phase 4. Build architecture.** Follow [lp-build-architecture](../lp-build-architecture/SKILL.md).
   - Gate artifact: Running page in the repository's chosen stack.
   - Pass criteria: Semantic HTML, responsive layout from 375px to 1440px, accessible controls, and zero layout shift on load.
5. **Phase 5. Verification and polish.** Follow [lp-verify-and-polish](../lp-verify-and-polish/SKILL.md).
   - Gate artifact: `docs/lp/verification-report.md`.
   - Pass criteria: Verified desktop, tablet, and mobile viewports, passing keyboard and contrast checks, and passing Core Web Vitals targets.

## Non-negotiable guardrails

- Read [anti-slop-checklist.md](./references/anti-slop-checklist.md) during Phases 2, 4, and 5. Reject any draft that triggers three or more items.
- Follow the exact artifact contracts in [gate-artifacts.md](./references/gate-artifacts.md) so each phase receives clean inputs without re-reading prior conversation history.
- Keep the workflow stack-agnostic. Detect the target repository's existing framework, styling tool, and build runner before writing code in Phase 4. If the repository is empty, ask the user for their preferred stack or use plain semantic HTML, modern CSS, and vanilla JavaScript.
- Never declare a landing page complete based on code inspection or a passing build alone. Phase 5 must run against the live rendered page.
