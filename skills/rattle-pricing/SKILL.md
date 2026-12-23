---
name: "rattle-pricing"
description: "Use Rattle Cloud MCP to compare pricing or discount policies under hard margin and price constraints, then score them on synthetic demand."
---

# Compare pricing policies

## Set the goal

Maximize contribution per eligible quote, counting declined and unanswered quotes as zero. Freeze the current list-price baseline, cost definition, discount limit and required margin before fitting candidates. Use synthetic data only. Never change live prices, deploy code or take external business actions.

## Build the candidates and contract

Compare a fixed 4% discount with a search over discounts of 0%, 2%, 4%, 6%, 8% and 10%. For the search, maximize simulated acceptance probability times unit contribution on development scenarios. Break ties toward the smaller discount.

Use integer cents and wide, overflow-safe arithmetic. For positive list price `L`, nonnegative unit cost `C` and offered price `P`, require:

- No markup and at most 10% off: `90*L <= 100*P <= 100*L`.
- At least 25% gross margin on selling price: `100*C <= 75*P`.

At `L=10000`, `C=7200`, the floor is `max(9000, ceil(720000/75)) = 9600`. Reject 9400 even though the discount is only 6%. At 9600, 40 acceptances in 100 quotes yield `40*(9600-7200)/100 = 960` cents per quote. Return no offer on invalid inputs or an empty feasible range. Check exact boundaries and one cent below.

## Run through Rattle Cloud MCP

1. Inspect tool schemas. Use `rattle_quote` for each planned run. Preview exact files and contents, commands, and worst-case total spend across all jobs, including holdout and permitted retries. Remove secrets. Require explicit authorization for both upload and cost before submitting anything. Stop if the bound is unknown or scope changes.
2. Dispatch independent `rattle_verify` jobs for isolated Rattle contracts and `rattle_test` jobs for offline empirical replays. Set `network:'offline'` only on `rattle_test`; set `wait_seconds:0` on both. Run up to four jobs concurrently. Poll `rattle_jobs` by `job_ids` every 30 seconds (never over 60). Fetch full `rattle_job` for each receipt or failure logs. Verify the signed receipt against the trusted service key, exact source and crate; inspect the claimed properties. Fail closed on missing, mismatched or inconclusive evidence.

## Decide once

Reserve 20% of synthetic customer groups before tuning. Replay the best verified challenger against baseline once on those groups with identical demand draws. Require at least 2% more contribution per quote over a positive baseline and no violations. Otherwise retain baseline if compliant. Stop without retuning. Proof covers modeled price rules, not demand. Optionally use `rattle-optimize` for shared ranking.
