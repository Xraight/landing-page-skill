# Anti-slop checklist

Reject and revise any landing page draft that exhibits these generic patterns.

## Visual tells

- **Default purple-blue SaaS gradients.** Dark navy background with neon indigo and cyan glow blobs behind every card.
- **Unmodified system or default AI font stacks.** Using Inter, Roboto, or system-ui for both display headlines and body text with no typographic contrast.
- **Uniform 3-column icon card grids.** Repeating three identical bordered boxes with a generic circle icon, a 3-word title, and two lines of text in multiple sections.
- **Weak visual hierarchy.** Headlines barely larger than subheadings, low contrast body text below 4.5:1, or equal visual weight across every element on the screen.
- **Decorative glassmorphism overload.** Frosted blur cards stacked over busy backgrounds that reduce text legibility.
- **Stock illustration mismatch.** Mixing flat vector cartoons, 3D glossy renders, and real photography on the same page without a unified art style.

## Copy tells

- **Empty hero buzzwords.** Headlines like "Revolutionize your workflow", "Unlock the power of AI", or "Next-generation platform for modern teams".
- **Fake social proof.** Unverified metrics, invented testimonials, or placeholder logos labeled "Company A".
- **Vague CTAs.** Primary buttons labeled "Learn more", "Submit", or "Click here" instead of naming the action and outcome.
- **Wall-of-text sections.** Paragraphs longer than three lines in scanning zones without visual anchors or scannable structure.

## Interaction and layout tells

- **Static product claims.** Describing an interactive product in prose instead of letting the visitor click, toggle, filter, or preview a live slice of it.
- **Scroll-jacking or slow reveals.** Blocking native scroll speed or hiding above-the-fold content behind 1-second opacity fades.
- **Broken mobile stacking.** Horizontal overflow at 375px, overlapping sticky headers, or tap targets smaller than 44x44px.
- **Animation without reduced-motion support.** Continuous parallax, marquee, or bounce effects that ignore `prefers-reduced-motion: reduce`.
