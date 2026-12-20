import fs from 'node:fs'

const testInput1 = fs.readFileSync('./inputs/9testInput.txt', 'utf-8').trimEnd().split('\n').map(line => line.split(''))
const testInput2 = fs.readFileSync('./inputs/9testInput2.txt', 'utf-8').trimEnd().split('\n').map(line => line.split(''))
const input = fs.readFileSync('./inputs/9input.txt', 'utf-8').trimEnd().split('\n').map(line => line.split(''))

type Point = [number, number]
function isEqual(a: Point, b: Point): boolean { return (a[0] === b[0] && a[1] === b[1]) }
// 0 top 1 left 2 down 3 right
const orientations: ((step: Point) => Point)[] = [
  ([a, b]) => [a - 1, b],
  ([a, b]) => [a, b - 1],
  ([a, b]) => [a + 1, b],
  ([a, b]) => [a, b + 1]]
const shapes: Record<string, number[]> = { "|": [0, 2], "-": [1, 3], "F": [2, 3], "7": [1, 2], "L": [0, 3], "J": [0, 1] }
const costs: Record<string, number> = { "|": 2, "-": 3, F: 5, 7: 7, L: 11, J: 13 }

function fits(map: string[][], pos: Point, shape: string): boolean {
  const directions = shapes[shape]
  for (const [index, orient] of orientations.entries()) {
    const [newX, newY] = orient(pos)
    const val = map[newX]?.[newY]
    if (val === ".") continue
    const back = shapes[val]?.includes((index + 2) % 4) ?? false
    const points = directions.includes(index)
    if (points !== back) return false
  }
  return true
}

function fillPossible(fullMap: string[][]): string[][] | undefined {
  const n = fullMap.length, m = fullMap[0].length
  let changes = 0, auxChanges = 0
  const newMap = fullMap.map(row => [...row])
  do {
    changes = auxChanges
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        if (newMap[i][j] === ".") {
          const options = Object.keys(shapes).filter(shape => fits(newMap, [i, j], shape))
          if (options.length === 0) return undefined
          if (options.length === 1) {
            newMap[i][j] = options[0]
            auxChanges++
          }
        }
      }
    }
  } while (changes !== auxChanges)
  return newMap
}
function hasClosedLoop(map: string[][]): boolean {
  const seen = map.map(r => r.map(() => false))
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (seen[i][j] || shapes[map[i][j]] === undefined) continue
      const start: Point = [i, j]
      seen[i][j] = true
      let dir = shapes[map[i][j]][0]
      let cameFrom = (dir + 2) % 4
      let pos = orientations[dir](start)
      while (true) {
        if (isEqual(pos, start)) return true
        const tile = shapes[map[pos[0]]?.[pos[1]]]
        if (tile === undefined || seen[pos[0]][pos[1]]) break
        seen[pos[0]][pos[1]] = true

        dir = tile.find(x => x !== cameFrom)!
        cameFrom = (dir + 2) % 4
        pos = orientations[dir](pos)
      }
    }
  }
  return false
}


function verifyFullLoop(map: string[][]): boolean {
  const row = map.findIndex(r => r.some(x => x !== "#"))
  const col = map[row].findIndex(c => c !== "#")
  const start: Point = [row, col]
  const startShape = map[row][col]

  let dir = shapes[startShape][0]
  let cameFrom = (dir + 2) % 4
  let nextPos = orientations[dir](start)
  let steps = 1
  while (!isEqual(nextPos, start)) {
    dir = shapes[map[nextPos[0]][nextPos[1]]].find(x => x !== cameFrom)!
    cameFrom = ((dir + 2) % 4)
    nextPos = orientations[dir](nextPos)
    steps++
  }
  let count = 0
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] !== "#") { count++ }
    }
  }
  return count === steps
}

function completeMap(fullMap: string[][]): string[][] | undefined {

  const newMap = fillPossible(fullMap)
  if (newMap === undefined) { return undefined }
  let firstUnk = firstUnknown(newMap)
  if (firstUnk !== undefined && hasClosedLoop(newMap)) return undefined
  if (!firstUnk) return verifyFullLoop(newMap) ? newMap : undefined
  for (const conn of Object.keys(shapes).filter(shape => fits(newMap, firstUnk, shape))) {
    newMap[firstUnk[0]][firstUnk[1]] = conn
    if (hasClosedLoop(newMap)) continue
    const res = completeMap(newMap)
    if (res === undefined) continue
    return res
  }
  return undefined
}

function solve(map: string[][]): number {
  const fullMap = completeMap(map)
  if (fullMap === undefined) {
    throw new Error(`Solution impossible`)
  }
  return printCost(fullMap)!
}
function printCost(map: string[][]): number {
  let total = 0
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      const possFactor = (1 + i + (j * 1000))
      const cost = costs[map[i][j]] ?? 0
      total += cost * possFactor
    }
  }
  return total
}
function firstUnknown(fullMap: string[][]): Point | undefined {
  const n = fullMap.length, m = fullMap[0].length
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      if (fullMap[i][j] === ".") {
        return [i, j]
      }
    }
  }
}
// console.log(fillMap(testInput2))
// console.log(fillMap(testInput1))
// console.log(fillMap(input))

console.log(solve(testInput2))
console.log(solve(testInput1))
console.log(solve(input))
