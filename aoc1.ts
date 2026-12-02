import fs from 'node:fs' 

const input = fs.readFileSync("inputs/1input.txt", "utf8").trimEnd().split("\n").map(Number)

function solveWithSort(list: number[]): number[]{
  const counts = new Map<number, number>()
  for (const n of list) counts.set(n, (counts.get(n) ?? 0) + 1)

  const sorted = [...counts].sort((x, y) => y[1] - x[1]).map(([n]) => n)
  const product = (xs:number[]) => xs.reduce((p, n) => p * n, 1)
  
  return [product(sorted.slice(0, 3)), product(sorted.slice(-3))]
}

type Entry = [number, number]

function keep3(best: Entry[], entry: Entry, beats: (x:number, y: number) => boolean) {
  if (best.length == 3) {
    if (!beats(entry[1], best[2][1])) return
    best.pop()
  }
  best.push(entry)
  let i = best.length - 1
  while (i > 0 && beats(best[i][1], best[i-1][1])) {
    [best[i - 1], best[i]] = [best[i], best[i - 1]]
    i--
  }
}

function solveWithOneLoop(list: number[]): number[] {
  const counts = new Map<number, number>()
  for(const n of list) counts.set(n, (counts.get(n) ?? 0) + 1)

  const high: Entry[] = [], low: Entry[] = []
  for (const entry of counts) {
    keep3(high, entry, (x, y) => x > y)
    keep3(low, entry, (x, y) => x < y)
  }

  const product = (xs:Entry[]) => xs.reduce((p, [n]) => p * n, 1)

  return [product(high), product(low)]
}
function solveOriginal(list: number[]): number[] {
  const np = new Map<number, number>()
  const low:number[] = []
  let a = 0, b = 0, c = 0
  for (const n of list) {
    np.set(n, (np.get(n) ?? 0) + 1)
    const count = np.get(n) ?? 0
    if (count > (np.get(a) ?? 0 ) && n != a) {
      if (n == b) {
        [a, b] = [b, a] 
      } else {
        [a, b, c] = [n, a, b]
      }
    }
    else if(count > (np.get(b) ?? 0) && n != b && n != a) {
        [b, c] =  [n, b]
    } else if (count > (np.get(c) ?? 0) && n != c && n != b && n != a) {
          c = n
    }
  }
  for (const [n, count] of np) {
    if (low.length < 3) {
      low.push(n)
    } else if (count < (np.get(low[2]) ?? 0)) {
      low[2] = n
    } else {
      continue
    }

    let i = low.length - 1
    while (i > 0 && count < (np.get(low[i - 1]) ?? 0)) {
      [low[i - 1], low[i]] = [low[i], low[i - 1]]
      i--
    }
  }

  return [a * b * c, low.reduce((p, c) => p * c, 1)]
}

console.log(solveWithOneLoop(input))
