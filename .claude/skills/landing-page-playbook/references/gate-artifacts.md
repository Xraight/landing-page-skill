# Gate artifacts

Each phase writes a concise markdown artifact under `docs/lp/` in the target project. Later phases read these files as the single source of truth.

## Phase 1 artifacts

### `docs/lp/design-brief.md`
Required sections:
- **Product summary.** What the product does in one concrete sentence.
- **Target audience.** Specific role, context, and current pain point.
- **Primary conversion goal.** One measurable action (signup, demo booking, install, purchase).
- **Secondary action.** Optional lower-friction path (view docs, watch demo, inspect pricing).
- **Proof inventory.** Real numbers, customer quotes, benchmarks, or live demos available to show.
- **Top objections.** The three strongest reasons a visitor hesitates, paired with factual answers.

### `docs/lp/copy-deck.md`
Required sections:
- **Section map.** Ordered list of page sections with each section's job.
- **Hero copy.** Headline (max 10 words), subheadline (max 25 words), primary CTA label, secondary CTA label, and trust anchor.
- **Body sections.** Exact headlines, micro-copy, labels, and proof blocks for every section.
- **FAQ or objection block.** Exact questions and direct answers.
- **Final CTA and footer.** Closing headline, CTA label, and required links.

## Phase 2 artifact

### `docs/lp/design-system.md`
Required sections:
- **Aesthetic direction.** Named visual archetype and 3 concrete visual rules.
- **Typography.** Display font, body font, monospace font (if needed), modular scale (h1 to caption), line heights, and tracking.
- **Color tokens.** Semantic surface, ink, border, accent, and status tokens with verified contrast ratios.
- **Spacing and layout.** Base unit, container max-width, section vertical rhythm, and responsive breakpoints (375px, 768px, 1280px, 1440px).
- **Surface and elevation rules.** Border treatments, shadow scale, and radius scale.

## Phase 3 artifact

### `docs/lp/interaction-spec.md`
Required sections:
- **Interactive modules.** One or more interactive components (live demo, calculator, tabbed preview, filterable showcase) with states and keyboard behavior.
- **Motion tokens.** Duration scale, easing curves, and stagger limits.
- **Scroll and transition choreography.** Which elements animate, on what trigger, and using which GPU-composited properties.
- **Reduced motion fallback.** Exact behavior when `prefers-reduced-motion: reduce` is active.

## Phase 5 artifact

### `docs/lp/verification-report.md`
Required sections:
- **Viewport checks.** Pass or fail status at 1440px, 768px, and 375px with overflow and layout notes.
- **Accessibility checks.** Keyboard tab order, focus visibility, heading hierarchy, alt text, and contrast verification.
- **Interactive checks.** Every CTA, form, toggle, and interactive module tested live.
- **Performance checks.** LCP, CLS, INP or interaction responsiveness, and asset weight notes.
- **Open defects.** Any unresolved issues blocking release.
