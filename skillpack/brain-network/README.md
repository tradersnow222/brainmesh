# brain-network (GBrain skillpack)

Four skills that turn a solo GBrain into a networked one via the
[BrainMesh registry](https://github.com/tradersnow222/brainmesh):

| Skill | Does |
| --- | --- |
| `publish-brain` | Generate your manifest + public subset repo, open the registry PR |
| `search-registry` | Search the registry index and preview a brain before trusting it |
| `follow-brain` | Mount another brain's public subset as a read-only federated source |
| `unfollow-audit` | List every external brain in your context path, remove any of them |

## Install

```bash
gbrain skillpack scaffold tradersnow222/brainmesh
# or from a local checkout:
gbrain skillpack scaffold ./skillpack/brain-network
```

Per docs/skillpack-anatomy.md in the gbrain repo, scaffolding displays
runbooks/bootstrap.md but never auto-executes it. Read it, then decide.

## Publishing status and honest caveats

1. This pack targets gbrain v0.41.x contracts, verified against the gbrain
   docs on 2026-07-19. Each SKILL.md cites the exact source doc per command.
2. Before submitting to the gbrain skillpack registry, run
   `gbrain skillpack doctor . --fix --yes` to scaffold the badge dimensions
   (unit tests, e2e tests, llm evals) this draft does not yet fill, and diff
   `routing-eval.jsonl` line shape against `examples/skillpack-reference/`
   in the gbrain repo, since the anatomy doc does not pin the exact JSONL
   schema.
3. Flags for per-source federation toggles vary across gbrain minor
   versions. Where a flag is version-sensitive the SKILL.md says so and
   tells the agent to check `--help` first instead of guessing.
