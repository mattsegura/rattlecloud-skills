---
name: "rattle-allocation"
description: "Use Rattle Cloud MCP to compare assignment methods under capacity and eligibility limits using synthetic workloads."
---

# Allocate scarce capacity

## Define the objective

Maximize priority points completed by deadline per shift. Count missed or unassigned tasks as zero. Fix task weights, worker qualifications, shift lengths and deadlines before comparing policies. Use synthetic data only. Never assign real work, deploy a scheduler or take external business actions.

## Compare feasible schedules

Start with first-in, first-out on the first eligible worker with space. Compare a greedy queue ordered by points per minute and a bounded integer search maximizing total on-time points. Use stable task IDs to break ties. Require positive integer durations and nonnegative start times. Reject partial tasks.

For each task, the sum of binary worker assignments must be at most one. Forbid unqualified assignments, overlaps and work outside the shift. Verify these rules in a separate schedule checker, not by assuming the optimizer obeys them.

Example: A has 60 minutes and B has 40. Both can handle X (40 minutes, 6 points), but only A can handle Y (30, 5) and Z (30, 5). All are due at shift end. First-fit puts X on A, leaving `60-40 = 20` minutes and scoring 6. Put X on B and schedule Y then Z on A: `40 <= 40`, `30+30 = 60`, score `6+5+5 = 16`. Reject duplicating X (`1+1 > 1`) or moving Y to B, regardless of score.

## Run through Rattle Cloud MCP

1. Check tool schemas and call `rattle_quote` for each run. Preview exact files and contents, commands and worst-case total spend, including holdout and allowed retries. Exclude secrets. Require explicit upload and cost authorization before submission. Stop for an unknown bound or changed scope.
2. Dispatch independent `rattle_verify` jobs for isolated Rattle contracts and `rattle_test` jobs for offline empirical replays. Set `network:'offline'` only on `rattle_test`; set `wait_seconds:0` on both, up to four jobs concurrently. Poll `rattle_jobs` by `job_ids` every 30 seconds (never over 60). Retrieve full `rattle_job` for each receipt or failure logs. Verify the signed receipt against the trusted service key, exact source and crate; inspect the claimed properties. Fail closed on missing, mismatched or inconclusive evidence.

## Choose a schedule policy

Reserve 20 of 100 synthetic shifts, including overload and absent workers. Rank verified candidates on the other 80 by mean points per shift, then runtime. Optionally use `rattle-optimize` for shared ranking. Replay the winner and baseline once on identical holdout shifts. Require zero violations and at least one extra mean point per shift. Otherwise stop without a switch. A checker proof alone establishes neither scheduler correctness nor optimality.
