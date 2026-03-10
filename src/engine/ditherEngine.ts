import type { LabColor, PatternCell } from '../types';
import { findNearestMardColorFromLab } from './colorMatcher';

export function applyFloydSteinberg(
  pixels: LabColor[][],
): PatternCell[][] {
  const height = pixels.length;
  const width = pixels[0].length;

  // Deep copy so we can mutate
  const buf: LabColor[][] = pixels.map((row) =>
    row.map((p) => ({ l: p.l, a: p.a, b: p.b })),
  );

  const result: PatternCell[][] = [];

  for (let y = 0; y < height; y++) {
    result[y] = [];
    for (let x = 0; x < width; x++) {
      const current = buf[y][x];
      const matched = findNearestMardColorFromLab(current);
      result[y][x] = { mardColor: matched };

      // Compute error
      const errL = current.l - matched.lab.l;
      const errA = current.a - matched.lab.a;
      const errB = current.b - matched.lab.b;

      // Distribute error to neighbors
      const spread = (ny: number, nx: number, factor: number) => {
        if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
          buf[ny][nx].l += errL * factor;
          buf[ny][nx].a += errA * factor;
          buf[ny][nx].b += errB * factor;
        }
      };

      spread(y, x + 1, 7 / 16);
      spread(y + 1, x - 1, 3 / 16);
      spread(y + 1, x, 5 / 16);
      spread(y + 1, x + 1, 1 / 16);
    }
  }

  return result;
}
