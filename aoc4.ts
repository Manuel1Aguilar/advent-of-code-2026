import fs from 'node:fs'

const input = fs.readFileSync("./inputs/4input.txt", "utf8").trimEnd().split('\n')

const testInput = fs.readFileSync("./inputs/4testInput.txt", "utf8").trimEnd().split('\n')

function getInstructionsForBarCode(barCode: string): number {
  const bLen = barCode.length
  for (let len = 1; len < bLen; len++) {
    const auxCode = [...barCode.slice(0, len)]
    let works = true
    for (let i = 0; i < bLen; i++) {
      if (auxCode[i % len] !== barCode[i]) {
        if (barCode[i] === "?") {
          continue
        }
        if (auxCode[i % len] === "?") {
          // swap it to the needed letter and skip
          auxCode[i % len] = barCode[i]
          continue
        }
        works = false
        break
      }
    }
    if (works) return len
  }

  return barCode.length
}

function runTests() {
  for (const code of testInput) {
    console.log(`test ${code}:`, getInstructionsForBarCode(code))
  }
}

function runReal() {
  let barCode = ""
  for (const line of input) {
    barCode += line
  }
  console.log("real:", getInstructionsForBarCode(barCode))
}

runTests()
runReal()
