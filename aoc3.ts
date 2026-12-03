import fs from 'node:fs'

const testInput = fs.readFileSync("./inputs/3testInput.txt", "utf8")
  .trimEnd()
  .split("\n")
  .map((line) => [...line])
const input = fs.readFileSync("./inputs/3input.txt", "utf8")
  .trimEnd()
  .split("\n")
  .map((line) => [...line])

function findSquares(treeMap: string[][]): number {
  let total = 0
  const n = treeMap.length, m = treeMap[0].length
  for (let i = 0; i < n; i++) {
    const trees: number[] = []
    for (let j = 0; j < m; j++) {
      if (treeMap[i][j] === "#") trees.push(j)
    }
    for (let j = 0; j < trees.length; j++) {
      const currTree = trees[j]
      total += getRotatedSquares([i, currTree], treeMap)
      for (let k = j + 1; k < trees.length && n > i + (trees[k] - currTree); k++) {
        const diff = trees[k] - currTree
        if (treeMap[i + diff][currTree] === "#" && treeMap[i + diff][trees[k]] === "#") {
          total++
        }
      }
    }
  }

  return total
}

function getRotatedSquares(pos: [number, number], treeMap: string[][]): number {
  const trees: [number, number][] = []
  const n = treeMap.length, m = treeMap[0].length
  let total = 0
  for (let i = pos[0] + 1; i < n; i++) {
    for (let j = pos[1] + 1; j < m; j++) {
      if (treeMap[i][j] === "#") trees.push([i, j])
    }
  }
  for (const tree of trees) {
    const deltaX = tree[1] - pos[1], deltaY = tree[0] - pos[0]
    if (tree[0] + deltaX >= n || pos[1] - deltaY < 0) continue
    const bottomRight = [tree[0] + deltaX, tree[1] - deltaY]
    const bottomLeft = [pos[0] + deltaX, pos[1] - deltaY]
    if (treeMap[bottomRight[0]][bottomRight[1]] === "#" && treeMap[bottomLeft[0]][bottomLeft[1]] === "#") {
      total++
    }

  }
  return total
}

function solve() {
  console.log("Solution:", findSquares(input))
  console.log("Test solution:", findSquares(testInput))
}


solve()
