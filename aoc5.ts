import fs from 'node:fs'

const input = fs.readFileSync('./inputs/5input.txt', 'utf-8').trimEnd().split(' ').map(t => t.slice(1, -1))

const testInput = ("[9] [*9] [/2] [1->9] [oct] [bksp]").split(' ').map(t => t.slice(1, -1))

function everyNumberFourDigitsOrLess(instructions: string[]): number[] {
  const queue: number[] = [0]
  const results = new Set<number>()
  results.add(0)
  while (queue.length > 0) {
    const curr = queue.shift() ?? 0
    for (const instruction of instructions) {
      const num = operate(curr, instruction)
      if (num.toString().length > 4 || results.has(num)) {
        continue
      }
      queue.push(num)
      results.add(num)
    }
  }
  return [...results]
}


function getEveryNumberInPresses(instructions: string[]): number[] {
  const results = new Set<number>()
  for (const instruction of instructions) {
    for (const secondInst of instructions) {
      for (const third of instructions) {
        results.add(operate(operate(operate(0, instruction), secondInst), third))
      }
    }
  }
  return [...results]
}

function operate(curr: number, instruction: string): number {
  let currString = curr.toString()
  if (instruction === "bksp") {
    return +(curr.toString().slice(0, -1))
  }
  if (instruction.length == 1) { // digit
    return +(currString += instruction)
  }
  if (instruction === "oct") {
    const digits: number[] = []
    while (curr > 0) {
      digits.push(curr % 8)
      curr = Math.floor(curr / 8)
    }
    return +(digits.reverse().join(''))
  }
  if (instruction.includes("->")) {
    const toReplace = instruction[0], replacer = instruction.slice(-1)
    return +(currString.replaceAll(toReplace, replacer))
  }
  if (instruction[0] === "/") {
    return Math.floor(curr / +(instruction.slice(1)))
  }
  return curr * +(instruction.slice(1))
}

function solTwo(input: string[]): number {
  let total = 0
  const poss = everyNumberFourDigitsOrLess(input)
  for (const instruction of poss) {
    total += instruction
  }
  return total
}
function getSolution(input: string[]): number {
  let total = 0
  const poss = getEveryNumberInPresses(input)
  for (const instruction of poss) {
    total += instruction
  }
  return total
}

function solve() {
  console.log(input)
  console.log(`FirstPart: ${getSolution(input)}`)
  console.log(`Second Part: ${solTwo(input)}`)
}

function callTest() {
  console.log(testInput)
  console.log(`FirstPart: ${getSolution(testInput)}`)
  console.log(`Second Part: ${solTwo(testInput)}`)
}

solve()
callTest()
