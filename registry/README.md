# BrainMesh Registry (v0.1)

The registry is this directory. Homebrew-tap style: one JSON manifest per
brain in `brains/`, one machine-readable `index.json`, distribution via
raw GitHub URLs. No server, no accounts, no gatekeeper beyond CI.

Machine consumers fetch:

```
https://raw.githubusercontent.com/tradersnow222/brainmesh/main/registry/index.json
```

## How to list your brain

1. Fill in a manifest. Start from `../spec/examples/example.brain.json` and
   read the schema at `../spec/brain-manifest.schema.json`.
2. Name the file `<handle>.brain.json` and place it in `brains/`.
3. Add a matching entry to `index.json` (handle, display_name, system,
   topics, manifest path).
4. Run `node ../scripts/validate-manifests.mjs` locally.
5. Open a PR. CI runs the same validator. A maintainer merges.

## Rules

1. One manifest per person or team. Handle squatting gets reverted.
2. Your handle should plausibly map to your GitHub identity. Impersonation
   is grounds for removal.
3. `public_subset.repo_url` must be publicly cloneable at submission time.
4. Keep `updated_at` honest. Stale manifests (12+ months) may be flagged.
5. Removal: open a PR deleting your file, or an issue if you lost access.

## Listed brains

| Handle | Brain | System | Topics |
| --- | --- | --- | --- |
| `tradersnow` | Matt's DeFi x AI Brain | gbrain | defi, dex aggregation, ai agents, agent memory, mcp, ios development |
