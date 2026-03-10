/// <reference types="vite/client" />

declare module 'culori' {
  export function converter(space: string): (color: any) => any;
  export function differenceCiede2000(): (a: any, b: any) => number;
}
