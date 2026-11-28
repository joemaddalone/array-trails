export interface TrailStep1D<T> {
  el: T;
  col: number;
}

export interface TrailStep2D<T> {
  el: T;
  row: number;
  col: number;
}

export interface SnakeOptions {
  axis?: 'row' | 'col';
  mode?: 'cycle' | 'scan';
}

export interface SpiralOptions {
  direction?: 'cw' | 'ccw';
  inward?: boolean;
  mode?: 'cycle' | 'scan';
}

export interface DiagonalOptions {
  direction?: 'f' | 'r';
  zigzag?: boolean;
  mode?: 'cycle' | 'scan';
}

export interface PerimeterOptions {
  direction?: 'cw' | 'ccw';
  ring?: number;
  startingCorner?: 'tl' | 'tr' | 'br' | 'bl';
}

export function cycle<T>(
  arr: readonly T[],
  dir?: string,
  startingIndex?: number
): Generator<TrailStep1D<T>, void, unknown>;

export function scan<T>(
  arr: readonly T[],
  dir?: string,
  startingIndex?: number
): Generator<TrailStep1D<T>, void, unknown>;

export function bounce<T>(
  arr: readonly (readonly T[])[],
  sx?: number,
  sy?: number
): Generator<TrailStep2D<T>, void, unknown>;

/**
 * Traverse a 2D array in boustrophedon (snake) order.
 */
export function snake<T>(
  grid: readonly (readonly T[])[],
  options?: SnakeOptions
): Generator<TrailStep2D<T>, void, unknown>;

/**
 * Traverse a 2D array in rectangular spiral order.
 */
export function spiral<T>(
  grid: readonly (readonly T[])[],
  options?: SpiralOptions
): Generator<TrailStep2D<T>, void, unknown>;

/**
 * Traverse a 2D array along diagonal paths.
 */
export function diagonal<T>(
  grid: readonly (readonly T[])[],
  options?: DiagonalOptions
): Generator<TrailStep2D<T>, void, unknown>;

/**
 * Traverse the boundary or a concentric ring of a 2D array.
 */
export function perimeter<T>(
  grid: readonly (readonly T[])[],
  options?: PerimeterOptions
): Generator<TrailStep2D<T>, void, unknown>;
