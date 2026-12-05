# Landing page playbook for Claude Code

A stack-agnostic Claude Code skill suite for designing, building, and verifying high-impact, visually distinctive, interactive landing pages.

## What is included

The suite contains one orchestrator skill and five sequential phase skills under [.claude/skills/](./.claude/skills/), packaged with a Claude Code plugin manifest at [.claude-plugin/plugin.json](./.claude-plugin/plugin.json) and a marketplace catalog at [.claude-plugin/marketplace.json](./.claude-plugin/marketplace.json).

| Phase | Skill | Purpose | Gate artifact |
| :--- | :--- | :--- | :--- |
| 0 | [landing-page-playbook](./.claude/skills/landing-page-playbook/SKILL.md) | Routes the workflow, enforces phase gates, and applies anti-slop guardrails | All phase artifacts |
| 1 | [lp-discovery-and-copy](./.claude/skills/lp-discovery-and-copy/SKILL.md) | Defines audience, conversion goal, proof inventory, section map, and final copy | `docs/lp/design-brief.md`, `docs/lp/copy-deck.md` |
| 2 | [lp-art-direction](./.claude/skills/lp-art-direction/SKILL.md) | Locks visual direction, typography scale, contrast-checked color tokens, and layout rhythm | `docs/lp/design-system.md` |
| 3 | [lp-interaction-and-motion](./.claude/skills/lp-interaction-and-motion/SKILL.md) | Designs interactive modules, GPU-composited motion tokens, and reduced-motion fallbacks | `docs/lp/interaction-spec.md` |
| 4 | [lp-build-architecture](./.claude/skills/lp-build-architecture/SKILL.md) | Builds semantic, accessible, responsive, Core Web Vitals-ready code in any stack | Running page / build |
| 5 | [lp-verify-and-polish](./.claude/skills/lp-verify-and-polish/SKILL.md) | Verifies live desktop, tablet, and mobile viewports, keyboard navigation, and performance | `docs/lp/verification-report.md` |

## Quick start

Install directly in Claude Code via the marketplace catalog:

```bash
/plugin marketplace add Xraight/landing-page-skill
/plugin install landing-page-playbook@landing-page-skill
```

Or copy `.claude/skills/` into your target repository, then prompt Claude:

```text
Use the landing-page-playbook skill to build a landing page for [product description].
```

For full installation steps, partial-workflow invocations, and customization tips, read [docs/usage-guide.md](./docs/usage-guide.md). For system design and artifact contracts, read [docs/architecture.md](./docs/architecture.md).

## Validation and visual verification

Run the structural skill validator inside Docker without installing host dependencies:

```bash
docker compose run --rm validate
```

Run the Playwright visual verifier self-test (proves the probe passes on [good-landing.html](./tests/fixtures/good-landing.html) and catches all 7 seeded defect categories on [broken-landing.html](./tests/fixtures/broken-landing.html)):

```bash
docker compose run --rm test-visual-verifier
```

Audit any running landing page with the containerized Playwright probe (Layer 1 deterministic geometry/contrast checks + Layer 2 annotated screenshots for the Vision Critic):

```bash
docker compose run --rm verify-visual --url http://host.docker.internal:3000 --out ./audit-visual
```

The validator script [scripts/validate-skills.mjs](./scripts/validate-skills.mjs) checks plugin manifest sync, YAML frontmatter (`name` and `description`), progressive disclosure byte limits (under 24,000 bytes per `SKILL.md`), and every relative markdown link. The visual probe [scripts/verify-visual.mjs](./scripts/verify-visual.mjs) checks horizontal overflow, broken images, console/HTTP errors, sibling overlaps, clipped text, heading scale, WCAG contrast, mobile touch targets, and `prefers-reduced-motion: reduce`.

## CI/CD

[.github/workflows/validate-skills.yml](./.github/workflows/validate-skills.yml) runs `node scripts/validate-skills.mjs` and `docker compose run --rm test-visual-verifier` automatically on pushes and pull requests to `main`.
