// This scenario is deliberately synthetic. Only the discount cap is proved.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const willingness = [30,29,27,25,25,24,23,22,21,20,19,18]
const price = 30, cost = 12
const candidates = [3,5,12].map(amount => {
  const id = `off${amount}`
  // Keep the model tied to the actual tiny programs in this example. This is not a Rattle interpreter.
  const code = readFileSync(`${id}/src/main.rt`,'utf8')
  assert.equal(code,`#![total]

fn discount(price: u8) -> u8
    ensures { result ≤ price × result ≤ 10 }
{
    if price < ${amount} { price } else { ${amount} }
}

fn main() {}
`)
  const net = price - Math.min(price,amount)
  const sales = willingness.filter(limit => net <= limit).length
  return { id, targets:{'discount-cap':id}, checks:{'positive-margin':net > cost}, sales, score:sales * (net-cost) }
})
const race = {metric:'Synthetic contribution (USD)',direction:'max',rules:['discount-cap'],checks:['positive-margin'],candidates}
writeFileSync('race.json',JSON.stringify(race,null,2)+'\n')
console.table(candidates.map(({id,sales,score}) => ({id,sales,score})))
