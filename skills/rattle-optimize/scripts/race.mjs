// Node 22+. Run from a contest directory, never from the installed skill folder.
import { readFileSync, existsSync, mkdtempSync, realpathSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const exec = promisify(execFile)
const load = file => JSON.parse(readFileSync(file, 'utf8'))
const demand = (ok, message) => { if (!ok) throw Error(message) }
const name = x => typeof x === 'string' && /^[a-z][a-z0-9-]{0,59}$/.test(x)
function names(xs, field, min = 1) {
  demand(Array.isArray(xs) && xs.length >= min && xs.every(name) && new Set(xs).size === xs.length,
    `Expected ${min}+ unique lowercase IDs in ${field}`)
}
export function validate(race, manifest) {
  const { metric, direction, rules, checks, candidates } = race
  demand(typeof metric === 'string' && metric.trim() && ['min','max'].includes(direction), 'Set metric and direction: min or max')
  names(rules,'rules'); names(checks,'checks',0); names(manifest.targets,'manifest',2)
  demand(Array.isArray(candidates),'Missing candidates'); names(candidates.map(c => c.id),'candidates',2)
  demand(Object.keys(manifest).every(k => k === 'targets'), 'Use a plain targets-only manifest')
  const targets = []
  for (const c of candidates) {
    demand(c.targets && Object.keys(c.targets).length === rules.length, `${c.id}: map every rule`)
    for (const rule of rules) {
      demand(Object.hasOwn(c.targets, rule) && name(c.targets[rule]), `${c.id}: missing ${rule}`)
      targets.push(c.targets[rule])
    }
  }
  names(targets,'target assignments',2)
  demand(targets.length <= 100 && targets.length === manifest.targets.length && targets.every(t => manifest.targets.includes(t)), 'Assignments must match the manifest (100 targets max)')
  return targets
}
export function rank(race, manifest, evidence) {
  validate(race, manifest)
  const rows = race.candidates.map(c => {
    const rejected = [], proofs = {}
    for (const rule of race.rules) {
      const target = c.targets[rule], receipt = evidence.get(target)
      if (receipt) proofs[rule] = receipt
      else rejected.push(`no verified receipt: ${rule} (${target})`)
    }
    for (const check of race.checks) if (c.checks?.[check] !== true) rejected.push(`check not passed: ${check}`)
    if (!Number.isFinite(c.score)) rejected.push('missing or invalid score')
    return { id:c.id, score:c.score, proofs, rejected }
  })
  const eligible = rows.filter(r => !r.rejected.length).sort((a,b) => (race.direction === 'max' ? -1 : 1) * (a.score - b.score))
  const best = eligible.filter(r => r.score === eligible[0].score).map(r => r.id)
  return { metric:race.metric, direction:race.direction, best, eligible, excluded:rows.filter(r => r.rejected.length) }
}
async function cli(args, allowPartial = false) {
  const command = ['--yes','rattlecloud@0.5.2',...args]
  try {
    const out = await exec('npx', command, {maxBuffer:32*1024*1024,timeout:1800000,env:{...process.env,RATTLECLOUD_URL:'https://rattlecloud.dev'}})
    return JSON.parse(out.stdout)
  } catch (e) {
    // verify exits nonzero when any candidate fails. Preserve successful siblings.
    if (allowPartial && e.code === 1 && e.stdout?.trim()) {
      const data = JSON.parse(e.stdout)
      if (Array.isArray(data.targets)) return data
    }
    throw Error(`Rattle ${args[1]} failed. Inspect the target with the official CLI; do not blindly resubmit.`)
  }
}
async function main([mode, value, ...rest]) {
  demand(!rest.length && ((mode === 'run' && Number.isFinite(+value) && +value > 0) || (mode === 'plan' && !value) || mode === 'rank'), 'Usage: race.mjs plan | rank [receipts-dir] | run MAX_CREDITS')
  const race = load('race.json'), manifest = load('rattlecloud.json')
  const targets = validate(race, manifest)
  const preview = await cli(['plan','--json'])
  demand(preview.targets.length === targets.length && preview.targets.every(t => targets.includes(t.target)), 'Plan mismatch')
  if (mode === 'plan') return console.log(JSON.stringify(preview,null,2))
  const dir = mode === 'run' ? mkdtempSync('race-results-') : (value || 'receipts')
  let run
  if (mode === 'run') {
    console.error(`Saving new receipts in ${dir}. If interrupted, inspect jobs before retrying.`)
    run = await cli(['verify','--json','--max-seconds','60','--max-credits',String(+value),'--jobs','4','--out-dir',dir], true)
    demand(Array.isArray(run.targets), 'Missing batch result')
  }
  const evidence = new Map(), issues = []
  for (const t of preview.targets) {
    const id = t.target, file = join(dir, `${id}.receipt.json`)
    if (run && !run.targets.some(r => r.target === id && r.source_sha256 === t.source_sha256 && ['cached','proved'].includes(r.result))) continue
    if (!existsSync(file)) continue
    try {
      const result = await cli(['verify-receipt',resolve(file),id,'--manifest','rattlecloud.json','--url','https://rattlecloud.dev'])
      const raw = load(file), receipt = raw.attestation ?? raw
      demand(result.valid === true && receipt.payload?.source_sha256 === t.source_sha256 && receipt.id && receipt.payload.id === receipt.id && receipt.payload.status === 'proved_build_succeeded', 'Receipt mismatch')
      evidence.set(id, receipt.id)
    } catch { issues.push(`${id}: could not verify receipt, source, or signing key`) }
  }
  const decision = rank(race,manifest,evidence)
  console.log(JSON.stringify({ ...decision, issues, receipts:dir, totals:run?.totals,
    jobs:run?.targets.map(({target,result,job_id}) => ({target,result,job_id})) },null,2))
  if (!decision.best.length || issues.length) process.exitCode = 2
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1 })
