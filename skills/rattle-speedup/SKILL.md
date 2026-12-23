---
name: "rattle-speedup"
description: "Use Rattle Cloud MCP to optimize slow code without changing observable behavior. Compare candidate patches against a frozen reference with differential tests and benchmarks."
---

# Speed up a hot path

## Freeze the reference

Profile the original on representative input sizes. Identify the hot operation, pin the runtime and build flags, and record outputs, ordering, mutations, exceptions and resource limits. Reserve 20% of workload families for a final holdout before tuning. Include empty, duplicate-heavy, skewed and large cases.

For a first-match lookup, replace repeated scans with a first-write-wins index. For 1,000 records and 500 queries, worst-case scans examine 500,000 records versus 1,000 inserts and 500 expected constant-time lookups. Include index construction in timing. For `[(7,A),(7,B)]` queried with `[7,8,7]`, require exactly `[A,missing,A]`. A last-write-wins map fails twice. Compare a second candidate that memoizes repeated queries within one immutable batch.

## Run on Rattle Cloud MCP

Use only synthetic data or explicitly approved files. Exclude secrets. Call `rattle_quote`; locally preview exact upload files, commands, machine sizes, time limits and worst-case total spend. Sum full-limit charges for every job including failures and holdout. Require explicit upload and cost authorization before sending files or spending credits.

Dispatch up to four independent jobs concurrently within account limits. Use `rattle_verify` for isolated Rattle contracts such as first-match preservation, and `rattle_test` with `network: 'offline'` for differential replays and benchmarks. Set `wait_seconds: 0` on both. Poll `rattle_jobs` by `job_ids` every 30 seconds. Fetch full `rattle_job` results for logs or receipts. Validate each signed receipt against the trusted key, crate name and exact submitted source. A proof covers only its contract; tests cover only executed inputs.

## Decide

Warm up, then alternate baseline and candidate in the same job for 30 paired runs per workload. Rank correct candidates by lowest p95 latency. Freeze the winner and replay the holdout once. Require zero behavioral differences, no peak memory increase and at least 10% lower p95 on holdout (50 to 42 ms saves 16%). Optionally use `rattle-optimize` for shared ranking.

Stop after two candidates or at the approved cap. Fail closed on missing evidence, timeout, invalid receipt or failed gates. Report measurements, charges and uncovered paths. Return a proposed patch only. Never deploy or take external actions beyond authorized MCP jobs.
