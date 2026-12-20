import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/11testInput.txt', 'utf-8').trimEnd().split('\n')
const input = fs.readFileSync('./inputs/11input.txt', 'utf-8').trimEnd().split('\n')

type Range = [number, number]
type Piece = { lo: number, hi: number, sign: 1 | -1, c: number }
function conditional(sign: string, cond1: string, cond2: string, acc: number): [boolean, number] {
  const n1 = cond1 === 'acc' ? acc : +cond1
  const nacc = cond1 === 'acc' ? +cond2 : +cond2
  const n2 = cond2 === 'acc' ? acc : +cond2
  return [sign === '<' ? n1 < n2 : n2 < n1, acc - nacc]
}

function compute(acc: number, sign: string, cond1: string, cond2: string): number {
  const n1 = cond1 === 'acc' ? acc : +cond1
  const n2 = cond2 === 'acc' ? acc : +cond2
  return sign === '+' ? n1 + n2 : n1 - n2
}
function apply(words: string[], range: Range): Range {
  let newRange: Range
  if (words[2] !== 'acc') {
    newRange = [+words[2] - range[1], +words[2] - range[0]]
  } else {
    newRange = [range[0] - +words[4], range[1] - +words[4]]
  }
  return newRange
}

function applyWithConditional(words: string[], range: Range): Range[] {
  const newRanges: Range[] = []
  if (words.includes('if')) {
    const Y = +words[8]
    const ran = apply(words, range)
    if (words.includes('<')) {
      const pass: Range = [ran[0], Math.min(ran[1], Y - 1)]
      if (pass[0] <= pass[1]) {
        newRanges.push(pass)
      }
      const skipped: Range = [Math.max(range[0], Y), range[1]]
      if (skipped[0] <= skipped[1]) newRanges.push(skipped)
    } else {
      const pass: Range = [Math.max(ran[0], Y + 1), ran[1]]
      if (pass[0] <= pass[1]) {
        newRanges.push(pass)
      }
      const skipped: Range = [range[0], Math.min(Y, range[1])]
      if (skipped[0] <= skipped[1]) newRanges.push(skipped)
    }
    return newRanges
  }
  return [apply(words, range)]
}

function mergeRanges(ranges: Range[]): Range[] {
  const newRanges: Range[] = []
  ranges = ranges.toSorted((p, q) => p[0] - q[0])
  for (let i = 0; i < ranges.length; i++) {
    if (newRanges.length === 0 || newRanges.at(-1)![1] + 1 < ranges[i][0]) {
      newRanges.push([...ranges[i]])
    } else {
      newRanges.at(-1)![1] = Math.max(newRanges.at(-1)![1], ranges[i][1])
    }
  }
  return newRanges
}


function lineRanges(words: string[], prevRanges: Piece[]): Piece[] {
  const newRanges: Piece[] = []
  for (const piece of prevRanges) {
    const flipSign = words[2] !== 'acc'
    if (words.includes('if')) {
      const cut = (+words[8] - piece.c) * piece.sign
      if ((words[7] === '<' && piece.sign === 1) || (words[7] === '>' && piece.sign === -1)) {
        const pass: Piece = { lo: piece.lo, hi: Math.min(piece.hi, cut - 1), sign: !flipSign ? piece.sign : -piece.sign as 1 | -1, c: !flipSign ? +words[4] + piece.c : +words[2] - piece.c }
        if (pass.lo <= pass.hi) newRanges.push(pass)

        const notPass: Piece = { lo: Math.max(piece.lo, cut), hi: piece.hi, sign: piece.sign, c: piece.c }
        if (notPass.lo <= notPass.hi) newRanges.push(notPass)

      } else {
        const notPass: Piece = { lo: piece.lo, hi: Math.min(piece.hi, cut), sign: piece.sign, c: piece.c }
        if (notPass.lo <= notPass.hi) newRanges.push(notPass)

        const pass: Piece = { lo: Math.max(piece.lo, cut + 1), hi: piece.hi, sign: !flipSign ? piece.sign : -piece.sign as 1 | -1, c: !flipSign ? +words[4] + piece.c : +words[2] - piece.c }
        if (pass.lo <= pass.hi) newRanges.push(pass)
      }
    } else {
      let newPiece: Piece = { hi: piece.hi, lo: piece.lo, sign: piece.sign, c: +words[4] + piece.c }
      if (words[2] !== 'acc') {
        newPiece = { hi: piece.hi, lo: piece.lo, sign: -piece.sign as 1 | -1, c: +words[2] - piece.c }
      }
      newRanges.push(newPiece)
    }
  }
  return newRanges
}

function getAccumulation(lines: string[], item: number) {
  let acc = item
  let runner = 0
  for (const line of lines) {
    const words = line.split(' ')
    runner = compute(runner, words[3], words[2], words[4])
    if (line.includes('if')) {
      const [res, diff] = conditional(words[7], words[6], words[8], acc)
      if (!res) {
        continue
      }
    }
    acc = compute(acc, words[3], words[2], words[4])
  }
  return acc
}


function solvePart1Test(): number {
  return getAccumulation(testInput, 2138)
}

function solvePart2(lines: string[], search: number) {
  let ranges: Range[] = []
  ranges.push([search, search])
  lines = lines.toReversed()
  for (const line of lines) {
    ranges = ranges.flatMap(x => applyWithConditional(line.split(' '), x))
    ranges= mergeRanges(ranges)
  }
  let passing = 0
  for (const range of ranges) {
    passing += range[1] - (range[0] - 1)
  }
  return passing
}
function solvePart1(): number {
  return getAccumulation(input, 412)
}
console.log(solvePart2(input, 2026))
// console.log(solvePart1())
