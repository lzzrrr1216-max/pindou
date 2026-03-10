import type { PatternResult, BoardConfig } from '../types';
import { PEGS_PER_BOARD } from '../data/mardColors';

export interface ViewState {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

export function renderPatternPreview(
  canvas: HTMLCanvasElement,
  pattern: PatternResult,
  config: BoardConfig,
  view: ViewState,
) {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = pattern.dimensions;
  const cellSize = view.zoom;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(view.offsetX, view.offsetY);

  // Draw bead cells
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = pattern.grid[y][x];
      const px = x * cellSize;
      const py = y * cellSize;

      // Skip cells fully outside viewport
      if (
        px + view.offsetX + cellSize < 0 ||
        py + view.offsetY + cellSize < 0 ||
        px + view.offsetX > canvas.width ||
        py + view.offsetY > canvas.height
      ) continue;

      ctx.fillStyle = cell.mardColor.hex;
      ctx.fillRect(px, py, cellSize, cellSize);
    }
  }

  // Draw grid lines
  if (config.showGridLines) {
    for (let x = 0; x <= width; x++) {
      const isBoardBoundary = x % PEGS_PER_BOARD === 0;
      const isInterval = config.gridLineInterval > 0 && x % config.gridLineInterval === 0;

      if (isBoardBoundary) {
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 2;
      } else if (isInterval) {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 0.5;
      }

      ctx.beginPath();
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, height * cellSize);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y++) {
      const isBoardBoundary = y % PEGS_PER_BOARD === 0;
      const isInterval = config.gridLineInterval > 0 && y % config.gridLineInterval === 0;

      if (isBoardBoundary) {
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 2;
      } else if (isInterval) {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 0.5;
      }

      ctx.beginPath();
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(width * cellSize, y * cellSize);
      ctx.stroke();
    }
  }

  // Draw color codes at high zoom
  if (cellSize >= 24) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.max(7, Math.min(11, cellSize * 0.35));
    ctx.font = `bold ${fontSize}px Consolas, monospace`;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const cell = pattern.grid[y][x];
        const px = x * cellSize + cellSize / 2;
        const py = y * cellSize + cellSize / 2;

        // White text on dark cells, black on light
        ctx.fillStyle = cell.mardColor.lab.l < 55 ? '#fff' : '#000';
        ctx.fillText(cell.mardColor.code, px, py);
      }
    }
  }

  ctx.restore();
}
