import Pica from 'pica';
import { rgbToLab } from './colorConvert';
import { findNearestMardColor, clearCache } from './colorMatcher';
import { applyFloydSteinberg } from './ditherEngine';
import { PEGS_PER_BOARD } from '../data/mardColors';
import type { BoardConfig, PatternResult, PatternCell, LabColor } from '../types';

const pica = new Pica();

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function processImage(
  file: File,
  config: BoardConfig,
  onProgress?: (progress: number) => void,
): Promise<PatternResult> {
  clearCache();
  onProgress?.(5);

  // Step 1: Load image
  const img = await loadImage(file);
  onProgress?.(10);

  const gridWidth = config.boardsX * PEGS_PER_BOARD;
  const gridHeight = config.boardsY * PEGS_PER_BOARD;

  // Step 2: Center-crop to target aspect ratio
  const targetAspect = gridWidth / gridHeight;
  const imgAspect = img.width / img.height;

  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgAspect > targetAspect) {
    // Image is wider - crop sides
    sw = Math.round(img.height * targetAspect);
    sx = Math.round((img.width - sw) / 2);
  } else {
    // Image is taller - crop top/bottom
    sh = Math.round(img.width / targetAspect);
    sy = Math.round((img.height - sh) / 2);
  }

  // Draw cropped source to intermediate canvas
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = sw;
  srcCanvas.height = sh;
  const srcCtx = srcCanvas.getContext('2d')!;
  srcCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  onProgress?.(20);

  // Step 3: Downscale with Pica Lanczos3
  const destCanvas = document.createElement('canvas');
  destCanvas.width = gridWidth;
  destCanvas.height = gridHeight;

  await pica.resize(srcCanvas, destCanvas, { filter: 'lanczos3' });
  onProgress?.(40);

  // Step 4: Extract pixel data and convert to Lab
  const ctx = destCanvas.getContext('2d')!;
  const imageData = ctx.getImageData(0, 0, gridWidth, gridHeight);
  const data = imageData.data;

  const labPixels: LabColor[][] = [];
  for (let y = 0; y < gridHeight; y++) {
    labPixels[y] = [];
    for (let x = 0; x < gridWidth; x++) {
      const i = (y * gridWidth + x) * 4;
      labPixels[y][x] = rgbToLab(data[i], data[i + 1], data[i + 2]);
    }
  }
  onProgress?.(55);

  // Step 5: Color matching
  let grid: PatternCell[][];

  if (config.enableDithering && gridWidth >= 58) {
    grid = applyFloydSteinberg(labPixels);
  } else {
    grid = [];
    for (let y = 0; y < gridHeight; y++) {
      grid[y] = [];
      for (let x = 0; x < gridWidth; x++) {
        const i = (y * gridWidth + x) * 4;
        const matched = findNearestMardColor(data[i], data[i + 1], data[i + 2]);
        grid[y][x] = { mardColor: matched };
      }
    }
  }
  onProgress?.(85);

  // Step 6: Compute statistics
  const colorUsage = new Map<string, number>();
  let totalBeads = 0;

  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const code = grid[y][x].mardColor.code;
      colorUsage.set(code, (colorUsage.get(code) || 0) + 1);
      totalBeads++;
    }
  }

  onProgress?.(100);

  return {
    grid,
    dimensions: { width: gridWidth, height: gridHeight },
    colorUsage,
    totalBeads,
    uniqueColors: colorUsage.size,
    boardCount: config.boardsX * config.boardsY,
  };
}
