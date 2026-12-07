// The key caps of the Banish prompt (the lead's ruling of Dec 6, 10:23 PM MT, after SCREENS-run.md l.1050 and
// l.1051): Cancel carries the cap of Back always, the confirm carries the cap of the confirm key only while it
// holds the focus, and by the finger no cap is drawn. The files are the build's own (pipeline/compose/layouts,
// not approved), laid by pipeline/compose/moments/banish_confirm.py; the binder that shows and hides the pieces
// is the app's. Held here, by file: the four pieces the binder reads, by their names and parts, on the computer
// and the iPad at every Text size and on no phone; each a child of its button, inside it, at its trailing end;
// the plate holds its word beside its widest cap (by the fit's own measure); where the sample shows a cap the
// button's `pad` ends the word's room before it, and where it shows none the word keeps the planning's room (the
// middle of the plate); the pair side by side, cancel left (LR354); the words no smaller than in the planning's
// file; and the phones' files the planning's but for the moment's name.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import { NOT_APPROVED } from '../../src/ui/carry-screen.mjs';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutPath } from '../../src/ui/layouts';
import { FAMILIES, textScales, type Family } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { judge } from './fit/measure';

const SCREEN = 'banish_confirm';
/** The families a key or a controller is held at (a phone is played by the finger: SCREENS-run.md l.1050). */
const CAPPED: readonly Family[] = ['computer', 'ipad'];
/** The names' ends and the parts the app's binder reads (its mail of Dec 6, 10:27 PM MT). */
const PIECES = [{ end: 'cap keys', part: 'key.wide' }, { end: 'cap pad', part: 'cap.round' }] as const;
/** A layout's element with the two fields of the file the game's own type leaves out (SCHEMA.md: `focus`, the sample's focus; `free`, a text typed in the file). */
type Laid = Omit<LayoutElement, 'children'> & { focus?: boolean; free?: boolean; children?: Laid[] };
const PCT = 100; // per cent: a unit, not a number of the game
const lists = carry as unknown as { screens: Record<string, string[]>; build?: Record<string, string[]> };
const planned = lists.screens[SCREEN] ?? [];
const built = lists.build?.[SCREEN] ?? [];
const sizes = textScales().map((s) => Math.round(s * PCT));
const read = (moment: string, family: Family, pct: number): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../src/ui/${layoutPath(SCREEN, moment, family, pct).slice('./'.length)}`, import.meta.url), 'utf8')) as LayoutFile;
const all = (els: readonly Laid[]): Laid[] => els.flatMap((el) => [el, ...all(el.children ?? [])]);
const isCap = (el: Laid): boolean => PIECES.some((p) => el.part === p.part && (el.name ?? '').endsWith(` ${p.end}`));
/** The prompt's two buttons of a file, cancel first: the planning's file names them, and cancel is the one in focus. */
const pairOf = (file: LayoutFile, names: readonly string[]): Laid[] => names.map((name) => all(file.elements).find((el) => el.name === name)!);
const namesOf = (moment: string): string[] => {
  const base = read(moment.replace(`_${NOT_APPROVED}`, ''), 'computer', sizes[0]!);
  const buttons = all(base.elements).filter((el) => (el.part ?? '').startsWith('button.') && el.text_key !== undefined && el.kind === undefined && el.box !== undefined);
  const prompt = buttons.slice(-2);
  return prompt[0]!.focus === true ? prompt.map((b) => b.name!) : prompt.reverse().map((b) => b.name!);
};

describe('the key caps of the Banish prompt', () => {
  it('the build lays each of the planning\'s moments again under a name that says not approved', () => {
    expect(planned.length).toBeGreaterThan(0);
    expect(built).toEqual(planned.map((m) => `${m}_${NOT_APPROVED}`));
  });
  for (const moment of built) for (const family of FAMILIES) for (const pct of sizes) {
    const capped = CAPPED.includes(family);
    it(`${moment} ${family} at Text ${pct}: ${capped ? 'the four pieces, each in its button at the trailing end, the word\'s room before them' : 'no cap, the planning\'s layout'}`, () => {
      const file = read(moment, family, pct), base = read(moment.replace(`_${NOT_APPROVED}`, ''), family, pct);
      const names = namesOf(moment);
      expect(names).toHaveLength(2);
      const [cancel, confirm] = pairOf(file, names), [cancelWas, confirmWas] = pairOf(base, names);
      // The sample's focus is the planning's: Cancel on the computer (LR354), none where the sample is played by the finger.
      expect(cancel!.focus).toBe(cancelWas!.focus);
      expect(confirm!.focus).toBe(confirmWas!.focus);
      expect(confirm!.focus).not.toBe(true);
      if (!capped) {
        expect(all(file.elements).filter(isCap)).toEqual([]);
        expect(file.elements).toEqual(base.elements);
        return;
      }
      expect(all(file.elements).filter(isCap)).toHaveLength(2 * PIECES.length);
      for (const button of [cancel!, confirm!]) {
        const [, , w, h] = button.box!;
        const caps = PIECES.map((p) => (button.children ?? []).find((c) => c.name === `${button.name} ${p.end}` && c.part === p.part)!);
        expect(caps.every((c) => c !== undefined), `${button.name}: its two pieces`).toBe(true);
        expect((button.children ?? []).filter(isCap)).toHaveLength(PIECES.length);
        const shows = caps.some((c) => c.hidden !== true);
        const ends = caps.map((c) => c.box![0] + c.box![2]);
        const first = Math.min(...caps.map((c) => c.box![0])), end = w - ends[0]!;
        // The plate holds its word beside its widest cap: the fit's own judge, the room from the plate's end to that cap.
        expect(judge({ ...button, pad: [end, w - first] } as LayoutElement, file, words(button.text_key!, button.vars)).fits, `${button.name}: its word beside its widest cap`).toBe(true);
        if (shows) expect((button.pad as [number, number])[1], `${button.name}: the word's room ends before its widest cap`).toBeGreaterThan(w - first);
        else expect(button.pad, `${button.name}: no cap in the sample, the planning's room`).toEqual(pairOf(base, [button.name!])[0]!.pad);
        for (const cap of caps) {
          const [x, y, cw, ch] = cap.box!;
          expect(x, `${cap.name} begins inside its button`).toBeGreaterThan(end);
          expect(x + cw, `${cap.name} ends in its button`).toBeLessThanOrEqual(w);
          expect(y, cap.name).toBeGreaterThanOrEqual(0);
          expect(y + ch, cap.name).toBeLessThanOrEqual(h);
          expect(y + ch / 2, `${cap.name} at the middle of its button's height`).toBeCloseTo(h / 2, 0);
          expect(x + cw, `${cap.name} at the trailing end`).toBe(ends[0]);
          expect(cap.text, cap.name).not.toBe('');
          expect(cap.free, cap.name).toBe(true);
        }
        // The sample: where it holds a focus (the computer: the keyboard used last, Cancel in focus) the key of the button in
        // focus alone stands; where it holds none (the iPad: by the finger) no piece does. The binder makes every other state.
        expect(caps.map((c) => c.hidden === true)).toEqual([button.focus !== true, true]);
      }
      // Side by side, cancel left and confirm right (LR354), on one line.
      expect(cancel!.box![0] + cancel!.box![2]).toBeLessThanOrEqual(confirm!.box![0]);
      expect(cancel!.box![1]).toBe(confirm!.box![1]);
      expect(cancel!.box![3]).toBe(confirm!.box![3]);
      // The cap costs the words no size.
      expect(cancel!.size).toBe(cancelWas!.size);
      expect(confirm!.size).toBe(confirmWas!.size);
      expect(cancel!.text_key).toBe(cancelWas!.text_key);
      expect(confirm!.text_key).toBe(confirmWas!.text_key);
    });
  }
});
