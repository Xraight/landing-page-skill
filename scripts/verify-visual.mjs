#!/usr/bin/env node
/**
 * Layer 1 deterministic DOM, geometry, contrast, and reduced-motion probe
 * plus Layer 2 annotated screenshot generator for landing page verification.
 *
 * Usage:
 *   node scripts/verify-visual.mjs --url http://host.docker.internal:3000 --out ./audit-visual
 *
 * Exit codes:
 *   0 - Zero blocking defects across desktop (1440px), tablet (768px), and mobile (375px).
 *   1 - One or more blocking defects detected (details written to <out>/report.json).
 *   2 - Invalid arguments or target URL unreachable.
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 375, height: 812 },
];

/**
 * Parses CLI flags `--url` and `--out`, falling back to environment variables.
 */
function parseArgs(argv) {
  const args = { url: process.env.TARGET_URL || "", out: process.env.OUT_DIR || "audit-visual" };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--url" && argv[i + 1]) {
      args.url = argv[i + 1];
      i += 1;
    } else if (argv[i] === "--out" && argv[i + 1]) {
      args.out = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

/**
 * Evaluates deterministic DOM, geometry, typography, contrast, and touch-target
 * assertions inside the currently loaded page viewport.
 */
async function auditViewportInPage(page, viewportName) {
  return page.evaluate((vpName) => {
    const blocking = [];
    const warnings = [];

    function selectorFor(el) {
      if (!el || el.nodeType !== 1) return "unknown";
      if (el.id) return `#${el.id}`;
      const tag = el.tagName.toLowerCase();
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
          : "";
      return `${tag}${cls}`;
    }

    function parseRgb(str) {
      const m = str && str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
    }

    function luminance({ r, g, b }) {
      const [rs, gs, bs] = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    }

    function contrastRatio(fg, bg) {
      const l1 = luminance(fg);
      const l2 = luminance(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function resolveBackground(el) {
      let current = el;
      while (current && current.nodeType === 1) {
        const bg = parseRgb(getComputedStyle(current).backgroundColor);
        if (bg && bg.a > 0.1) return bg;
        current = current.parentElement;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    }

    function isVisible(el) {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    }

    // 1. Horizontal overflow
    const scrollWidth = document.documentElement.scrollWidth;
    const innerWidth = window.innerWidth;
    if (scrollWidth > innerWidth) {
      blocking.push({
        type: "horizontal-overflow",
        viewport: vpName,
        selector: "html",
        detail: `scrollWidth (${scrollWidth}px) exceeds innerWidth (${innerWidth}px)`,
      });
    }

    // 2. Broken images
    for (const img of document.querySelectorAll("img")) {
      if (!img.complete || img.naturalWidth === 0) {
        blocking.push({
          type: "broken-image",
          viewport: vpName,
          selector: selectorFor(img),
          detail: `Image failed to load: ${img.getAttribute("src") || "(empty src)"}`,
        });
      }
    }

    // 3. Heading semantics and typography scale
    const h1s = Array.from(document.querySelectorAll("h1"));
    if (h1s.length !== 1) {
      blocking.push({
        type: "heading-hierarchy",
        viewport: vpName,
        selector: "h1",
        detail: `Expected exactly 1 <h1>, found ${h1s.length}`,
      });
    } else {
      const h1Size = parseFloat(getComputedStyle(h1s[0]).fontSize);
      const bodySize = parseFloat(getComputedStyle(document.body).fontSize) || 16;
      const ratio = Number((h1Size / bodySize).toFixed(2));
      if (ratio < 1.75) {
        blocking.push({
          type: "typography-scale",
          viewport: vpName,
          selector: selectorFor(h1s[0]),
          detail: `h1/body size ratio is ${ratio} (${h1Size}px / ${bodySize}px), expected >= 1.75`,
        });
      }
    }

    const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
    let prevLevel = 0;
    for (const h of headings) {
      const level = Number(h.tagName.slice(1));
      if (prevLevel > 0 && level > prevLevel + 1) {
        warnings.push({
          type: "skipped-heading-level",
          viewport: vpName,
          selector: selectorFor(h),
          detail: `Heading jumps from h${prevLevel} to h${level}`,
        });
      }
      prevLevel = level;
    }

    // 4. WCAG contrast check on visible text elements
    const textElements = Array.from(
      document.querySelectorAll("h1, h2, h3, h4, p, a, button, li, label")
    ).filter(isVisible);

    for (const el of textElements) {
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join("");
      if (!directText) continue;

      const style = getComputedStyle(el);
      const fg = parseRgb(style.color);
      if (!fg) continue;
      const bg = resolveBackground(el);
      const ratio = Number(contrastRatio(fg, bg).toFixed(2));
      const fontSize = parseFloat(style.fontSize);
      const isBold = Number(style.fontWeight) >= 700 || style.fontWeight === "bold";
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && isBold);
      const minRatio = isLarge ? 3.0 : 4.5;

      if (ratio < minRatio) {
        blocking.push({
          type: "low-contrast",
          viewport: vpName,
          selector: selectorFor(el),
          detail: `Contrast ratio ${ratio}:1 is below ${minRatio}:1 (${style.color} on rgb(${bg.r}, ${bg.g}, ${bg.b}))`,
        });
      }
    }

    // 5. Clipped text containers
    for (const el of textElements) {
      const style = getComputedStyle(el);
      if (style.overflowY === "hidden" && el.scrollHeight > el.clientHeight + 2) {
        blocking.push({
          type: "clipped-text",
          viewport: vpName,
          selector: selectorFor(el),
          detail: `Text overflows hidden container (scrollHeight ${el.scrollHeight}px > clientHeight ${el.clientHeight}px)`,
        });
      }
    }

    // 6. Sibling element overlap detection
    const containers = Array.from(document.querySelectorAll("section, main, header, footer, article, div"));
    const seenPairs = new Set();
    for (const container of containers) {
      const children = Array.from(container.children).filter(isVisible);
      for (let i = 0; i < children.length; i += 1) {
        for (let j = i + 1; j < children.length; j += 1) {
          const a = children[i];
          const b = children[j];
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          const overlapX = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const overlapY = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (overlapX > 4 && overlapY > 4) {
            const key = `${selectorFor(a)}::${selectorFor(b)}`;
            if (!seenPairs.has(key)) {
              seenPairs.add(key);
              blocking.push({
                type: "element-overlap",
                viewport: vpName,
                selector: `${selectorFor(a)} & ${selectorFor(b)}`,
                detail: `Sibling elements overlap by ${Math.round(overlapX)}x${Math.round(overlapY)}px`,
              });
            }
          }
        }
      }
    }

    // 7. Mobile touch targets
    if (vpName === "mobile") {
      const interactives = Array.from(document.querySelectorAll("a, button, input, select, textarea")).filter(
        isVisible
      );
      for (const el of interactives) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 40) {
          blocking.push({
            type: "small-touch-target",
            viewport: vpName,
            selector: selectorFor(el),
            detail: `Touch target is ${Math.round(rect.width)}x${Math.round(rect.height)}px, expected >= 40x40px`,
          });
        }
      }
    }

    return {
      viewport: vpName,
      metrics: {
        scrollWidth,
        innerWidth,
        totalHeight: document.documentElement.scrollHeight,
        headingCount: headings.length,
      },
      blocking,
      warnings,
    };
  }, viewportName);
}

/**
 * Injects temporary bounding-box guides and selector badges for Layer 2 Vision Critic review,
 * takes an annotated screenshot, then removes the overlay cleanly.
 */
async function captureAnnotatedScreenshot(page, outputPath) {
  await page.evaluate(() => {
    const overlay = document.createElement("div");
    overlay.id = "__lp_visual_probe_overlay";
    overlay.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;";

    const targets = document.querySelectorAll("header, nav, section, footer, h1, a.cta, button");
    let idx = 1;
    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) continue;

      const box = document.createElement("div");
      box.style.cssText = [
        "position:absolute",
        `top:${rect.top + window.scrollY}px`,
        `left:${rect.left + window.scrollX}px`,
        `width:${rect.width}px`,
        `height:${rect.height}px`,
        "border:2px solid #e11d48",
        "box-sizing:border-box",
      ].join(";");

      const label = document.createElement("span");
      const idOrTag = el.id ? `#${el.id}` : el.tagName.toLowerCase();
      label.textContent = `${idx}: ${idOrTag}`;
      label.style.cssText =
        "position:absolute;top:0;left:0;background:#e11d48;color:#fff;font:600 11px/1.2 monospace;padding:2px 5px;";

      box.appendChild(label);
      overlay.appendChild(box);
      idx += 1;
    }
    document.body.appendChild(overlay);
  });

  await page.screenshot({ path: outputPath, fullPage: true });

  await page.evaluate(() => {
    const overlay = document.getElementById("__lp_visual_probe_overlay");
    if (overlay) overlay.remove();
  });
}

async function main() {
  const { url, out } = parseArgs(process.argv.slice(2));
  if (!url) {
    console.error("Usage: node scripts/verify-visual.mjs --url <http://...> [--out <dir>]");
    process.exit(2);
  }

  fs.mkdirSync(out, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const report = {
    url,
    timestamp: new Date().toISOString(),
    viewports: [],
    reducedMotion: { blocking: [] },
    runtimeErrors: [],
    summary: { blockingCount: 0, warningCount: 0, passed: false },
  };

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          report.runtimeErrors.push({
            type: "console-error",
            viewport: vp.name,
            detail: msg.text(),
          });
        }
      });
      page.on("pageerror", (err) => {
        report.runtimeErrors.push({
          type: "page-error",
          viewport: vp.name,
          detail: err.message,
        });
      });
      page.on("response", (res) => {
        if (res.status() >= 400) {
          report.runtimeErrors.push({
            type: "http-error",
            viewport: vp.name,
            detail: `${res.status()} ${res.url()}`,
          });
        }
      });

      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);

      const vpResult = await auditViewportInPage(page, vp.name);
      report.viewports.push(vpResult);

      await page.screenshot({ path: path.join(out, `${vp.name}-fold.png`), fullPage: false });
      if (vp.name === "desktop" || vp.name === "mobile") {
        await page.screenshot({ path: path.join(out, `${vp.name}-full.png`), fullPage: true });
        await captureAnnotatedScreenshot(page, path.join(out, `${vp.name}-annotated.png`));
      }

      await context.close();
    }

    // Reduced-motion check on desktop viewport
    const rmContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmContext.newPage();
    await rmPage.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    const stuckSections = await rmPage.evaluate(() => {
      const issues = [];
      for (const sec of document.querySelectorAll("section")) {
        const style = getComputedStyle(sec);
        if (style.display !== "none" && Number(style.opacity) === 0) {
          const id = sec.id ? `#${sec.id}` : sec.className ? `.${sec.className.split(/\s+/)[0]}` : "section";
          issues.push({
            type: "reduced-motion-hidden",
            viewport: "desktop-reduced-motion",
            selector: id,
            detail: "Section remains at opacity: 0 when prefers-reduced-motion: reduce is active",
          });
        }
      }
      return issues;
    });
    report.reducedMotion.blocking.push(...stuckSections);
    await rmContext.close();
  } finally {
    await browser.close();
  }

  const allBlocking = [
    ...report.runtimeErrors,
    ...report.reducedMotion.blocking,
    ...report.viewports.flatMap((v) => v.blocking),
  ];
  const allWarnings = report.viewports.flatMap((v) => v.warnings);

  report.summary = {
    blockingCount: allBlocking.length,
    warningCount: allWarnings.length,
    passed: allBlocking.length === 0,
  };

  const reportPath = path.join(out, "report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  if (!report.summary.passed) {
    console.error(`Visual probe FAILED (${allBlocking.length} blocking defects). Report: ${reportPath}`);
    for (const item of allBlocking) {
      console.error(`  [${item.viewport}] ${item.type} (${item.selector || "runtime"}): ${item.detail}`);
    }
    process.exit(1);
  }

  console.log(
    `Visual probe PASSED across 3 viewports (0 blocking defects, ${allWarnings.length} warnings). Report: ${reportPath}`
  );
}

main().catch((err) => {
  console.error(`Visual probe crashed: ${err.message}`);
  process.exit(2);
});
