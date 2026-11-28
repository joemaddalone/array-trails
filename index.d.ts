export interface TrailStep1D<T> {
  el: T;
  col: number;
}

export interface TrailStep2D<T> {
  el: T;
  row: number;
  col: number;
}

export type SteerCommand1D =
  | 'reverse'
  | 'f'
  | 'r'
  | {
      dir?: 'f' | 'r';
      reverse?: boolean;
      step?: number;
      jump?: number;
    }
  | undefined
  | null;

export type SteerCommand2D =
  | 'reverse'
  | {
      reverse?: boolean;
      dx?: number;
      dy?: number;
      jump?: { row: number; col: number };
    }
  | undefined
  | null;

export type GeometricSteerCommand2D =
  | 'reverse'
  | {
      reverse?: boolean;
      step?: number;
      axis?: 'row' | 'col';
      ring?: number;
      jump?: { row: number; col: number };
    }
  | undefined
  | null;

export interface CycleOptions {
  dir?: 'f' | 'r';
  startingIndex?: number;
  step?: number;
}

export interface ScanOptions {
  dir?: 'f' | 'r';
  startingIndex?: number;
  step?: number;
}

export interface BounceOptions {
  sx?: number;
  sy?: number;
  dx?: number;
  dy?: number;
}

export interface SnakeOptions {
  axis?: 'row' | 'col';
  mode?: 'cycle' | 'scan';
  step?: number;
}

export interface SpiralOptions {
  direction?: 'cw' | 'ccw';
  inward?: boolean;
  mode?: 'cycle' | 'scan';
  step?: number;
}

export interface DiagonalOptions {
  direction?: 'f' | 'r';
  zigzag?: boolean;
  mode?: 'cycle' | 'scan';
  step?: number;
}

export interface PerimeterOptions {
  direction?: 'cw' | 'ccw';
  ring?: number;
  startingCorner?: 'tl' | 'tr' | 'br' | 'bl';
  step?: number;
}

/**
 * Iterate through any flat array in a continuous cycle with configurable stride
 * and live runtime steering via .next(command).
 */
export function cycle<T>(
  arr: readonly T[],
  dirOrOptions?: 'f' | 'r' | string | CycleOptions,
  startingIndex?: number,
  step?: number
): Generator<TrailStep1D<T>, void, SteerCommand1D>;

/**
 * Iterate through any flat array in a ping-pong scan with configurable stride
 * and live runtime steering via .next(command).
 */
export function scan<T>(
  arr: readonly T[],
  dirOrOptions?: 'f' | 'r' | string | ScanOptions,
  startingIndex?: number,
  step?: number
): Generator<TrailStep1D<T>, void, SteerCommand1D>;

/**
 * Iterate through any 2D grid in a bouncing trajectory with configurable velocity vectors
 * and live runtime steering via .next(command).
 */
export function bounce<T>(
  arr: readonly (readonly T[])[],
  sxOrOptions?: number | BounceOptions,
  sy?: number,
  initMx?: number,
  initMy?: number
): Generator<TrailStep2D<T>, void, SteerCommand2D>;

/**
 * Traverse a 2D array in boustrophedon (snake) order.
 */
export function snake<T>(
  grid: readonly (readonly T[])[],
  options?: SnakeOptions
): Generator<TrailStep2D<T>, void, GeometricSteerCommand2D>;

/**
 * Traverse a 2D array in rectangular spiral order.
 */
export function spiral<T>(
  grid: readonly (readonly T[])[],
  options?: SpiralOptions
): Generator<TrailStep2D<T>, void, GeometricSteerCommand2D>;

/**
 * Traverse a 2D array along diagonal paths.
 */
export function diagonal<T>(
  grid: readonly (readonly T[])[],
  options?: DiagonalOptions
): Generator<TrailStep2D<T>, void, GeometricSteerCommand2D>;

/**
 * Traverse the boundary or a concentric ring of a 2D array.
 */
export function perimeter<T>(
  grid: readonly (readonly T[])[],
  options?: PerimeterOptions
): Generator<TrailStep2D<T>, void, GeometricSteerCommand2D>;

/**
 * Limit any trail or iterable to at most `n` steps, completing cleanly with
 * `done: true`. `.next(command)` is forwarded to the wrapped trail.
 */
export function take<T, TNext = unknown>(
  trail: Iterable<T> | Iterator<T>,
  n: number
): Generator<T, void, TNext>;

/**
 * Yield steps from any trail until `predicate(step, index)` is truthy.
 * `.next(command)` is forwarded to the wrapped trail.
 */
export function until<T, TNext = unknown>(
  trail: Iterable<T> | Iterator<T>,
  predicate: (step: T, index: number) => boolean
): Generator<T, void, TNext>;

/**
 * Wrap any trail so each step yields a sliding window of the most recent steps,
 * newest first (`[head, ...tail]`).
 */
export function ribbon<T, TNext = unknown>(
  trail: Iterable<T> | Iterator<T>,
  length?: number
): Generator<T[], void, TNext>;

/**
 * Pair two 1D trails to traverse a 2D grid, yielding `{ el, row, col }`.
 */
export function compose2D<T, TNext = unknown>(
  grid: readonly (readonly T[])[],
  rowTrail: Iterable<{ col?: number; row?: number } | number> | Iterator<{ col?: number; row?: number } | number>,
  colTrail: Iterable<{ col?: number; row?: number } | number> | Iterator<{ col?: number; row?: number } | number>
): Generator<TrailStep2D<T>, void, TNext>;
