# Advent of Code 2026

My solutions to [Advent of Code 2026](https://adventofcode.com/2026) in TypeScript, one file per day.

I used this year to learn TypeScript, with Claude as a tutor: it asked questions and reviewed my code, and I wrote the solutions.

## Running

Requires Node and npm.

```sh
npm install
npx tsx aoc1.ts
```

Run from the repo root, since solutions read inputs with paths relative to it. `npx tsc --noEmit` type-checks (tsx only strips types).

## Inputs

Example inputs from the puzzle text are in `inputs/NtestInput.txt`. Real inputs are not included, since Advent of Code asks people not to publish them. To run on yours, save it as `inputs/Ninput.txt`.

## Days

| Day | Puzzle | Approach |
|---|---|---|
| 1 | Top and bottom 3 frequencies | Counting with `Map`, sort |
| 2 | Color dial travel | Greedy ordering, modular distance |
| 3 | Squares in a grid, then tilted squares | Corner pairs, one direction per square to avoid double counting |
| 4 | Shortest repeating unit, with `?` wildcards | Divisor lengths, wildcard fill rule |
| 5 | Microwave buttons | BFS over a state graph |
| 6 | Find the center of a grid of lights, then rebuild it | Degree-based peeling, orientation from relative deltas |
| 7 | Points defined relative to other points | Recursive resolution, then Gauss-Jordan elimination |
| 8 | Self-extending string | Triangular numbers, tracing a position backwards |
| 9 | Pipe grid with damaged tiles | Constraint propagation to a fixpoint, backtracking with loop pruning |
| 10 | Robots to shelters | BFS, then A* over joint states with a multi-source BFS heuristic |
| 11 | Accumulator program | Piecewise functions, then backward preimages as merged ranges |
| 12 | Recursive rooms | Door-to-door cost tables per level, Dijkstra over doors |
