# Advent of Code 2026 (TypeScript)

Personal AoC solutions. I'm using it to learn TypeScript: explain unfamiliar syntax when it comes up, and review or suggest fixes in chat. Don't edit my solution files unless I ask; test ideas in a scratch file.

## Learning log

Each session with AoC work, update the learning log in project memory (`aoc-learning-log.md`): the day's entry (algorithm and TypeScript strengths, where I got stuck), recurring patterns, and the current assessment scores. I'll review it at the end of AoC.

## Layout

- `aocN.ts`: one file per day, run directly (no build step).
- `inputs/Ninput.txt`: real puzzle input. Gitignored, since AoC asks people not to publish inputs.
- `inputs/NtestInput.txt`: example input from the puzzle text. Committed.
- Solutions read inputs with paths relative to the repo root (`fs.readFileSync("inputs/1input.txt", ...)`), so run from the repo root.

## Running and checking

- Run: `npx tsx aocN.ts`. tsx strips types and does not type-check.
- Type-check: `npx tsc --noEmit`. Run it when output looks wrong; it caught a `for...in` vs `for...of` bug on day 1.
- Node ESM (`"type": "module"`), only dev dependency is `@types/node`.

## TypeScript constraints (tsconfig.json)

- `erasableSyntaxOnly: true`: no `enum`, `namespace`, or constructor parameter properties. Use `as const` arrays with a literal union type (`(typeof COLORS)[number]`) plus `Record<Union, T>` or a `Map` instead of enums.
- `strict: true`, `noEmit: true`, `module: nodenext`, `target: esnext`.

## Git

- `.gitignore` matches real inputs with `inputs/[0-9]input.txt` and `inputs/[0-9][0-9]input.txt`. A looser `*input.txt` pattern also ignores `testInput.txt`, because macOS is case-insensitive and Git runs with `core.ignorecase=true`.
- I commit myself.
