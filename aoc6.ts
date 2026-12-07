import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/6testInput.txt', 'utf-8').trimEnd().split('\n')
const input = fs.readFileSync('./inputs/6input.txt', 'utf-8').trimEnd().split('\n')
type Point = [number, number]

// Where lights 1, 2 and 3 go, in that order
const testCoordinates: Point[] = [[11, 20], [10, 22], [12, 20]]
const coordinates: Point[] = [[47, 30], [29, 59], [56, 35]]

// The 8 ways to rotate or flip a square grid, applied to a step [dRow, dCol]
const orientations: ((step: Point) => Point)[] = [
  ([a, b]) => [a, b],
  ([a, b]) => [-a, b],
  ([a, b]) => [a, -b],
  ([a, b]) => [-a, -b],
  ([a, b]) => [b, a],
  ([a, b]) => [-b, a],
  ([a, b]) => [b, -a],
  ([a, b]) => [-b, -a],
]

const add = (p: Point, q: Point): Point => [p[0] + q[0], p[1] + q[1]]
const subtract = (p: Point, q: Point): Point => [p[0] - q[0], p[1] - q[1]]
const samePoint = (p: Point, q: Point): boolean => p[0] === q[0] && p[1] === q[1]

function getCenterLight(input: string[]): number {
  const connections = getConnectionsList(input)
  while (connections.size > 1) {
    const edges = [...connections].filter(([_, neighbors]) => neighbors.size < 4)
    for (const [id, neighbors] of edges) {
      connections.delete(id)
      neighbors.forEach((neighborId) => connections.get(neighborId)?.delete(id))
    }
  }
  return [...connections][0][0]
}

function getOrientedCoordinates(input: string[], fixedCoordinates: Point[], id: number): Point {
  const lightMap = buildMap(input)
  // fixedCoordinates[k] is where light k + 1 goes
  const mapCoordinates = fixedCoordinates.map((_, k) => findCoordinates(lightMap, k + 1))

  // Steps from light 1 to lights 2 and 3: in our map, and in the fixed coordinates
  const mapSteps = mapCoordinates.slice(1).map((p) => subtract(p, mapCoordinates[0]))
  const fixedSteps = fixedCoordinates.slice(1).map((p) => subtract(p, fixedCoordinates[0]))

  // The orientation that turns every map step into the matching fixed step
  const orient = orientations.find((f) => mapSteps.every((step, k) => samePoint(f(step), fixedSteps[k])))
  if (!orient) throw new Error('Coordinates not coherent with map')

  // Step from light 1 to the target in our map, turned to the fixed orientation, starting at light 1's spot
  const step = subtract(findCoordinates(lightMap, id), mapCoordinates[0])
  return add(fixedCoordinates[0], orient(step))
}

function findCoordinates(lightMap: number[][], id: number): Point {
  for (const [rowIndex, row] of lightMap.entries()) {
    const col = row.indexOf(id)
    if (col !== -1) return [rowIndex, col]
  }
  throw new Error(`light ${id} not found`)
}

function buildMap(input: string[]): number[][] {
  const connections = getConnectionsList(input)
  const side = Math.sqrt(connections.size)
  const edges = new Set(
    [...connections].filter(([_, neighbors]) => neighbors.size < 4).map(([id]) => id),
  )

  // Drop a placed light, so its neighbors' Sets only hold unplaced lights
  const removeLight = (id: number) => {
    connections.get(id)?.forEach((neighborId) => connections.get(neighborId)?.delete(id))
    connections.delete(id)
  }

  // Row 0: start at a corner and walk along the edge until the far corner
  const [corner, cornerNeighbors] = [...connections].find(([_, neighbors]) => neighbors.size === 2)!
  const [first, firstBelow] = [...cornerNeighbors]
  const topRow = [corner]
  let below = [firstBelow]
  removeLight(corner)

  let current: number | undefined = first
  while (current !== undefined) {
    const neighbors: number[] = [...connections.get(current)!]
    topRow.push(current)
    removeLight(current)
    current = undefined
    for (const id of neighbors) {
      // The far corner has one neighbor left: the light below it, which is also an edge
      if (edges.has(id) && neighbors.length > 1) current = id
      else below.push(id)
    }
  }

  // Every other row: each light's only unplaced neighbor outside its row is the one below
  const lightMap = [topRow]
  while (lightMap.length < side) {
    const row = below
    below = []
    for (const id of row) {
      for (const neighbor of connections.get(id)!) {
        if (!row.includes(neighbor)) below.push(neighbor)
      }
    }
    row.forEach(removeLight)
    lightMap.push(row)
  }
  return lightMap
}

function printMap(lightMap: number[][]): void {
  const width = String(Math.max(...lightMap.flat())).length
  for (const row of lightMap) {
    console.log(row.map((id) => String(id).padStart(width)).join(' '))
  }
}

function getConnectionsList(input: string[]): Map<number, Set<number>> {
  const connections = new Map<number, Set<number>>()
  for (const light of input) {
    const [left, right] = light.split('-')
    const connected = +left
    const connectors = right.split(',').map(Number)
    for (const curr of connectors) {
      connections.set(connected, (connections.get(connected) ?? new Set<number>()).add(curr))
      connections.set(curr, (connections.get(curr) ?? new Set<number>()).add(connected))
    }
  }
  return connections
}


// console.log(getCenterLight(input))
// printMap(buildMap(input))

console.log(getOrientedCoordinates(input, coordinates, 2026))
