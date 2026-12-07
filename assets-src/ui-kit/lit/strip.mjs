#!/usr/bin/env node
/**
 * THE FOOT OF THE STRIP THE RULES AND THE CAMERA HOLD, in px of each of the four judged windows, read from the
 * game's own code (src/ui/hud-top.ts: hudTopShare of every kind of bar, BAR_KINDS, barMomentsOf; src/ui/window-rule.ts:
 * layoutWindow, referenceWindow) and from config/showcase.json's windows: for the sheet of the boss's name plate (KIT 104; the
 * lead's word of Dec 7, 2026, 9:56 AM MT: "a thin line at the foot of the strip the rules hold").
 *
 *   node assets-src/ui-kit/lit/strip.mjs <out.json>
 *
 * It types no number of the game and writes no file of the game: the one file it writes is <out.json>.
 * Reads no clock and no random number.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const [out] = process.argv.slice(2);
if (!out) { console.error('strip: node assets-src/ui-kit/lit/strip.mjs <out.json>'); process.exit(2); }
const server = await createServer({ configFile: resolve(ROOT, 'vite.config.ts'), root: ROOT, logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, cacheDir: resolve(ROOT, 'out/work/.vite-strip'), appType: 'custom' });
try {
  const top = await server.ssrLoadModule('/src/ui/hud-top.ts');
  const rule = await server.ssrLoadModule('/src/ui/window-rule.ts');
  const windows = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')).windows;
  const rows = {};
  for (const [word, win] of Object.entries(windows)) {
    if (typeof win !== 'object' || win === null || !('width' in win)) continue;
    const lay = rule.layoutWindow(rule.referenceWindow(word, win));
    const kinds = {};
    for (const kind of top.BAR_KINDS) kinds[kind] = { moments: top.barMomentsOf(kind), held_px: top.hudTopShare(lay, 100, kind) * lay.heightPx };
    rows[word] = { family: lay.family, kinds };
  }
  mkdirSync(dirname(resolve(ROOT, out)), { recursive: true });
  writeFileSync(resolve(ROOT, out), `${JSON.stringify({ text: 100, windows: rows }, null, 1)}\n`);
  console.log(JSON.stringify(rows));
} finally { await server.close(); }
