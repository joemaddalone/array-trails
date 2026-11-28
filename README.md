# array-trails

Traverse arrays in interesting ways.

## Demo

https://codesandbox.io/s/array-trails-w56uck?file=/src/index.js

## Installation

```sh
npm install --save array-trails
```

## Usage

```js
import { cycle, scan, bounce, snake, spiral, diagonal, perimeter, take, until, ribbon, compose2D } from 'array-trails'
```

### cycle

Iterate through any flat array in a loop that begins again at the `startingIndex` once an end is reached.
`cycle` accepts positional arguments or an options object.

* `arr`
  * flat array to cycle through
* `dir` or `options.dir`
  * `f` (forwards or right) or `r` (reverse or left)
  * the default is `f`
* `startingIndex` or `options.startingIndex`
  * where in the array to begin the cycle
  * the default is 0
* `step` or `options.step`
  * number of elements to advance per tick (e.g. 2 for skipping, 0 for holding/pausing)
  * the default is 1

Once your cycle generator is instantiated you can retrieve the next element in the cycle by calling: `[generator].next().value` which will return an object containing `{el: the element, col: index of the element}`

```js
const cycler = cycle([0, 1, 2, 3])
cycler.next().value.el // 0
cycler.next().value.el // 1
cycler.next().value.el // 2
cycler.next().value.el // 3
cycler.next().value.el // 0
// ... and so on forever.

// Custom stride / step:
const stepCycler = cycle([0, 1, 2, 3, 4], { step: 2 })
stepCycler.next().value.el // 0
stepCycler.next().value.el // 2
stepCycler.next().value.el // 4
stepCycler.next().value.el // 1
stepCycler.next().value.el // 3
```

### scan

Iterate through any flat array in a loop that reverses direction once an end is reached.
`scan` accepts positional arguments or an options object.

* `arr`
  * flat array to scan through
* `dir` or `options.dir`
  * `f` (forwards or right) or `r` (reverse or left)
  * the default is `f`
* `startingIndex` or `options.startingIndex`
  * where in the array to begin the scan
  * the default is 0
* `step` or `options.step`
  * number of elements to advance per tick
  * the default is 1

Once your scan generator is instantiated you can retrieve the next element in the scan by calling: `[generator].next().value` which will return an object containing `{el: the element, col: index of the element}`

```js
let scanner = scan([0, 1, 2, 3])
scanner.next().value.el // 0
scanner.next().value.el // 1
scanner.next().value.el // 2
scanner.next().value.el // 3
scanner.next().value.el // 2
scanner.next().value.el // 1
scanner.next().value.el // 0
scanner.next().value.el // 1
// ... and so on forever.
```

### bounce

Iterate through any two-dimensional array in a loop that creates a bouncing pattern once an end is reached.
`bounce` accepts positional arguments or an options object `{ sx, sy, dx, dy }`.

* `arr`
  * two-dimensional array to bounce through
* `sx` or `options.sx`
  * starting x or column index (default is 0)
* `sy` or `options.sy`
  * starting y or row index (default is 0)
* `options.dx` (or positional `initMy`)
  * column velocity increment per step (default is 1)
* `options.dy` (or positional `initMx`)
  * row velocity increment per step (default is 1)

Once your bounce generator is instantiated you can retrieve the next element in the scan by calling: `[generator].next().value` which will return an object containing `{el: the element, row: index of the element's array, col: element index}`

```js
const bouncer = bounce([
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L']
])
bouncer.next().value.el // 'A'
bouncer.next().value.el // 'F'
bouncer.next().value.el // 'K'
bouncer.next().value.el // 'H'
bouncer.next().value.el // 'C'
bouncer.next().value.el // 'F'
// ... and so on forever.

// Custom velocity vectors (e.g. 2x1 knight moves):
const knight = bounce(grid, { sx: 0, sy: 0, dx: 2, dy: 1 })
knight.next().value // { el: 'A', row: 0, col: 0 }
knight.next().value // { el: 'G', row: 1, col: 2 }
```

## Live runtime steering (.next(command))

JavaScript generators natively accept input on every `.next(command)` call. You can dynamically pass control commands into active generators to turn static loops into interactive state machines for games, audio sequencers, and reactive UIs.

```js
// 1. Immediate Direction Reversal
const scanner = scan([10, 20, 30, 40, 50])
scanner.next().value.el // 10
scanner.next().value.el // 20
scanner.next().value.el // 30
scanner.next('reverse').value.el // 20 (immediately reverses back!)
scanner.next().value.el // 10

// 2. Dynamic Stride Acceleration & Pausing
const cycler = cycle([0, 1, 2, 3, 4, 5, 6, 7])
cycler.next().value.el // 0
cycler.next({ step: 3 }).value.el // 3 (accelerates to stride 3)
cycler.next().value.el // 6
cycler.next({ step: 0 }).value.el // 6 (holds/pauses current position)
cycler.next().value.el // 6

// 3. Coordinate Warping / Teleportation
cycler.next({ jump: 1 }).value.el // 1 (instantly warps to index 1)
cycler.next().value.el // 2

// 4. Steerable 2D Bounce
const bouncer = bounce(grid)
bouncer.next().value // (0, 0)
bouncer.next({ dx: 2, dy: -1 }).value // update velocity vector mid-stream
bouncer.next({ jump: { row: 2, col: 1 } }).value // warp coordinates

// 5. Geometric 2D Grid Control
const snakeIter = snake(grid)
snakeIter.next({ axis: 'col' }) // switch between row-major and column-major
const perimIter = perimeter(grid)
perimIter.next({ ring: 1 }) // hop to an inner concentric ring
```

## 2D trails

Every 2D trail yields `{el: the element, row: index of the element's array, col: element index}`,
runs forever, and preserves falsy cells (`0`, `false`, `''`, `null`) exactly as stored.
Empty grids (`[]`, `[[]]`) simply produce no steps instead of throwing.

`snake`, `spiral` and `diagonal` accept a `mode` of `cycle` (restart from the first cell)
or `scan` (ping-pong back through the path). `perimeter` always cycles.

### snake

Traverse a two-dimensional array in boustrophedon order: the first row left-to-right, the
next right-to-left, and so on.

* `grid`
  * this is a two-dimensional array to traverse
* `options.axis`
  * `row` (alternate across rows) or `col` (alternate down columns)
  * the default is `row`
* `options.mode`
  * `cycle` or `scan`
  * the default is `cycle`
* `options.step`
  * cell stride increment (default 1)

```js
const iter = snake([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
])
iter.next().value // {el: 1, row: 0, col: 0}
iter.next().value // {el: 2, row: 0, col: 1}
iter.next().value // {el: 3, row: 0, col: 2}
iter.next().value // {el: 6, row: 1, col: 2}
iter.next().value // {el: 5, row: 1, col: 1}
iter.next().value // {el: 4, row: 1, col: 0}
iter.next().value // {el: 7, row: 2, col: 0}
// ... and so on forever.
```

### spiral

Traverse a two-dimensional array along a rectangular spiral, walking each concentric ring
in turn.

* `grid`
  * this is a two-dimensional array to traverse
* `options.direction`
  * `cw` (clockwise) or `ccw` (counter-clockwise)
  * the default is `cw`
* `options.inward`
  * `true` spirals from the outer border toward the center, `false` spirals outward
  * the default is `true`
* `options.mode`
  * `cycle` or `scan`
  * the default is `cycle`
* `options.step`
  * cell stride increment (default 1)

```js
const iter = spiral([
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['G', 'H', 'I']
])
iter.next().value.el // 'A'
iter.next().value.el // 'B'
iter.next().value.el // 'C'
iter.next().value.el // 'F'
iter.next().value.el // 'I'
iter.next().value.el // 'H'
iter.next().value.el // 'G'
iter.next().value.el // 'D'
iter.next().value.el // 'E'  (the center)
iter.next().value.el // 'A'  (starts over)
// ... and so on forever.
```

### diagonal

Sweep a two-dimensional array along anti-diagonal stripes (`row + col = k`), alternating
stripe direction for a JPEG-style zig-zag.

* `grid`
  * this is a two-dimensional array to traverse
* `options.direction`
  * `f` starts at the top-left corner, `r` starts at the top-right corner
  * the default is `f`
* `options.zigzag`
  * `true` alternates the direction of each stripe, `false` sweeps them all the same way
  * the default is `true`
* `options.mode`
  * `cycle` or `scan`
  * the default is `cycle`
* `options.step`
  * cell stride increment (default 1)

```js
const iter = diagonal([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
])
iter.next().value.el // 1
iter.next().value.el // 2
iter.next().value.el // 4
iter.next().value.el // 7
iter.next().value.el // 5
iter.next().value.el // 3
iter.next().value.el // 6
iter.next().value.el // 8
iter.next().value.el // 9
// ... and so on forever.
```

### perimeter

Trace only the outer border (or one concentric ring) of a two-dimensional array, never
touching interior cells.

* `grid`
  * this is a two-dimensional array to traverse
* `options.direction`
  * `cw` or `ccw`
  * the default is `cw`
* `options.ring`
  * `0` is the outer border, `1` the next ring in, and so on
  * the default is `0`
* `options.startingCorner`
  * `tl`, `tr`, `br` or `bl`
  * the default is `tl`
* `options.step`
  * cell stride increment (default 1)

```js
const iter = perimeter([
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
])
iter.next().value.el // 1
iter.next().value.el // 2
iter.next().value.el // 3
iter.next().value.el // 6
iter.next().value.el // 9
iter.next().value.el // 8
iter.next().value.el // 7
iter.next().value.el // 4
iter.next().value.el // 1  (the 5 in the middle is never visited)
// ... and so on forever.
```

## Combinators

Because every trail is a standard ES generator, a few combinators multiply what every
traversal does without changing any trail function. All of them accept any iterable
(generators, arrays, custom iterables), forward `.next(command)` to the wrapped trail,
and preserve falsy values (`0`, `false`, `''`, `null`, `undefined`) exactly.

### take

Bound any trail to at most `n` steps, so it is safe to spread or iterate with `for...of`.

* `trail`
  * any iterable or trail generator
* `n`
  * maximum number of steps; completes immediately when `n <= 0`

```js
import { scan, take } from 'array-trails'

// Every trail runs forever, so bound it before spreading:
const steps = [...take(scan([10, 20, 30]), 6)]
steps.map((s) => s.el) // [10, 20, 30, 20, 10, 20]

take(scan([1, 2, 3]), 0).next().done // true
```

### until

Stop any trail once `predicate(step, index)` is truthy. The matching step is not yielded.

* `trail`
  * any iterable or trail generator
* `predicate`
  * `(step, index) => boolean`

```js
import { cycle, until } from 'array-trails'

const steps = [...until(cycle([1, 2, 3, 4]), (s) => s.el === 3)]
steps.map((s) => s.el) // [1, 2]
```

### ribbon

Turn single-point steps into a sliding comet tail. Each step yields an array of the most
recent steps, newest first (`[head, ...tail]`), growing from 1 point up to `length`.

* `trail`
  * any iterable or trail generator
* `length`
  * window capacity (default `1`; values below 1 are treated as 1)

```js
import { cycle, ribbon } from 'array-trails'

const comet = ribbon(cycle([1, 2, 3, 4]), 3)
comet.next().value.map((s) => s.el) // [1]
comet.next().value.map((s) => s.el) // [2, 1]
comet.next().value.map((s) => s.el) // [3, 2, 1]
comet.next().value.map((s) => s.el) // [4, 3, 2]
comet.next().value.map((s) => s.el) // [1, 4, 3]
```

Each yielded array is a fresh shallow copy, so mutating it never affects the trail history.

### compose2D

Pair any two 1D trails to drive the rows and columns of a 2D grid, synthesizing
Lissajous-like curves and custom 2D paths from orthogonal rhythms.

* `grid`
  * two-dimensional array to traverse
* `rowTrail`
  * 1D trail (or iterable of numbers) supplying row coordinates
* `colTrail`
  * 1D trail (or iterable of numbers) supplying column coordinates

Coordinates come from a number, or from `.row` / `.col` on a step object, and are clamped
into the grid. A command passed to `compose2D` is forwarded to both trails, or split per
axis when it names one (`{ row: 'reverse' }`, `{ col: { step: 2 } }`).

```js
import { scan, cycle, compose2D } from 'array-trails'

const grid = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['G', 'H', 'I']
]

// Rows ping-pong, columns cycle: a closed 2D figure.
const curve = compose2D(grid, scan([0, 1, 2]), cycle([0, 1, 2]))
curve.next().value // {el: 'A', row: 0, col: 0}
curve.next().value // {el: 'E', row: 1, col: 1}
curve.next().value // {el: 'I', row: 2, col: 2}
curve.next().value // {el: 'D', row: 1, col: 0}
curve.next({ row: 'reverse' }).value // only the row trail reverses
```
