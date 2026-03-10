import { converter, differenceCiede2000 } from 'culori';
import type { LabColor } from '../types';

const toLab = converter('lab');

export const deltaE = differenceCiede2000();

export function rgbToLab(r: number, g: number, b: number): LabColor {
  const result = toLab({ mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 });
  return { l: result!.l, a: result!.a, b: result!.b };
}

export function labToCulori(lab: LabColor) {
  return { mode: 'lab' as const, l: lab.l, a: lab.a, b: lab.b };
}
