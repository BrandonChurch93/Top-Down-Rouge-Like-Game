/// <reference types="vite/client" />
// The layouts of the pack pages: the copies under src/packs/layouts/ (carried by src/packs/carry.mjs from
// the composed layouts, byte for byte). They live with the module `packs`, apart from src/ui/layouts/, so
// that a build with `packs` off carries none of them (game-plan/PACKS.md section 2).
import type { LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';
import { textScales } from '../ui/window-rule';

const files = import.meta.glob<LayoutFile>('./layouts/*/*.json', { import: 'default' });
const PCT = 100; // per cent: a unit, not a number of the game
const cache = new Map<string, LayoutFile>();

export function packLayoutPath(id: string, moment: string, family: Family, textPct: number): string {
  const base = textScales()[0]! * PCT;
  return `./layouts/${id}/${moment}_${family}${textPct === base ? '' : `_t${textPct}`}.json`;
}
export const hasPackLayout = (id: string, moment: string, family: Family, textPct: number): boolean => packLayoutPath(id, moment, family, textPct) in files;

export async function loadPackLayout(id: string, moment: string, family: Family, textPct: number): Promise<LayoutFile> {
  const path = packLayoutPath(id, moment, family, textPct);
  const held = cache.get(path);
  if (held) return held;
  const load = files[path];
  if (!load) throw new Error(`There is no layout "${id}/${moment}" of the pack pages for ${family} at text size ${textPct}%. Run node src/packs/carry.mjs.`);
  const file = await load();
  cache.set(path, file);
  return file;
}
