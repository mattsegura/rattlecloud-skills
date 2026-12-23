import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {rank,validate} from '../skills/rattle-optimize/scripts/race.mjs'
const load = file => JSON.parse(readFileSync(`examples/discounts/${file}.json`))
const trial = () => [load('race'),load('rattlecloud'),new Map([['off3','a'],['off5','b']])]
test('highest raw score has no proof and cannot win', () => {
  const out = rank(...trial()); assert.deepEqual(out.best,['off5']); assert.equal(out.excluded[0].score,72)
})
test('missing and false test checks both fail closed', () => {
  const [r,m,e] = trial(); r.candidates[1].checks = {}; r.candidates[0].checks['positive-margin'] = false
  assert.deepEqual(rank(r,m,e).best,[])
})
test('minimization, ties and nonfinite scores', () => {
  const [r,m,e] = trial(); r.direction = 'min'; assert.deepEqual(rank(r,m,e).best,['off3'])
  r.candidates[0].score = 65; assert.deepEqual(rank(r,m,e).best,['off3','off5'])
  r.candidates[0].score = NaN; assert.deepEqual(rank(r,m,e).best,['off5'])
})
test('independent proofs must all pass per candidate', () => {
  const [r,m,e] = trial(); r.rules.push('floor')
  for(const c of r.candidates){const t = c.id+'-floor'; c.targets.floor=t; m.targets.push(t)}
  e.set('off3-floor','c'); assert.deepEqual(rank(r,m,e).best,['off3'])
})
test('reject target swaps that reuse evidence, omissions and unlisted uploads', () => {
  for (const change of [(r,m)=>m.targets.push('extra'),r=>r.candidates[0].targets['discount-cap']='off5',r=>r.rules.push('extra'),r=>r.rules=[]]) {
    const [r,m] = trial(); change(r,m); assert.throws(()=>validate(r,m))
  }
})
test('all skills are discoverable, include both job types and poll in batches', () => {
  const skills = readdirSync('skills').filter(s=>s.startsWith('rattle-')); assert.ok(skills.length>=9)
  for(const s of skills){const text = readFileSync(`skills/${s}/SKILL.md`,'utf8');assert.ok(text.startsWith(`---\nname: "${s}"\ndescription: "`));for(const term of ['rattle_quote','rattle_verify','rattle_test','rattle_jobs','rattle_job','wait_seconds',"'offline'"]) assert.ok(text.includes(term),`${s} needs ${term}`)}
})
