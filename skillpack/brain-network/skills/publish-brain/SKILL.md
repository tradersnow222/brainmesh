---
name: publish-brain
description: Generate a BrainMesh manifest and public subset repo for this brain, then open a PR listing it in the registry. Use when the user wants to publish, list, or share their brain publicly.
triggers:
  - publish my brain
  - list my brain on brainmesh
  - share my brain publicly
  - create my brain manifest
  - make my brain discoverable
---

# publish-brain

Goal: user ends with (a) a public subset repo on GitHub, (b) a valid
`<handle>.brain.json`, (c) an open PR to the BrainMesh registry.

SKILL.md frontmatter shape (name, description, triggers) per
gbrain docs/skillpack-anatomy.md.

## Steps

1. **Collect facts.** Ask the user for: handle (lowercase, hyphens),
   display name, topics (max 10), access terms (one paragraph), which
   source paths are safe to publish. Never guess the publish list.

2. **Assemble the public subset.** GBrain's brain repo is the system of
   record and supports publishing public subsets (gbrain README.md,
   "Brain repo is the system of record"). Export ONLY the user-approved
   paths into a fresh repo:

   ```bash
   mkdir -p ~/brain-public && cd ~/brain-public && git init -b main
   # copy each approved path from the brain repo, e.g.:
   rsync -a --delete ~/brain/topics/ ./topics/
   rsync -a --delete ~/brain/concepts/ ./concepts/
   ```

   Deeper subset/team publishing machinery is documented in the gbrain
   repo at docs/mounts/publishing-a-team-brain.md (referenced from
   docs/architecture/brains-and-sources.md); prefer it over rsync if the
   user's gbrain version ships it.

3. **Scrub before push.** Grep the export for emails, phone numbers, API
   keys, and people-page paths. Show the user the file list and total
   count. Get explicit confirmation, then create the GitHub repo and push.

4. **Generate BRAIN.md + brain.json.** Fill spec/BRAIN.md.template at the
   subset repo root. Build `<handle>.brain.json` against
   spec/brain-manifest.schema.json. If the user runs a public endpoint
   (`gbrain serve --http`, OAuth 2.1 + scope-gated tokens per gbrain
   README.md "Connect GBrain to your AI client"), record `endpoint` with
   auth method; otherwise omit it. Repo-only is fine.

5. **Validate and open the PR.**

   ```bash
   node scripts/validate-manifests.mjs <handle>.brain.json
   ```

   Fork tradersnow222/brainmesh, add `registry/brains/<handle>.brain.json`,
   append the matching entry to `registry/index.json`, open the PR. CI
   reruns the validator.

## Guardrails

- Never publish `people/`, `inbox/`, `email/`, or `slack/` typed content
  (gbrain-base-v2 types, gbrain README.md) without a per-file review.
- Never include tokens, `~/.gbrain/config.json`, or `.env` material.
