# brain-network bootstrap

Displayed once after `gbrain skillpack scaffold`. Not auto-executed; that is
gbrain's T1 supply-chain hardening (docs/skillpack-anatomy.md) and this pack
relies on it. Walk these steps deliberately.

1. Read SECURITY.md in the BrainMesh repo. Following a stranger's brain
   mounts their markdown into your agent's context. Treat it like installing
   a dependency, because it is one.
2. Create the directory all followed brains live in:
   `mkdir -p ~/brain-network`
3. Decide your quarantine default. Recommended: every new follow stays
   excluded from cross-source search until you have skimmed its first sync
   (see follow-brain SKILL.md, step 5).
4. If you plan to publish: have a GitHub repo name ready for your public
   subset (convention: `brain-public`) and run the publish-brain skill.
5. Verify wiring: `gbrain sources list` should run clean before you follow
   anyone.
