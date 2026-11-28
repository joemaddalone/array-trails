import assert from 'node:assert'
import { cycle, scan, bounce, snake, spiral, diagonal, perimeter } from './index.js'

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
