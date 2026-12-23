---
name: "rattle-billing"
description: "Compare prepaid-credit, reservation, settlement and refund policies with parallel Rattle Cloud proofs and event replays. Minimize unnecessary holds without overspending."
---

# Minimize blocked credit under a hard spending limit

Freeze units, rounding, maximum permitted job cost, completion policy and refund rules. Use integer minor units. Start with a full reservation. Compare smaller staged reservations only if work must pause before it consumes unreserved credit. Never let a policy appear cheaper by dropping jobs: freeze workload and require an agreed completion floor.

For every candidate, isolate the transition functions. Prove separate contracts for authorizing a hold, releasing an unused hold and settling a completed job. For available `a`, held `h` and final charge `c`, require `0 <= c <= h` and no overflow. Assert `new_available + c = a + h` for a full settlement and `new_available >= a`. Reject an authorization if exposure would exceed the spending limit. Confirm callers actually enforce the preconditions; prove or test rejection paths separately.

Example: from 100 credits, reserve 60 and spend 22. The final balance must be 78. A repeated completion must leave it at 78. Two simultaneous 60-credit reservations must not both commit. A proof of settlement arithmetic does not prove database isolation or event deduplication.

Use a synthetic event stream with duplicate callbacks, concurrent requests, cancellation, delayed completion, process restart and period rollover. Replay against a separate reference ledger with fixed seeds. Keep extreme workloads for one final comparison.

Call `rattle_quote`. Review exact files, commands and worst-case total charges; obtain authorization for uploads and spend. Never include account records or credentials. Submit independent `rattle_verify` jobs for Rattle contracts and `rattle_test` jobs for replays (`network: 'offline'` only on tests). Use `wait_seconds: 0` on both, up to four active jobs within account limits. Poll `rattle_jobs` with `job_ids` every 30 seconds and read `rattle_job` for full results. Check receipts against the trusted service key, exact inputs and crate. Exclude incomplete or unverified results. Never retry an unknown job blindly.

Rank survivors by held credit-seconds at equal completion, optionally using `rattle-optimize`. Stop after the agreed candidate set. Report the holdout difference, counterexamples, outstanding assumptions, receipt IDs and cost. Never move money or change live billing.
