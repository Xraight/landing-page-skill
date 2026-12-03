# Architecture

This repository implements a modular, progressive-disclosure skill suite for Claude Code. Each skill owns one phase of landing page creation and communicates with downstream phases through explicit markdown files rather than long conversation context.

## Design principles

1. **Progressive disclosure.** Every `SKILL.md` stays short and actionable (well under the 24,000-byte skill budget). Detailed reference catalogs (`anti-slop-checklist.md`, `section-architecture.md`, `aesthetic-directions.md`, `motion-spec.md`, `performance-and-a11y.md`, `verification-rubric.md`) live in each skill's `references/` folder and load only when needed.
2. **Artifact-driven handoffs.** Phases write concrete specs into `docs/lp/` inside the target project. This keeps decisions inspectable, prevents drift between copy, design tokens, and code, and lets the user re-run a single phase without starting over.
3. **Stack-agnostic execution.** Phases 1 through 3 and Phase 5 depend only on web fundamentals (HTML semantics, CSS tokens, WCAG contrast, GPU-composited motion, Core Web Vitals). Phase 4 inspects the target repository and adapts to React, Next.js, Astro, Vue, Svelte, or vanilla HTML/CSS/JS.
4. **Structural validation.** [scripts/validate-skills.mjs](../scripts/validate-skills.mjs) enforces frontmatter schema, directory-to-manifest parity, byte limits, and link integrity automatically in Docker and CI.

## Phase flow

```text
landing-page-playbook (orchestrator)
  ├── Phase 1: lp-discovery-and-copy    -> docs/lp/design-brief.md, docs/lp/copy-deck.md
  ├── Phase 2: lp-art-direction         -> docs/lp/design-system.md
  ├── Phase 3: lp-interaction-and-motion -> docs/lp/interaction-spec.md
  ├── Phase 4: lp-build-architecture    -> semantic, responsive, interactive implementation
  └── Phase 5: lp-verify-and-polish     -> docs/lp/verification-report.md
```

## Skill responsibilities

- **[landing-page-playbook](../.claude/skills/landing-page-playbook/SKILL.md):** Entry point. Classifies full builds vs targeted updates, enforces phase ordering, and holds shared references (`anti-slop-checklist.md` and `gate-artifacts.md`).
- **[lp-discovery-and-copy](../.claude/skills/lp-discovery-and-copy/SKILL.md):** Converts product facts into positioning, conversion hierarchy, objection handling, and production copy.
- **[lp-art-direction](../.claude/skills/lp-art-direction/SKILL.md):** Commits to one visual archetype, fluid type scale, WCAG-checked semantic color tokens, and non-repetitive section layouts.
- **[lp-interaction-and-motion](../.claude/skills/lp-interaction-and-motion/SKILL.md):** Defines interactive product modules, keyboard parity, GPU-safe motion tokens, choreography budgets, and `prefers-reduced-motion` fallbacks.
- **[lp-build-architecture](../.claude/skills/lp-build-architecture/SKILL.md):** Implements the page in the repository's native stack with semantic HTML5, centralized tokens, accessible ARIA states, and Core Web Vitals optimizations.
- **[lp-verify-and-polish](../.claude/skills/lp-verify-and-polish/SKILL.md):** Audits the running page at 1440px, 768px, and 375px, tests every interactive control and keyboard flow, checks reduced motion, and documents pass/fail evidence.

## Extending the suite

To add a new skill or reference:

1. Create `.claude/skills/<skill-name>/SKILL.md` with lowercase kebab-case `name` matching the directory name and a clear third-person `description`.
2. Register the skill path in [.claude-plugin/plugin.json](../.claude-plugin/plugin.json).
3. Link the skill from [landing-page-playbook](../.claude/skills/landing-page-playbook/SKILL.md) if it is part of the core flow.
4. Run `docker compose run --rm validate` to confirm zero manifest, frontmatter, size, or link errors.
