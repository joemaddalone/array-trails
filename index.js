/**
 * Parse an incoming steering command (string shorthand or object).
 * Returns null if no valid command was provided.
 * @param  {any} cmd
 * @return {object|null}
 */
export const parseCommand = (cmd) => {
  if (!cmd) return null
  if (typeof cmd === 'string') {
    if (cmd === 'reverse') return { reverse: true }
    if (cmd === 'f' || cmd === 'r') return { dir: cmd }
    return null
  }
  if (typeof cmd === 'object') {
    const res = {}
    if (cmd.reverse === true) res.reverse = true
    if (cmd.dir === 'f' || cmd.dir === 'r') res.dir = cmd.dir
    if (typeof cmd.step === 'number' && !Number.isNaN(cmd.step)) res.step = cmd.step
    if (typeof cmd.dx === 'number' && !Number.isNaN(cmd.dx)) res.dx = cmd.dx
    if (typeof cmd.dy === 'number' && !Number.isNaN(cmd.dy)) res.dy = cmd.dy
    if (cmd.axis === 'row' || cmd.axis === 'col') res.axis = cmd.axis
    if (typeof cmd.ring === 'number' && !Number.isNaN(cmd.ring)) res.ring = cmd.ring
    if (cmd.jump !== undefined && cmd.jump !== null) res.jump = cmd.jump
    return Object.keys(res).length > 0 ? res : null
  }
  return null
}

/**
 * Fold/reflect a 1D coordinate within [0, max] with boundary bounces.
 * @param  {number} pos
 * @param  {number} max
 * @param  {number} vel
 * @return {{pos: number, vel: number}}
 */
export const reflect1D = (pos, max, vel) => {
  if (max <= 0) return { pos: 0, vel: 0 }
  if (vel === 0) return { pos: Math.max(0, Math.min(max, pos)), vel: 0 }
  const period = 2 * max
  const target = pos + vel
  const m = ((target % period) + period) % period
  if (m <= max) {
    let v = vel
    if (m === max && vel > 0) v = -vel
    else if (m === 0 && vel < 0) v = -vel
    return { pos: m, vel: v }
  } else {
    return { pos: period - m, vel: -vel }
  }
}

/**
 * Read a cell without coercing falsy values (no `|| default`).
 * @param  {array} grid
 * @param  {number} row
 * @param  {number} col
 */
const getCell = (grid, row, col) => grid?.[row]?.[col]

/**
 * Iterate through any flat array in a continuous cycle with configurable stride
 * and live runtime steering via .next(command).
 * @param  {array} arr
 * @param  {string|object} dirOrOptions="f"
 * @param  {number} startingIndex=0
 * @param  {number} stepParam=1
 */
export const cycle = function * (arr, dirOrOptions = 'f', startingIndex = 0, stepParam = 1) {
  if (!Array.isArray(arr) || arr.length === 0) return
  let dir = 'f'
  let step = 1
  let index = null

  if (typeof dirOrOptions === 'object' && dirOrOptions !== null) {
    dir = dirOrOptions.dir || 'f'
    index = dirOrOptions.startingIndex ?? null
    step = typeof dirOrOptions.step === 'number' ? dirOrOptions.step : 1
  } else {
    dir = dirOrOptions || 'f'
    index = typeof startingIndex === 'number' ? startingIndex : null
    step = typeof stepParam === 'number' ? stepParam : 1
  }

  const len = arr.length
  let currentIndex = index !== null ? Math.max(0, Math.min(len - 1, index)) : 0
  let isFirst = true
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) dir = dir === 'f' ? 'r' : 'f'
        if (parsed.dir) dir = parsed.dir
        if (parsed.step !== undefined) step = parsed.step
        if (parsed.jump !== undefined && typeof parsed.jump === 'number') {
          currentIndex = Math.max(0, Math.min(len - 1, parsed.jump))
          isFirst = true
        }
      }
    }

    if (!isFirst) {
      if (step !== 0) {
        const effStep = dir === 'f' ? step : -step
        currentIndex = (((currentIndex + effStep) % len) + len) % len
      }
    } else {
      isFirst = false
    }

    cmd = yield { el: arr[currentIndex], col: currentIndex }
  }
}

/**
 * Iterate through any flat array in a ping-pong scan with configurable stride
 * and live runtime steering via .next(command).
 * @param  {array} arr
 * @param  {string|object} dirOrOptions="f"
 * @param  {number} startingIndex=0
 * @param  {number} stepParam=1
 */
export const scan = function * (arr, dirOrOptions = 'f', startingIndex = 0, stepParam = 1) {
  if (!Array.isArray(arr) || arr.length === 0) return
  let dir = 'f'
  let step = 1
  let index = null

  if (typeof dirOrOptions === 'object' && dirOrOptions !== null) {
    dir = dirOrOptions.dir || 'f'
    index = dirOrOptions.startingIndex ?? null
    step = typeof dirOrOptions.step === 'number' ? dirOrOptions.step : 1
  } else {
    dir = dirOrOptions || 'f'
    index = typeof startingIndex === 'number' ? startingIndex : null
    step = typeof stepParam === 'number' ? stepParam : 1
  }

  const end = arr.length - 1
  let currentIndex = index !== null ? Math.max(0, Math.min(end, index)) : (dir === 'f' ? 0 : end)
  let isFirst = true
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) dir = dir === 'f' ? 'r' : 'f'
        if (parsed.dir) dir = parsed.dir
        if (parsed.step !== undefined) step = parsed.step
        if (parsed.jump !== undefined && typeof parsed.jump === 'number') {
          currentIndex = Math.max(0, Math.min(end, parsed.jump))
          isFirst = true
        }
      }
    }

    if (!isFirst) {
      if (step !== 0 && end > 0) {
        const vel = dir === 'f' ? step : -step
        const reflected = reflect1D(currentIndex, end, vel)
        currentIndex = reflected.pos
        dir = reflected.vel >= 0 ? 'f' : 'r'
      }
    } else {
      isFirst = false
    }

    cmd = yield { el: arr[currentIndex], col: currentIndex }
  }
}

/**
 * Iterate through any 2D grid in a bouncing trajectory with configurable velocity vectors
 * and live runtime steering via .next(command).
 * @param  {array} arr
 * @param  {number|object} sxOrOptions
 * @param  {number} sy
 * @param  {number} initMx=1
 * @param  {number} initMy=1
 */
export const bounce = function * (arr, sxOrOptions, sy, initMx = 1, initMy = 1) {
  const rows = Array.isArray(arr) ? arr.length : 0
  const cols = rows > 0 && Array.isArray(arr[0]) ? arr[0].length : 0
  if (rows === 0 || cols === 0) return

  let startRow = 0
  let startCol = 0
  let dy = 1
  let dx = 1

  if (typeof sxOrOptions === 'object' && sxOrOptions !== null) {
    startRow = typeof sxOrOptions.sy === 'number' ? sxOrOptions.sy : 0
    startCol = typeof sxOrOptions.sx === 'number' ? sxOrOptions.sx : 0
    dy = typeof sxOrOptions.dy === 'number' ? sxOrOptions.dy : 1
    dx = typeof sxOrOptions.dx === 'number' ? sxOrOptions.dx : 1
  } else {
    startRow = typeof sxOrOptions === 'number' ? sxOrOptions : 0
    startCol = typeof sy === 'number' ? sy : 0
    dy = typeof initMx === 'number' ? initMx : 1
    dx = typeof initMy === 'number' ? initMy : 1
  }

  const maxRow = rows - 1
  const maxCol = cols - 1
  let curRow = Math.max(0, Math.min(maxRow, startRow))
  let curCol = Math.max(0, Math.min(maxCol, startCol))
  let isFirst = true
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) {
          dx = -dx
          dy = -dy
        }
        if (parsed.dx !== undefined) dx = parsed.dx
        if (parsed.dy !== undefined) dy = parsed.dy
        if (parsed.jump !== undefined && typeof parsed.jump === 'object' && parsed.jump !== null) {
          if (typeof parsed.jump.row === 'number') curRow = Math.max(0, Math.min(maxRow, parsed.jump.row))
          if (typeof parsed.jump.col === 'number') curCol = Math.max(0, Math.min(maxCol, parsed.jump.col))
          isFirst = true
        }
      }
    }

    if (!isFirst) {
      if (maxRow > 0 && dy !== 0) {
        const refRow = reflect1D(curRow, maxRow, dy)
        curRow = refRow.pos
        dy = refRow.vel
      }
      if (maxCol > 0 && dx !== 0) {
        const refCol = reflect1D(curCol, maxCol, dx)
        curCol = refCol.pos
        dx = refCol.vel
      }
    } else {
      isFirst = false
    }

    cmd = yield { el: getCell(arr, curRow, curCol), row: curRow, col: curCol }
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
 * Traverse a 2D array in boustrophedon (snake) order with live steering.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.axis="row" - "row" for row-major, "col" for column-major
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 * @param  {number} options.step=1
 */
export const snake = function * (grid, { axis = 'row', mode = 'cycle', step: initialStep = 1 } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  let currentAxis = axis
  let currentMode = mode
  let stepStride = typeof initialStep === 'number' ? initialStep : 1
  let step = 0
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) currentMode = currentMode === 'cycle' ? 'scan' : 'cycle'
        if (parsed.axis) currentAxis = parsed.axis
        if (parsed.step !== undefined) stepStride = parsed.step
        if (parsed.jump && typeof parsed.jump === 'object') {
          const jRow = Math.max(0, Math.min(rows - 1, parsed.jump.row ?? 0))
          const jCol = Math.max(0, Math.min(cols - 1, parsed.jump.col ?? 0))
          const byCol = currentAxis === 'col'
          const minor = byCol ? rows : cols
          const outer = byCol ? jCol : jRow
          const inner = byCol ? jRow : jCol
          const inIdx = outer % 2 === 1 ? minor - 1 - inner : inner
          step = outer * minor + inIdx
        }
      }
    }

    const byColumn = currentAxis === 'col'
    const minor = byColumn ? rows : cols
    const total = (byColumn ? cols : rows) * minor
    const period = total > 1 ? 2 * total - 2 : 1

    const index = resolveIndex(step, total, period, currentMode)
    const outer = Math.floor(index / minor)
    const inner = outer % 2 === 1 ? minor - 1 - (index % minor) : index % minor
    const row = byColumn ? inner : outer
    const col = byColumn ? outer : inner

    cmd = yield { el: getCell(grid, row, col), row, col }
    step += stepStride
  }
}

/**
 * Traverse a 2D array along a rectangular spiral with live steering.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="cw" - "cw" or "ccw"
 * @param  {boolean} options.inward=true - "true" spirals in, "false" spirals out
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 * @param  {number} options.step=1
 */
export const spiral = function * (grid, { direction = 'cw', inward = true, mode = 'cycle', step: initialStep = 1 } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const rings = buildRings(rows, cols)
  const last = rings[rings.length - 1]
  const total = last.start + last.count
  const period = total > 1 ? 2 * total - 2 : 1
  let currentInward = inward
  let currentDir = direction
  const currentMode = mode
  let stepStride = typeof initialStep === 'number' ? initialStep : 1
  let step = 0
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) currentInward = !currentInward
        if (parsed.dir === 'cw' || parsed.dir === 'ccw') currentDir = parsed.dir
        if (parsed.step !== undefined) stepStride = parsed.step
      }
    }

    const clockwise = currentInward ? currentDir !== 'ccw' : currentDir === 'ccw'
    let index = resolveIndex(step, total, period, currentMode)
    if (!currentInward) index = total - 1 - index
    const ring = findRing(rings, index)
    const { row, col } = ringCell(ring, index - ring.start, clockwise)

    cmd = yield { el: getCell(grid, row, col), row, col }
    step += stepStride
  }
}

/**
 * Traverse a 2D array along diagonal (anti-diagonal stripe) sweeps with live steering.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="f" - "f" starts top-left, "r" starts top-right
 * @param  {boolean} options.zigzag=true - alternate stripe direction
 * @param  {string} options.mode="cycle" - "cycle" restarts, "scan" ping-pongs
 * @param  {number} options.step=1
 */
export const diagonal = function * (grid, { direction = 'f', zigzag = true, mode = 'cycle', step: initialStep = 1 } = {}) {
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
  let currentMode = mode
  let stepStride = typeof initialStep === 'number' ? initialStep : 1
  let step = 0
  let cmd

  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) currentMode = currentMode === 'cycle' ? 'scan' : 'cycle'
        if (parsed.step !== undefined) stepStride = parsed.step
      }
    }

    const index = resolveIndex(step, total, period, currentMode)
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

    cmd = yield { el: getCell(grid, row, col), row, col }
    step += stepStride
  }
}

/**
 * Traverse the perimeter or a concentric ring of a 2D array with live steering.
 * @param  {array} grid
 * @param  {object} options
 * @param  {string} options.direction="cw" - "cw" or "ccw"
 * @param  {number} options.ring=0 - 0 is the outer border, 1 the next ring in
 * @param  {string} options.startingCorner="tl" - "tl", "tr", "br" or "bl"
 * @param  {number} options.step=1
 */
export const perimeter = function * (grid, { direction = 'cw', ring = 0, startingCorner = 'tl', step: initialStep = 1 } = {}) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const rings = buildRings(rows, cols)
  if (!Number.isInteger(ring) || ring < 0 || ring >= rings.length) return

  let currentRingIdx = ring
  const currentDir = direction
  let stepStride = typeof initialStep === 'number' ? initialStep : 1
  let target = rings[currentRingIdx]
  let clockwise = currentDir !== 'ccw'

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

  let cmd
  while (true) {
    if (cmd !== undefined && cmd !== null) {
      const parsed = parseCommand(cmd)
      if (parsed) {
        if (parsed.reverse) {
          clockwise = !clockwise
        }
        if (typeof parsed.ring === 'number' && Number.isInteger(parsed.ring) && parsed.ring >= 0 && parsed.ring < rings.length) {
          currentRingIdx = parsed.ring
          target = rings[currentRingIdx]
          index = 0
        }
        if (parsed.step !== undefined) stepStride = parsed.step
      }
    }

    const { row, col } = ringCell(target, index, clockwise)
    cmd = yield { el: getCell(grid, row, col), row, col }
    index = (((index + stepStride) % target.count) + target.count) % target.count
  }
}

/* -------------------------------------------------------------------------- */
/* Combinator helpers                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Normalize any trail (generator, iterator, or iterable) into an iterator.
 * @param  {any} trail
 * @return {object|null} an iterator, or null when the input cannot be iterated
 */
const toIterator = (trail) => {
  if (trail === null || trail === undefined) return null
  if (typeof trail.next === 'function') return trail
  if (typeof trail[Symbol.iterator] === 'function') return trail[Symbol.iterator]()
  return null
}

/**
 * Resolve a numeric coordinate from a number or a step object.
 * @param  {any} value value yielded by a trail
 * @param  {string} primary preferred key ("row" or "col")
 */
const coordOf = (value, primary) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (value === null || typeof value !== 'object') return 0
  const preferred = value[primary]
  if (typeof preferred === 'number' && Number.isFinite(preferred)) return preferred
  const other = value[primary === 'row' ? 'col' : 'row']
  if (typeof other === 'number' && Number.isFinite(other)) return other
  return 0
}

/**
 * Clamp a coordinate into [0, max].
 * @param  {number} value
 * @param  {number} max
 */
const clampCoord = (value, max) => {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(max, Math.trunc(value)))
}

/* -------------------------------------------------------------------------- */
/* Combinators                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Limit any trail to at most `n` steps, completing cleanly with done: true.
 * Supplies of `.next(command)` are forwarded to the wrapped trail.
 * @param  {any} trail any iterable or iterator
 * @param  {number} n maximum number of steps (completes immediately when n <= 0)
 */
export const take = function * (trail, n) {
  const iter = toIterator(trail)
  const limit = Number.isFinite(n) ? Math.floor(n) : 0
  if (iter === null || limit <= 0) return
  let cmd
  let taken = 0
  while (taken < limit) {
    const { value, done } = iter.next(cmd)
    if (done) return
    taken++
    cmd = yield value
  }
}

/**
 * Yield steps from any trail until `predicate(step, index)` is truthy.
 * Supplies of `.next(command)` are forwarded to the wrapped trail.
 * @param  {any} trail any iterable or iterator
 * @param  {function} predicate (step, index) => boolean
 */
export const until = function * (trail, predicate) {
  const iter = toIterator(trail)
  if (iter === null) return
  const test = typeof predicate === 'function' ? predicate : null
  let cmd
  let index = 0
  while (true) {
    const { value, done } = iter.next(cmd)
    if (done) return
    if (test !== null && test(value, index)) return
    index++
    cmd = yield value
  }
}

/**
 * Wrap any trail so each step yields a sliding window of the most recent
 * steps, newest first (`[head, ...tail]`).
 * Supplies of `.next(command)` are forwarded to the wrapped trail.
 * @param  {any} trail any iterable or iterator
 * @param  {number} length sliding window capacity (minimum 1)
 */
export const ribbon = function * (trail, length = 1) {
  const iter = toIterator(trail)
  if (iter === null) return
  let capacity = Number.isFinite(length) ? Math.floor(length) : 1
  if (capacity < 1) capacity = 1
  const history = []
  let cmd
  while (true) {
    const { value, done } = iter.next(cmd)
    if (done) return
    history.unshift(value)
    if (history.length > capacity) history.pop()
    cmd = yield history.slice()
  }
}

/**
 * Pair two 1D trails to traverse a 2D grid, yielding `{ el, row, col }`.
 * A command is forwarded to both trails, or split when it carries `row` /
 * `col` members (e.g. `{ row: 'reverse' }`).
 * @param  {array} grid two-dimensional array to traverse
 * @param  {any} rowTrail 1D trail (or iterable of numbers) driving rows
 * @param  {any} colTrail 1D trail (or iterable of numbers) driving columns
 */
export const compose2D = function * (grid, rowTrail, colTrail) {
  const { rows, cols } = getGridDimensions(grid)
  if (rows === 0 || cols === 0) return
  const rowIter = toIterator(rowTrail)
  const colIter = toIterator(colTrail)
  if (rowIter === null || colIter === null) return
  const maxRow = rows - 1
  const maxCol = cols - 1
  let rowCmd
  let colCmd
  while (true) {
    const rowStep = rowIter.next(rowCmd)
    const colStep = colIter.next(colCmd)
    if (rowStep.done || colStep.done) return
    const row = clampCoord(coordOf(rowStep.value, 'row'), maxRow)
    const col = clampCoord(coordOf(colStep.value, 'col'), maxCol)
    const cmd = yield { el: getCell(grid, row, col), row, col }
    if (cmd !== null && typeof cmd === 'object') {
      if (cmd.row !== undefined) rowCmd = cmd.row
      else if (!('col' in cmd)) rowCmd = cmd
      if (cmd.col !== undefined) colCmd = cmd.col
      else if (!('row' in cmd)) colCmd = cmd
    } else {
      rowCmd = cmd
      colCmd = cmd
    }
  }
}
