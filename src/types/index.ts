export interface LabColor {
  l: number;
  a: number;
  b: number;
}

export interface MardColor {
  hex: string;
  code: string;
  r: number;
  g: number;
  b: number;
  lab: LabColor;
}

export interface BoardConfig {
  boardsX: number;
  boardsY: number;
  pegsPerBoard: number;
  showGridLines: boolean;
  gridLineInterval: number;
  enableDithering: boolean;
}

export interface GridDimensions {
  width: number;
  height: number;
}

export interface PatternCell {
  mardColor: MardColor;
}

export interface PatternResult {
  grid: PatternCell[][];
  dimensions: GridDimensions;
  colorUsage: Map<string, number>;
  totalBeads: number;
  uniqueColors: number;
  boardCount: number;
}

export type ProcessingState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'processing'; progress: number }
  | { status: 'done'; result: PatternResult }
  | { status: 'error'; message: string };
