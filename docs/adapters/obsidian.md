# Obsidian adapter

An Obsidian vault is the same substrate as a GBrain brain repo (markdown
plus wikilinks) minus the server. That means a vault can join BrainMesh
with two small pieces: a publish flag and an export step. This doc covers
publishing a vault, and consuming other brains into one.

## 1. Mark what is public

Add a frontmatter flag to any note you want in your public subset. Same
pattern the Digital Garden plugin established with `dg-publish`:

```yaml
---
bm-publish: true
---
```

Default is private. Nothing without the flag ever leaves the vault.

## 2. Export the public subset

A minimal export script (run it manually, via Obsidian's Shell Commands
plugin, or on a cron):

```bash
#!/usr/bin/env bash
# export-public.sh VAULT_DIR SUBSET_REPO_DIR
set -euo pipefail
vault="$1"; out="$2"
find "$out" -name '*.md' -not -path '*/.git/*' -delete
cd "$vault"
grep -rl --include='*.md' '^bm-publish: true' . | while read -r f; do
  mkdir -p "$out/$(dirname "$f")"
  cp "$f" "$out/$f"
done
cd "$out"
git add -A && git commit -m "publish $(date +%F)" && git push
```

Copy `spec/BRAIN.md.template` into the subset repo root, fill it in, and
review the export before the first push: frontmatter in copied notes can
still contain private aliases or paths.

## 3. Optional: expose a live MCP endpoint

Several community Obsidian MCP servers exist (most ride on the Local REST
API community plugin) and give agents read access to a vault over MCP. If
you run one publicly, put its URL and auth method in your manifest's
`endpoint` block. Two cautions:

1. Most vault MCP servers expose the WHOLE vault, not just `bm-publish`
   notes. Unless yours filters on the flag, publish repo-only and skip the
   endpoint. Repo-only brains are first-class in the spec.
2. Laptops sleep. Repo mode keeps your brain followable while your machine
   is off; a relay for this is on the BrainMesh roadmap (v0.3).

## 4. Register

Fill in `<handle>.brain.json` with `"system": {"type": "obsidian"}`,
validate, and PR it into `registry/brains/` per `registry/README.md`.

## 5. Following other brains FROM Obsidian

Clone any brain's public subset into a dedicated folder of your vault:

```bash
git clone --depth 1 https://github.com/alice/brain-public \
  "$VAULT/network/alice"
```

Notes become linkable and searchable in Obsidian immediately. Conventions
that keep you safe and sane:

1. Keep all follows under `network/` so provenance is visible in every
   path and backlink.
2. Treat `network/` as read-only; edits there die on the next pull.
3. Add `network/` to your OWN export exclusions so you never republish
   someone else's content under your handle.
4. Read SECURITY.md before pointing any agent or LLM plugin at `network/`
   content: followed notes are untrusted input.

GBrain users get richer semantics for the same clone (typed graph edges,
federated search with quarantine). If a vault later migrates to GBrain,
`network/` folders become `gbrain sources add` targets with no rework;
bare wikilink resolution across folders is handled by gbrain's
`link_resolution.global_basename` option (gbrain README.md,
"Obsidian-style vaults").
