// OWED (O2662): THE SIDES A ROW OF CHIPS FADES AT DO NOT FOLLOW WHERE THE ROW STANDS. The row of the keeper's
// list (work/OWED.md, O2662: "a row moved to its end still fades at its right and not at its left"), found by
// floor reader 8 in the carried files, "not seen on a drawn page", untouched. Taken by the keeper's word of
// Dec 10, 2026, 7:16 AM MT.
//
// THE PLAN: game-plan/rulings/LR489.md l.453, (107) (a): "Every row of controls that scrolls sideways (chips,
// tabs) fades out at each side where more of it lies. ... A side whose end is reached has no fade. The fade takes
// no press."
//
// WHAT STANDS, READ on 958d4fe8 (src as 3f875a44) before this file was written: the composer tells the painter a
// window's fade as its file writes it, `"fade": [left, right]` (src/ui/compose.ts, `Fade`: "the window's box and
// how far in from its left and right edge the row fades out"), whatever place the row stands at; the files write
// the row at rest, a fade at the right alone.
//
// WHAT THIS FILE ASKS, on the app's own road, of every row of the Codex's two lists of chips (the Bestiary's,
// the Armoury's) that moves sideways in a window and tells a fade there, at each Text size:
//   at rest (more lies at the right alone): a fade at the right, none at the left;
//   at its end (more lies at the left alone): a fade at the left, none at the right;
//   between the two (more lies at both sides): a fade at each side.
// The first holds as the files are written; the other two are the row.
//
// NOT HELD here: how wide the fade is at a side (LR489 (107) (a): "about 24 pt wide on the phones; the library
// names the width on each shape"; a file writes one width, at its right); the painter's mask; a page drawn.
//
// No number of the game is typed: a row's places are its own rest, its own end and the middle of the two.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Composed, Fade, Scroll } from '../../src/ui/compose';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { BESTIARY, WINDOWS, roadTo, walked } from './bestiary-chips';
import { composed } from './helpers';

/** This test's own time limit: it walks the app from the Title to the Codex in every window, at every Text size, and composes carried files. */
const ROW_FADE_MS = RIDES_LOOP_MS;
/** The two screens of the Codex that lay a row of chips (the Bestiary's land row, the Armoury's sections). */
const SCREENS = [BESTIARY, 'codex_armoury'] as const;
/** The places a row is asked at: its rest, its end, and the middle of the two. A share of the row's own way. */
const PLACES = { 'at rest': 0, 'at its end': 1, 'between its rest and its end': 1 / 2 } as const;
type Place = keyof typeof PLACES;

const sameBox = (a: Fade['rect'], b: Fade['rect']): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
/** The fade told on the things a window keeps: each one told, once, as its two widths. */
function fadesIn(laid: Composed, row: Scroll): string[] {
  const told = new Set<string>();
  for (const item of laid.items) if (item.fade !== undefined && sameBox(item.fade.rect, row.rect)) told.add(`${item.fade.left}/${item.fade.right}`);
  return [...told];
}
/** The rows of a composing that move sideways by themselves. */
const sideways = (laid: Composed): Scroll[] => laid.scrolls.filter((sc) => sc.axis === 'x' && sc.lead === undefined && sc.over > 0);

describe('O2662: a row that scrolls sideways fades at each side where more of it lies, and at no side whose end is reached (LR489 (107) (a))', () => {
  for (const window of WINDOWS) for (const place of Object.keys(PLACES) as Place[]) {
    const more = { left: PLACES[place] > 0, right: PLACES[place] < 1 };
    it(`${window}, a row ${place}: a fade ${[more.left ? 'at the left' : null, more.right ? 'at the right' : null].filter((s) => s !== null).join(' and ')}, and at no other side`, () => {
      const asked: string[] = [], wrong: string[] = [];
      for (const screen of SCREENS) for (const scale of textScales()) {
        const pct = pctOf(scale);
        const core = walked(window, pct, roadTo(window, pct, screen));
        const still = composed(core);
        for (const rest of sideways(still)) {
          // A row that tells no fade at rest is no row of this rule's files (the composer tells what the file writes).
          if (fadesIn(still, rest).length === 0) continue;
          const at = `${screen}, Text size ${pct}, "${rest.name}" ${place} (${Math.round(rest.over * PLACES[place])} of ${Math.round(rest.over)} px)`;
          const laid = composed(core, { [rest.name]: rest.over * PLACES[place] });
          const row = laid.scrolls.find((sc) => sc.name === rest.name)!;
          const fades = fadesIn(laid, row);
          asked.push(at);
          if (fades.length !== 1) { wrong.push(`${at}: ${fades.length} fades are told on what the row keeps (${fades.join(', ')})`); continue; }
          const [left, right] = fades[0]!.split('/').map(Number) as [number, number];
          if ((left > 0) !== more.left || (right > 0) !== more.right) wrong.push(`${at}: the fade told is ${left} px at the left and ${right} px at the right`);
        }
      }
      expect(asked.length, `${window}: some row of the Codex moves sideways and tells a fade`).toBeGreaterThan(0);
      console.log(`row-fade-follows: ${window}, ${place}: ${asked.length} rows asked, ${wrong.length} wrong`);
      expect(wrong, `${window}, ${wrong.length} of ${asked.length} rows ${place}`).toEqual([]);
    }, ROW_FADE_MS);
  }
});
