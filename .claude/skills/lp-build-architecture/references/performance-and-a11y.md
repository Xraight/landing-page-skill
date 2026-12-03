# Performance, accessibility, and SEO baseline

Apply these stack-agnostic engineering rules during Phase 4 implementation.

## Core Web Vitals targets

- **LCP (Largest Contentful Paint) < 2.5s.**
  - Mark the hero image with `fetchpriority="high"` and `loading="eager"`.
  - Preload critical display/body webfont files (`rel="preload" as="font" crossorigin`) or load only the weights actually used.
  - Inline critical above-the-fold styles or keep the CSS bundle small and non-blocking.
- **CLS (Cumulative Layout Shift) < 0.1.**
  - Set explicit `width` and `height` attributes or CSS `aspect-ratio` on every image, video, SVG container, and iframe.
  - Reserve fixed heights for dynamic banners, pricing numbers (`font-variant-numeric: tabular-nums`), and interactive previews.
  - Pair custom webfonts with `font-display: swap` and compatible fallback metrics.
- **INP (Interaction to Next Paint) < 200ms.**
  - Keep event handlers lightweight; avoid synchronous layout reads (`getBoundingClientRect`, `offsetHeight`) inside scroll or pointermove listeners.
  - Use `IntersectionObserver` for scroll-triggered reveals instead of raw scroll listeners.
  - Lazy-load below-the-fold images (`loading="lazy" decoding="async"`) and defer non-critical scripts.

## Accessibility baseline (WCAG 2.1 AA)

- **Skip link.** Provide a visually hidden "Skip to main content" link as the first focusable element that becomes visible on `:focus`.
- **Contrast.** Normal text >= 4.5:1, large text and interactive control borders/icons >= 3:1.
- **Forms.** Every input has a visible `<label>` (never placeholder-only), clear error text linked via `aria-describedby`, and `autocomplete` attributes where appropriate.
- **Images and icons.** Meaningful images have concise `alt` text; decorative SVGs and icons carry `aria-hidden="true"`.
- **Landmarks.** One `<main>`, one `<h1>`, and descriptive `aria-label` on `<nav>` when multiple navigation blocks exist.

## Metadata and sharing

Include in `<head>`:
- Descriptive `<title>` (50 to 60 characters) and `<meta name="description">` (120 to 160 characters).
- `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Canonical URL, favicon, and Open Graph (`og:title`, `og:description`, `og:image`, `og:type`) plus Twitter card tags.
