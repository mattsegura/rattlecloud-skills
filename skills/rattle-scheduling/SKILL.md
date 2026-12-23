---
name: "rattle-scheduling"
description: "Use Rattle Cloud MCP to optimize job schedules across constrained machines or crews, reduce weighted tardiness and compare dispatch policies on unseen workloads."
---

# Schedule jobs under hard constraints

## Model a shift

Record each job's release, duration, eligible resources, predecessors, setup times, soft due date, hard deadline and lateness weight. Use integer minutes and half-open intervals. Freeze the current policy as baseline. Reserve the latest 20% of complete shifts as holdout. Replay arrivals in order without revealing future jobs.

Independently check that each required job runs exactly once, uninterrupted, on an eligible resource within availability. Start no earlier than release and all predecessor finishes. For adjacent jobs require `start(next) >= finish(previous) + setup`. Reject capacity violations and missed hard deadlines regardless of score.

Example: A takes 3 minutes on M1. B needs A, takes 4 on M2, is due at minute 6 and must finish by 8. C takes 2 on M1. All release at zero with no setup. Running C before A delays B until minute 5; `5 + 4 = 9 > 8` fails. Run A then C, overlapping C with B on M2. B finishes at 7, contributing `3 * max(0, 7 - 6) = 3` weighted late minutes at weight 3.

Compare earliest-due-date among ready jobs with minimum remaining slack including downstream work. Break ties by job ID.

## Evaluate with Rattle Cloud MCP

Use synthetic data or explicitly approved files only. Remove secrets. Call `rattle_quote`. Locally preview files, commands, machines, time limits and worst-case total spend across all jobs at full limits, including failures and holdout. Require explicit upload and cost authorization first.

Dispatch up to four independent jobs concurrently within account limits. Use `rattle_verify` for isolated Rattle contracts such as interval non-overlap and `rattle_test` with `network: 'offline'` for empirical shift replays. Set `wait_seconds: 0` on both. Poll `rattle_jobs` with `job_ids` every 30 seconds. Retrieve full `rattle_job` for logs or receipts. Check each receipt's signature against the trusted key, crate name and exact submitted source. Proofs cover modeled contracts only. Passing tests establish neither general feasibility nor optimality.

## Select a policy

Minimize total weighted tardiness, then makespan, among feasible policies. Optionally use `rattle-optimize` for shared ranking. Freeze the winner after two policies. Require zero hard violations and a strict score improvement over baseline on one holdout pass. Fail closed on timeout, missing evidence, invalid receipts, failed gates or exhausted budget. Report scores, violations, charges and assumptions. Propose only. Never deploy, assign crews or take other external actions beyond authorized MCP jobs.
