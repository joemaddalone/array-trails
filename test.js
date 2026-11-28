import assert from 'node:assert'
import { cycle, scan, bounce, snake, spiral, diagonal, perimeter, parseCommand, reflect1D, take, until, ribbon, compose2D } from './index.js'

const step = (iter) => iter.next().value
const run = (iter, n) => Array.from({ length: n }, () => step(iter))
const els = (iter, n) => run(iter, n).map((s) => s.el)

let cycler = cycle([0, 1, 2, 3])
assert.strictEqual(cycler.next().value.el, 0)
assert.strictEqual(cycler.next().value.el, 1)
assert.strictEqual(cycler.next().value.el, 2)
assert.strictEqual(cycler.next().value.el, 3)
assert.strictEqual(cycler.next().value.el, 0)
assert.strictEqual(cycler.next().value.el, 1)
assert.strictEqual(cycler.next().value.el, 2)
assert.strictEqual(cycler.next().value.el, 3)

cycler = cycle([0, 1, 2, 3])
assert.strictEqual(cycler.next().value.col, 0)
assert.strictEqual(cycler.next().value.col, 1)
assert.strictEqual(cycler.next().value.col, 2)
assert.strictEqual(cycler.next().value.col, 3)
assert.strictEqual(cycler.next().value.col, 0)
assert.strictEqual(cycler.next().value.col, 1)
assert.strictEqual(cycler.next().value.col, 2)
assert.strictEqual(cycler.next().value.col, 3)

let scanner = scan([0, 1, 2, 3])
assert.strictEqual(scanner.next().value.el, 0)
assert.strictEqual(scanner.next().value.el, 1)
assert.strictEqual(scanner.next().value.el, 2)
assert.strictEqual(scanner.next().value.el, 3)
assert.strictEqual(scanner.next().value.el, 2)
assert.strictEqual(scanner.next().value.el, 1)
assert.strictEqual(scanner.next().value.el, 0)
assert.strictEqual(scanner.next().value.el, 1)

scanner = scan([0, 1, 2, 3])
assert.strictEqual(scanner.next().value.col, 0)
assert.strictEqual(scanner.next().value.col, 1)
assert.strictEqual(scanner.next().value.col, 2)
assert.strictEqual(scanner.next().value.col, 3)
assert.strictEqual(scanner.next().value.col, 2)
assert.strictEqual(scanner.next().value.col, 1)
assert.strictEqual(scanner.next().value.col, 0)
assert.strictEqual(scanner.next().value.col, 1)

let bouncer = bounce([
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L']
])
assert.strictEqual(bouncer.next().value.el, 'A')
assert.strictEqual(bouncer.next().value.el, 'F')
assert.strictEqual(bouncer.next().value.el, 'K')
assert.strictEqual(bouncer.next().value.el, 'H')
assert.strictEqual(bouncer.next().value.el, 'C')
assert.strictEqual(bouncer.next().value.el, 'F')
assert.strictEqual(bouncer.next().value.el, 'I')
assert.strictEqual(bouncer.next().value.el, 'F')

bouncer = bounce([
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L']
])
assert.strictEqual(bouncer.next().value.col, 0)
assert.strictEqual(bouncer.next().value.col, 1)
assert.strictEqual(bouncer.next().value.col, 2)
assert.strictEqual(bouncer.next().value.col, 3)
assert.strictEqual(bouncer.next().value.col, 2)
assert.strictEqual(bouncer.next().value.col, 1)
assert.strictEqual(bouncer.next().value.col, 0)
assert.strictEqual(bouncer.next().value.col, 1)

bouncer = bounce([
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L']
])
assert.strictEqual(bouncer.next().value.row, 0)
assert.strictEqual(bouncer.next().value.row, 1)
assert.strictEqual(bouncer.next().value.row, 2)
assert.strictEqual(bouncer.next().value.row, 1)
assert.strictEqual(bouncer.next().value.row, 0)
assert.strictEqual(bouncer.next().value.row, 1)
assert.strictEqual(bouncer.next().value.row, 2)
assert.strictEqual(bouncer.next().value.row, 1)

/* -------------------------------------------------------------------------- */
/* Foundational grid helpers (verified through the public generators)          */
/* -------------------------------------------------------------------------- */

// Empty / degenerate grids finish immediately instead of throwing.
assert.strictEqual(snake([]).next().done, true)
assert.strictEqual(snake([[]]).next().done, true)
assert.strictEqual(spiral([]).next().done, true)
assert.strictEqual(spiral([[]]).next().done, true)
assert.strictEqual(diagonal([]).next().done, true)
assert.strictEqual(diagonal([[]]).next().done, true)
assert.strictEqual(perimeter([]).next().done, true)
assert.strictEqual(perimeter([[]]).next().done, true)

// Falsy cells survive intact (no `|| 0` coercion).
const falsyGrid = [[0, false], ['', null]]
assert.deepStrictEqual(els(snake(falsyGrid), 4), [0, false, null, ''])
assert.deepStrictEqual(els(spiral(falsyGrid), 4), [0, false, null, ''])
assert.deepStrictEqual(els(diagonal(falsyGrid), 4), [0, false, '', null])
assert.deepStrictEqual(els(perimeter(falsyGrid), 4), [0, false, null, ''])
assert.deepStrictEqual(els(spiral([[0, false]]), 2), [0, false])

/* -------------------------------------------------------------------------- */
/* User Story 1: snake                                                        */
/* -------------------------------------------------------------------------- */

const grid3 = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
]

// Row-major: even rows forward, odd rows backward, then cycle.
let snakeIter = snake(grid3)
assert.deepStrictEqual(step(snakeIter), { el: 1, row: 0, col: 0 })
assert.deepStrictEqual(step(snakeIter), { el: 2, row: 0, col: 1 })
assert.deepStrictEqual(step(snakeIter), { el: 3, row: 0, col: 2 })
assert.deepStrictEqual(step(snakeIter), { el: 6, row: 1, col: 2 })
assert.deepStrictEqual(step(snakeIter), { el: 5, row: 1, col: 1 })
assert.deepStrictEqual(step(snakeIter), { el: 4, row: 1, col: 0 })
assert.deepStrictEqual(step(snakeIter), { el: 7, row: 2, col: 0 })
assert.deepStrictEqual(els(snake(grid3), 10), [1, 2, 3, 6, 5, 4, 7, 8, 9, 1])

// Column-major: even columns down, odd columns up.
assert.deepStrictEqual(els(snake(grid3, { axis: 'col' }), 10), [1, 4, 7, 8, 5, 2, 3, 6, 9, 1])

// Column-major on a landscape rectangle walks every cell exactly once.
snakeIter = snake([[1, 2, 3, 4], [5, 6, 7, 8]], { axis: 'col' })
assert.deepStrictEqual(els(snakeIter, 8), [1, 5, 6, 2, 3, 7, 8, 4])

// Scan mode ping-pongs back through the path.
assert.deepStrictEqual(
  els(snake(grid3, { mode: 'scan' }), 17),
  [1, 2, 3, 6, 5, 4, 7, 8, 9, 8, 7, 4, 5, 6, 3, 2, 1]
)

// Degenerate single-row / single-column grids.
assert.deepStrictEqual(els(snake([[1, 2, 3]]), 4), [1, 2, 3, 1])
assert.deepStrictEqual(els(snake([[1], [2], [3]]), 4), [1, 2, 3, 1])
assert.deepStrictEqual(els(snake([[7]]), 3), [7, 7, 7])
assert.deepStrictEqual(els(snake([[1, 2, 3]], { mode: 'scan' }), 6), [1, 2, 3, 2, 1, 2])

// Full coverage, no duplicates within one pass.
snakeIter = snake([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
const snakePass = run(snakeIter, 12).map((s) => `${s.row}:${s.col}`)
assert.strictEqual(new Set(snakePass).size, 12)

/* -------------------------------------------------------------------------- */
/* User Story 2: spiral                                                       */
/* -------------------------------------------------------------------------- */

const abc = [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I']]

// Clockwise inward on a square grid.
assert.deepStrictEqual(els(spiral(abc), 10), ['A', 'B', 'C', 'F', 'I', 'H', 'G', 'D', 'E', 'A'])

// Counter-clockwise inward starts by walking down the left edge.
assert.deepStrictEqual(els(spiral(abc, { direction: 'ccw' }), 9), ['A', 'D', 'G', 'H', 'I', 'F', 'C', 'B', 'E'])

// Outward is the reverse of the opposing rotation, so steps stay adjacent.
assert.deepStrictEqual(els(spiral(abc, { inward: false }), 9), ['E', 'B', 'C', 'F', 'I', 'H', 'G', 'D', 'A'])
assert.deepStrictEqual(els(spiral(abc, { inward: false, direction: 'ccw' }), 9), ['E', 'D', 'G', 'H', 'I', 'F', 'C', 'B', 'A'])

// Landscape rectangle: 3x4 yields 10 outer cells then a 2-cell inner row.
const landscape = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
assert.deepStrictEqual(els(spiral(landscape), 12), [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7])

// Portrait rectangle.
assert.deepStrictEqual(els(spiral([[1, 2], [3, 4], [5, 6]]), 6), [1, 2, 4, 6, 5, 3])

// Scan mode ping-pongs back out through the spiral.
assert.deepStrictEqual(
  els(spiral(abc, { mode: 'scan' }), 17),
  ['A', 'B', 'C', 'F', 'I', 'H', 'G', 'D', 'E', 'D', 'G', 'H', 'I', 'F', 'C', 'B', 'A']
)

// Degenerate grids.
assert.deepStrictEqual(els(spiral([['x']]), 3), ['x', 'x', 'x'])
assert.deepStrictEqual(els(spiral([[1, 2, 3, 4]]), 5), [1, 2, 3, 4, 1])
assert.deepStrictEqual(els(spiral([[1], [2], [3], [4]]), 5), [1, 2, 3, 4, 1])

// Full coverage of a rectangular grid.
const spiralCells = run(spiral(landscape), 12).map((s) => `${s.row}:${s.col}`)
assert.strictEqual(new Set(spiralCells).size, 12)

/* -------------------------------------------------------------------------- */
/* User Story 3: diagonal                                                     */
/* -------------------------------------------------------------------------- */

// Zig-zag from the top-left corner (JPEG-style strips).
assert.deepStrictEqual(els(diagonal(grid3), 9), [1, 2, 4, 7, 5, 3, 6, 8, 9])

// Starting from the top-right instead.
assert.deepStrictEqual(els(diagonal(abc, { direction: 'r' }), 9), ['G', 'E', 'C', 'F', 'H', 'I', 'A', 'B', 'D'])

// Non-zig-zag sweeps every stripe in the same direction.
assert.deepStrictEqual(els(diagonal(grid3, { zigzag: false }), 9), [1, 4, 2, 7, 5, 3, 8, 6, 9])

// Scan mode reverses at the far corner without leaving the grid.
assert.deepStrictEqual(
  els(diagonal(grid3, { mode: 'scan' }), 17),
  [1, 2, 4, 7, 5, 3, 6, 8, 9, 8, 6, 3, 5, 7, 4, 2, 1]
)

// Cycle restarts from the first stripe.
assert.deepStrictEqual(els(diagonal(grid3), 10), [1, 2, 4, 7, 5, 3, 6, 8, 9, 1])

// Landscape and portrait rectangles.
assert.deepStrictEqual(els(diagonal([[1, 2, 3, 4], [5, 6, 7, 8]]), 8), [1, 2, 5, 6, 3, 4, 7, 8])
assert.deepStrictEqual(els(diagonal([[1, 2], [3, 4], [5, 6]]), 6), [1, 2, 3, 5, 4, 6])

// Degenerate single-row / single-column grids.
assert.deepStrictEqual(els(diagonal([[1, 2, 3]]), 4), [1, 2, 3, 1])
assert.deepStrictEqual(els(diagonal([[1], [2], [3]]), 4), [1, 2, 3, 1])

// Scan mode terminates cleanly on a single cell.
assert.deepStrictEqual(els(diagonal([[9]], { mode: 'scan' }), 3), [9, 9, 9])

// Full coverage, no duplicates within one pass.
const diagCells = run(diagonal(landscape), 12).map((s) => `${s.row}:${s.col}`)
assert.strictEqual(new Set(diagCells).size, 12)

/* -------------------------------------------------------------------------- */
/* User Story 4: perimeter                                                    */
/* -------------------------------------------------------------------------- */

// Clockwise outer border, cycling.
assert.deepStrictEqual(els(perimeter(grid3), 9), [1, 2, 3, 6, 9, 8, 7, 4, 1])

// Counter-clockwise outer border.
assert.deepStrictEqual(els(perimeter(grid3, { direction: 'ccw' }), 9), [1, 4, 7, 8, 9, 6, 3, 2, 1])

// Only boundary cells are ever yielded on a 4x4 grid (12 of 16 cells).
const four = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16]
]
assert.deepStrictEqual(els(perimeter(four), 13), [1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 1])
const borderCells = run(perimeter(four), 12).map((s) => `${s.row}:${s.col}`)
assert.strictEqual(new Set(borderCells).size, 12)
assert.ok(run(perimeter(four), 24).every((s) => s.row === 0 || s.col === 0 || s.row === 3 || s.col === 3))

// Concentric inner ring.
const five = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10],
  [11, 12, 13, 14, 15],
  [16, 17, 18, 19, 20],
  [21, 22, 23, 24, 25]
]
assert.deepStrictEqual(els(perimeter(five, { ring: 1 }), 8), [7, 8, 9, 14, 19, 18, 17, 12])
assert.deepStrictEqual(els(perimeter(grid3, { ring: 1 }), 3), [5, 5, 5])
// A ring beyond the innermost one yields nothing rather than throwing.
assert.strictEqual(perimeter(grid3, { ring: 2 }).next().done, true)
assert.strictEqual(perimeter(five, { ring: 9 }).next().done, true)

// Starting corners.
assert.deepStrictEqual(els(perimeter(grid3, { startingCorner: 'tr' }), 9), [3, 6, 9, 8, 7, 4, 1, 2, 3])
assert.deepStrictEqual(els(perimeter(grid3, { startingCorner: 'br' }), 9), [9, 8, 7, 4, 1, 2, 3, 6, 9])
assert.deepStrictEqual(els(perimeter(grid3, { startingCorner: 'bl' }), 9), [7, 4, 1, 2, 3, 6, 9, 8, 7])
assert.deepStrictEqual(els(perimeter(grid3, { direction: 'ccw', startingCorner: 'bl' }), 9), [7, 8, 9, 6, 3, 2, 1, 4, 7])

// Degenerate grids.
assert.deepStrictEqual(els(perimeter([[1, 2, 3, 4]]), 5), [1, 2, 3, 4, 1])
assert.deepStrictEqual(els(perimeter([[1, 2, 3, 4]], { direction: 'ccw' }), 5), [1, 4, 3, 2, 1])
assert.deepStrictEqual(els(perimeter([[1], [2], [3], [4]]), 5), [1, 2, 3, 4, 1])
assert.deepStrictEqual(els(perimeter([[7]]), 3), [7, 7, 7])

/* -------------------------------------------------------------------------- */
/* Foundational helpers: parseCommand & reflect1D                              */
/* -------------------------------------------------------------------------- */

// parseCommand with null/undefined/invalid inputs
assert.strictEqual(parseCommand(null), null)
assert.strictEqual(parseCommand(undefined), null)
assert.strictEqual(parseCommand(123), null)
assert.strictEqual(parseCommand(true), null)
assert.strictEqual(parseCommand('invalid'), null)
assert.strictEqual(parseCommand({}), null)
assert.deepStrictEqual(parseCommand('reverse'), { reverse: true })
assert.deepStrictEqual(parseCommand('f'), { dir: 'f' })
assert.deepStrictEqual(parseCommand('r'), { dir: 'r' })
assert.deepStrictEqual(parseCommand({ step: 2 }), { step: 2 })
assert.deepStrictEqual(parseCommand({ dx: 1, dy: -2 }), { dx: 1, dy: -2 })
assert.deepStrictEqual(parseCommand({ jump: 5 }), { jump: 5 })
assert.deepStrictEqual(parseCommand({ axis: 'col' }), { axis: 'col' })
assert.deepStrictEqual(parseCommand({ ring: 2 }), { ring: 2 })

// reflect1D edge cases
assert.deepStrictEqual(reflect1D(0, 0, 1), { pos: 0, vel: 0 })
assert.deepStrictEqual(reflect1D(2, 4, 0), { pos: 2, vel: 0 })
assert.deepStrictEqual(reflect1D(3, 4, 2), { pos: 3, vel: -2 })
assert.deepStrictEqual(reflect1D(1, 4, -2), { pos: 1, vel: 2 })

/* -------------------------------------------------------------------------- */
/* User Story 1: Configurable strides and initial velocities                   */
/* -------------------------------------------------------------------------- */

// cycle with custom step / stride (step = 2)
const cycStep = cycle([0, 1, 2, 3, 4], { step: 2 })
assert.deepStrictEqual(els(cycStep, 6), [0, 2, 4, 1, 3, 0])

// cycle with positional 4th argument step
const cycPos = cycle([0, 1, 2, 3, 4], 'f', 0, 2)
assert.deepStrictEqual(els(cycPos, 6), [0, 2, 4, 1, 3, 0])

// cycle with step: 0 (pause/hold position)
const cycHold = cycle([10, 20, 30], { step: 0 })
assert.deepStrictEqual(els(cycHold, 4), [10, 10, 10, 10])

// scan with custom step / stride (step = 2)
const scnStep = scan([0, 1, 2, 3, 4], { step: 2 })
assert.deepStrictEqual(els(scnStep, 5), [0, 2, 4, 2, 0])

// scan with positional 4th argument step
const scnPos = scan([0, 1, 2, 3, 4], 'f', 0, 2)
assert.deepStrictEqual(els(scnPos, 5), [0, 2, 4, 2, 0])

// scan with step: 0 (pause/hold position)
const scnHold = scan([10, 20, 30], { step: 0 })
assert.deepStrictEqual(els(scnHold, 4), [10, 10, 10, 10])

// bounce with custom initial velocity { dx: 2, dy: 1 } (knight-like moves)
const bouncerKnight = bounce([
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L']
], { sx: 0, sy: 0, dx: 2, dy: 1 })
assert.deepStrictEqual(step(bouncerKnight), { el: 'A', row: 0, col: 0 })
assert.deepStrictEqual(step(bouncerKnight), { el: 'G', row: 1, col: 2 })

// bounce with horizontal 1x0 sweep
const bouncerH = bounce([
  [1, 2, 3],
  [4, 5, 6]
], { sx: 0, sy: 0, dx: 1, dy: 0 })
assert.deepStrictEqual(els(bouncerH, 5), [1, 2, 3, 2, 1])

/* -------------------------------------------------------------------------- */
/* User Story 2: Interactive runtime steering via .next(command)               */
/* -------------------------------------------------------------------------- */

// scan direction reversal via .next('reverse')
const scnSteer = scan([10, 20, 30, 40, 50])
assert.strictEqual(scnSteer.next().value.el, 10)
assert.strictEqual(scnSteer.next().value.el, 20)
assert.strictEqual(scnSteer.next().value.el, 30)
assert.strictEqual(scnSteer.next('reverse').value.el, 20)
assert.strictEqual(scnSteer.next().value.el, 10)
assert.strictEqual(scnSteer.next().value.el, 20)

// cycle direction reversal via .next('reverse') and .next('r')
const cycSteer = cycle([1, 2, 3, 4, 5])
assert.strictEqual(cycSteer.next().value.el, 1)
assert.strictEqual(cycSteer.next().value.el, 2)
assert.strictEqual(cycSteer.next('reverse').value.el, 1)
assert.strictEqual(cycSteer.next().value.el, 5)
assert.strictEqual(cycSteer.next('f').value.el, 1)

// dynamic stride acceleration and pause on cycle
const cycMod = cycle([0, 1, 2, 3, 4, 5, 6, 7])
assert.strictEqual(cycMod.next().value.el, 0)
assert.strictEqual(cycMod.next().value.el, 1)
assert.strictEqual(cycMod.next({ step: 3 }).value.el, 4)
assert.strictEqual(cycMod.next().value.el, 7)
assert.strictEqual(cycMod.next({ step: 0 }).value.el, 7)
assert.strictEqual(cycMod.next().value.el, 7)

// position warps (teleportation) on 1D cycle and scan
const cycWarp = cycle(['a', 'b', 'c', 'd', 'e'])
assert.strictEqual(cycWarp.next().value.el, 'a')
assert.strictEqual(cycWarp.next({ jump: 3 }).value.el, 'd')
assert.strictEqual(cycWarp.next().value.el, 'e')

const scnWarp = scan(['a', 'b', 'c', 'd', 'e'])
assert.strictEqual(scnWarp.next().value.el, 'a')
assert.strictEqual(scnWarp.next({ jump: 4 }).value.el, 'e')

// live steering of 2D bounce (reversal, velocity modification, coordinate jump)
const bouncerSteer = bounce([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
])
assert.strictEqual(bouncerSteer.next().value.el, 1)
assert.strictEqual(bouncerSteer.next().value.el, 5)
// Reverse velocity
assert.strictEqual(bouncerSteer.next('reverse').value.el, 1)
// Jump to (2, 1) -> 8
assert.deepStrictEqual(bouncerSteer.next({ jump: { row: 2, col: 1 } }).value, { el: 8, row: 2, col: 1 })

// Malformed commands resilience and falsy preservation across jumps
const falsyIter = cycle([0, false, '', null, undefined])
assert.strictEqual(falsyIter.next().value.el, 0)
assert.strictEqual(falsyIter.next('invalid_garbage').value.el, false)
assert.strictEqual(falsyIter.next({ invalid: true }).value.el, '')
assert.strictEqual(falsyIter.next(null).value.el, null)
assert.strictEqual(falsyIter.next(undefined).value.el, undefined)
assert.strictEqual(falsyIter.next({ jump: 0 }).value.el, 0)
assert.strictEqual(falsyIter.next({ jump: 1 }).value.el, false)
assert.strictEqual(falsyIter.next({ jump: 3 }).value.el, null)

/* -------------------------------------------------------------------------- */
/* User Story 3: Geometric 2D Grid Trails Steering                             */
/* -------------------------------------------------------------------------- */

// snake runtime steering: axis switch and coordinate jump
const snakeSteer = snake(grid3)
assert.deepStrictEqual(step(snakeSteer), { el: 1, row: 0, col: 0 })
assert.deepStrictEqual(step(snakeSteer), { el: 2, row: 0, col: 1 })
// Switch axis to col-major
const snakeCol = snakeSteer.next({ axis: 'col' }).value
assert.strictEqual(typeof snakeCol.el, 'number')
// Jump to (row: 2, col: 2) -> 9
assert.deepStrictEqual(snakeSteer.next({ jump: { row: 2, col: 2 } }).value, { el: 9, row: 2, col: 2 })

// spiral runtime steering: inward/outward reversal
const spiralSteer = spiral(abc)
assert.strictEqual(spiralSteer.next().value.el, 'A')
assert.strictEqual(spiralSteer.next().value.el, 'B')
assert.strictEqual(spiralSteer.next('reverse').value.el, 'C')

// diagonal runtime steering: reversal
const diagSteer = diagonal(grid3)
assert.strictEqual(diagSteer.next().value.el, 1)
assert.strictEqual(diagSteer.next().value.el, 2)
assert.strictEqual(typeof diagSteer.next('reverse').value.el, 'number')

// perimeter runtime steering: ring hopping and direction reversal
const perimSteer = perimeter(five)
assert.strictEqual(perimSteer.next().value.el, 1)
assert.strictEqual(perimSteer.next().value.el, 2)
// Hop to inner ring (ring 1)
assert.strictEqual(perimSteer.next({ ring: 1 }).value.el, 7)
// Reverse perimeter direction
assert.strictEqual(typeof perimSteer.next('reverse').value.el, 'number')

/* -------------------------------------------------------------------------- */
/* Combinator foundations: iterator normalization, coordinates, clamping      */
/* -------------------------------------------------------------------------- */

// Any iterable works, not just generators.
assert.deepStrictEqual([...take([1, 2, 3, 4, 5], 3)], [1, 2, 3])
assert.deepStrictEqual(els(take(cycle([1, 2, 3]), 4), 4), [1, 2, 3, 1])

const customIterable = {
  [Symbol.iterator] () {
    let i = 0
    return { next: () => ({ value: i++, done: false }) }
  }
}
assert.deepStrictEqual([...take(customIterable, 4)], [0, 1, 2, 3])

// Unusable inputs finish immediately instead of throwing.
assert.strictEqual(take(null, 3).next().done, true)
assert.strictEqual(take(42, 3).next().done, true)
assert.strictEqual(take(undefined, 3).next().done, true)
assert.strictEqual(until(null, () => true).next().done, true)
assert.strictEqual(ribbon(null, 2).next().done, true)
assert.strictEqual(compose2D(grid3, null, cycle([0, 1])).next().done, true)
assert.strictEqual(compose2D(grid3, cycle([0, 1]), null).next().done, true)

// Coordinates resolve from numbers, `.row`, or `.col` (with a 0 fallback).
assert.deepStrictEqual(els(compose2D(grid3, [0, 1, 2], [0, 1, 2]), 3), [1, 5, 9])
assert.deepStrictEqual(els(compose2D(grid3, [{ col: 2 }, { col: 0 }], [0, 1]), 2), [7, 2])
assert.deepStrictEqual(els(compose2D(grid3, [{ el: 'x' }, { row: 2 }], [0, 2]), 2), [1, 9])

/* -------------------------------------------------------------------------- */
/* User Story 1: take / until                                                */
/* -------------------------------------------------------------------------- */

// Array spread over an infinite trail terminates at the requested count.
assert.deepStrictEqual(els(take(scan([10, 20, 30]), 6), 6), [10, 20, 30, 20, 10, 20])
assert.deepStrictEqual(els(take(cycle([1, 2, 3]), 6), 6), [1, 2, 3, 1, 2, 3])
assert.deepStrictEqual(els(take(bounce(grid3), 3), 3), [1, 5, 9])
assert.deepStrictEqual([...take(cycle(['a', 'b']), 3)].map((s) => s.col), [0, 1, 0])

// `take` reports done once the bound is reached.
const boundedFour = take(cycle([1, 2, 3]), 4)
assert.strictEqual(run(boundedFour, 4).length, 4)
assert.strictEqual(boundedFour.next().done, true)

// A finite trail ends early.
const finiteTake = take([1, 2], 5)
assert.deepStrictEqual(run(finiteTake, 2), [1, 2])
assert.strictEqual(finiteTake.next().done, true)

// Non-positive and non-integer counts.
assert.strictEqual(take(cycle([1, 2, 3]), 0).next().done, true)
assert.strictEqual(take(cycle([1, 2, 3]), -5).next().done, true)
assert.strictEqual(take(cycle([1, 2, 3]), Number.NaN).next().done, true)
assert.deepStrictEqual(els(take(cycle([1, 2, 3]), 2.7), 2), [1, 2])

// n <= 0 never pulls from the wrapped trail.
let consumed = 0
const counting = {
  [Symbol.iterator] () {
    return {
      next: () => {
        consumed++
        return { value: consumed, done: false }
      }
    }
  }
}
assert.strictEqual(take(counting, 0).next().done, true)
assert.strictEqual(take(counting, -5).next().done, true)
assert.strictEqual(consumed, 0)

// Commands are forwarded to the wrapped trail.
const boundedScan = take(scan([1, 2, 3, 4, 5]), 5)
assert.strictEqual(boundedScan.next().value.el, 1)
assert.strictEqual(boundedScan.next().value.el, 2)
assert.strictEqual(boundedScan.next('reverse').value.el, 1)

// `until` stops before yielding the matching step.
assert.deepStrictEqual(els(until(cycle([1, 2, 3, 4]), (s) => s.el === 3), 2), [1, 2])
assert.deepStrictEqual(els(until(cycle([1, 2, 3, 4]), (s, i) => i === 2), 2), [1, 2])
assert.deepStrictEqual(els(until(bounce(grid3), (s) => s.row === 2 && s.col === 2), 2), [1, 5])

const exhaustedUntil = until(cycle([1, 2]), (s) => s.el === 2)
assert.strictEqual(run(exhaustedUntil, 1).length, 1)
assert.strictEqual(exhaustedUntil.next().done, true)

// A predicate that never matches keeps the trail running forever.
assert.deepStrictEqual(els(take(until(cycle([1, 2]), () => false), 5), 5), [1, 2, 1, 2, 1])
assert.deepStrictEqual(els(take(until(cycle([1, 2]), 'not a function'), 3), 3), [1, 2, 1])

// `until` forwards commands too.
const untilScan = until(scan([1, 2, 3, 4, 5]), (s) => s.el === 99)
assert.strictEqual(untilScan.next().value.el, 1)
assert.strictEqual(untilScan.next().value.el, 2)
assert.strictEqual(untilScan.next('reverse').value.el, 1)

// Falsy elements survive both bounds untouched.
assert.deepStrictEqual(run(take(cycle([0, false, '', null]), 4), 4).map((s) => s.el), [0, false, '', null])
assert.deepStrictEqual(
  run(until(cycle([0, false, '', null]), (s) => s.el === null), 3).map((s) => s.el),
  [0, false, '']
)

// A default-constructed generator works when the trail is undefined.
assert.strictEqual(take(undefined, 1).next().done, true)

/* -------------------------------------------------------------------------- */
/* User Story 2: ribbon                                                      */
/* -------------------------------------------------------------------------- */

const comet = ribbon(cycle([1, 2, 3, 4]), 3)
assert.deepStrictEqual(step(comet).map((s) => s.el), [1])
assert.deepStrictEqual(step(comet).map((s) => s.el), [2, 1])
assert.deepStrictEqual(step(comet).map((s) => s.el), [3, 2, 1])
assert.deepStrictEqual(step(comet).map((s) => s.el), [4, 3, 2])
assert.deepStrictEqual(step(comet).map((s) => s.el), [1, 4, 3])

// Capacity never exceeds the requested length.
assert.ok(run(ribbon(cycle([1, 2, 3]), 2), 8).every((tail) => tail.length <= 2))

// Length 1 and non-positive lengths clamp to a single point.
assert.deepStrictEqual(run(ribbon(cycle([1, 2]), 1), 3).map((t) => t.map((s) => s.el)), [[1], [2], [1]])
assert.deepStrictEqual(run(ribbon(cycle([1, 2]), 0), 3).map((t) => t.map((s) => s.el)), [[1], [2], [1]])
assert.deepStrictEqual(run(ribbon(cycle([1, 2]), -3), 2).map((t) => t.map((s) => s.el)), [[1], [2]])
assert.deepStrictEqual(run(ribbon(cycle([1, 2])), 2).map((t) => t.map((s) => s.el)), [[1], [2]])

// Each yield is an independent shallow copy of the history.
const mutableComet = ribbon(cycle([1, 2, 3]), 2)
const firstTail = mutableComet.next().value
firstTail.push('mutated')
firstTail[0] = 'mutated'
assert.deepStrictEqual(mutableComet.next().value.map((s) => s.el), [2, 1])

// Falsy elements are preserved verbatim.
assert.deepStrictEqual(
  run(ribbon(cycle([0, false, '', null]), 2), 4).map((t) => t.map((s) => s.el)),
  [[0], [false, 0], ['', false], [null, '']]
)

// 2D trails keep the full step objects in the tail.
const ribbon2D = ribbon(bounce(grid3), 2)
assert.deepStrictEqual(step(ribbon2D), [{ el: 1, row: 0, col: 0 }])
assert.deepStrictEqual(step(ribbon2D), [{ el: 5, row: 1, col: 1 }, { el: 1, row: 0, col: 0 }])

// Commands reach the wrapped trail through the ribbon.
const ribbonScan = ribbon(scan([1, 2, 3, 4, 5]), 2)
assert.deepStrictEqual(step(ribbonScan).map((s) => s.el), [1])
assert.deepStrictEqual(step(ribbonScan).map((s) => s.el), [2, 1])
assert.deepStrictEqual(ribbonScan.next('reverse').value.map((s) => s.el), [1, 2])

// Ribbons compose with the bounding combinators.
assert.deepStrictEqual(
  [...take(ribbon(cycle([1, 2, 3]), 2), 4)].map((t) => t.map((s) => s.el)),
  [[1], [2, 1], [3, 2], [1, 3]]
)

/* -------------------------------------------------------------------------- */
/* User Story 3: compose2D                                                   */
/* -------------------------------------------------------------------------- */

const lissajous = compose2D(grid3, scan([0, 1, 2]), cycle([0, 1, 2]))
assert.deepStrictEqual(step(lissajous), { el: 1, row: 0, col: 0 })
assert.deepStrictEqual(step(lissajous), { el: 5, row: 1, col: 1 })
assert.deepStrictEqual(step(lissajous), { el: 9, row: 2, col: 2 })
assert.deepStrictEqual(step(lissajous), { el: 4, row: 1, col: 0 })

// Mismatched periods synthesize a repeating composite curve.
assert.deepStrictEqual(els(compose2D(grid3, scan([0, 1, 2]), cycle([0, 1])), 5), [1, 5, 7, 5, 1])

// Shaped trails of any kind can drive the axes.
const abcComposed = compose2D(abc, cycle([0, 1, 2]), scan([0, 1, 2]))
assert.deepStrictEqual(step(abcComposed), { el: 'A', row: 0, col: 0 })
assert.deepStrictEqual(step(abcComposed), { el: 'E', row: 1, col: 1 })

// Empty grids complete immediately.
assert.strictEqual(compose2D([], cycle([0]), cycle([0])).next().done, true)
assert.strictEqual(compose2D([[]], cycle([0]), cycle([0])).next().done, true)

// Out-of-bounds coordinates clamp instead of reading undefined.
// Raw number iterables can drive coordinates straight off the edge of the grid.
assert.deepStrictEqual(els(compose2D(grid3, [0, 1, 9], [0, 1, -3]), 3), [1, 5, 7])
assert.deepStrictEqual(els(compose2D(grid3, [-2, 0], [7, 1]), 2), [3, 2])

// The composite ends when either component trail ends.
const shortRows = compose2D(grid3, [0, 1], cycle([0, 1, 2]))
assert.strictEqual(run(shortRows, 2).length, 2)
assert.strictEqual(shortRows.next().done, true)
const shortCols = compose2D(grid3, cycle([0, 1, 2]), [0])
assert.strictEqual(run(shortCols, 1).length, 1)
assert.strictEqual(shortCols.next().done, true)

// Commands fan out to both trails...
const steeredBoth = compose2D(grid3, scan([0, 1, 2]), cycle([0, 1, 2]))
assert.deepStrictEqual(step(steeredBoth), { el: 1, row: 0, col: 0 })
assert.deepStrictEqual(step(steeredBoth), { el: 5, row: 1, col: 1 })
assert.deepStrictEqual(steeredBoth.next('reverse').value, { el: 1, row: 0, col: 0 })

// ...or split per axis when the command names a member.
const steeredRow = compose2D(grid3, scan([0, 1, 2]), cycle([0, 1, 2]))
assert.deepStrictEqual(step(steeredRow), { el: 1, row: 0, col: 0 })
assert.deepStrictEqual(step(steeredRow), { el: 5, row: 1, col: 1 })
assert.deepStrictEqual(steeredRow.next({ row: 'reverse' }).value, { el: 3, row: 0, col: 2 })
assert.deepStrictEqual(steeredRow.next({ col: 'reverse' }).value.col, 1)

// Malformed commands are ignored rather than thrown.
const tolerant = compose2D(grid3, cycle([0, 1]), cycle([0, 1]))
step(tolerant)
assert.strictEqual(tolerant.next(null).value.el, 5)
assert.strictEqual(tolerant.next('not-a-command').value.el, 1)
assert.strictEqual(tolerant.next(0).value.el, 5)

// Falsy cells survive composition.
assert.deepStrictEqual(els(compose2D([[0, false], [null, '']], cycle([0, 1]), cycle([0, 1])), 2), [0, ''])

// Bounded composite trails can be spread safely.
assert.strictEqual([...take(compose2D(grid3, scan([0, 1, 2]), cycle([0, 1, 2])), 4)].length, 4)
