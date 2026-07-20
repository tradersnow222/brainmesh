# Contributing

Three ways in, in ascending effort.

## 1. List your brain

The most valuable contribution right now is being brain number N. Follow
`registry/README.md`: manifest in `registry/brains/`, entry in
`index.json`, `node scripts/validate-manifests.mjs`, PR. CI must pass.

## 2. Improve the spec

Open an issue before a PR for anything touching
`spec/brain-manifest.schema.json`. Breaking changes are allowed pre-1.0
but need a migration note. Keep the schema and
`scripts/validate-manifests.mjs` in sync in the same PR; CI runs the
validator over the whole registry so a schema change that invalidates
existing manifests will fail loudly.

## 3. Adapters and skillpack

- New adapter docs (Logseq, Notion-export, Curator, anything MCP-fronted)
  go in `docs/adapters/` and should mirror the structure of
  `docs/adapters/obsidian.md`.
- Skillpack changes: every command in a SKILL.md must be verified against
  the current gbrain docs and cite the source file inline, same as the
  existing skills. Unverified commands do not merge.
- Add a CHANGELOG entry in `skillpack/brain-network/CHANGELOG.md`.

## House style

- Plain markdown, hyphens for dashes (no em dashes anywhere), lists over
  walls of text, no marketing adjectives in specs.
- Security-relevant changes (anything in SECURITY.md scope) need a design
  discussion in an issue first.

## Conduct

Standard expectations: be direct, be kind, assume competence. Reports to
the maintainer contact in the registry.
