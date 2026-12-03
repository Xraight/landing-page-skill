---
name: lp-discovery-and-copy
description: >-
  Phase 1 of the landing page playbook. Extracts positioning, audience, proof,
  objections, section architecture, and conversion copy into docs/lp/design-brief.md
  and docs/lp/copy-deck.md. Use before art direction or page coding, or when
  rewriting landing page copy.
---

# Landing page discovery and copy

Define who the page speaks to, what action it drives, and the exact words on screen before making visual or code decisions.

## Inputs

Gather available facts from the user prompt, repository README, product docs, pricing pages, or brand guidelines. If critical business facts (target audience, primary conversion goal, or real proof points) are missing, ask at most three concise questions. Never invent metrics, customer quotes, or logos.

## Procedure

1. **Lock the brief.** Write `docs/lp/design-brief.md` following the Phase 1 contract in [gate-artifacts.md](../landing-page-playbook/references/gate-artifacts.md).
   - State what the product does in plain, concrete terms.
   - Commit to one primary conversion action and at most one secondary action.
   - List only verifiable proof points. Mark missing proof explicitly as `[NEEDS REAL PROOF]` instead of fabricating numbers.
2. **Choose the narrative arc.** Open [section-architecture.md](./references/section-architecture.md) and select the section sequence that matches the product type (SaaS, developer tool, product launch, waitlist, or studio/service).
3. **Draft the copy deck.** Write `docs/lp/copy-deck.md` with production-ready copy for every section.
   - Hero headline: 10 words maximum. State the concrete outcome or mechanism, not a vague slogan.
   - Hero subheadline: 25 words maximum. Clarify who it is for and how it works.
   - Primary CTA: 2 to 4 words starting with a concrete verb ("Start free trial", "Install CLI", "Book a 15-min demo").
   - Body copy: Keep paragraphs to 2 or 3 lines. Lead each section with a clear claim backed by a demonstration, metric, or visual proof.
   - Objections: Address the top three buyer hesitations (cost, migration effort, reliability, or security) with direct factual answers.
4. **Cut slop.** Check every headline, CTA, and proof block against the copy section of [anti-slop-checklist.md](../landing-page-playbook/references/anti-slop-checklist.md).

## Exit gate

Proceed to [lp-art-direction](../lp-art-direction/SKILL.md) only when both `docs/lp/design-brief.md` and `docs/lp/copy-deck.md` exist, contain zero lorem ipsum or banned buzzwords, and map every section to a clear visitor question.
