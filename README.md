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
import { cycle, scan, bounce, snake, spiral, diagonal, perimeter } from 'array-trails'
```

### cycle

Iterate through any flat array in a loop that begins again at the `startingIndex` once an end is reached.
`cycle` accepts the following arguments, all arguments are optional.

* `arr`
  * this is a flat array to cycle through
* `dir`
  * `f` (forwards or right) or `r` (reverse or left)
  * the default is `f`
* `startingIndex`
  * where in the array to begin the cycle
  * the default is 0

Once your cycle generator is instantiated you can retrieve the next element in the cycle by calling: `[generator].next().value` which will return an object containing `{el: the element, col: index of the element}`

```js
const cycler = cycle([0, 1, 2, 3])
cycler.next().value.el // 0
cycler.next().value.el // 1
cycler.next().value.el // 2
cycler.next().value.el // 3
cycler.next().value.el // 0
cycler.next().value.el // 1
cycler.next().value.el // 2
cycler.next().value.el // 3
// ... and so on forever.
```

### scan

Iterate through any flat array in a loop that reverses direction once an end is reached.
`scan` accepts the following arguments, all arguments are optional.

* `arr`
  * this is a flat array to scan through
* `dir`
  * `f` (forwards or right) or `r` (reverse or left)
  * the default is `f`
* `startingIndex`
  * where in the array to begin the scan
  * the default is 0

Once your scan generator is instantiated you can retrieve the next element in the scan by calling: `[generator].next().value` which will return an object containing `{el: the element, col: index of the element}`

```js
const scanner = scan(arr, [dir = 'f', startingIndex = 0])
const firstElement = scanner.next().value.el
const secondElement = scanner.next().value.el
const thirdElement = scanner.next().value.el
// ... and so on forever.
```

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

Iterate through any two-dimensional array in a loop that creates a bouncing pattern once an end is reached.  `bounce` always starts moving down and to the right.

`bounce` accepts the following arguments, all arguments are optional.

* `arr`
  * this is a two-dimensional array to bounce through
* `sx`
  * starting x or col index
  * the default is 0
* `sy`
  * starting y or row index
  * the default is 0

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
bouncer.next().value.el // 'I'
bouncer.next().value.el // 'F'
// ... and so on forever.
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
