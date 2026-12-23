---
name: "rattle-conversion"
description: "Use Rattle Cloud MCP to compare funnel or checkout variants on synthetic replays, separating eligibility and counting guarantees from conversion estimates."
---

# Evaluate conversion hypotheses

## Freeze the question

Estimate completed purchases within seven days per unique eligible visitor. Compare a two-step checkout baseline with a single-page layout and a version that defers optional fields. Use synthetic data only. Model each step with a conditional completion probability and reuse visitor-level random draws across variants. Never contact users, change a live funnel, deploy or take external business actions.

## Enforce the counting rules

Fix eligibility before assigning a variant. Keep every eligible visitor in the denominator, including immediate exits. Assign each visitor to one variant per scenario. Exclude ineligible events and count at most one purchase per visitor within `[entry, entry + 7 days)`. Test duplicate IDs, out-of-order events and a purchase exactly at day seven.

Example: 1,000 eligible visitors generate 68 purchase events. Four are repeat events and two other events fall outside the window. Count `68-4-2 = 62` unique purchasers, so `0 <= 62 <= 1000`. Conversion is `62/1000 = 6.2%`. Against `55/1000 = 5.5%`, the difference is 0.7 percentage points, not 0.7% relative lift. Reject an empty denominator rather than reporting zero.

## Run through Rattle Cloud MCP

1. Inspect tool schemas and call `rattle_quote` for each planned run. Preview exact files and contents, commands and worst-case total spend including holdout and authorized retries. Exclude secrets. Require explicit authorization for upload and cost before submission. Stop if the bound is unknown or scope changes.
2. Dispatch independent `rattle_verify` jobs for isolated Rattle contracts covering eligibility and counting, and `rattle_test` jobs for offline empirical replays. Set `network:'offline'` only on `rattle_test`; set `wait_seconds:0` on both. Run up to four jobs concurrently. Poll `rattle_jobs` by `job_ids` every 30 seconds (never over 60). Fetch full `rattle_job` for each receipt or failure logs. Verify the signed receipt against the trusted service key, exact source and crate; inspect the claimed properties. Fail closed on missing, mismatched or inconclusive evidence.

## Score without claiming real lift

Seal 20% of synthetic visitor IDs before tuning. Rank compliant variants by mean percentage-point gain across development scenarios. Optionally use `rattle-optimize` for shared ranking. Replay only the finalist and baseline once on the holdout under both optimistic and pessimistic abandonment assumptions. Require at least 0.5 percentage points of gain in each scenario and zero rule violations. Otherwise stop with no winner. Report assumptions and sensitivity. Proof covers modeled rules only. Synthetic replays cannot establish real conversion lift.
