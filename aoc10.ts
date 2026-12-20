import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/10testInput.txt', 'utf-8').split(/\r?\n\s*\r?\n/).filter((block) => block.trim() !== '')
const input = fs.readFileSync('./inputs/10input.txt', 'utf-8').split(/\r?\n\s*\r?\n/).filter((block) => block.trim() !== '')

type Point = [number, number]
type GroupItem = { pos: Point[], path: string }
type QueueItem = { pos: Point, path: string }
function isEqual(a: Point, b: Point): boolean { return (a[0] === b[0] && a[1] === b[1]) }
// 0 top 1 left 2 down 3 right
const orientations: ((step: Point) => Point)[] = [
  ([a, b]) => [a - 1, b],
  ([a, b]) => [a, b - 1],
  ([a, b]) => [a + 1, b],
  ([a, b]) => [a, b + 1]]

const directions: Record<number, string> = { 0: 'U', 1: 'L', 2: 'D', 3: 'R' }
function stepsToShelterAll(map: string[][], hs: number[][], robots: Point[]): string | undefined {
  const passed = new Set<string>()
  const buckets: GroupItem[][] = []
  const firstF = Math.max(...robots.map(([r, c]) => hs[r][c]))
  buckets[firstF] ??= []
  buckets[firstF].push({ pos: robots, path: '' })
  let f = 0
  while (f < buckets.length) {
    const queue = buckets[f] ?? []
    let queueHead = 0
    while (queue.length >= queueHead + 1) {
      const curr = queue[queueHead++]
      const key = toKey(curr.pos)
      if (passed.has(key)) continue
      passed.add(key)
      if (curr.pos.every(x => map[x[0]][x[1]] === 'S')) return curr.path
      for (const [index, orient] of orientations.entries()) {
        const newPos = curr.pos.map(x => !isBlocked(map, orient(x)) ? orient(x) : x)
        const newPath = curr.path + directions[index]
        const newF = newPath.length + Math.max(...newPos.map(([r, c]) => hs[r][c]))
        buckets[newF] ??= []
        buckets[newF].push({ pos: newPos, path: newPath })
      }
    }
    f++
  }
  return undefined
}

function findHs(map: string[][], shelters: Point[]): number[][] {
  const hs: number[][] = map.map(r => r.map(() => -1))
  const queue: Point[] = []
  for (const s of shelters) {
    hs[s[0]][s[1]] = 0
    queue.push(s)
  }
  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]

    for (const orient of orientations) {
      const newPos = orient(curr)

      if (isBlocked(map, newPos)) continue
      if (hs[newPos[0]][newPos[1]] !== -1) continue
      hs[newPos[0]][newPos[1]] = hs[curr[0]][curr[1]] + 1
      queue.push(newPos)
    }
  }
  return hs
}

function toKey(poss: Point[]): string {
  let key = ""
  for (const pos of poss) {
    key += `${pos[0]},${pos[1]}|`
  }
  return key.slice(0, -1)
}

function isBlocked(map: string[][], newPos: Point): boolean {
  return (map[newPos[0]]?.[newPos[1]] === undefined || map[newPos[0]][newPos[1]] === '#')
}

function stepsToShelter(map: string[][], shelter: Point, pos: Point): string | undefined {
  const passed = new Set<string>()
  const queue: QueueItem[] = []
  queue.push({ pos: pos, path: "" })
  let head = 0
  while (queue.length >= head + 1) {
    const curr = queue[head++]
    for (const [index, orient] of orientations.entries()) {
      const newPos = orient(curr.pos)
      if (passed.has(`${newPos[0]},${newPos[1]}`)) continue
      const newPath = curr.path + directions[index]
      if (isEqual(shelter, newPos)) {
        return newPath
      }

      if (map[newPos[0]]?.[newPos[1]] === undefined || map[newPos[0]][newPos[1]] === '#' || map[newPos[0]][newPos[1]] === 'S') continue

      passed.add(`${newPos[0]},${newPos[1]}`)
      queue.push({ pos: newPos, path: newPath })
    }
  }
  return undefined
}

function findEntities(map: string[][], type: string): Point[] {
  const entities: Point[] = []
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] === type) entities.push([i, j])
    }
  }
  return entities
}

function solve() {
  const maps = input.map(b => b.trim().split(/\r?\n/).map(r => [...r]))
  const dirRes: number[] = []
  let total = 1
  for (const map of maps) {

    const robots = findEntities(map, '@')
    const shelters = findEntities(map, 'S')
    const hs = findHs(map, shelters)
    const resu = stepsToShelterAll(map, hs, robots)
    if (resu === undefined) throw new Error(`Couldn't find solution`)
    total *= resu.length
    dirRes.push(resu.length)
  }
  console.log(dirRes)
  console.log(total)
}

console.log(solve())

