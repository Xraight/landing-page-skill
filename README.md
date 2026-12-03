# Landing page playbook for Claude Code

A stack-agnostic Claude Code skill suite for designing, building, and verifying high-impact, visually distinctive, interactive landing pages.

## What is included

The suite contains one orchestrator skill and five sequential phase skills under [.claude/skills/](./.claude/skills/), packaged with a Claude Code plugin manifest at [.claude-plugin/plugin.json](./.claude-plugin/plugin.json).

| Phase | Skill | Purpose | Gate artifact |
| :--- | :--- | :--- | :--- |
| 0 | [landing-page-playbook](./.claude/skills/landing-page-playbook/SKILL.md) | Routes the workflow, enforces phase gates, and applies anti-slop guardrails | All phase artifacts |
| 1 | [lp-discovery-and-copy](./.claude/skills/lp-discovery-and-copy/SKILL.md) | Defines audience, conversion goal, proof inventory, section map, and final copy | `docs/lp/design-brief.md`, `docs/lp/copy-deck.md` |
| 2 | [lp-art-direction](./.claude/skills/lp-art-direction/SKILL.md) | Locks visual direction, typography scale, contrast-checked color tokens, and layout rhythm | `docs/lp/design-system.md` |
| 3 | [lp-interaction-and-motion](./.claude/skills/lp-interaction-and-motion/SKILL.md) | Designs interactive modules, GPU-composited motion tokens, and reduced-motion fallbacks | `docs/lp/interaction-spec.md` |
| 4 | [lp-build-architecture](./.claude/skills/lp-build-architecture/SKILL.md) | Builds semantic, accessible, responsive, Core Web Vitals-ready code in any stack | Running page / build |
| 5 | [lp-verify-and-polish](./.claude/skills/lp-verify-and-polish/SKILL.md) | Verifies live desktop, tablet, and mobile viewports, keyboard navigation, and performance | `docs/lp/verification-report.md` |

## Quick start

Copy `.claude/skills/` into your target repository (or install the repo as a Claude Code plugin), then prompt Claude:

```text
Use the landing-page-playbook skill to build a landing page for [product description].
```

For full installation steps, partial-workflow invocations, and customization tips, read [docs/usage-guide.md](./docs/usage-guide.md). For system design and artifact contracts, read [docs/architecture.md](./docs/architecture.md).

## Validation

Run the structural validator inside Docker without installing host dependencies:

```bash
docker compose run --rm validate
```

The validator script [scripts/validate-skills.mjs](./scripts/validate-skills.mjs) checks plugin manifest sync, YAML frontmatter (`name` and `description`), progressive disclosure byte limits (under 24,000 bytes per `SKILL.md`), and every relative markdown link.

## CI/CD

[.github/workflows/validate-skills.yml](./.github/workflows/validate-skills.yml) runs `node scripts/validate-skills.mjs` automatically on pushes and pull requests to `main`.
