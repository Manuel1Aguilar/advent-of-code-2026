import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/7testInput.txt', 'utf-8').trimEnd().split('\n')
const input = fs.readFileSync('./inputs/7input.txt', 'utf-8').trimEnd().split('\n')

type PreviousInstruction =
  | { kind: "at"; pos: Point }
  | { kind: "from"; offset: Point, ref: string }
  | { kind: "between"; a: string, b: string }
  | { kind: "reverseBetween"; mid: string, other: string }
type Point = [number, number]
type PreviousEntry = [string, PreviousInstruction]
const previousSubtract = (p: Point, q: Point): Point => [p[0] - q[0], p[1] - q[1]]
function previousSearchPoint(input: string[], search: string): Point {
  const instructions = new Map<string, PreviousInstruction[]>()
  for (const instruction of input) {
    for (const [name, ins] of previousDecide(instruction)) {
      const list = instructions.get(name) ?? []
      list.push(ins)
      instructions.set(name, list)
    }
  }
  const mapped = new Map<string, Point>()
  const shovel = previousGetPos(search, instructions, mapped)
  if (shovel === undefined) {
    throw new Error(`Position for ${search} unknown`)
  }
  return shovel
}

function previousGetPos(name: string, instructions: Map<string, PreviousInstruction[]>, mapped: Map<string, Point>): Point | undefined {
  let found, lastFound
  for (const [currName, inst] of instructions) {
    const froms = inst.filter(x => x.kind === "from")
    for (let i = 0; i < froms.length; i++) {
      for (let j = i + 1; j < froms.length; j++) {
        const newKind1: PreviousInstruction = { kind: "from", offset: previousSubtract(froms[j].offset, froms[i].offset), ref: froms[j].ref }
        const newKind2: PreviousInstruction = { kind: "from", offset: previousSubtract(froms[i].offset, froms[j].offset), ref: froms[i].ref }
        let list = instructions.get(froms[i].ref) ?? []
        list.push(newKind1)
        instructions.set(froms[i].ref, list)
        list = instructions.get(froms[j].ref) ?? []
        list.push(newKind2)
        instructions.set(froms[j].ref, list)
      }
    }
    const betweens = inst.filter(x => x.kind === "between")
    for (let i = 0; i < betweens.length; i++) {
      for (let j = i + 1; j < betweens.length; j++) {
        if ([... new Set([betweens[i].a, betweens[i].b, betweens[j].a, betweens[j].b])].length < 4) {
          let first, second
          if (betweens[i].a === betweens[j].a || betweens[i].a === betweens[j].b) first = betweens[i].b
          else first = betweens[i].a
          if (betweens[j].a === betweens[i].a || betweens[j].a === betweens[i].b) second = betweens[j].b
          else second = betweens[j].a

          let list = instructions.get(first) ?? []
          list.push({ kind: "from", offset: [0, 0], ref: second })
          instructions.set(first, list)
          list = instructions.get(second) ?? []
          list.push({ kind: "from", offset: [0, 0], ref: first })
          instructions.set(second, list)
        }
      }
    }
  }
  do {
    found = mapped.size, lastFound = mapped.size
    for (const [currName, inst] of instructions) {
      for (const curr of inst) {
        if (mapped.get(currName)) continue
        if (curr.kind === "at") {
          mapped.set(currName, curr.pos)
          found++
          break
        }

        if (curr.kind === "from") {
          const pos = mapped.get(curr.ref)
          if (pos === undefined) continue
          const [dx, dy] = curr.offset
          const [fx, fy] = pos
          const foundPos: Point = [fx + dx, dy + fy]
          mapped.set(currName, foundPos)
          found++
          break
        }
        if (curr.kind === "reverseBetween") {
          const mid = mapped.get(curr.mid)
          const other = mapped.get(curr.other)
          if (mid === undefined || other === undefined) continue
          const [mx, my] = mid
          const [ox, oy] = other
          const [dx, dy] = [ox - mx, oy - my]
          const foundPoint: Point = [mx - dx, my - dy]
          mapped.set(currName, foundPoint)
          found++
          break
        }
        if (curr.kind === "between") {
          const a = mapped.get(curr.a)
          const b = mapped.get(curr.b)

          if (a === undefined || b === undefined) continue
          const [ax, ay] = a
          const [bx, by] = b
          const [dx, dy] = [Math.trunc((ax - bx) / 2), Math.trunc((ay - by) / 2)]
          const foundPoint: Point = [bx + dx, by + dy]
          mapped.set(currName, foundPoint)
          found++
          break
        }
      }
      if (mapped.get(name)) return mapped.get(name)
    }
  } while (found != lastFound)
  return undefined
}
function previousDecide(instruction: string): PreviousEntry[] {
  const words = instruction.split(' ')
  if (words[2] === "at") {
    const [dx, dy] = words[3].split(',').map(Number)
    return [[words[0], { kind: "at", pos: [dx, dy] }]]
  }
  if (words[2] === "between") {
    return [[words[0], { kind: "between", a: words[3], b: words[5] }],
    [words[5], { kind: "reverseBetween", mid: words[0], other: words[3] }],
    [words[3], { kind: "reverseBetween", mid: words[0], other: words[5] }]
    ]
  }
  if (words[3] === "from") {
    const [dx, dy] = words[2].split(',').map(Number)
    return [[words[0], { kind: "from", offset: [dx, dy], ref: words[4] }],
    [words[4], { kind: "from", offset: [-dx, -dy], ref: words[0] }]]
  }
  throw new Error(`Instruction ${instruction} invalid`)
}

function previousTryTest() {
  console.log(previousSearchPoint(testInput, "SHOVEL"))
}

// previousTryTest()
// console.log(previousSearchPoint(input, "X"))

// ===== Part 2: linear equations (Gauss-Jordan) =====
// Reuses testInput, input and Point from above.

// One linear equation: sum of (coefficient * name) = k
type Equation = { coeffs: Map<string, number>; k: number }

const EPS = 1e-9

// Same word indexes as previousDecide(), but builds equations instead of Instructions.
// Returns [x equation, y equation] for one line, each with its own Map.
//   "Z is at 3,4"          -> x: Z = 3              y: Z = 4
//   "Y is +2,-8 from X"    -> x: Y - X = 2          y: Y - X = -8
//   "Z is between A and B" -> x: 2Z - A - B = 0     y: same
function parseLine(line: string): [Equation, Equation] {
  const words = line.split(' ')
  const xCoeffs = new Map<string, number>(), yCoeffs = new Map<string, number>()
  if (words[2] === "at") {
    const [x, y] = words[3].split(',').map(Number)
    xCoeffs.set(words[0], 1)
    yCoeffs.set(words[0], 1)
    return [{ coeffs: xCoeffs, k: x }, { coeffs: yCoeffs, k: y }]

  }
  if (words[2] === "between") {
    xCoeffs.set(words[0], (xCoeffs.get(words[0]) ?? 0) + 2)
    xCoeffs.set(words[3], (xCoeffs.get(words[3]) ?? 0) + -1)
    xCoeffs.set(words[5], (xCoeffs.get(words[5]) ?? 0) + -1)

    yCoeffs.set(words[0], (yCoeffs.get(words[0]) ?? 0) + 2)
    yCoeffs.set(words[3], (yCoeffs.get(words[3]) ?? 0) + -1)
    yCoeffs.set(words[5], (yCoeffs.get(words[5]) ?? 0) + -1)
    return [{ coeffs: xCoeffs, k: 0 }, { coeffs: yCoeffs, k: 0 }]
  }
  if (words[3] === "from") {
    const [dx, dy] = words[2].split(',').map(Number)
    xCoeffs.set(words[0], (xCoeffs.get(words[0]) ?? 0) + 1)
    xCoeffs.set(words[4], (xCoeffs.get(words[4]) ?? 0) + -1)

    yCoeffs.set(words[0], (yCoeffs.get(words[0]) ?? 0) + 1)
    yCoeffs.set(words[4], (yCoeffs.get(words[4]) ?? 0) + -1)
    return [{ coeffs: xCoeffs, k: dx }, { coeffs: yCoeffs, k: dy }]
  }
  throw new Error(`Instruction ${line} invalid`)
}

// target = target + factor * source (coefficients and k).
// Delete any coefficient that ends up within EPS of 0.
function addScaled(target: Equation, source: Equation, factor: number): void {
  target.k = target.k + (source.k * factor)
  for (const [sn, sv] of source.coeffs) {
    const newVal = (target.coeffs.get(sn) ?? 0) + sv * factor
    if (Math.abs(newVal) < EPS) target.coeffs.delete(sn)
    else target.coeffs.set(sn, newVal)
  }
}

// Divide every coefficient and k by d.
function divide(eq: Equation, d: number): void {
  eq.k = eq.k / d
  for (const [cn, cv] of eq.coeffs) {
    eq.coeffs.set(cn, cv / d)
  }
}

// Gauss-Jordan: for each equation, pick a pivot name, make its coefficient 1,
// then remove that name from every other equation with addScaled.
// Afterwards, find the equation that is exactly "search = k" and return k.
// Return undefined if search isn't determined.
function solve(equations: Equation[], search: string): number | undefined {
  const n = equations.length
  for (let i = 0; i < n; i++) {
    if (equations[i].coeffs.size === 0) continue
    const pivot = equations[i].coeffs.keys().next().value!
    divide(equations[i], equations[i].coeffs.get(pivot)!) 
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      if (equations[j].coeffs.has(pivot)) {
        addScaled(equations[j], equations[i], -equations[j].coeffs.get(pivot)!)
      }
    }
  }
  const found = equations.find(x => x.coeffs.size === 1 && x.coeffs.has(search))?.k
  return found
}

function searchPointLinear(lines: string[], search: string): Point {
  const xs: Equation[] = []
  const ys: Equation[] = []
  for (const line of lines) {
    const [xLine, yLine] = parseLine(line)
    xs.push(xLine)
    ys.push(yLine)
  }

  const x = solve(xs, search)
  const y = solve(ys, search)
  if (x === undefined || y === undefined) {
    throw new Error(`Position for ${search} unknown`)
  }
  return [Math.round(x), Math.round(y)]
}


const eq3 = { coeffs: new Map([["R", 1], ["S", -0.5]]), k: 5 }
const eq4 = { coeffs: new Map([["R", 1]]), k: 15 }

addScaled(eq4, eq3, -1)
console.log(eq4)

// console.log(searchPointLinear(testInput, "SHOVEL")) // expect [10185, 13797]
console.log(searchPointLinear(input, "X"))
