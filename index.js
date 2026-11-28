/**
 * @param  {array} arr
 * @param  {string} dir="f"
 * @param  {number} si=0
 */
export const scan = function * (arr, dir = 'f', startingIndex = 0) {
  const end = arr.length - 1
  let index = dir === 'f' ? -1 : end + 1
  if (startingIndex !== null) {
    if (dir === 'f') {
      index = startingIndex - 1
    } else {
      index = startingIndex + 1
    }
  }

  while (true) {
    if (dir === 'f') {
      if (index !== end) {
        index++
      } else {
        dir = 'r'
        index--
      }
    } else {
      if (index !== 0) {
        index--
      } else {
        dir = 'f'
        index++
      }
    }
    yield { el: arr[index], col: index }
  }
}
/**
 * @param  {array} arr
 * @param  {number} sx
 * @param  {number} sy
 * @param  {number} initMx=1
 * @param  {number} initMy=1
 */
export const bounce = function * (arr, sx, sy) {
  let mx = 1
  let my = 1
  // // Because the first yield adds mx/my we reduce sx/sy by mx/my.
  let x = sx ? sx - 1 : -1
  let y = sy ? sy - 1 : -1
  const w = arr.length - 1
  const h = (arr[0] && arr[0].length - 1) || 0
  while (true) {
    if (mx + x > w || mx + x < 0) {
      mx *= -1
    }
    if (my + y > h || my + y < 0) {
      my *= -1
    }
    x = x + mx
    y = y + my
    yield { el: arr?.[x]?.[y] || 0, row: x, col: y }
  }
}
/**
 * @param  {array} arr
 * @param  {string} d="f"
 * @param  {number} si
 */
export const cycle = function * (arr, d = 'f', startingIndex = 0) {
  let index = startingIndex ? startingIndex - 1 : -1
  const dir = d || 'f'
  const w = arr.length - 1
  while (true) {
    if (dir === 'f') {
      if (index === w) {
        index = -1
      }
      index++
    } else {
      if (index <= 0) {
        index = w + 1
      }
      index--
    }
    yield { el: arr[index], col: index }
  }
}

/* -------------------------------------------------------------------------- */
/* Shared 2D helpers                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Describe a grid without throwing on empty, ragged, or non-array input.
 * @param  {array} grid
 * @return {{rows: number, cols: number}}
 */
const getGridDimensions = (grid) => {
  const rows = Array.isArray(grid) ? grid.length : 0
  const cols = rows > 0 && Array.isArray(grid[0]) ? grid[0].length : 0
  return { rows, cols }
}

/**
 * Read a cell without coercing falsy values (no `|| default`).
 * @param  {array} grid
 * @param  {number} row
 * @param  {number} col
 */
const getCell = (grid, row, col) => grid?.[row]?.[col]

/**
 * Build the concentric rings of a grid, outermost first, each with the
 * cumulative cell offset (`start`) used to index into a ring.
 * @param  {number} rows
 * @param  {number} cols
 */
const buildRings = (rows, cols) => {
  const rings = []
  let start = 0
  for (
    let top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    top <= bottom && left <= right;
    top++, bottom--, left++, right--
  ) {
    const width = right - left + 1
    const height = bottom - top + 1
    let count
    if (height === 1) {
      count = width
    } else if (width === 1) {
      count = height
    } else {
      count = 2 * width + 2 * height - 4
    }
    rings.push({ top, left, bottom, right, width, height, count, start })
    start += count
  }
  return rings
}

/**
 * Locate the k-th cell of a single ring, walking corners in the requested
 * rotation order from the top-left corner.
 * @param  {object} ring
 * @param  {number} index
 * @param  {boolean} clockwise
 */
const ringCell = (ring, index, clockwise) => {
  const { top, left, bottom, right, width, height } = ring
  let i = index
  if (height === 1) {
    return { row: top, col: clockwise ? left + i : right - i }
  }
  if (width === 1) {
    return { row: clockwise ? top + i : bottom - i, col: left }
  }
  if (clockwise) {
    if (i < width) return { row: top, col: left + i }
    i -= width
    if (i < height - 1) return { row: top + 1 + i, col: right }
    i -= height - 1
    if (i < width - 1) return { row: bottom, col: right - 1 - i }
    i -= width - 1
    return { row: bottom - 1 - i, col: left }
  }
  if (i < height) return { row: top + i, col: left }
  i -= height
  if (i < width - 1) return { row: bottom, col: left + 1 + i }
  i -= width - 1
  if (i < height - 1) return { row: bottom - 1 - i, col: right }
  i -= height - 1
  return { row: top, col: right - 1 - i }
}

/**
 * Find the ring containing a cumulative cell offset.
 * @param  {array} rings
 * @param  {number} index
 */
const findRing = (rings, index) => {
  let lo = 0
  let hi = rings.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (index < rings[mid].start) {
      hi = mid - 1
    } else if (index >= rings[mid].start + rings[mid].count) {
      lo = mid + 1
    } else {
      return rings[mid]
    }
  }
  return rings[lo]
}

/**
 * Resolve a step counter into a path index, honouring cycle vs scan.
 * @param  {number} step
 * @param  {number} total
 * @param  {number} period
 * @param  {string} mode
 */
const resolveIndex = (step, total, period, mode) => {
  let index = step
  if (mode === 'scan' && period > 1) {
    index %= period
    if (index >= total) index = period - index
  } else {
    index %= total
  }
  return index
}

/**
 * Traverse a 2D array in boustrophedon (snake) order.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.axis="row" - "row" for row-major, "col" for column-major
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 */
export const snake = function * (grid, { axis = 'row', mode = 'cycle' } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const byColumn = axis === 'col'
  const minor = byColumn ? rows : cols
  const total = (byColumn ? cols : rows) * minor
  const period = total > 1 ? 2 * total - 2 : 1
  let step = 0
  while (true) {
    const index = resolveIndex(step++, total, period, mode)
    const outer = Math.floor(index / minor)
    const inner = outer % 2 === 1 ? minor - 1 - (index % minor) : index % minor
    const row = byColumn ? inner : outer
    const col = byColumn ? outer : inner
    yield { el: getCell(grid, row, col), row, col }
  }
}

/**
 * Traverse a 2D array along a rectangular spiral.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="cw" - "cw" or "ccw"
 * @param  {boolean} options.inward=true - "true" spirals in, "false" spirals out
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 */
export const spiral = function * (grid, { direction = 'cw', inward = true, mode = 'cycle' } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const rings = buildRings(rows, cols)
  const last = rings[rings.length - 1]
  const total = last.start + last.count
  const period = total > 1 ? 2 * total - 2 : 1
  // An outward spiral is the reverse of an inward spiral rotating the other
  // way, which keeps every step adjacent to the previous one.
  const clockwise = inward ? direction !== 'ccw' : direction === 'ccw'
  let step = 0
  while (true) {
    let index = resolveIndex(step++, total, period, mode)
    if (!inward) index = total - 1 - index
    const ring = findRing(rings, index)
    const { row, col } = ringCell(ring, index - ring.start, clockwise)
    yield { el: getCell(grid, row, col), row, col }
  }
}

/**
 * Traverse a 2D array along diagonal (anti-diagonal stripe) sweeps.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="f" - "f" starts top-left, "r" starts top-right
 * @param  {boolean} options.zigzag=true - alternate stripe direction
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 */
export const diagonal = function * (grid, { direction = 'f', zigzag = true, mode = 'cycle' } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const stripeCount = rows + cols - 1
  const first = direction === 'r' ? cols - 1 : 0
  const stripes = []
  let start = 0
  for (let v = 0; v < stripeCount; v++) {
    const s = (first + v) % stripeCount
    const lo = Math.max(0, s - cols + 1)
    const size = Math.min(rows - 1, s) - lo + 1
    stripes.push({ s, lo, size, start, ascending: zigzag ? s % 2 === 1 : false })
    start += size
  }
  const total = start
  const period = total > 1 ? 2 * total - 2 : 1
  let step = 0
  while (true) {
    const index = resolveIndex(step++, total, period, mode)
    let i = 0
    while (i < stripes.length - 1 && index >= stripes[i].start + stripes[i].size) {
      i++
    }
    const stripe = stripes[i]
    const offset = index - stripe.start
    const row = stripe.ascending
      ? stripe.lo + offset
      : stripe.lo + stripe.size - 1 - offset
    const col = stripe.s - row
    yield { el: getCell(grid, row, col), row, col }
  }
}

/**
 * Traverse the perimeter or a concentric ring of a 2D array.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="cw" - "cw" or "ccw"
 * @param  {number} options.ring=0 - 0 is the outer border, 1 the next ring in
 * @param  {string} options.startingCorner="tl" - "tl", "tr", "br" or "bl"
 */
export const perimeter = function * (grid, { direction = 'cw', ring = 0, startingCorner = 'tl' } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const rings = buildRings(rows, cols)
  if (!Number.isInteger(ring) || ring < 0 || ring >= rings.length) return
  const target = rings[ring]
  const clockwise = direction !== 'ccw'
  const corners = {
    tl: { row: target.top, col: target.left },
    tr: { row: target.top, col: target.right },
    br: { row: target.bottom, col: target.right },
    bl: { row: target.bottom, col: target.left }
  }
  const corner = corners[startingCorner] || corners.tl
  let index = 0
  for (let i = 0; i < target.count; i++) {
    const cell = ringCell(target, i, clockwise)
    if (cell.row === corner.row && cell.col === corner.col) {
      index = i
      break
    }
  }
  while (true) {
    const { row, col } = ringCell(target, index, clockwise)
    yield { el: getCell(grid, row, col), row, col }
    index = (index + 1) % target.count
  }
}
