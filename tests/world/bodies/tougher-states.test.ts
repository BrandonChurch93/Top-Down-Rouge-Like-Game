// A TOUGHER BODY UNDER A HIT, HELD IN THE ICE AND DYING (the lead's order of Dec 7, 2026, 4:09 PM MT: "a tougher body
// under a hit (Flashing on, reduced, off), held in the ice of a freeze, and dying: does it keep its tougher look
// through each or fall to the first picture for a step? A test that holds it red first if it falls").
// A body with the word (src/sim/contract/types.ts, Enemy.tougher) is handed its further picture by the scene
// (src/scenes/level/model.ts, pictureOf: the living, the dead and the ones that leave; src/contracts/world.ts,
// WorldItem.picture) and drawn from the part `<part>-tougher` by the bodies' painter (src/world/bodies/further.ts).
// Two things are held:
//  1. THE PAINTER, headless: the game's own line of each regular with a further picture, asked for an item of that
//     picture in every state an item can say (a hit under the three words of the player's Flashing, the hit clip
//     after it, the ice's hold, a hit in the hold, a death tick for tick, a death inside a Freeze, a body going
//     off), lays the further part alone, and key for key, size for size what the first picture lays in that state.
//  2. THE REAL LEVEL, a browser's measure (src/world/bodies/dev/tougher-states.mjs, a run a window; assets-src/
//     body-common/tougher-states-proof.py), kept in assets-src/body-common/proof/tougher-states.json: the last
//     level before the setting `tier2_from_level` and the level it names, ridden by the rules; from the first tick
//     a level holds such a regular the scene is asked its list on every tick under Flashing on, reduced and off, and
//     every draw of such a body is noted by the word of its body and the state its item says. No draw of a body
//     with the word carried another picture than the further or laid a frame of the first part; none without it
//     carried a picture or laid a frame of the further part.
// No number of the game is typed here.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { PAINTED, bodyLines, furtherPictures } from '../../../src/world/bodies/index';
import { FLASHING_OFF, FLASHING_REDUCED } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ALL = furtherPictures();
const firstOf = (id: string): string => PAINTED.find((b) => b.id === id && b.elite !== true)!.part;
/** The words of the player's Flashing a painter may be handed: none (on), reduced, off. */
const FLASHINGS: readonly (readonly [string, string | undefined])[] = [['on', undefined], ['reduced', FLASHING_REDUCED], ['off', FLASHING_OFF]];

// ---- 1. the painter, headless ----
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 1 / 2, ay: 1 });
type Shape = { flags?: number; hitAt?: number; deadAt?: number; t?: number };
const item = (look: string, form: string, picture: number | undefined, shape: Shape): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: shape.t ?? 0, value: 1, flags: shape.flags ?? 0, hitAt: shape.hitAt, deadAt: shape.deadAt, picture }) as unknown as WorldItem;
/** What a painter lays for an item of a picture in a state, on each of `ticks` ticks from the state's first: each call as the sink got it (a made shape under its flash frame's name: made.ts). */
function laid(paint: WorldPainter, look: string, form: string, picture: number | undefined, shape: Shape, ticks: number, flashing: string | undefined): unknown[][][] {
  const out: unknown[][][] = [];
  for (let now = 0; now < ticks; now++) {
    const calls: unknown[][] = [];
    const sink: WorldSink = withWord({ now, flashing, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (...call: unknown[]) => { calls.push(call); } } as unknown as WorldSink);
    paint(item(look, form, picture, shape), sink);
    out.push(calls);
  }
  return out;
}
const partOf = (name: string): string => name.slice(0, name.indexOf('/'));
/** The ticks of a state on which a frame of `part` was laid. */
const ticksOf = (calls: unknown[][][], part: string): number[] => calls.flatMap((tick, n) => (tick.some((c) => String(c[0]) !== SHADOW_FRAME && partOf(String(c[0])) === part) ? [n] : []));
/** The states an item can say, each from its first tick for the ticks named: by the item's own fields, no number of the game. */
function states(look: string, part: string): { name: string; shape: Shape; ticks: number }[] {
  const clips = regularBody(look, part).clips;
  const hit = Math.ceil(clips.hit.ticks), death = Math.ceil(clips.death.ticks), walk = Math.ceil(clips.move.ticks);
  return [
    { name: 'under a hit: the flag, from the hit\'s tick through its clip', shape: { flags: FLAG.flash, hitAt: 0 }, ticks: hit },
    { name: 'in its hit clip without the flag (after the flag; Flashing off)', shape: { hitAt: 0 }, ticks: hit },
    { name: 'held in the ice', shape: { flags: FLAG.stunned }, ticks: walk },
    { name: 'held in the ice and hit', shape: { flags: FLAG.stunned | FLAG.flash, hitAt: 0 }, ticks: hit },
    // one tick more than the clip: the tick after its death is spent
    { name: 'dying, tick for tick of its death', shape: { deadAt: 0 }, ticks: death + 1 },
    { name: 'dying under the flag of its last hit', shape: { deadAt: 0, hitAt: 0, flags: FLAG.flash }, ticks: death + 1 },
    { name: 'dying inside a Freeze', shape: { deadAt: 0, flags: FLAG.stunned }, ticks: death + 1 },
    { name: 'going off', shape: { flags: FLAG.leaving, t: 1 / 2 }, ticks: walk },
  ];
}
/** Whether an item of the further picture is laid from the further part alone and as the first picture is laid, part for part: the fault's words, or none. */
function fall(paint: WorldPainter, look: string, form: string, picture: number, further: string, first: string, shape: Shape, ticks: number, flashing: string | undefined): string[] {
  const got = laid(paint, look, form, picture, shape, ticks, flashing), plain = laid(paint, look, form, undefined, shape, ticks, flashing);
  const said: string[] = [];
  const fell = ticksOf(got, first);
  if (fell.length > 0) said.push(`frames of the first part ${first} on ${fell.length} of ${ticks} ticks, the first at tick ${fell[0]}`);
  // every tick the first picture is drawn on, the further is; and the same keys at the same size
  const drawn = ticksOf(plain, first), mine = ticksOf(got, further);
  if (JSON.stringify(drawn) !== JSON.stringify(mine)) said.push(`the first picture is drawn on ${drawn.length} ticks, the further on ${mine.length}`);
  if (JSON.stringify(got).replaceAll(`${further}/`, `${first}/`) !== JSON.stringify(plain)) said.push('not key for key what the first picture lays');
  return said;
}

describe('A TOUGHER BODY THROUGH ITS STATES, THE PAINTER: an item of the further picture is laid from the further part alone in every state it can say', () => {
  it('the bodies name a regular with a further picture', () => {
    expect(ALL.length).toBeGreaterThan(0);
  });

  it.each(ALL.map((f) => [`${f.id}, ${f.form}, picture ${f.picture}`, f] as const))('%s: under a hit (Flashing on, reduced, off), in the ice, dying and going off', (_name, f) => {
    const paint = bodyLines().find((l) => l.look === f.id && l.form === f.form)!.painter(every);
    const first = firstOf(f.id);
    let asked = 0, drawn = 0;
    for (const s of states(f.id, first)) {
      for (const [word, flashing] of FLASHINGS) {
        expect(fall(paint, f.id, f.form, f.picture, f.part, first, s.shape, s.ticks, flashing), `${s.name}, Flashing ${word}`).toEqual([]);
        asked++;
        drawn += ticksOf(laid(paint, f.id, f.form, f.picture, s.shape, s.ticks, flashing), f.part).length;
      }
    }
    expect(asked).toBe(states(f.id, first).length * FLASHINGS.length);
    expect(drawn).toBeGreaterThan(0);
  });

  it.each(ALL.map((f) => [`${f.id}, ${f.form}, picture ${f.picture}`, f] as const))('%s: the hit\'s shape is the further part\'s own under Flashing on and reduced, and none is laid under off', (_name, f) => {
    const paint = bodyLines().find((l) => l.look === f.id && l.form === f.form)!.painter(every);
    const flashes = (flashing: string | undefined): string[] => [...new Set(laid(paint, f.id, f.form, f.picture, { flags: FLAG.flash, hitAt: 0 }, 1, flashing).flat().map((c) => String(c[0])).filter((n) => n.includes('/flash-')).map(partOf))];
    expect(flashes(undefined)).toEqual([f.part]);
    expect(flashes(FLASHING_REDUCED)).toEqual([f.part]);
    expect(flashes(FLASHING_OFF)).toEqual([]);
  });

  it.each(ALL.map((f) => [`${f.id}, ${f.form}, picture ${f.picture}`, f] as const))('%s: RED CONTROL: a painter that falls to the first picture in one state alone is named with that state', (_name, f) => {
    const real = bodyLines().find((l) => l.look === f.id && l.form === f.form)!.painter(every);
    const first = firstOf(f.id);
    // the fault this test stands against: a dead item is drawn as if it carried no picture
    const falls: WorldPainter = (it, sink) => real(it.deadAt !== undefined ? ({ ...it, picture: undefined } as WorldItem) : it, sink);
    const faults = states(f.id, first).map((s) => ({ name: s.name, said: fall(falls, f.id, f.form, f.picture, f.part, first, s.shape, s.ticks, undefined) })).filter((s) => s.said.length > 0);
    expect(faults.map((s) => s.name)).toEqual(states(f.id, first).filter((s) => s.shape.deadAt !== undefined).map((s) => s.name));
    for (const s of faults) expect(s.said.join('; '), s.name).toMatch(/^frames of the first part /);
  });
});

// ---- 2. the real level ----
type Tag = 'flash' | 'hit' | 'held' | 'heldFlash' | 'dying' | 'dyingHeld' | 'spent' | 'leaving' | 'other';
/** `spent`: a dead body whose own death is spent, which the scene lists on and its painter lays nothing of (src/world/bodies/dev/dev.ts, statesOf; the row O2081 of work/OWED.md). */
const TAGS: readonly Tag[] = ['flash', 'hit', 'held', 'heldFlash', 'dying', 'dyingHeld', 'spent', 'leaving', 'other'];
/** The draws of the bodies of one look, one word and one state under one Flashing: how many, of how many bodies, how many went wrong or laid nothing, the `picture` they carried, the part of every frame and made shape. */
type Note = { draws: number; bodies: number; wrong: number; nothing: number; pictures: Record<string, number>; parts: Record<string, number>; firstTick: number | null };
type Still = { level: string; id: number; tick: number; side: number; near: number; files: Record<string, { file: string; sha256: string }> };
type Look = {
  first: string; further: string; picture: number;
  /** By the body's word, then the Flashing, then the state. `level`: the level those draws are of. */
  plain: { level: string; said: Record<string, Record<Tag, Note>> }; tougher: { level: string; said: Record<string, Record<Tag, Note>> };
  /** Draws whose item names no body this page knew the word of. */
  unknown: number;
  /** The stills the sheet shows, by the body's word and the state; of a hit one for each Flashing, of the same tick. */
  stills: { plain: Partial<Record<Tag, Still>>; tougher: Partial<Record<Tag, Still>> };
  /** The states of a tougher body no tick of the level showed, each with what the ride says of it. */
  notMet: Partial<Record<Tag, string>>;
};
/** `shown`: the look the sheet shows each of its three states by, in this window: the first, in the bodies' order, with a still of a body without the word and of one with it. */
type Window = { width: number; height: number; shown: Record<'flash' | 'held' | 'dying', string>; levels: { plain: { level: string; watchedTicks: number }; tougher: { level: string; watchedTicks: number } }; looks: Record<string, Look> };
const RECORD = 'assets-src/body-common/proof/tougher-states.json';
const M = (existsSync(resolve(RECORD)) ? JSON.parse(readFileSync(resolve(RECORD), 'utf8')) : null) as null | {
  tree: string; seed: number; stepHz: number; tier2FromLevel: number; word: string; starter: string; flashings: string[];
  windows: Record<string, Window>;
  /** Every window, both levels, every regular with a further picture, the three Flashings: draws that went wrong. */
  wrong: number;
  /** `<window> <state> <a> | <b>`: how many pixels of still a differ from still b's. */
  stillsDiffer: Record<string, number>;
  /** The sheets, one for two windows: the computer with the upright phone, the iPad with the sideways phone. */
  sheets: string[];
};
/** The four windows of config/showcase.json, in the order of their names (the lead's ruling of Dec 7, 2026, 6:34 PM MT: the iPad and the sideways phone after the two of the order). */
const WINDOWS = ['ipad', 'phoneSideways', 'phoneUpright', 'wide'];
/** What each sheet's name says its two windows by. */
const SHEETS = ['the computer and the upright phone', 'the iPad and the sideways phone'];
const WORDS = ['on', 'reduced', 'off'];
const FROM = settingNumber('tier2_from_level');
/** A proof sheet is a JPEG of at most its limit a file: the bytes are read by their name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"), as ring-zoom.test.ts reads them; no figure is typed here. Not a number of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(resolve('assets-src/body-common/sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
/** The states the order names, as an item says them: a hit by its flag (under Flashing off the scene sets none: there by its hit clip), the hold, the death. */
const ORDERED: readonly (readonly [string, Tag])[] = [['on', 'flash'], ['reduced', 'flash'], ['off', 'hit'], ['on', 'held'], ['on', 'dying']];
const each = (): { name: string; w: Window }[] => WINDOWS.map((name) => ({ name, w: M!.windows[name]! }));

describe('A TOUGHER BODY THROUGH ITS STATES, THE REAL LEVEL: every draw noted, tick for tick, under Flashing on, reduced and off (assets-src/body-common/proof/tougher-states.json)', () => {
  it('the record stands, is of a clean tree and of the seed, and names the word it reads (else: tougher-states.mjs and tougher-states-proof.py again)', () => {
    expect(M, `${RECORD} is not there: node src/world/bodies/dev/tougher-states.mjs --window <each>, then python3 assets-src/body-common/tougher-states-proof.py`).not.toBeNull();
    expect(M!.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(M!.stepHz).toBe(settingNumber('sim_step_hz'));
    expect(M!.tier2FromLevel).toBe(FROM);
    expect(M!.word).toBe('Enemy.tougher');
    expect(M!.flashings).toEqual(WORDS);
    expect(M!.seed).toBe(JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')).seed);
  });

  it('the record is of the four windows, each at the size config/showcase.json gives it, the plain bodies of the last level before the setting\'s and the tougher of the level it names', () => {
    const config = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> };
    expect(Object.keys(M!.windows).sort()).toEqual(WINDOWS);
    for (const { name, w } of each()) {
      expect({ width: w.width, height: w.height }, name).toEqual({ width: config.windows[name]!.width, height: config.windows[name]!.height });
      expect(w.levels.plain.level, name).toBe(`LA1.${FROM - 1}`);
      expect(w.levels.tougher.level, name).toBe(`LA1.${FROM}`);
      expect(w.levels.plain.watchedTicks, name).toBeGreaterThan(0);
      expect(w.levels.tougher.watchedTicks, name).toBeGreaterThan(0);
      expect(Object.keys(w.looks).sort(), name).toEqual(ALL.map((f) => f.id).sort());
    }
  });

  it('THE GATE: in no state and under no Flashing a body with the word carried another picture than the further or laid a frame of the first part: it does not fall to the first picture for a step', () => {
    expect(M!.wrong).toBe(0);
    for (const { name, w } of each()) {
      for (const f of ALL) {
        const l = w.looks[f.id]!;
        expect({ first: l.first, further: l.further, picture: l.picture }, `${name} ${f.id}`).toEqual({ first: firstOf(f.id), further: f.part, picture: f.picture });
        expect(l.unknown, `${name} ${f.id}: draws of a body whose word is not known`).toBe(0);
        let draws = 0;
        for (const word of WORDS) {
          for (const tag of TAGS) {
            const n = l.tougher.said[word]![tag], at = `${name} ${f.id}, Flashing ${word}, ${tag}`;
            draws += n.draws;
            expect(n.wrong, at).toBe(0);
            expect(n.parts[l.first] ?? 0, `${at}: frames of ${l.first} under the word`).toBe(0);
            if (n.draws > 0) expect(n.pictures, at).toEqual({ [String(f.picture)]: n.draws });
            if (tag !== 'spent' && n.draws > 0) expect(n.parts[f.part] ?? 0, `${at}: frames of ${f.part}`).toBeGreaterThan(0);
          }
        }
        expect(draws, `${name} ${f.id}: draws of a body with the word`).toBeGreaterThan(0);
      }
    }
  });

  it('THE SPENT ARE NAMED APART: a dead body whose own death is spent lays nothing, with the word or without it, and in every other state no draw lays nothing: a body that should be drawn is drawn', () => {
    let spent = 0;
    for (const { name, w } of each()) {
      for (const f of ALL) {
        for (const said of ['plain', 'tougher'] as const) {
          for (const word of WORDS) {
            for (const tag of TAGS) {
              const n = w.looks[f.id]![said].said[word]![tag], at = `${name} ${f.id} ${said}, Flashing ${word}, ${tag}`;
              expect(n, `${at}: the record names no such state (the record is of the page before the lever: run it anew)`).toBeDefined();
              if (tag === 'spent') {
                spent += n.draws;
                expect({ nothing: n.nothing, parts: n.parts }, `${at}: a spent body laid a frame`).toEqual({ nothing: n.draws, parts: {} });
              } else expect(n.nothing, `${at}: draws that laid no frame of either part`).toBe(0);
            }
          }
        }
      }
    }
    expect(spent, 'draws of a spent body in the whole record: the case is real').toBeGreaterThan(0);
  });

  it('THE CONTROL: in no state a body without the word carried a picture or laid a frame of the further part', () => {
    for (const { name, w } of each()) {
      for (const f of ALL) {
        const l = w.looks[f.id]!;
        let draws = 0;
        for (const word of WORDS) {
          for (const tag of TAGS) {
            const n = l.plain.said[word]![tag], at = `${name} ${f.id}, Flashing ${word}, ${tag}`;
            draws += n.draws;
            expect(n.wrong, at).toBe(0);
            expect(n.parts[f.part] ?? 0, `${at}: frames of ${f.part} without the word`).toBe(0);
            if (n.draws > 0) expect(n.pictures, at).toEqual({ none: n.draws });
          }
        }
        expect(draws, `${name} ${f.id}: draws of a body without the word`).toBeGreaterThan(0);
      }
    }
  });

  it('under Flashing off the scene hands no item the flag of a hit, so a hit is read there by the hit clip; the three Flashings were asked on the same ticks', () => {
    for (const { name, w } of each()) {
      for (const f of ALL) {
        for (const side of ['plain', 'tougher'] as const) {
          const said = w.looks[f.id]![side].said, at = `${name} ${f.id} ${side}`;
          expect(said.off!.flash.draws + said.off!.heldFlash.draws, at).toBe(0);
          const sum = (word: string): number => TAGS.reduce((n, tag) => n + said[word]![tag].draws, 0);
          expect([sum('reduced'), sum('off')], at).toEqual([sum('on'), sum('on')]);
        }
      }
    }
  });

  it('each state the order names was met by a tougher body of each look in each window, or the record names it as not met with what the ride says', () => {
    for (const { name, w } of each()) {
      let met = 0;
      for (const f of ALL) {
        const l = w.looks[f.id]!;
        for (const [word, tag] of ORDERED) {
          const n = l.tougher.said[word]![tag], at = `${name} ${f.id}, Flashing ${word}, ${tag}`;
          if (n.draws > 0) { met++; expect(l.notMet[tag], at).toBeUndefined(); } else expect((l.notMet[tag] ?? '').length, `${at}: no draw and no word of it`).toBeGreaterThan(0);
        }
      }
      expect(met, name).toBeGreaterThan(0);
    }
  });

  it('each state the sheet shows (a hit, the hold, a death) is of a look met in it with the word in that window, with a still beside the plain body\'s in that state; a hit\'s stills are of one tick under the three Flashings and differ', () => {
    for (const { name, w } of each()) {
      for (const tag of ['flash', 'held', 'dying'] as const) {
        const look = w.shown[tag];
        expect(ALL.map((f) => f.id), `${name} ${tag}`).toContain(look);
        const l = w.looks[look]!;
        for (const [word, state] of ORDERED.filter((o) => o[1] === tag || (tag === 'flash' && o[1] === 'hit'))) expect(l.tougher.said[word]![state].draws, `${name} ${look}, Flashing ${word}, ${state}`).toBeGreaterThan(0);
        const plain = l.stills.plain[tag], tougher = l.stills.tougher[tag];
        expect(plain, `${name} plain ${tag}`).toBeDefined();
        expect(tougher, `${name} tougher ${tag}`).toBeDefined();
        expect(plain!.level, `${name} plain ${tag}`).toBe(`LA1.${FROM - 1}`);
        expect(tougher!.level, `${name} tougher ${tag}`).toBe(`LA1.${FROM}`);
        expect(Object.keys(tougher!.files), `${name} tougher ${tag}`).toEqual(tag === 'flash' ? WORDS : ['on']);
        expect(M!.stillsDiffer[`${name} ${tag} plain | tougher`], `${name} ${tag}: plain | tougher`).toBeGreaterThan(0);
      }
      for (const side of ['plain', 'tougher']) {
        for (const pair of ['on | reduced', 'on | off', 'reduced | off']) expect(M!.stillsDiffer[`${name} flash ${side} ${pair}`], `${name} ${side}: ${pair}`).toBeGreaterThan(0);
      }
    }
  });

  it('the two sheets it names lie beside it, one for two windows, each a JPEG under the proof sheets\' size that says its windows and the main it is of', () => {
    expect(M!.sheets ?? [], 'the record names its sheets').toHaveLength(SHEETS.length);
    SHEETS.forEach((by, i) => {
      const name = M!.sheets[i]!, sheet = resolve('assets-src/body-common/proof', name);
      expect(name).toMatch(/^Dusk Knight - .* main [0-9a-f]{8}.* - \d+x\d+\.jpg$/);
      expect(name).toContain(`, ${by}, main `);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
    });
  });
});
