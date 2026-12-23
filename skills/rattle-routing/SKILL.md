---
name: "rattle-routing"
description: "Use Rattle Cloud MCP to optimize vehicle and delivery routes with capacity, service windows and shift limits. Compare route builders on held-out delivery days."
---

# Plan feasible delivery routes

## Freeze the problem

Use a fixed, directed travel-time and distance matrix. Record each vehicle's depot, capacity and shift, plus each stop's demand, service duration and time window. Specify whether windows constrain arrival, service start or completion. Keep the current planner as baseline and reserve the latest 20% of whole delivery days as holdout.

For delivery-only routes, require each mandatory stop exactly once, depot departure and return within shift, and load between zero and capacity on every leg. Recompute schedules independently. With service-start windows, use `start = max(arrival, opening)` and `departure = start + service`. Reject late starts, missing legs and unreachable returns.

Example: loads 6 and 4 exactly fill a 10-unit van. Depart at 08:00. Travel 12 minutes to A, wait until 08:15, serve for 8 minutes and drive 14 to B. Arrival is 08:37, two minutes past B's 08:35 cutoff. Reject even if shortest. Try B first or split routes. Recompute every affected leg, including return, rather than assuming reverse times match.

Compare cheapest feasible insertion followed by within-route 2-opt against regret-2 insertion followed by cross-route relocations. Recheck feasibility after each move.

## Replay with Rattle Cloud MCP

Use synthetic data or explicitly approved files only. Exclude secrets and customer identifiers. Call `rattle_quote`; locally preview files, commands, machine sizes, time limits and worst-case total spend summed over all full-length jobs including failures and holdout. Require explicit upload and cost authorization before submission.

Dispatch up to four independent jobs concurrently within account limits. Use `rattle_verify` for isolated Rattle contracts such as load conservation and `rattle_test` with `network: 'offline'` for empirical route replays. Set `wait_seconds: 0` on both. Poll `rattle_jobs` by `job_ids` every 30 seconds. Fetch full `rattle_job` for logs or receipts. Validate each signed receipt against the trusted key, crate name and exact submitted source. Contract proofs do not prove route optimality. Tests cover replayed days only.

## Decide

Stop each search after 100 moves without improvement or at its time limit. Rank feasible plans by total distance, then driver minutes. Optionally use `rattle-optimize` for shared ranking. Freeze the winner. Require zero violations and lower total holdout distance than baseline in one pass. Fail closed on missing evidence, invalid receipts, job timeout, budget exhaustion or failed gates. Report routes, slack, scores and charges. Never deploy, dispatch vehicles or take external actions beyond authorized MCP jobs.
