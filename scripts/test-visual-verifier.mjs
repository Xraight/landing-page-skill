#!/usr/bin/env node
/**
 * Self-test for scripts/verify-visual.mjs.
 *
 * Serves two local HTML fixtures over an ephemeral HTTP server and proves:
 * 1. tests/fixtures/good-landing.html passes with exit code 0 and 0 blocking defects.
 * 2. tests/fixtures/broken-landing.html fails with exit code 1 and detects every
 *    seeded defect category (horizontal-overflow, typography-scale, low-contrast,
 *    element-overlap, small-touch-target, broken-image, reduced-motion-hidden).
 */

import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const FIXTURES_DIR = path.join(ROOT, "tests", "fixtures");
const VERIFIER = path.join(ROOT, "scripts", "verify-visual.mjs");

const EXPECTED_DEFECT_TYPES = [
  "horizontal-overflow",
  "typography-scale",
  "low-contrast",
  "element-overlap",
  "small-touch-target",
  "broken-image",
  "reduced-motion-hidden",
];

function runVerifier(args) {
  return new Promise((resolve) => {
    const child = spawn("node", [VERIFIER, ...args], { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (status) => {
      resolve({ status, stdout, stderr });
    });
  });
}

function startFixtureServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const filePath = path.join(FIXTURES_DIR, path.basename(reqPath));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(filePath).pipe(res);
        return;
      }
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    });

    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function main() {
  const { server, baseUrl } = await startFixtureServer();
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "lp-visual-test-"));
  const failures = [];

  try {
    // 1. Positive control: good-landing.html must pass cleanly
    const goodOut = path.join(tmpRoot, "good");
    const goodRun = await runVerifier(["--url", `${baseUrl}/good-landing.html`, "--out", goodOut]);

    if (goodRun.status !== 0) {
      failures.push(`good-landing.html exited ${goodRun.status}, expected 0:\n${goodRun.stderr}`);
    } else {
      const goodReport = JSON.parse(fs.readFileSync(path.join(goodOut, "report.json"), "utf8"));
      if (!goodReport.summary.passed || goodReport.summary.blockingCount !== 0) {
        failures.push(`good-landing.html report did not pass cleanly: ${JSON.stringify(goodReport.summary)}`);
      }
      for (const png of ["desktop-fold.png", "desktop-annotated.png", "mobile-annotated.png"]) {
        if (!fs.existsSync(path.join(goodOut, png))) {
          failures.push(`good-landing.html missing expected screenshot: ${png}`);
        }
      }
    }

    // 2. Negative control: broken-landing.html must fail and catch every seeded defect
    const brokenOut = path.join(tmpRoot, "broken");
    const brokenRun = await runVerifier(["--url", `${baseUrl}/broken-landing.html`, "--out", brokenOut]);

    if (brokenRun.status !== 1) {
      failures.push(`broken-landing.html exited ${brokenRun.status}, expected 1`);
    } else {
      const brokenReport = JSON.parse(fs.readFileSync(path.join(brokenOut, "report.json"), "utf8"));
      const detectedTypes = new Set([
        ...brokenReport.runtimeErrors.map((e) => e.type),
        ...brokenReport.reducedMotion.blocking.map((e) => e.type),
        ...brokenReport.viewports.flatMap((v) => v.blocking.map((e) => e.type)),
      ]);

      for (const expectedType of EXPECTED_DEFECT_TYPES) {
        if (!detectedTypes.has(expectedType)) {
          failures.push(
            `broken-landing.html failed to detect seeded defect "${expectedType}". Detected: ${[...detectedTypes].join(", ")}`
          );
        }
      }
    }
  } finally {
    server.close();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  if (failures.length > 0) {
    console.error("Visual verifier self-test FAILED:\n");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(
    `Visual verifier self-test PASSED: good-landing.html passed (0 defects) and broken-landing.html caught all ${EXPECTED_DEFECT_TYPES.length} seeded defect categories.`
  );
}

main().catch((err) => {
  console.error(`Self-test crashed: ${err.message}`);
  process.exit(1);
});
