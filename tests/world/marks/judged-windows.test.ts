// MARKS 170: THE PIXELS A POINT OF THE JUDGED WINDOWS ARE THE GAME'S OWN, IN EVERY TEST AND TOOL OF THE MARKS.
//
// THE FAULT: two tests of the marks (status-item.test.ts, status-pictures.test.ts) and two dev tools
// (dev/status-cut.mjs, dev/status-ipad-sheet.py) each TYPED how many device pixels a point of a judged window
// is (the computer 1, the iPad 2, the phones 3), and said so as STATED. The clauses that hold the size of a
// status mark in pixels on the iPad and the phones (the lead's ruling of Dec 8, 2026, 12:35 PM MT: "computer
// 24, iPad 32, both phones the marks own") stood on that typed table. The game does not type it: it hands the
// scene the device scale of the window (src/app/game.ts: scene.resize(win.width, win.height, win.deviceScale,
// ...)), which for a window of config/showcase.json is the `px_per_pt` of the reference shape that has its
// pixels (src/ui/window-rule.ts, referenceWindow; src/data/ui/rules.json). The dev page reads it so since
// MARKS 132 (dev/window-point.ts).
// THE CURE: ./windows.ts, judgedWindows(): each window with its pixels a point by the game's own rule; the
// tests read it, the tools read the same rule or the same data. Held here: the helper is the rule, the app
// hands that scale to the scene, and no test or tool of the marks types such a table again.
//
// No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { referenceWindow } from '../../../src/ui/window-rule';
import { READ_LIMIT_MS } from './limits';
import { judgedWindows } from './windows';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
/** The folders of the marks' tests and of the marks' dev tools. */
const FOLDERS = ['tests/world/marks', 'src/world/marks/dev'];
/** A table of pixels a point, or one such figure, typed under the name the marks' files gave it. */
const TYPED = /PX_A_POINT\s*(?::[^=\n]*)?=\s*[{\d]/;

describe('MARKS 170: the pixels a point of the judged windows', () => {
  it('judgedWindows gives every window of config/showcase.json that has pixels, each with the device scale the game\'s window rule gives it', () => {
    const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
    const named = Object.entries(cfg.windows).filter(([, w]) => typeof w === 'object' && w.width && w.height).map(([name]) => name);
    const all = judgedWindows();
    expect(all.map((w) => w.name)).toEqual(named);
    expect(all.length).toBeGreaterThan(1);
    for (const w of all) {
      expect(w.pxAPoint, w.name).toBe(referenceWindow(w.name, { width: w.width, height: w.height }).deviceScale);
      expect(w.pxAPoint, w.name).toBeGreaterThan(0);
    }
    // The windows are not all of one scale: a table of ones would not pass.
    expect(new Set(all.map((w) => w.pxAPoint)).size).toBeGreaterThan(1);
  });

  it('the app hands the scene that scale as the pixels of a point: its call of scene.resize names the window\'s deviceScale', () => {
    const app = readFileSync(join(ROOT, 'src/app/game.ts'), 'utf8');
    expect(/scene\.resize\(\s*win\.width\s*,\s*win\.height\s*,\s*win\.deviceScale\b/.test(app)).toBe(true);
  });

  it('no test and no dev tool of the marks types the pixels a point of a window', () => {
    const typed: string[] = [];
    let read = 0;
    for (const folder of FOLDERS) {
      for (const name of readdirSync(join(ROOT, folder)).sort()) {
        if (!/\.(ts|mjs|py)$/.test(name) || name === 'judged-windows.test.ts') continue;
        read++;
        if (TYPED.test(readFileSync(join(ROOT, folder, name), 'utf8'))) typed.push(`${folder}/${name}`);
      }
    }
    expect(read).toBeGreaterThan(FOLDERS.length);
    expect(typed).toEqual([]);
  });
});
