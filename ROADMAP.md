# Roadmap

North star: every second brain, on any stack, can be discovered, trusted,
and followed. The protocol and registry stay free and MIT forever;
monetization lives in optional hosted services on top. This is the npm /
Docker Hub / Hugging Face playbook: open substrate wins the ecosystem,
services capture the value.

## v0.1 (this repo)

Manifest spec, PR-based registry with CI validation, brain-network
skillpack for GBrain, Obsidian adapter doc, security baseline.

## v0.2: Hosted searchable registry

- Static site generated from index.json: browse, topic search, brain
  profile pages rendered from BRAIN.md. Free, open source, deployed from
  this repo's CI.
- Content signing lands in the spec (SECURITY.md items 1 and 2):
  signed subset releases, follower-side verification in the skillpack.
- Validator generated from the JSON Schema instead of hand-mirrored.

## v0.3: Relay for sleeping brains

The always-on endpoint problem: most personal brains live on laptops that
sleep, so endpoint mode is unreliable for exactly the people this is for.
The relay is a thin hosted service that:

- Mirrors a brain's public subset and serves it over HTTP MCP with
  read-only scoped tokens while the owner's machine is off.
- Queues access requests and webhook notifications for the owner.
- Runs the quarantined synthesis sandbox (SECURITY.md item 3).

First paid tier. Self-hosting the relay stays possible and documented.

## v0.4: Verified identity and trust

- Identity attestation: prove handle ownership via GitHub account, DNS
  TXT record, or sigstore identity.
- Advisory reputation in the index: verification status, follower count,
  vouches. Never required to publish or follow.

## v0.5: Premium brains

- Paid subscriptions to premium brains (an analyst's research brain, a
  specialist's clinical-guidelines brain) with owner-set pricing, token
  issuance, and revenue share to publishers through the hosted registry.
- The open registry continues to list free brains identically; premium is
  a listing attribute, not a different network.

## v0.6: Enterprise federation

Cross-org brain federation with SSO, audit logs, and policy controls:
two companies selectively expose brain subsets to each other under
contract. Builds directly on GBrain's existing multi-user OAuth scoping
and team-mount machinery rather than reinventing it.

## Non-goals

- A proprietary manifest format. The spec stays open and versioned here.
- Hosting anyone's private brain content. BrainMesh moves pointers and
  public subsets; private knowledge stays on owner infrastructure.
- Lock-in to GBrain. It is the first adapter because it is the most
  capable substrate today, not a dependency of the protocol.
