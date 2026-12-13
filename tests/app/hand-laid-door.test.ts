// THE LAID FILES OF THE LEVEL UP HAND STAND BEHIND THE PAGE'S DOOR (the lead's sa145 to sa150 of Dec 12 and 13, 2026:
// the hand is laid by a script, src/ui/lay-hand.mjs, into src/ui/laid/level_up/; the join, step 2).
//
// The page asks a layout of ONE door (src/ui/layouts.ts `loadLayout`, `loadLayoutPath`; what it holds is read by
// `loadedLayout` and `heldLayout`; src/app/forms.ts `browserIo`). Where the script has laid a file for a moment
// of a screen on a shape at a Text size, the door gives that file in the place of the carried one of the same
// name; where it has laid none, the carried file as before. The tests' own reader (./helpers.ts `layoutFile`)
// gives what the door gives, so a test reads the hand a player is shown. And a hand of laid cards is NOT one
// open: its three cards stand in a row and a tap on one takes it (src/app/hand-open.ts `oneOpenAt`; kit/addenda/
// 037-level-up-is-a-moment.md l.62, "Three cards in a row below").
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { oneOpenAt } from '../../src/app/hand-open';
import { each } from '../../src/ui/bind';
import { pctOf } from '../../src/ui/chest-extras';
import { HAND_STANDARD } from '../../src/ui/flow';
import { heldLayout, layoutPath, loadLayout, loadLayoutPath, loadedLayout } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { layoutFile, makeCore } from './helpers';

const LAID = 'src/ui/laid';
const CARRIED = 'src/ui/layouts';
const NONE = 0;
/** A part the script lays and no carried file of the hand holds: the pill under LEVEL UP. */
const PILL = 'head pill';

const read = (path: string): LayoutFile => JSON.parse(readFileSync(path, 'utf8')) as LayoutFile;
/** Every file the script has laid, as [screen, file's name]. */
const laid = readdirSync(LAID, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(`${LAID}/${d.name}`).filter((f) => f.endsWith('.json')).sort().map((f) => [d.name, f] as const));
const tailOf = (scale: number): string => (scale === textScales()[0] ? '' : `_t${pctOf(scale)}`);
const nameOf = (moment: string, family: string, scale: number): string => `${moment}_${family}${tailOf(scale)}.json`;
/** The moments of the hand the tree carries (a file's name without its shape and Text size, of the first shape's files at the first size). */
const family0 = makeCore(WINDOWS[0]).layout().family;
const moments = readdirSync(`${CARRIED}/${HAND_STANDARD.id}`).filter((f) => f.endsWith(`_${family0}.json`)).map((f) => f.slice(NONE, -`_${family0}.json`.length)).sort();
const holdsPill = (file: LayoutFile): boolean => [...each(file.elements)].some((el) => el.name === PILL);

describe('the laid files of the Level up hand stand behind the page\'s door', () => {
  it('the script has laid files, each in the place of a carried file of the same name', () => {
    expect(laid.length).toBeGreaterThan(NONE);
    for (const [id, name] of laid) expect(existsSync(`${CARRIED}/${id}/${name}`), `${id}/${name}: a carried file of that name`).toBe(true);
    expect(moments, 'the control: the standard hand is a moment the tree carries').toContain(HAND_STANDARD.moment);
  });

  it('the door gives the laid file by its path, and holds it', async () => {
    for (const [id, name] of laid) {
      const path = `./layouts/${id}/${name}`;
      const own = read(`${LAID}/${id}/${name}`);
      expect(await loadLayoutPath(path), `${id}/${name}: asked by its path`).toEqual(own);
      expect(heldLayout(path), `${id}/${name}: held`).toEqual(own);
    }
  }, RIDES_REAL_LOOP_MS);

  it('the door gives the laid file of a moment on a shape at a Text size where one is laid, and the carried file where none is', async () => {
    let [ofScript, ofTree] = [NONE, NONE];
    for (const window of WINDOWS) {
      const family = makeCore(window).layout().family;
      for (const scale of textScales()) for (const moment of moments) {
        const name = nameOf(moment, family, scale);
        const isLaid = existsSync(`${LAID}/${HAND_STANDARD.id}/${name}`);
        const own = read(`${isLaid ? LAID : CARRIED}/${HAND_STANDARD.id}/${name}`);
        const at = `${HAND_STANDARD.id}/${name}`;
        expect(layoutPath(HAND_STANDARD.id, moment, family, pctOf(scale)), 'the control: the door names the file so').toBe(`./layouts/${HAND_STANDARD.id}/${name}`);
        expect(await loadLayout(HAND_STANDARD.id, moment, family, pctOf(scale)), `${at}: asked of the door (${isLaid ? 'laid' : 'carried'})`).toEqual(own);
        expect(loadedLayout(HAND_STANDARD.id, moment, family, pctOf(scale)), `${at}: held by the door`).toEqual(own);
        // The tests' own reader gives what the door gives.
        expect(layoutFile(HAND_STANDARD.id, moment, family, scale), `${at}: the tests' reader`).toEqual(own);
        expect(holdsPill(own), `the control: ${at} holds the script's pill only where the script laid it`).toBe(isLaid);
        if (isLaid) ofScript += 1; else ofTree += 1;
      }
    }
    expect(ofScript, 'the control: files of the script were asked').toBeGreaterThan(NONE);
    expect(ofTree, 'the control: carried files were asked').toBeGreaterThan(NONE);
  }, RIDES_REAL_LOOP_MS);

  it('a hand of laid cards is not one open: a tap on a card takes it', () => {
    let asked = NONE;
    for (const window of WINDOWS) {
      const family = makeCore(window).layout().family;
      for (const scale of textScales()) {
        if (!existsSync(`${LAID}/${HAND_STANDARD.id}/${nameOf(HAND_STANDARD.moment, family, scale)}`)) continue;
        asked += 1;
        expect(oneOpenAt(family, pctOf(scale)), `${family} at ${scale}: one open`).toBe(false);
      }
    }
    expect(asked, 'the control: a laid shape was asked').toBeGreaterThan(NONE);
  }, RIDES_REAL_LOOP_MS);
});
