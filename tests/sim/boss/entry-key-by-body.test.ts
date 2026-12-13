// A CUE'S ENTRY KEY IS READ BY THE BODY THAT PLAYS IT, BESIDE THE READ BY THE CUE ALONE
// (the keeper's row O3496; the lead's word of Dec 12, 2026, pb117: "The reader by body beside entryKeyOf in
// src/sim/boss/role.ts is the roles builders, a failing test first, over your door when it stands."; his
// br223 (4) of 11:25 PM MT: "if the reader by body
// beside entryKeyOf can be drafted now on your own name with a made case inside its own test, no made file
// touched and no sender turned, do it, a failing test first").
//
// WHY: one cue of the plan's sound list may be played by two bodies whose entries draw it at different key
// poses (game-plan/ENEMIES-bosses.md l.227: "each entry key is held `boss_entry_key_s`", one after another
// from the tick the ring locks). The data then holds the cue's key by the body and none for the cue alone
// (the data builder's door of O3496, `cueNumberOfBody(cue, name, body)`, a number or none; his mail of
// Dec 12, 10:56 PM MT, STATED: "a read by the cue alone is told undefined for these two"). A sender that
// asks `entryKeyBegins` by the cue alone is then stopped aloud at every entry of such a body.
//
// THE DOOR IS HANDED IN: this tree holds no door of the data yet (it stands in a head of the data builder
// that meets this one at the renewal, the lead's br223 (2)), so the two readers take the door as a word of
// the call and this file hands them a MADE one: a made body that holds a key of its own for one cue, and
// every other body none. No cue's id, no key and no number of the game is typed here: the cues and their
// keys are found by the data's own view, the made key is the cue's own and one more.
//
// The two readers are asked through the module's own names, so that this file is whole before they stand
// (the failing test first, its own commit).
import { describe, expect, it, vi } from 'vitest';
import { cueNumber, cueNumberHas, soundCues, views } from '../../../src/data/index';
import type { CueNumberCue, CueNumberName } from '../../../src/data/index';
import * as role from '../../../src/sim/boss/role';
import { entryKeyBegins, entryKeyOf } from '../../../src/sim/boss/role';
import type { Ctx, DataId, Tick } from '../../../src/sim/contract/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_CARRIED_FILES_MS });

/** The data's door of a number held by body, as its builder wrote it: the number, or none. */
type Door = (cue: CueNumberCue, name: CueNumberName, body: string) => number | undefined;
/** The two readers by body of role.ts. */
interface ByBody {
  entryKeyOfBody(cue: string, body: DataId, byBody: Door): number;
  entryKeyBeginsFor(ctx: Ctx, cue: CueNumberCue, body: DataId, tick: Tick, from: Tick, byBody: Door): boolean;
}
const readers = role as unknown as ByBody;

/** The cues of the view. */
const named = views.cueNumbers.order as readonly string[];
/** The name of the entry key: the one name of the view that the most cues hold. */
const held = (n: CueNumberName): number => views.cueNumbers.order.filter((c) => cueNumberHas(c, n)).length;
const ENTRY = [...views.cueNumbers.names].sort((a, b) => held(b) - held(a))[0]!;

/** A cue of the view that names an entry key of its own, and one that names none. */
const WITH_KEY = views.cueNumbers.order.find((c) => cueNumberHas(c, ENTRY))!;
const WITHOUT = views.cueNumbers.order.find((c) => !cueNumberHas(c, ENTRY))!;
/** The made body that holds a key of its own, and a body that holds none. */
const MADE_BODY = 'a made body of this test';
const OTHER_BODY = 'another made body of this test';
/** The made key: the cue's own and one more, so that it is told from the cue's own. */
const OWN = cueNumber(WITH_KEY, ENTRY);
const MADE_KEY = OWN + 1;

type Ask = { cue: string; name: string; body: string };
/** A made door: `key` for the made body at `cue` by the entry key's name, none for every other asking. */
function madeDoor(cue: CueNumberCue, key: number, asked: Ask[] = []): Door {
  return (c, name, body) => {
    asked.push({ cue: c, name, body });
    return c === cue && name === ENTRY && body === MADE_BODY ? key : undefined;
  };
}
/** A door that names no body. */
const noDoor: Door = () => undefined;

// The role's word of the fight, as far as this reading asks it: the ticks of a time and one number by name.
const TICKS_A_SECOND = 100;
function madeCtx(asked: string[]): Ctx {
  return { ticks: (s: number) => Math.round(s * TICKS_A_SECOND), data: { number: (name: string) => { asked.push(name); return 1; } } } as unknown as Ctx;
}
/** The ticks on which a reading says "begins", of an entry begun on `from`, through the key after `last`. */
function beginsOn(from: Tick, last: number, begins: (tick: Tick) => boolean): Tick[] {
  const out: Tick[] = [];
  for (let tick = 0; tick <= from + (last + 1) * TICKS_A_SECOND; tick += 1) if (begins(tick)) out.push(tick);
  return out;
}

describe('a cue\'s entry key, read by the body that plays it', () => {
  it('the view holds a cue with an entry key of its own and one with none', () => {
    expect(WITH_KEY, 'a cue of the view with an entry key').toBeDefined();
    expect(WITHOUT, 'a cue of the view with no entry key').toBeDefined();
    expect(OWN).toBeGreaterThan(0);
  });

  it('entryKeyOfBody: the body\'s own key where the door names one, the cue\'s own for every other body', () => {
    const asked: Ask[] = [];
    const door = madeDoor(WITH_KEY, MADE_KEY, asked);
    expect(readers.entryKeyOfBody(WITH_KEY, MADE_BODY, door)).toBe(MADE_KEY);
    expect(readers.entryKeyOfBody(WITH_KEY, OTHER_BODY, door)).toBe(OWN);
    expect(readers.entryKeyOfBody(WITH_KEY, OTHER_BODY, door)).toBe(entryKeyOf(WITH_KEY));
    // the door is asked by the data's name of the entry key, for the cue and the body of the call
    expect(asked.length).toBeGreaterThan(0);
    expect(new Set(asked.map((a) => a.name))).toEqual(new Set([ENTRY]));
    expect(new Set(asked.map((a) => a.cue))).toEqual(new Set([WITH_KEY]));
    expect(new Set(asked.map((a) => a.body))).toEqual(new Set([MADE_BODY, OTHER_BODY]));
  });

  it('entryKeyOfBody: a cue with no key of its own has the key of the body the door names, and none (0) for every other body', () => {
    const door = madeDoor(WITHOUT, MADE_KEY);
    expect(entryKeyOf(WITHOUT)).toBe(0);
    expect(readers.entryKeyOfBody(WITHOUT, MADE_BODY, door)).toBe(MADE_KEY);
    expect(readers.entryKeyOfBody(WITHOUT, OTHER_BODY, door)).toBe(0);
  });

  it('entryKeyOfBody: where the door names no body it reads what entryKeyOf reads, of every cue of the sound list; a cue the view does not hold is not asked of the door', () => {
    const wrong: string[] = [];
    const asked: Ask[] = [];
    const counting: Door = (cue, name, body) => { asked.push({ cue, name, body }); return undefined; };
    let outside = 0;
    for (const cue of Object.keys(soundCues)) {
      const before = asked.length;
      const read = readers.entryKeyOfBody(cue, MADE_BODY, counting);
      if (read !== entryKeyOf(cue)) wrong.push(`${cue}: read ${read}, entryKeyOf ${entryKeyOf(cue)}`);
      if (!named.includes(cue)) {
        outside += 1;
        if (asked.length !== before) wrong.push(`${cue}: the view does not hold it and the door was asked`);
      }
    }
    expect(wrong).toEqual([]);
    expect(outside, 'cues of the sound list that the view does not hold').toBeGreaterThan(0);
    expect(new Set(asked.map((a) => a.name))).toEqual(new Set([ENTRY]));
  });

  it('entryKeyBeginsFor: begins on the tick of the body\'s own key and on no other; for every other body on the tick of the cue\'s own, as entryKeyBegins says it', () => {
    const askedNames: string[] = [];
    const ctx = madeCtx(askedNames);
    const door = madeDoor(WITH_KEY, MADE_KEY);
    const from = TICKS_A_SECOND;
    const own = beginsOn(from, MADE_KEY, (tick) => readers.entryKeyBeginsFor(ctx, WITH_KEY, MADE_BODY, tick, from, door));
    expect(own).toEqual([from + (MADE_KEY - 1) * TICKS_A_SECOND]);
    const other = beginsOn(from, MADE_KEY, (tick) => readers.entryKeyBeginsFor(ctx, WITH_KEY, OTHER_BODY, tick, from, door));
    expect(other).toEqual([from + (OWN - 1) * TICKS_A_SECOND]);
    expect(other).toEqual(beginsOn(from, MADE_KEY, (tick) => entryKeyBegins(ctx, WITH_KEY, tick, from)));
    expect(own).not.toEqual(other);
    expect(new Set(askedNames)).toEqual(new Set(['boss_entry_key_s']));
  });

  it('entryKeyBeginsFor: a cue with no key of its own begins for the body the door names, and is stopped aloud for every other body', () => {
    const ctx = madeCtx([]);
    const door = madeDoor(WITHOUT, MADE_KEY);
    const from = TICKS_A_SECOND;
    // the read by the cue alone is stopped aloud: the fault a sender by the cue alone would meet at every entry
    expect(() => entryKeyBegins(ctx, WITHOUT, from, from)).toThrow();
    const own = beginsOn(from, MADE_KEY, (tick) => readers.entryKeyBeginsFor(ctx, WITHOUT, MADE_BODY, tick, from, door));
    expect(own).toEqual([from + (MADE_KEY - 1) * TICKS_A_SECOND]);
    expect(() => readers.entryKeyBeginsFor(ctx, WITHOUT, OTHER_BODY, from, from, door)).toThrow();
    expect(() => readers.entryKeyBeginsFor(ctx, WITHOUT, MADE_BODY, from, from, noDoor)).toThrow();
  });
});
