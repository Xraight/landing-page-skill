# Usage guide

This guide explains how to install the skill suite in Claude Code and run either the full landing page workflow or individual phases.

## Installation

### Option 1. Claude Code marketplace (recommended)

Register this repository as a marketplace catalog in Claude Code using [.claude-plugin/marketplace.json](../.claude-plugin/marketplace.json) and install the plugin:

```bash
/plugin marketplace add Xraight/landing-page-skill
/plugin install landing-page-playbook@landing-page-skill
```

### Option 2. Project-local skills (for teams)

Copy the `.claude/skills/` directory into the root of your target repository:

```bash
cp -R .claude/skills /path/to/your-project/.claude/skills
```

Commit `.claude/skills/` so every team member using Claude Code discovers the skills automatically.

### Option 3. Global Claude Code skills

Copy the six skill directories into your personal Claude Code skills folder (`~/.claude/skills/`):

```bash
cp -R .claude/skills/* ~/.claude/skills/
```

### Option 4. Local plugin directory

Load this repository directly without copying files via [.claude-plugin/plugin.json](../.claude-plugin/plugin.json):

```bash
claude --plugin-dir /path/to/landing-page-skill
```

## Running the full workflow

Invoke the orchestrator skill with your product context and any constraints (existing stack, brand colors, target audience):

```text
Use landing-page-playbook to build a landing page for MetricPulse, a latency
monitoring CLI for Postgres teams. Primary goal: CLI install. Existing repo
uses Astro and CSS Modules.
```

Claude will run Phases 1 through 5 in order, writing each phase artifact under `docs/lp/` in your target repository and verifying the live rendered page before finishing.

## Running individual phases

You can invoke any phase skill directly when updating an existing landing page:

- **Rewrite weak copy:** "Run `lp-discovery-and-copy` on our current homepage and tighten the hero, proof strip, and FAQ."
- **Fix generic visual design:** "Run `lp-art-direction` to replace our default card layout and establish a cohesive editorial visual system."
- **Add meaningful interactivity:** "Run `lp-interaction-and-motion` to design an interactive pricing estimator and scroll reveal choreography."
- **Audit before launch:** "Run `lp-verify-and-polish` against `http://localhost:3000` and produce `docs/lp/verification-report.md`."

## Running the Dockerized visual verifier

Start your landing page locally (for example on port `3000`), then run the Playwright visual probe from this repository:

```bash
docker compose run --rm verify-visual --url http://host.docker.internal:3000 --out ./audit-visual
```

Inspect `./audit-visual/report.json` for deterministic blocking defects and feed `./audit-visual/desktop-annotated.png` and `./audit-visual/mobile-annotated.png` to an independent Vision Critic following [critic-protocol.md](../.claude/skills/lp-verify-and-polish/references/critic-protocol.md).

## Validating changes to this repository

After editing any skill, script, or documentation file, run both containerized checks:

```bash
docker compose run --rm validate
docker compose run --rm test-visual-verifier
```
