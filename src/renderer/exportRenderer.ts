import type { PatternResult, BoardConfig } from '../types';
import { mardByCode, PEGS_PER_BOARD } from '../data/mardColors';

const CELL_SIZE = 28;
const MARGIN_LEFT = 50;
const MARGIN_TOP = 80;
const MARGIN_RIGHT = 40;
const MARGIN_BOTTOM = 40;
const LEGEND_GAP = 30;
const LEGEND_COL_WIDTH = 160;
const LEGEND_ENTRY_HEIGHT = 22;
const NUMBER_AREA = 20;

export async function exportPatternSheet(
  pattern: PatternResult,
  config: BoardConfig,
): Promise<Blob> {
  const { width, height } = pattern.dimensions;

  // Sort colors by usage
  const sortedColors = [...pattern.colorUsage.entries()]
    .sort((a, b) => b[1] - a[1]);

  // Calculate legend dimensions
  const gridPixelWidth = width * CELL_SIZE;
  const gridPixelHeight = height * CELL_SIZE;
  const maxLegendRows = Math.floor((gridPixelHeight + NUMBER_AREA) / LEGEND_ENTRY_HEIGHT);
  const legendCols = Math.ceil(sortedColors.length / maxLegendRows);
  const legendWidth = legendCols * LEGEND_COL_WIDTH;

  const canvasWidth = MARGIN_LEFT + NUMBER_AREA + gridPixelWidth + LEGEND_GAP + legendWidth + MARGIN_RIGHT;
  const canvasHeight = MARGIN_TOP + NUMBER_AREA + gridPixelHeight + MARGIN_BOTTOM + 50;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Title
  ctx.fillStyle = '#333';
  ctx.font = 'bold 24px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `拼豆图纸 — ${width}×${height} (${config.boardsX}×${config.boardsY}板)`,
    MARGIN_LEFT + NUMBER_AREA + gridPixelWidth / 2,
    MARGIN_TOP - 30,
  );

  const gridOffsetX = MARGIN_LEFT + NUMBER_AREA;
  const gridOffsetY = MARGIN_TOP + NUMBER_AREA;

  // Draw bead cells with color codes
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 9px Consolas, "Courier New", monospace`;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = pattern.grid[y][x];
      const px = gridOffsetX + x * CELL_SIZE;
      const py = gridOffsetY + y * CELL_SIZE;

      // Fill cell
      ctx.fillStyle = cell.mardColor.hex;
      ctx.fillRect(px, py, CELL_SIZE, CELL_SIZE);

      // Color code text
      ctx.fillStyle = cell.mardColor.lab.l < 55 ? '#ffffff' : '#000000';
      ctx.fillText(cell.mardColor.code, px + CELL_SIZE / 2, py + CELL_SIZE / 2);
    }
  }

  // Grid lines
  for (let x = 0; x <= width; x++) {
    const isBoardBoundary = x % PEGS_PER_BOARD === 0;
    const isInterval = config.gridLineInterval > 0 && x % config.gridLineInterval === 0;

    ctx.strokeStyle = isBoardBoundary ? '#333' : isInterval ? '#888' : '#ccc';
    ctx.lineWidth = isBoardBoundary ? 2 : isInterval ? 1 : 0.5;

    ctx.beginPath();
    ctx.moveTo(gridOffsetX + x * CELL_SIZE, gridOffsetY);
    ctx.lineTo(gridOffsetX + x * CELL_SIZE, gridOffsetY + gridPixelHeight);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y++) {
    const isBoardBoundary = y % PEGS_PER_BOARD === 0;
    const isInterval = config.gridLineInterval > 0 && y % config.gridLineInterval === 0;

    ctx.strokeStyle = isBoardBoundary ? '#333' : isInterval ? '#888' : '#ccc';
    ctx.lineWidth = isBoardBoundary ? 2 : isInterval ? 1 : 0.5;

    ctx.beginPath();
    ctx.moveTo(gridOffsetX, gridOffsetY + y * CELL_SIZE);
    ctx.lineTo(gridOffsetX + gridPixelWidth, gridOffsetY + y * CELL_SIZE);
    ctx.stroke();
  }

  // Column numbers
  ctx.fillStyle = '#666';
  ctx.font = '10px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  for (let x = 0; x < width; x++) {
    const num = x + 1;
    if (num === 1 || (config.gridLineInterval > 0 && num % config.gridLineInterval === 0) || num % PEGS_PER_BOARD === 0) {
      ctx.fillText(
        String(num),
        gridOffsetX + x * CELL_SIZE + CELL_SIZE / 2,
        gridOffsetY - 2,
      );
    }
  }

  // Row numbers
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let y = 0; y < height; y++) {
    const num = y + 1;
    if (num === 1 || (config.gridLineInterval > 0 && num % config.gridLineInterval === 0) || num % PEGS_PER_BOARD === 0) {
      ctx.fillText(
        String(num),
        gridOffsetX - 4,
        gridOffsetY + y * CELL_SIZE + CELL_SIZE / 2,
      );
    }
  }

  // Legend
  const legendStartX = gridOffsetX + gridPixelWidth + LEGEND_GAP;
  const legendStartY = gridOffsetY;

  ctx.fillStyle = '#333';
  ctx.font = 'bold 14px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('色号图例', legendStartX, legendStartY - 20);

  sortedColors.forEach(([code, count], i) => {
    const col = Math.floor(i / maxLegendRows);
    const row = i % maxLegendRows;
    const entryX = legendStartX + col * LEGEND_COL_WIDTH;
    const entryY = legendStartY + row * LEGEND_ENTRY_HEIGHT;

    const mc = mardByCode.get(code);
    if (!mc) return;

    // Color swatch
    ctx.fillStyle = mc.hex;
    ctx.fillRect(entryX, entryY + 2, 16, 16);
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(entryX, entryY + 2, 16, 16);

    // Code
    ctx.fillStyle = '#333';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, entryX + 22, entryY + 10);

    // Count
    ctx.fillStyle = '#666';
    ctx.font = '11px "Noto Sans SC", sans-serif';
    ctx.fillText(`×${count}`, entryX + 70, entryY + 10);
  });

  // Summary at the bottom of legend
  const summaryY = legendStartY + Math.min(sortedColors.length, maxLegendRows) * LEGEND_ENTRY_HEIGHT + 20;

  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(legendStartX, summaryY);
  ctx.lineTo(legendStartX + legendWidth - 20, summaryY);
  ctx.stroke();

  ctx.fillStyle = '#333';
  ctx.font = 'bold 13px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`总计: ${pattern.totalBeads.toLocaleString()} 颗`, legendStartX, summaryY + 10);
  ctx.fillText(`颜色: ${pattern.uniqueColors} 种`, legendStartX, summaryY + 32);
  ctx.fillText(`拼豆板: ${pattern.boardCount} 块 (${config.boardsX}×${config.boardsY})`, legendStartX, summaryY + 54);

  // Footer
  ctx.fillStyle = '#aaa';
  ctx.font = '10px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(
    'MARD色号 · 拼豆图纸生成器',
    canvasWidth / 2,
    canvasHeight - 10,
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('导出失败'));
      },
      'image/png',
    );
  });
}
