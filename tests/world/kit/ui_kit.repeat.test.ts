// KIT 128. THE WORD `repeat` ON THE ROW OF panel.frame: "mirror".
//
// The lead's ruling of Dec 9, 2026, 11:44 PM MT (his mail kt25): "THE MIRROR: I ruled MIRROR on panel.frame to the
// third screens helper, a working look under the guard; ... the word on the row of register.json is yours, or his
// with your written yes." R210 (2) of kit/REQUESTS.md: where a box is longer than the frame's painted run, the run is
// laid in repeated whole lengths in place of one stretch. The third screens helper's half (his mail of 10:41 PM MT,
// src/ui/kit-register.ts `REPEATS` on agent/screens-3-rows 22c3526a): "The word on a row of kind frame: \"mirror\" (an
// odd count of lengths, ... every other one turned over, evenly shared, none cut) or \"tile\" ... No word = today. An
// ill word is said in the faults and left unread."
//
// WHAT THIS HOLDS: the word is written by the kit's script from assets-src/ui-kit/binds.json, never by hand in the
// register; ONE row carries it, panel.frame, and it says "mirror"; the script refuses the word on a row that is no
// frame and a word that is none of the two; where the composer's file exports its own list of the words, the kit's
// list is that list. A WORKING LOOK, NOT APPROVED: the row's status does not move by it.
// NOT HELD HERE: how the composer lays the lengths (the third screens helper's tests) and how it reads on a screen.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { ROOT, SRC, build } = kitScript;
const { REPEAT_KEY, REPEATS, repeatOf } = kitScript as unknown as { REPEAT_KEY?: string; REPEATS?: string[]; repeatOf?: (name: string, kind: string, said: unknown) => string };
/** The limit of a test that reads the built kit and a carried file (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The one row that carries the word, and the word (the lead's ruling). */
const ROW = 'panel.frame';
const WORD = 'mirror';
/** The composer's file, where its own list of the words stands from the third screens helper's half on. */
const COMPOSER = 'src/ui/kit-register.ts';

type Part = { kind: string; status?: string; repeat?: string };
const made = build(ROOT) as { register: { parts: Record<string, Part> }; faults: string[] };
const shipped = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, Part> }).parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { repeat?: string; kind?: string }> }).rows;

describe('the word of a frame whose runs are laid in repeated lengths: panel.frame says mirror (KIT 128)', { timeout: READS_MS }, () => {
  it('the script names the word and its two values, and they are the composer\'s where his file lists them', async () => {
    expect(REPEAT_KEY).toBe('repeat');
    expect(REPEATS).toEqual(['mirror', 'tile']);
    const composer = (await import('../../../src/ui/kit-register')) as unknown as { REPEATS?: readonly string[] };
    if (composer.REPEATS !== undefined) expect([...composer.REPEATS], COMPOSER).toEqual(REPEATS);
  });

  it('ONE row carries the word, panel.frame, a frame, and it says mirror: in the bind, in the built register and in the shipped one; its status does not move', () => {
    expect(made.faults).toEqual([]);
    expect(Object.entries(binds).filter(([, b]) => b.repeat !== undefined).map(([n]) => n)).toEqual([ROW]);
    expect(binds[ROW]!.repeat).toBe(WORD);
    for (const [where, parts] of [['built', made.register.parts], ['shipped', shipped]] as const) {
      expect(Object.entries(parts).filter(([, p]) => p.repeat !== undefined).map(([n]) => n), where).toEqual([ROW]);
      expect(parts[ROW]!.repeat, where).toBe(WORD);
      expect(parts[ROW]!.kind, where).toBe('frame');
      expect(parts[ROW]!.status, where).toBe('not approved');
    }
  });

  it('the script refuses the word on a row that is no frame, and a word that is none of the two', () => {
    expect(repeatOf).toBeDefined();
    expect(repeatOf!(ROW, 'frame', 'mirror')).toBe('mirror');
    expect(repeatOf!(ROW, 'frame', 'tile')).toBe('tile');
    expect(() => repeatOf!('some.plate', 'plate', 'mirror')).toThrow(/no frame/);
    expect(() => repeatOf!('some.piece', 'piece', 'tile')).toThrow(/no frame/);
    expect(() => repeatOf!(ROW, 'frame', 'stretch')).toThrow(/none of mirror, tile/);
    expect(() => repeatOf!(ROW, 'frame', true)).toThrow(/none of mirror, tile/);
  });
});
