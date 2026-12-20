import fs from 'node:fs'

const testInput = fs.readFileSync('./inputs/12testInput.txt', 'utf-8').split(/\r?\n\s*\r?\n/).filter((block) => block.trim() !== '')
const input = fs.readFileSync('./inputs/12input.txt', 'utf-8').split(/\r?\n\s*\r?\n/).filter((block) => block.trim() !== '')

type Room = { name: string, recursive: string[][], mundane: string[][], doors: number[][] | undefined }
type Point = [number, number]
type QueueItem = { pos: Point, path: number }
type RecursiveQueueItem = { pos: Point, path: number, door: number }

function isEqual(a: Point, b: Point): boolean {
  return a[0] === b[0] && a[1] === b[1]
}

function getDoors(size: number): Point[] {
  const mid = (size - 1) / 2
  return [[mid, 0], [size - 1, mid], [mid, size - 1], [0, mid]]
}

const orientations: ((step: Point) => Point)[] = [
  ([a, b]) => [a, b - 1],
  ([a, b]) => [a + 1, b],
  ([a, b]) => [a, b + 1],
  ([a, b]) => [a - 1, b]]

function getRoomsDefinitions(blocks: string[]): Room[] {
  const rooms: Room[] = []

  for (let i = 0; i < blocks.length; i += 3) {
    const words = blocks[i].split(' ')
    const name = words[1].split('')[1]
    const recursive: string[][] = blocks[i + 1].split('\n').map(x => [...x])
    const mundane: string[][] = blocks[i + 2].split('\n').map(x => [...x])
    rooms.push({ name, recursive, mundane, doors: undefined })
  }
  return rooms
}

function getPath(room: string[][], start: number, end: number): number {
  const passed = new Set<string>()
  const queue: QueueItem[] = []
  const doors = getDoors(room.length)
  queue.push({ pos: doors[start], path: 0 })
  let head = 0
  passed.add(getKey(doors[start]))
  while (queue.length >= head + 1) {
    const curr = queue[head++]
    for (const orient of orientations) {
      const newPos = orient(curr.pos)
      const step = room[newPos[0]]?.[newPos[1]]
      if (step === undefined || step === '#') continue

      if (passed.has(getKey(newPos))) continue
      const newPathSize = curr.path + 1
      if (isEqual(newPos, doors[end])) return newPathSize
      passed.add(getKey(newPos))
      queue.push({ pos: newPos, path: newPathSize })
    }
  }

  return -1
}
function getRecursivePath(room: Room, start: number, end: number, rooms: Room[]): number {
  const passed = new Set<string>()
  const doors = getDoors(room.recursive.length)
  const pending: RecursiveQueueItem[] = []
  pending
    .push({
      // each starting door on the recursive room is one per room on the left
      pos: doors[start],
      path: 0,
      door: start
    })
  while (pending.length > 0) {
    // find curr as the smallest item of pending and remove it from pending
    const curr = pending.sort((curr, next) => curr.path - next.path).shift()!
    if (isEqual(doors[end], curr.pos) && curr.door === end) return curr.path
    const key = getRecursiveKey(curr.pos, curr.door)
    if (passed.has(key)) continue
    passed.add(key)
    const currRoomName: string = room.recursive[curr.pos[0]][curr.pos[1]]
    const currRoom = rooms.find(x => x.name === currRoomName)!
    for (const [index, newDoor] of currRoom.doors![curr.door].entries()) {
      if (newDoor <= 0) continue
      pending.push({ pos: curr.pos, path: curr.path + newDoor, door: index })
    }
    const nextRoom = orientations[curr.door](curr.pos)
    if (room.recursive[nextRoom[0]]?.[nextRoom[1]] === undefined) continue
    pending.push({ pos: nextRoom, path: curr.path + 1, door: (curr.door + 2) % 4 })

  }
  return -1
}

function getRecursiveKey(pos: Point, door: number) {
  return `${pos[0]},${pos[1]},${door}`
}

function addRoomPaths(room: Room, doors: Point[]) {
  const doorConnections: number[][] = Array.from({ length: 4 }, () => Array(4).fill(-1))
  // doors: 0 left, 1 bottom, 2 right, 3 top. Steps between doors, -1 = unreachable.
  // Example room T:
  //    L  B  R  T
  // L  0  4  6  8
  // B  4  0  4  6
  // R  6  4  0  4
  // T  8  6  4  0

  for (let i = 0; i < doors.length; i++) {
    for (let j = i; j < doors.length; j++) {
      if (i === j) { doorConnections[i][j] = 0; continue }
      const pathSize = getPath(room.mundane, i, j)
      doorConnections[i][j] = pathSize
      doorConnections[j][i] = pathSize
    }
  }
  room.doors = doorConnections
}
function getNewPaths(room: Room, doors: Point[], rooms: Room[]): number[][] {
  const doorConnections: number[][] = Array.from({ length: 4 }, () => Array(4).fill(-1))
  // doors: 0 left, 1 bottom, 2 right, 3 top. Steps between doors, -1 = unreachable.
  // Example room T:
  //    L  B  R  T
  // L  0  4  6  8
  // B  4  0  4  6
  // R  6  4  0  4
  // T  8  6  4  0

  for (let i = 0; i < doors.length; i++) {
    for (let j = i; j < doors.length; j++) {
      if (i === j) { doorConnections[i][j] = 0; continue }
      const pathSize = getRecursivePath(room, i, j, rooms)
      doorConnections[i][j] = pathSize
      doorConnections[j][i] = pathSize
    }
  }
  return doorConnections
}
function getKey(pos: Point) {
  return `${pos[0]},${pos[1]}`
}

function getRooms(blocks: string[], recLevel: number): Room[] {
  const rooms = getRoomsDefinitions(blocks)
  const doors = getDoors(rooms[0].mundane.length)
  rooms.forEach(x => addRoomPaths(x, doors))

  for (let i = 0; i < recLevel; i++) {
    const newDoors = rooms.map(x => getNewPaths(x, doors, rooms))
    rooms.forEach((r, i) => r.doors = newDoors[i])
  }

  return rooms
}



function print() {
  const rooms = getRooms(input, 8)
  const finalPath = getRecursivePath(rooms.find(r => r.name === 'T')!, 0, 2, rooms)
  console.log(finalPath)
}

print()
