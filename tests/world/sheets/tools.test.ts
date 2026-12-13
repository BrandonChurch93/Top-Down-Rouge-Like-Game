// THE DEV TOOLS OF THE SHEETS NAME RIDES THAT ARE COMMITTED. A tool of src/world/sheets/dev that makes a proof
// from a stored ride names the ride by its path; a ride the landings removed leaves the tool's row dead, and the
// row is found only on the day the proof is asked for again (the fault of Dec 10, 2026: tells.mjs named
// replays/la1-1-none-seed-3.json, removed since, so the elite Boar Raider's sheet could not be made anew: the
// keeper's rows O363, O890 and O1199).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../pipeline/art/pack.mjs';

/** The time limit of every test of this file, a named number of its own (the rule of tests/world/sheets). */
const FILE_LIMIT_MS = 60_000;

const DEV = join(ROOT, 'src/world/sheets/dev');
/** A ride's path as a tool's CODE writes it: a quoted string under judged/ or replays/ (a comment's example is not code). */
const RIDE = /'((?:judged|replays)\/[A-Za-z0-9._-]+\.json)'/g;

/** Every ride each tool's code names: the tool's file, the ride, whether the file is there. */
export function ridesNamed(dir: string, root: string): { tool: string; ride: string; there: boolean }[] {
  const out: { tool: string; ride: string; there: boolean }[] = [];
  for (const tool of readdirSync(dir).filter((n) => /\.(mjs|ts|py)$/.test(n)).sort()) {
    const code = readFileSync(join(dir, tool), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|#|\*)/.test(l)).join('\n');
    for (const m of code.matchAll(RIDE)) out.push({ tool, ride: m[1], there: existsSync(join(root, m[1])) });
  }
  return out;
}

/** The folders of this unit whose tools may open a Vite of their own (the kit's ui_kit.* files are the kit builder's). */
const VITE_DIRS = ['src/world/sheets/dev', 'pipeline/art', 'pipeline/art/dev', 'tests/world/sheets', 'tests/page'] as const;
/** The `server: { ... }` words of a Vite a tool opens with no http server of its own. */
const MIDDLE = /server:\s*\{[^{}]*middlewareMode:\s*true[^{}]*\}/g;

/**
 * Every Vite a tool's code opens in middleware mode WITHOUT `ws: false`. Such a Vite has no http server to hang
 * its WebSocket on, so it opens one of its own on Vite's one port, and two tools at once clash on it ("WebSocket
 * server error: Port 24678 is already in use": the fault of tools/load-ts.mjs found Dec 11, 2026, the keeper's
 * row O3107; `hmr: false` alone does not stop it).
 */
export function ownPortServers(code: string): string[] {
  return [...code.matchAll(MIDDLE)].map((m) => m[0]).filter((words) => !/\bws:\s*false\b/.test(words));
}

describe('the dev tools of the sheets', () => {
  it('open no Vite that takes a port of its own for a WebSocket nobody asked for', () => {
    const found: string[] = [];
    let opened = 0;
    for (const dir of VITE_DIRS) {
      for (const tool of readdirSync(join(ROOT, dir)).filter((n) => /\.(mjs|ts)$/.test(n) && !n.startsWith('ui_kit.') && !n.endsWith('.test.ts')).sort()) {
        const code = readFileSync(join(ROOT, dir, tool), 'utf8');
        opened += [...code.matchAll(MIDDLE)].length;
        for (const words of ownPortServers(code)) found.push(`${dir}/${tool}: ${words}`);
      }
    }
    // the check bites: a tool of this unit opens such a Vite (src/world/sheets/dev/acts.mjs), and the words
    // without `ws: false` are found
    expect(opened).toBeGreaterThan(0);
    expect(ownPortServers('server: { middlewareMode: true, hmr: false, watch: null }')).toHaveLength(1);
    expect(ownPortServers('server: { middlewareMode: true, hmr: false, ws: false, watch: null }')).toEqual([]);
    expect(found).toEqual([]);
  }, FILE_LIMIT_MS);

  it('name in their code only rides that are committed files', () => {
    const named = ridesNamed(DEV, ROOT);
    // the check bites: the one-command tool of the tell sheets names rides
    expect(named.filter((n) => n.tool === 'tells.mjs').length).toBeGreaterThan(0);
    expect(named.filter((n) => !n.there).map((n) => `${n.tool}: ${n.ride}`)).toEqual([]);
  }, FILE_LIMIT_MS);
});
