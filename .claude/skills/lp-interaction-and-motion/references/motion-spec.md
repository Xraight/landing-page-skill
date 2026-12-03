# Motion and interaction patterns

Use these proven, stack-agnostic patterns in `docs/lp/interaction-spec.md`. Implement them using CSS transitions, CSS `@keyframes`, Web Animations API, View Transitions, or the target repository's motion library.

## Motion token baseline

```css
:root {
  --duration-fast: 150ms;
  --duration-base: 240ms;
  --duration-slow: 420ms;
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 1ms;
    --duration-base: 1ms;
    --duration-slow: 1ms;
  }
}
```

## High-impact interactive modules

Choose one or two modules that directly prove the product's value proposition.

1. **Interactive workflow switcher.** Horizontal or vertical tabs (`role="tablist"`) where clicking or using arrow keys swaps both an explanation and a live visual state (UI frame, diagram, or output) with a crisp 200ms crossfade and active indicator slide.
2. **Live pricing or ROI estimator.** Interactive billing toggle (monthly vs annual) or slider updating concrete numbers in real time with `tabular-nums` so digits never jitter horizontally.
3. **Before-and-after comparison.** Draggable and keyboard-accessible divider (`role="slider"`) comparing raw vs processed output, old vs new workflow, or light vs dark theme.
4. **Copyable command or live sandbox.** One-click copy button with immediate inline confirmation ("Copied") and optional tab switcher across package managers or languages.
5. **Interactive FAQ accordion.** Smooth expand/collapse using CSS grid row transition (`grid-template-rows: 0fr` to `1fr`) or native `<details>` with accessible chevron rotation.

## Tactile micro-interaction checklist

- **Primary CTA button.** Subtle lift or surface shift on hover (`translateY(-1px)`), tactile press feedback (`scale(0.98)`), clear 2px high-contrast `:focus-visible` ring with 2px offset.
- **Form inputs.** Immediate inline validation on blur (never shouting errors before the user finishes typing), clear disabled/loading state on submit, accessible `aria-live="polite"` confirmation message.
- **Navigation links.** Crisp active indicator and accessible mobile menu drawer that traps focus and closes on `Escape`.
