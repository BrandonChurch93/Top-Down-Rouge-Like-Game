// THE JUDGED WINDOWS OF THE MARKS' TESTS, EACH WITH ITS PIXELS A POINT BY THE GAME'S OWN RULE (MARKS 170).
// The windows are those of config/showcase.json that have pixels. The device pixels to one point of the
// screen are what the game hands its scene for such a window (src/app/game.ts: scene.resize(win.width,
// win.height, win.deviceScale, ...)): the device scale of the reference shape that has the window's pixels
// (src/ui/window-rule.ts, referenceWindow: `px_per_pt` of src/data/ui/rules.json). No table is typed here;
// a window that is none of the reference shapes stops the test (referenceWindow throws).
// tests/world/marks/judged-windows.test.ts holds this file to the rule.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { referenceWindow } from '../../../src/ui/window-rule';

export interface JudgedWindow {
  readonly name: string;
  /** The window's device pixels. */
  readonly width: number;
  readonly height: number;
  /** The device pixels to one point of its screen, as the game hands them to the scene. */
  readonly pxAPoint: number;
}

/** The judged windows, in the order config/showcase.json names them. */
export function judgedWindows(): JudgedWindow[] {
  const cfg = JSON.parse(readFileSync(join(__dirname, '../../..', 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: JudgedWindow[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) {
    if (typeof w !== 'object' || !w.width || !w.height) continue;
    out.push({ name, width: w.width, height: w.height, pxAPoint: referenceWindow(name, { width: w.width, height: w.height }).deviceScale });
  }
  return out;
}

/** The pixels a point of the judged window of this name; a name config/showcase.json does not hold stops the test. */
export function pxAPointOf(name: string): number {
  const found = judgedWindows().find((w) => w.name === name);
  if (!found) throw new Error(`config/showcase.json names no judged window "${name}"`);
  return found.pxAPoint;
}
