# Rattle Cloud Skills

Give your agent a goal and a list of rules it can't break. It can try different approaches, check independent rules in parallel on [Rattle Cloud](https://rattlecloud.dev), and compare the options that pass.

**Example:** Which discount earns the most without ever exceeding $10 or the item price?

| Discount | Sales in the simulation | Contribution | Decision |
| --- | ---: | ---: | --- |
| $3 | 3 | $45 | [Proved](https://rattlecloud.dev/attestations/att_3c46ca59c56eba26411cc3fd) |
| $5 | 5 | **$65** | [Proved](https://rattlecloud.dev/attestations/att_beaffc00efd1c54d3c8b88a2), best eligible option |
| $12 | 12 | $72 | Excluded: on a $30 item the discount is $12, over the cap |

The sales are synthetic. The two signed proof receipts are real. Each covers the discount function for every whole-dollar item price from 0 through 255. Neither proves demand, profit, or the behavior of a separate checkout system.

## Install

```sh
npx skills add mattsegura/rattlecloud-skills
```

Choose a skill and your agent. For cloud jobs, [connect Rattle Cloud](https://rattlecloud.dev/docs/getting-started) and reload your agent. The domain skills work independently over MCP. Install `rattle-optimize` as well for the optional command-line ranker. Installing skills does not start cloud jobs.

Try asking your agent:

> Use rattle-optimize and rattle-pricing. Compare three discount policies on synthetic orders. Maximize contribution, never discount more than $10, and never discount more than the item price. Show me the files, tests and maximum cost before you upload anything.

## Skills

| Skill | What to ask for |
| --- | --- |
| [rattle-optimize](skills/rattle-optimize/SKILL.md) | Run a candidate search with mandatory rules and a measurable objective. |
| [rattle-pricing](skills/rattle-pricing/SKILL.md) | Compare offers while protecting price and margin floors. |
| [rattle-conversion](skills/rattle-conversion/SKILL.md) | Compare funnel variants without double-counting users. |
| [rattle-billing](skills/rattle-billing/SKILL.md) | Reduce tied-up credits while preserving balances and spend limits. |
| [rattle-allocation](skills/rattle-allocation/SKILL.md) | Assign scarce capacity where it earns the most points. |
| [rattle-scheduling](skills/rattle-scheduling/SKILL.md) | Reduce late work without double-booking a machine or crew. |
| [rattle-routing](skills/rattle-routing/SKILL.md) | Shorten delivery routes while respecting loads and service windows. |
| [rattle-speedup](skills/rattle-speedup/SKILL.md) | Race patches against a reference implementation and compare latency. |
| [rattle-solver](skills/rattle-solver/SKILL.md) | Compare optimization algorithms under the same time and scoring rules. |

## Replay the example without buying credits

Use Node 22.13+ and npm on macOS or Linux. The CLI may download from npm and fetches public signing keys. These commands do not submit code for proof or run paid jobs.

```sh
git clone https://github.com/mattsegura/rattlecloud-skills.git
cd rattlecloud-skills/examples/discounts
node score.mjs
node ../../skills/rattle-optimize/scripts/race.mjs plan
node ../../skills/rattle-optimize/scripts/race.mjs rank
```

Look for `"best": ["off5"]`. The [scoring script](examples/discounts/score.mjs) computes contribution from a $30 list price, $12 unit cost and twelve simulated buyers. The [runner](skills/rattle-optimize/scripts/race.mjs) checks signatures and local source hashes, excludes missing proofs and failed checks, and keeps exact ties. It cannot tell if you wrote the right rule or supplied honest scores. Review both. A missing proof alone is not a counterexample.

## Run your own comparison

Start with the [example files](examples/discounts) and the [optimizer instructions](skills/rattle-optimize/SKILL.md). Freeze the scoring harness before searching. Each candidate needs a target directory for each rule group. Use `plan` to inspect the exact submission and `npx rattlecloud@0.5.2 quote` to check pricing. Review the combined budget with the account owner.

Only after upload and spend approval, run `node <path-to-race.mjs> run MAX_CREDITS` from your contest directory. Replace `MAX_CREDITS` with the approved total in credits, not dollars. This submits independent proof targets through the Rattle CLI with up to four concurrent jobs, subject to account limits. It writes fresh receipts. Empirical scores and test checks come from your own harness or the agent's test jobs; those costs are separate. No results are automatically deployed.

For local development run `node --test test/*.mjs` from the repository root. Rattle Cloud is independent of Anthropic.
