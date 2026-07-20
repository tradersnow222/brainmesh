#!/usr/bin/env node
// BrainMesh manifest + registry validator. Zero dependencies on purpose:
// contributors should be able to run this with nothing but Node 18+ (or Bun).
//
// Usage:
//   node scripts/validate-manifests.mjs                # full registry check
//   node scripts/validate-manifests.mjs path/a.json    # check specific files only
//
// Field rules mirror spec/brain-manifest.schema.json. If you change one,
// change both (tracked as a CI TODO in ROADMAP.md: generate this from schema).

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import process from "node:process";

const ROOT = new URL("..", import.meta.url).pathname;
const BRAINS_DIR = join(ROOT, "registry", "brains");
const INDEX_PATH = join(ROOT, "registry", "index.json");

const HANDLE_RE = /^[a-z0-9][a-z0-9-]{1,38}$/;
const GITHUB_RE = /^[A-Za-z0-9-]{1,39}$/;
const TOPIC_RE = /^[a-z0-9][a-z0-9 /+.-]{0,48}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SYSTEMS = new Set(["gbrain", "obsidian", "other"]);
const AUTH_METHODS = new Set(["none", "bearer", "oauth2.1"]);
const SIGNING_METHODS = new Set(["minisign", "ssh", "sigstore"]);

let failures = 0;
const fail = (file, msg) => {
  failures += 1;
  console.error(`FAIL  ${file}: ${msg}`);
};
const ok = (file) => console.log(`ok    ${file}`);

const isHttps = (v) => {
  if (typeof v !== "string") return false;
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
};

function loadJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fail(file, `invalid JSON (${e.message})`);
    return null;
  }
}

function validateManifest(file, m) {
  const before = failures;
  const name = basename(file);

  for (const k of [
    "manifest_version",
    "handle",
    "display_name",
    "owner",
    "system",
    "topics",
    "access_terms",
    "updated_at",
  ]) {
    if (m[k] === undefined) fail(file, `missing required field "${k}"`);
  }

  if (m.manifest_version !== undefined && m.manifest_version !== "0.1") {
    fail(file, `manifest_version must be "0.1", got "${m.manifest_version}"`);
  }

  if (typeof m.handle === "string") {
    if (!HANDLE_RE.test(m.handle)) {
      fail(file, `handle "${m.handle}" must match ${HANDLE_RE}`);
    }
    const expected = `${m.handle}.brain.json`;
    if (name !== expected && name !== "example.brain.json") {
      fail(file, `filename must be ${expected}, got ${name}`);
    }
  }

  if (m.display_name !== undefined) {
    if (typeof m.display_name !== "string" || m.display_name.length < 1 || m.display_name.length > 80) {
      fail(file, "display_name must be a string of 1..80 chars");
    }
  }

  if (m.owner !== undefined) {
    if (typeof m.owner !== "object" || m.owner === null) {
      fail(file, "owner must be an object");
    } else {
      if (typeof m.owner.name !== "string" || !m.owner.name.length) {
        fail(file, "owner.name is required");
      }
      if (typeof m.owner.github !== "string" || !GITHUB_RE.test(m.owner.github)) {
        fail(file, "owner.github must be a valid GitHub username");
      }
    }
  }

  if (m.system !== undefined) {
    if (typeof m.system !== "object" || m.system === null || !SYSTEMS.has(m.system.type)) {
      fail(file, `system.type must be one of: ${[...SYSTEMS].join(", ")}`);
    } else if (m.system.type === "other" && !m.system.name) {
      fail(file, 'system.name is required when system.type is "other"');
    }
  }

  if (m.public_subset === undefined && m.endpoint === undefined) {
    fail(file, "at least one of public_subset or endpoint is required");
  }

  if (m.public_subset !== undefined) {
    if (!isHttps(m.public_subset?.repo_url)) {
      fail(file, "public_subset.repo_url must be an https URL");
    }
    if (m.public_subset?.paths !== undefined && !Array.isArray(m.public_subset.paths)) {
      fail(file, "public_subset.paths must be an array of strings");
    }
  }

  if (m.endpoint !== undefined) {
    if (!isHttps(m.endpoint?.mcp_url)) {
      fail(file, "endpoint.mcp_url must be an https URL");
    }
    if (!AUTH_METHODS.has(m.endpoint?.auth)) {
      fail(file, `endpoint.auth must be one of: ${[...AUTH_METHODS].join(", ")}`);
    }
    if (m.endpoint?.auth === "oauth2.1" && !isHttps(m.endpoint?.issuer_url)) {
      fail(file, "endpoint.issuer_url (https) is required when auth is oauth2.1");
    }
  }

  if (m.topics !== undefined) {
    if (!Array.isArray(m.topics) || m.topics.length < 1 || m.topics.length > 10) {
      fail(file, "topics must be an array of 1..10 entries");
    } else {
      const seen = new Set();
      for (const t of m.topics) {
        if (typeof t !== "string" || !TOPIC_RE.test(t)) {
          fail(file, `topic "${t}" must be lowercase and match ${TOPIC_RE}`);
        }
        if (seen.has(t)) fail(file, `duplicate topic "${t}"`);
        seen.add(t);
      }
    }
  }

  if (m.access_terms !== undefined) {
    if (typeof m.access_terms !== "string" || m.access_terms.length < 1 || m.access_terms.length > 500) {
      fail(file, "access_terms must be a string of 1..500 chars");
    }
  }

  if (m.updated_at !== undefined) {
    if (typeof m.updated_at !== "string" || !DATE_RE.test(m.updated_at) || Number.isNaN(Date.parse(m.updated_at))) {
      fail(file, "updated_at must be a valid YYYY-MM-DD date");
    }
  }

  if (m.signing !== undefined && !SIGNING_METHODS.has(m.signing?.method)) {
    fail(file, `signing.method must be one of: ${[...SIGNING_METHODS].join(", ")}`);
  }

  if (failures === before) ok(file);
  return failures === before;
}

function validateIndex(manifestsByHandle) {
  const file = "registry/index.json";
  if (!existsSync(INDEX_PATH)) {
    fail(file, "missing");
    return;
  }
  const idx = loadJson(INDEX_PATH);
  if (!idx) return;
  const before = failures;

  if (idx.registry_version !== "0.1") fail(file, 'registry_version must be "0.1"');
  if (!Array.isArray(idx.brains)) {
    fail(file, "brains must be an array");
    return;
  }

  const indexed = new Set();
  for (const entry of idx.brains) {
    if (!HANDLE_RE.test(entry.handle ?? "")) {
      fail(file, `entry handle "${entry.handle}" is invalid`);
      continue;
    }
    if (indexed.has(entry.handle)) fail(file, `duplicate index entry "${entry.handle}"`);
    indexed.add(entry.handle);

    const expectPath = `brains/${entry.handle}.brain.json`;
    if (entry.manifest !== expectPath) {
      fail(file, `entry "${entry.handle}" manifest must be "${expectPath}"`);
    }
    const m = manifestsByHandle.get(entry.handle);
    if (!m) {
      fail(file, `entry "${entry.handle}" has no matching file in registry/brains/`);
    } else {
      if (entry.display_name !== m.display_name) {
        fail(file, `entry "${entry.handle}" display_name is out of sync with its manifest`);
      }
      if (entry.system !== m.system?.type) {
        fail(file, `entry "${entry.handle}" system is out of sync with its manifest`);
      }
    }
  }

  for (const handle of manifestsByHandle.keys()) {
    if (!indexed.has(handle)) {
      fail(file, `manifest "${handle}" exists in registry/brains/ but is not listed in index.json`);
    }
  }

  if (failures === before) ok(file);
}

// ---- main ----
const args = process.argv.slice(2);

if (args.length > 0) {
  for (const f of args) {
    const m = loadJson(f);
    if (m) validateManifest(f, m);
  }
} else {
  const files = existsSync(BRAINS_DIR)
    ? readdirSync(BRAINS_DIR).filter((f) => f.endsWith(".brain.json"))
    : [];
  if (files.length === 0) fail("registry/brains/", "no manifests found");

  const manifestsByHandle = new Map();
  for (const f of files) {
    const full = join(BRAINS_DIR, f);
    const m = loadJson(full);
    if (!m) continue;
    if (validateManifest(`registry/brains/${f}`, m) && typeof m.handle === "string") {
      if (manifestsByHandle.has(m.handle)) {
        fail(`registry/brains/${f}`, `duplicate handle "${m.handle}"`);
      }
      manifestsByHandle.set(m.handle, m);
    }
  }
  validateIndex(manifestsByHandle);
}

if (failures > 0) {
  console.error(`\n${failures} problem(s) found.`);
  process.exit(1);
}
console.log("\nAll manifests valid.");
