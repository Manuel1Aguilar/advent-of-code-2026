import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/8testInput.txt', 'utf-8').trimEnd().split('\n').map(x => x.split(':')[1])
const input = fs.readFileSync('./inputs/8input.txt', 'utf-8').trimEnd().split('\n').map(x => x.split(':')[1])


function solveQuad(a: number, b: number, c: number) {
  const step = (-b + Math.sqrt((b * b) + (4 * a * c))) / (2 * a)
  return step
}

function getStepForLength(seed: string, target: number): number {
  const step = solveQuad(1, 1, 2 * (target - seed.length))
  return Math.floor(step) + 1
}

function getOrigIndex(seed: string, p: number): string {
  let n = getStepForLength(seed, p)
  while (p >= seed.length) {
    console.log(p)
    const totLen = seed.length + (((n + 1) * n) / 2)
    p = ((2 * n) - 2) - (n - (totLen - p))
    n = getStepForLength(seed, p)
  }
  return seed[p]
}
function growString(seed: string, target: number): string {
  let currLength = seed.length
  let i = 0;
  while (currLength < target) {
    for (let j = i; j >= 0; j--) {
      seed += seed[i + j]
    }
    currLength = seed.length
    i++
  }
  return seed
}

function solve(lines: string[]): string {
  const seed = lines[0].trimStart()
  const start = +lines[1] + 100000000000000 - 1
  const len = +lines[2]
  console.log(`Seed: ${seed}, start: ${start}, len: ${len}`)
  let word = ""
  for (let i = 0; i < len; i++) {
    word += getOrigIndex(seed, start + i)
  }
  return word
}

// console.log(getOrigIndex('abcde', 12))

// console.log(solve(testInput))

console.log(solve(input))
