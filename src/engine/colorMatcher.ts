import { mardPalette } from '../data/mardColors';
import { rgbToLab, labToCulori, deltaE } from './colorConvert';
import type { MardColor, LabColor } from '../types';

const cache = new Map<number, MardColor>();

const paletteCulori = mardPalette.map((mc) => ({
  mc,
  culori: labToCulori(mc.lab),
}));

export function findNearestMardColor(r: number, g: number, b: number): MardColor {
  const key = (r << 16) | (g << 8) | b;
  const cached = cache.get(key);
  if (cached) return cached;

  const lab = rgbToLab(r, g, b);
  const pixelCulori = labToCulori(lab);

  let best = paletteCulori[0].mc;
  let bestDist = Infinity;

  for (const entry of paletteCulori) {
    const d = deltaE(pixelCulori, entry.culori);
    if (d < bestDist) {
      bestDist = d;
      best = entry.mc;
    }
  }

  cache.set(key, best);
  return best;
}

export function findNearestMardColorFromLab(lab: LabColor): MardColor {
  const pixelCulori = labToCulori(lab);
  let best = paletteCulori[0].mc;
  let bestDist = Infinity;

  for (const entry of paletteCulori) {
    const d = deltaE(pixelCulori, entry.culori);
    if (d < bestDist) {
      bestDist = d;
      best = entry.mc;
    }
  }

  return best;
}

export function clearCache() {
  cache.clear();
}
