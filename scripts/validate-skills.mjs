#!/usr/bin/env node
/**
 * Structural validator for the landing-page-playbook Claude Code skill suite.
 *
 * Checks:
 * 1. .claude-plugin/plugin.json exists, parses as valid JSON, and lists existing skill directories.
 * 2. Every directory under .claude/skills/ is registered in plugin.json and has a SKILL.md file.
 * 3. Every SKILL.md has valid YAML frontmatter with `name` (matching directory name) and non-empty `description`.
 * 4. Every SKILL.md is under 24,000 bytes (progressive disclosure budget).
 * 5. Every relative markdown link across .claude/skills/, docs/, and README.md resolves to an existing file.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SKILLS_DIR = path.join(ROOT, ".claude", "skills");
const PLUGIN_MANIFEST = path.join(ROOT, ".claude-plugin", "plugin.json");
const MARKETPLACE_MANIFEST = path.join(ROOT, ".claude-plugin", "marketplace.json");
const MAX_SKILL_BYTES = 24_000;

const errors = [];
const stats = {
  skillsChecked: 0,
  markdownFilesChecked: 0,
  linksChecked: 0,
};

function fail(message) {
  errors.push(message);
}

/**
 * Parses top-level `name` and `description` from a SKILL.md YAML frontmatter block.
 */
function parseFrontmatter(content, filePath) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    fail(`${filePath}: missing YAML frontmatter block`);
    return null;
  }

  const lines = match[1].split(/\r?\n/);
  let name = "";
  let descriptionLines = [];
  let inDescription = false;

  for (const line of lines) {
    if (/^[a-zA-Z0-9_-]+:/.test(line)) {
      inDescription = false;
      const sepIndex = line.indexOf(":");
      const key = line.slice(0, sepIndex).trim();
      const rawValue = line.slice(sepIndex + 1).trim();

      if (key === "name") {
        name = rawValue.replace(/^["']|["']$/g, "");
      } else if (key === "description") {
        inDescription = true;
        if (rawValue && ![">-", ">", "|-", "|"].includes(rawValue)) {
          descriptionLines.push(rawValue.replace(/^["']|["']$/g, ""));
        }
      }
      continue;
    }

    if (inDescription && /^\s+/.test(line)) {
      const trimmed = line.trim();
      if (trimmed) {
        descriptionLines.push(trimmed);
      }
    }
  }

  const description = descriptionLines.join(" ").trim();
  return { name, description };
}

/**
 * Recursively collects all .md files under a directory.
 */
function collectMarkdownFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Validates all relative markdown links inside a markdown file.
 */
function validateLinks(filePath) {
  stats.markdownFilesChecked += 1;
  const raw = fs.readFileSync(filePath, "utf8");
  // Strip fenced code blocks so example markdown syntax is not validated as real links.
  const content = raw.replace(/```[\s\S]*?```/g, "");
  const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;

  for (const match of content.matchAll(linkRegex)) {
    const target = match[1].trim();
    if (
      target.startsWith("http://") ||
      target.startsWith("https://") ||
      target.startsWith("mailto:") ||
      target.startsWith("#")
    ) {
      continue;
    }

    const [relativePath] = target.split("#");
    if (!relativePath) continue;

    stats.linksChecked += 1;
    const resolved = path.resolve(path.dirname(filePath), relativePath);
    if (!fs.existsSync(resolved)) {
      const relFile = path.relative(ROOT, filePath);
      fail(`${relFile}: broken relative link "${target}"`);
    }
  }
}

function main() {
  // 1. Validate plugin manifest
  if (!fs.existsSync(PLUGIN_MANIFEST)) {
    fail("Missing .claude-plugin/plugin.json");
  }

  let manifest = null;
  if (fs.existsSync(PLUGIN_MANIFEST)) {
    try {
      manifest = JSON.parse(fs.readFileSync(PLUGIN_MANIFEST, "utf8"));
    } catch (err) {
      fail(`.claude-plugin/plugin.json: invalid JSON (${err.message})`);
    }
  }

  // 1b. Validate marketplace manifest
  if (!fs.existsSync(MARKETPLACE_MANIFEST)) {
    fail("Missing .claude-plugin/marketplace.json");
  } else {
    try {
      const marketplace = JSON.parse(fs.readFileSync(MARKETPLACE_MANIFEST, "utf8"));
      if (!marketplace.name || typeof marketplace.name !== "string") {
        fail(".claude-plugin/marketplace.json: missing string `name`");
      }
      if (!marketplace.owner || typeof marketplace.owner.name !== "string" || !marketplace.owner.name.trim()) {
        fail(".claude-plugin/marketplace.json: missing `owner.name`");
      }
      if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0) {
        fail(".claude-plugin/marketplace.json: `plugins` must be a non-empty array");
      } else {
        for (const entry of marketplace.plugins) {
          if (!entry.name || !entry.source) {
            fail(".claude-plugin/marketplace.json: each plugin entry requires `name` and `source`");
            continue;
          }
          const resolvedSource = path.resolve(ROOT, entry.source);
          if (!fs.existsSync(resolvedSource)) {
            fail(`.claude-plugin/marketplace.json: plugin source does not exist "${entry.source}"`);
          }
          if (resolvedSource === ROOT && manifest && manifest.name && entry.name !== manifest.name) {
            fail(
              `.claude-plugin/marketplace.json: root plugin name "${entry.name}" must match plugin.json name "${manifest.name}"`
            );
          }
        }
      }
    } catch (err) {
      fail(`.claude-plugin/marketplace.json: invalid JSON (${err.message})`);
    }
  }

  if (!fs.existsSync(SKILLS_DIR)) {
    fail("Missing .claude/skills directory");
  }

  // 2. Discover skill folders on disk
  const diskSkills = fs.existsSync(SKILLS_DIR)
    ? fs
        .readdirSync(SKILLS_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];

  if (diskSkills.length === 0) {
    fail("No skill directories found under .claude/skills/");
  }

  // 3. Cross-check plugin.json skills list
  if (manifest) {
    if (!Array.isArray(manifest.skills) || manifest.skills.length === 0) {
      fail(".claude-plugin/plugin.json: `skills` must be a non-empty array");
    } else {
      const manifestSkillNames = new Set();
      for (const skillRelPath of manifest.skills) {
        const fullSkillDir = path.resolve(ROOT, skillRelPath);
        if (!fs.existsSync(fullSkillDir)) {
          fail(`.claude-plugin/plugin.json: skill path does not exist "${skillRelPath}"`);
        }
        manifestSkillNames.add(path.basename(skillRelPath));
      }

      for (const dirName of diskSkills) {
        if (!manifestSkillNames.has(dirName)) {
          fail(`.claude-plugin/plugin.json: unregistered skill directory "${dirName}"`);
        }
      }
    }
  }

  // 4. Validate each skill's SKILL.md
  for (const dirName of diskSkills) {
    stats.skillsChecked += 1;
    const skillFile = path.join(SKILLS_DIR, dirName, "SKILL.md");
    const relSkillFile = path.relative(ROOT, skillFile);

    if (!fs.existsSync(skillFile)) {
      fail(`${relSkillFile}: missing SKILL.md`);
      continue;
    }

    const byteLength = fs.statSync(skillFile).size;
    if (byteLength > MAX_SKILL_BYTES) {
      fail(`${relSkillFile}: exceeds ${MAX_SKILL_BYTES} bytes (${byteLength} bytes)`);
    }

    const content = fs.readFileSync(skillFile, "utf8");
    const fm = parseFrontmatter(content, relSkillFile);
    if (fm) {
      if (!fm.name) {
        fail(`${relSkillFile}: frontmatter missing \`name\``);
      } else if (fm.name !== dirName) {
        fail(`${relSkillFile}: frontmatter \`name\` ("${fm.name}") must match directory "${dirName}"`);
      } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.name)) {
        fail(`${relSkillFile}: frontmatter \`name\` ("${fm.name}") must be lowercase kebab-case`);
      }

      if (!fm.description) {
        fail(`${relSkillFile}: frontmatter missing \`description\``);
      }
    }
  }

  // 5. Validate all markdown links across skills, docs, and README
  const mdFiles = [
    ...collectMarkdownFiles(SKILLS_DIR),
    ...collectMarkdownFiles(path.join(ROOT, "docs")),
  ];
  const readmePath = path.join(ROOT, "README.md");
  if (fs.existsSync(readmePath)) {
    mdFiles.push(readmePath);
  }

  for (const mdFile of mdFiles) {
    validateLinks(mdFile);
  }

  // Report results
  if (errors.length > 0) {
    console.error("Skill suite validation failed:\n");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error(
      `\nChecked ${stats.skillsChecked} skills, ${stats.markdownFilesChecked} markdown files, ${stats.linksChecked} relative links.`
    );
    process.exit(1);
  }

  console.log(
    `Skill suite validation passed: ${stats.skillsChecked} skills, ${stats.markdownFilesChecked} markdown files, ${stats.linksChecked} relative links verified.`
  );
}

main();
