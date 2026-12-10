// The packs that stand in a folder: its folders that hold a pack.json, by name, in order. The dev tools tell the
// page (dev.ts, `load`; dev/packs.ts) so that it enters the bodies' packs that stand and names the others.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** @param {string} dir a folder of packs (public/assets, or one a tool made under out/) @returns {string[]} */
export function standingPacks(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'pack.json'))).map((d) => d.name).sort();
}
