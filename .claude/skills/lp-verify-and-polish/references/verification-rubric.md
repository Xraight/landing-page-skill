# Verification rubric

Use this pass/fail rubric during Phase 5. Any failure in a **Blocking** row stops release until fixed and re-verified.

## Blocking checks

| Category | Check | Pass criterion |
| :--- | :--- | :--- |
| Layout | Horizontal overflow | `scrollWidth <= innerWidth` at 375px, 768px, and 1440px |
| Layout | Above-the-fold clarity | Headline, value prop, primary CTA, and hero visual visible on desktop without vertical clipping |
| Runtime | Console and network | Zero console errors, zero uncaught exceptions, zero broken images or 404 assets |
| Interactivity | Primary conversion path | Primary CTA and forms work end-to-end with clear feedback |
| Interactivity | Interactive modules | Every custom demo, tablist, toggle, or slider updates state cleanly via pointer and keyboard |
| Accessibility | Keyboard navigation | Full page reachable via `Tab` with visible `:focus-visible` indicator and working skip link |
| Accessibility | Contrast and semantics | Single `<h1>`, valid heading hierarchy, body contrast >= 4.5:1, UI contrast >= 3:1 |
| Motion | Reduced motion | `prefers-reduced-motion: reduce` disables parallax/translations and leaves zero hidden (`opacity: 0`) sections |
| Copy | Placeholder check | Zero lorem ipsum, zero `[NEEDS REAL PROOF]` markers, zero invented metrics |

## Polish checks (recommended before launch)

| Category | Check | Target |
| :--- | :--- | :--- |
| Performance | Largest Contentful Paint (LCP) | < 2.5s on simulated 4G / desktop |
| Performance | Cumulative Layout Shift (CLS) | < 0.1 across initial load and interaction |
| Performance | Interaction to Next Paint (INP) | < 200ms on interactive controls |
| Visual craft | Anti-slop audit | Zero generic template patterns from `anti-slop-checklist.md` |
| Metadata | Social and SEO | Valid `<title>`, meta description, favicon, and Open Graph tags |
