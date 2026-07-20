---
name: unfollow-audit
description: List every external brain mounted into the user's gbrain with provenance and quarantine status, and cleanly remove any of them. Use when the user asks what brains they follow, wants an audit, or wants to unfollow.
triggers:
  - what brains am I following
  - audit my mounted brains
  - unfollow that brain
  - remove alice's brain
  - show external sources in my brain
---

# unfollow-audit

Goal: the user can always answer "whose knowledge is in my agent's context
path right now" and revoke any of it in one pass.

## Audit steps

1. **Enumerate network sources.**

   ```bash
   gbrain sources list --json
   ```

   (`sources list --json` per gbrain README.md troubleshooting section.)
   Filter ids with the `bn-` prefix. Cross-check against
   `~/brain-network/follows.json` and flag drift in either direction:
   a `bn-` source with no ledger entry, or a ledger entry with no source.

2. **Enumerate brain mounts too.**

   ```bash
   gbrain mounts list
   ```

   (docs/architecture/brains-and-sources.md.) Team mounts are legitimate;
   anything mounted from a stranger is a policy violation this skill
   should flag loudly, since mounts attach whole external databases.

3. **Enumerate connected remote endpoints.** Check the agent's MCP client
   config for gbrain connections added via `gbrain connect` (gbrain
   README.md) and list which followed brains have live endpoints wired.

4. **Report.** One row per external brain: handle, mode (repo or
   endpoint), quarantine status, last sync date, page count, disk path.

## Unfollow steps

1. Confirm the handle with the user.
2. Remove the source registration first (check `gbrain sources --help`
   for the remove verb on the installed version), then delete the clone:

   ```bash
   rm -rf ~/brain-network/<handle>
   ```

3. Re-sync so the DB reflects removal. Deletes in git become soft-deletes
   in the DB (gbrain README.md, "Brain repo is the system of record"), so
   tell the user pages may persist as soft-deleted rows and how to purge
   if their version exposes it.
4. If an endpoint was connected, remove it from the MCP client config and
   tell the user to revoke the read token on the publisher's side.
5. Update `~/brain-network/follows.json`.

## Guardrails

- Never remove sources without the `bn-` prefix unless the user names
  them explicitly; those are their own repos.
- Audit is read-only; removal always requires per-handle confirmation.
