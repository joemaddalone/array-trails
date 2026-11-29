(() => {
  // ../index.js
  var parseCommand = (cmd) => {
    if (!cmd)
      return null;
    if (typeof cmd === "string") {
      if (cmd === "reverse")
        return {reverse: true};
      if (cmd === "f" || cmd === "r")
        return {dir: cmd};
      return null;
    }
    if (typeof cmd === "object") {
      const res = {};
      if (cmd.reverse === true)
        res.reverse = true;
      if (cmd.dir === "f" || cmd.dir === "r")
        res.dir = cmd.dir;
      if (typeof cmd.step === "number" && !Number.isNaN(cmd.step))
        res.step = cmd.step;
      if (typeof cmd.dx === "number" && !Number.isNaN(cmd.dx))
        res.dx = cmd.dx;
      if (typeof cmd.dy === "number" && !Number.isNaN(cmd.dy))
        res.dy = cmd.dy;
      if (cmd.axis === "row" || cmd.axis === "col")
        res.axis = cmd.axis;
      if (typeof cmd.ring === "number" && !Number.isNaN(cmd.ring))
        res.ring = cmd.ring;
      if (cmd.jump !== void 0 && cmd.jump !== null)
        res.jump = cmd.jump;
      return Object.keys(res).length > 0 ? res : null;
    }
    return null;
  };
  var reflect1D = (pos, max, vel) => {
    if (max <= 0)
      return {pos: 0, vel: 0};
    if (vel === 0)
      return {pos: Math.max(0, Math.min(max, pos)), vel: 0};
    const period = 2 * max;
    const target = pos + vel;
    const m = (target % period + period) % period;
    if (m <= max) {
      let v = vel;
      if (m === max && vel > 0)
        v = -vel;
      else if (m === 0 && vel < 0)
        v = -vel;
      return {pos: m, vel: v};
    } else {
      return {pos: period - m, vel: -vel};
    }
  };
  var getCell = (grid, row, col) => grid?.[row]?.[col];
  var cycle = function* (arr, dirOrOptions = "f", startingIndex = 0, stepParam = 1) {
    if (!Array.isArray(arr) || arr.length === 0)
      return;
    let dir = "f";
    let step = 1;
    let index = null;
    if (typeof dirOrOptions === "object" && dirOrOptions !== null) {
      dir = dirOrOptions.dir || "f";
      index = dirOrOptions.startingIndex ?? null;
      step = typeof dirOrOptions.step === "number" ? dirOrOptions.step : 1;
    } else {
      dir = dirOrOptions || "f";
      index = typeof startingIndex === "number" ? startingIndex : null;
      step = typeof stepParam === "number" ? stepParam : 1;
    }
    const len = arr.length;
    let currentIndex = index !== null ? Math.max(0, Math.min(len - 1, index)) : 0;
    let isFirst = true;
    let cmd;
    while (true) {
      if (cmd !== void 0 && cmd !== null) {
        const parsed = parseCommand(cmd);
        if (parsed) {
          if (parsed.reverse)
            dir = dir === "f" ? "r" : "f";
          if (parsed.dir)
            dir = parsed.dir;
          if (parsed.step !== void 0)
            step = parsed.step;
          if (parsed.jump !== void 0 && typeof parsed.jump === "number") {
            currentIndex = Math.max(0, Math.min(len - 1, parsed.jump));
            isFirst = true;
          }
        }
      }
      if (!isFirst) {
        if (step !== 0) {
          const effStep = dir === "f" ? step : -step;
          currentIndex = ((currentIndex + effStep) % len + len) % len;
        }
      } else {
        isFirst = false;
      }
      cmd = yield {el: arr[currentIndex], col: currentIndex};
    }
  };
  var scan = function* (arr, dirOrOptions = "f", startingIndex = 0, stepParam = 1) {
    if (!Array.isArray(arr) || arr.length === 0)
      return;
    let dir = "f";
    let step = 1;
    let index = null;
    if (typeof dirOrOptions === "object" && dirOrOptions !== null) {
      dir = dirOrOptions.dir || "f";
      index = dirOrOptions.startingIndex ?? null;
      step = typeof dirOrOptions.step === "number" ? dirOrOptions.step : 1;
    } else {
      dir = dirOrOptions || "f";
      index = typeof startingIndex === "number" ? startingIndex : null;
      step = typeof stepParam === "number" ? stepParam : 1;
    }
    const end = arr.length - 1;
    let currentIndex = index !== null ? Math.max(0, Math.min(end, index)) : dir === "f" ? 0 : end;
    let isFirst = true;
    let cmd;
    while (true) {
      if (cmd !== void 0 && cmd !== null) {
        const parsed = parseCommand(cmd);
        if (parsed) {
          if (parsed.reverse)
            dir = dir === "f" ? "r" : "f";
          if (parsed.dir)
            dir = parsed.dir;
          if (parsed.step !== void 0)
            step = parsed.step;
          if (parsed.jump !== void 0 && typeof parsed.jump === "number") {
            currentIndex = Math.max(0, Math.min(end, parsed.jump));
            isFirst = true;
          }
        }
      }
      if (!isFirst) {
        if (step !== 0 && end > 0) {
          const vel = dir === "f" ? step : -step;
          const reflected = reflect1D(currentIndex, end, vel);
          currentIndex = reflected.pos;
          dir = reflected.vel >= 0 ? "f" : "r";
        }
      } else {
        isFirst = false;
      }
      cmd = yield {el: arr[currentIndex], col: currentIndex};
    }
  };
  var bounce = function* (arr, sxOrOptions, sy, initMx = 1, initMy = 1) {
    const rows = Array.isArray(arr) ? arr.length : 0;
    const cols = rows > 0 && Array.isArray(arr[0]) ? arr[0].length : 0;
    if (rows === 0 || cols === 0)
      return;
    let startRow = 0;
    let startCol = 0;
    let dy = 1;
    let dx = 1;
    if (typeof sxOrOptions === "object" && sxOrOptions !== null) {
      startRow = typeof sxOrOptions.sy === "number" ? sxOrOptions.sy : 0;
      startCol = typeof sxOrOptions.sx === "number" ? sxOrOptions.sx : 0;
      dy = typeof sxOrOptions.dy === "number" ? sxOrOptions.dy : 1;
      dx = typeof sxOrOptions.dx === "number" ? sxOrOptions.dx : 1;
    } else {
      startRow = typeof sxOrOptions === "number" ? sxOrOptions : 0;
      startCol = typeof sy === "number" ? sy : 0;
      dy = typeof initMx === "number" ? initMx : 1;
      dx = typeof initMy === "number" ? initMy : 1;
    }
    const maxRow = rows - 1;
    const maxCol = cols - 1;
    let curRow = Math.max(0, Math.min(maxRow, startRow));
    let curCol = Math.max(0, Math.min(maxCol, startCol));
    let isFirst = true;
    let cmd;
    while (true) {
      if (cmd !== void 0 && cmd !== null) {
        const parsed = parseCommand(cmd);
        if (parsed) {
          if (parsed.reverse) {
            dx = -dx;
            dy = -dy;
          }
          if (parsed.dx !== void 0)
            dx = parsed.dx;
          if (parsed.dy !== void 0)
            dy = parsed.dy;
          if (parsed.jump !== void 0 && typeof parsed.jump === "object" && parsed.jump !== null) {
            if (typeof parsed.jump.row === "number")
              curRow = Math.max(0, Math.min(maxRow, parsed.jump.row));
            if (typeof parsed.jump.col === "number")
              curCol = Math.max(0, Math.min(maxCol, parsed.jump.col));
            isFirst = true;
          }
        }
      }
      if (!isFirst) {
        if (maxRow > 0 && dy !== 0) {
          const refRow = reflect1D(curRow, maxRow, dy);
          curRow = refRow.pos;
          dy = refRow.vel;
        }
        if (maxCol > 0 && dx !== 0) {
          const refCol = reflect1D(curCol, maxCol, dx);
          curCol = refCol.pos;
          dx = refCol.vel;
        }
      } else {
        isFirst = false;
      }
      cmd = yield {el: getCell(arr, curRow, curCol), row: curRow, col: curCol};
    }
  };
  var getGridDimensions = (grid) => {
    const rows = Array.isArray(grid) ? grid.length : 0;
    const cols = rows > 0 && Array.isArray(grid[0]) ? grid[0].length : 0;
    return {rows, cols};
  };
  var resolveIndex = (step, total, period, mode) => {
    let index = step;
    if (mode === "scan" && period > 1) {
      index %= period;
      if (index >= total)
        index = period - index;
    } else {
      index %= total;
    }
    return index;
  };
  var snake = function* (grid, {axis = "row", mode = "cycle", step: initialStep = 1} = {}) {
    const {rows, cols} = getGridDimensions(grid);
    if (rows === 0 || cols === 0)
      return;
    let currentAxis = axis;
    let currentMode = mode;
    let stepStride = typeof initialStep === "number" ? initialStep : 1;
    let step = 0;
    let cmd;
    while (true) {
      if (cmd !== void 0 && cmd !== null) {
        const parsed = parseCommand(cmd);
        if (parsed) {
          if (parsed.reverse)
            currentMode = currentMode === "cycle" ? "scan" : "cycle";
          if (parsed.axis)
            currentAxis = parsed.axis;
          if (parsed.step !== void 0)
            stepStride = parsed.step;
          if (parsed.jump && typeof parsed.jump === "object") {
            const jRow = Math.max(0, Math.min(rows - 1, parsed.jump.row ?? 0));
            const jCol = Math.max(0, Math.min(cols - 1, parsed.jump.col ?? 0));
            const byCol = currentAxis === "col";
            const minor2 = byCol ? rows : cols;
            const outer2 = byCol ? jCol : jRow;
            const inner2 = byCol ? jRow : jCol;
            const inIdx = outer2 % 2 === 1 ? minor2 - 1 - inner2 : inner2;
            step = outer2 * minor2 + inIdx;
          }
        }
      }
      const byColumn = currentAxis === "col";
      const minor = byColumn ? rows : cols;
      const total = (byColumn ? cols : rows) * minor;
      const period = total > 1 ? 2 * total - 2 : 1;
      const index = resolveIndex(step, total, period, currentMode);
      const outer = Math.floor(index / minor);
      const inner = outer % 2 === 1 ? minor - 1 - index % minor : index % minor;
      const row = byColumn ? inner : outer;
      const col = byColumn ? outer : inner;
      cmd = yield {el: getCell(grid, row, col), row, col};
      step += stepStride;
    }
  };

  // src/index.js
  var $ = document.querySelector.bind(document);
  var $$ = document.querySelectorAll.bind(document);
  var arr1 = [0, 1, 2, 3, 4, 5, 6];
  var arr2 = [
    ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
    ["M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X"],
    ["Y", "Z", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
    ["k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v"]
  ];
  var scanner = scan(arr1);
  var cycler = cycle(arr1);
  var bouncer = bounce(arr2);
  var snaker = snake([arr2[0], arr2[1], arr2[2]]);
  var animate = () => {
    const scanEl = scanner.next().value.el;
    const cycleEl = cycler.next().value.el;
    const bounceEl = bouncer.next().value.el;
    const snakeEl = snaker.next().value.el;
    $$(".el").forEach((e) => e.classList.remove("active"));
    $(`#scan .el-${scanEl}`).classList.add("active");
    $(`#cycle .el-${cycleEl}`).classList.add("active");
    $(`#bounce .el-${bounceEl}`).classList.add("active");
    $(`#snake .el-${snakeEl}`).classList.add("active");
    setTimeout(function() {
      requestAnimationFrame(animate);
    }, 150);
  };
  requestAnimationFrame(animate);
})();
