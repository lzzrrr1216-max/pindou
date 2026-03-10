import rawData from '../../mard_color_mapping_raw.json';
import { converter } from 'culori';
import type { MardColor } from '../types';

const toLab = converter('lab');

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

const entries = Object.entries(rawData) as [string, Record<string, string>][];

export const mardPalette: MardColor[] = entries
  .filter(([, info]) => info.MARD)
  .map(([hex, info]) => {
    const { r, g, b } = hexToRgb(hex);
    const labResult = toLab({ mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 });
    return {
      hex,
      code: info.MARD,
      r,
      g,
      b,
      lab: { l: labResult!.l, a: labResult!.a, b: labResult!.b },
    };
  })
  .sort((a, b) => a.code.localeCompare(b.code));

export const mardByCode = new Map(mardPalette.map((c) => [c.code, c]));

export const PEGS_PER_BOARD = 29;
