// A HIT FOE CUT IN ITS STATES FOR ONE SHEET, A WORD OF THE STILLS TOOL (src/world/effects/dev/hits.ts; dev.ts, hitsShownAs and foesDrawn; still.mjs,
// `--hits`). WHY: row O2983 (b), the lead's fx187 of Dec 13, 2026, 11:03 AM MT, (4)(d): "THE SHEET BEFORE ANYTHING IS LAID, for my eye ... At the games
// own size, computer and upright phone: the whole white beside the found share and beside reduced as built; ONE lone foe at a hit on the palest paving
// and on the darkest floor, a pale body and a dark body, a regular and an elite; and the crowd of the measured second, before beside after"; his fx188
// of 11:17 AM MT adds the Ironclad Captain. The tool's how `white@<share>` is said once for a run, so the states of ONE step could not be cut in one
// ride, and it had no word that finds a lone foe at a hit in a stored ride.
//
// WHAT THIS FILE PROVES AND WHAT NOT: on a painter and a sink of this file's own that write down what they are handed, that the helper lays a body by
// the state asked AT EACH CALL (the game's very call; the body as if not just hit; the white of the hit at the share), that it lists the foes of a
// scene's list with the hit's bit and the count of the others near, and that it picks the lone foe at a hit of a form still wanted; and, by THE TOOL'S
// OWN TEXT (the page stands in a browser and no test of the quick list may start one), that the page and the tool hold the words. It does NOT prove a
// drawn still: those are runs of the tool, said in the record of the row. That the white at a share is the white of the bodies' own painters is
// tests/world/effects/dev-white.test.ts. It holds no number of the game: the shares and places below are this file's own.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { hitPulseRgb } from '../../../src/world/bodies/plan';
import { foesOf, hitsAs, nextLone } from '../../../src/world/effects/dev/hits';
import type { FoeDrawn, HitsWord } from '../../../src/world/effects/dev/hits';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** This file's own shares, none of the game's: one to try the state at, and a second to tell a share asked anew from a share kept. */
const SHARE = 0.5, OTHER_SHARE = 0.25;
const PULSE = hitPulseRgb();
/** A colour that is not the pulse's: the plain white a body's own frame is laid in. */
const PLAIN = 0xffffff;
const ON = settingWord('flashing');
/** The place of a call's strength (src/contracts/world.ts, WorldSink.picture and shapeOf). */
const ALPHA_AT = 7;
/** A bit of an item that is neither the hit's bit nor the hit's tint: it must come through every state. */
const OTHER_BIT = FLAG.stunned;

type Call = { via: string; call: unknown[] };
function writing(): { sink: WorldSink; calls: Call[] } {
  const calls: Call[] = [];
  const note = (via: string) => (...call: unknown[]): void => { calls.push({ via, call }); };
  return { sink: { now: 0, flashing: ON, add: note('add'), picture: note('picture'), shapeOf: note('shapeOf') } as unknown as WorldSink, calls };
}
const item = (flags: number, more: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 1, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: 'a_look', form: 'regular', t: 0, value: 1, flags, ...more } as WorldItem);
/** A painter of this file's own that lays as a body's painter lays: its plain frame, and over it, where the item wears the hit's bit, its shape in the pulse's colour. It writes down what it was handed. */
function body(): { paint: WorldPainter; handed: { item: WorldItem; sink: WorldSink }[] } {
  const handed: { item: WorldItem; sink: WorldSink }[] = [];
  const paint: WorldPainter = (it, sink) => {
    handed.push({ item: it, sink });
    sink.picture('part/key', it.x, it.y, 1, 2, 0, PLAIN, 1, 0.5, 1);
    if ((it.flags & FLAG.flash) !== 0) sink.shapeOf!('part/key', it.x, it.y, 1, 2, 0, PULSE, 1, 0.5, 1);
  };
  return { paint, handed };
}
/** The strengths of the calls in the pulse's colour, in their order. */
const whites = (calls: Call[]): unknown[] => calls.filter((c) => c.call[6] === PULSE).map((c) => c.call[ALPHA_AT]);

describe('a body laid by the state asked', () => {
  it('the state game: the game\'s own painter, handed the very item and the very sink', () => {
    const { paint, handed } = body(), { sink, calls } = writing();
    const hit = item(FLAG.flash | OTHER_BIT);
    hitsAs(paint, () => ({ state: 'game', share: SHARE }))(hit, sink);
    expect(handed).toHaveLength(1);
    expect(handed[0]!.item).toBe(hit);
    expect(handed[0]!.sink).toBe(sink);
    expect(whites(calls)).toEqual([1]);
  });

  it('the state none: the body as if not just hit, the hit\'s bit and the hit\'s tint off a copy, every other bit and word as handed, the very sink', () => {
    const { paint, handed } = body(), { sink, calls } = writing();
    const hit = item(FLAG.flash | FLAG.hitTint | OTHER_BIT);
    hitsAs(paint, () => ({ state: 'none', share: SHARE }))(hit, sink);
    expect(handed).toHaveLength(1);
    expect(handed[0]!.item).toEqual({ ...hit, flags: OTHER_BIT });
    expect(handed[0]!.sink).toBe(sink);
    expect(hit.flags, 'the item handed is not written to').toBe(FLAG.flash | FLAG.hitTint | OTHER_BIT);
    expect(whites(calls)).toEqual([]);
    expect(calls).toHaveLength(1);
  });

  it('the state share: the white of the hit at the share of its strength, the plain frame as it is', () => {
    const { paint } = body(), { sink, calls } = writing();
    hitsAs(paint, () => ({ state: 'share', share: SHARE }))(item(FLAG.flash), sink);
    expect(calls).toHaveLength(2);
    expect(calls[0]!.call[ALPHA_AT]).toBe(1);
    expect(whites(calls)).toEqual([SHARE]);
  });

  it('the word is asked at each call: one painter lays game, none, the share, another share and game again, each as asked then', () => {
    const { paint } = body(), { sink, calls } = writing();
    let word: HitsWord = { state: 'game', share: SHARE };
    const one = hitsAs(paint, () => word);
    const hit = item(FLAG.flash);
    one(hit, sink);
    word = { state: 'none', share: SHARE }; one(hit, sink);
    word = { state: 'share', share: SHARE }; one(hit, sink);
    word = { state: 'share', share: OTHER_SHARE }; one(hit, sink);
    word = { state: 'share', share: SHARE }; one(hit, sink);
    word = { state: 'game', share: OTHER_SHARE }; one(hit, sink);
    expect(whites(calls)).toEqual([1, SHARE, OTHER_SHARE, SHARE, 1]);
  });

  it('a stand-in body: the foe of its id is laid by the other body\'s painter handed the copy shown, in every state; every other foe by its own', () => {
    const own = body(), other = body(), { sink, calls } = writing();
    const shown = (it: WorldItem): WorldItem => ({ ...it, look: 'other_look', form: 'namedElite', flags: it.flags | FLAG.flash });
    let word: HitsWord = { state: 'game', share: SHARE, stand: { id: 7, paint: other.paint, shown } };
    const one = hitsAs(own.paint, () => word);
    const stood = item(OTHER_BIT, { id: 7 }), beside = item(FLAG.flash, { id: 8 });
    one(stood, sink);
    expect(own.handed).toHaveLength(0);
    expect(other.handed.map((h) => h.item)).toEqual([{ ...stood, look: 'other_look', form: 'namedElite', flags: OTHER_BIT | FLAG.flash }]);
    expect(stood.look, 'the item handed is not written to').toBe('a_look');
    one(beside, sink);
    expect(own.handed.map((h) => h.item)).toEqual([beside]);
    expect(other.handed).toHaveLength(1);
    word = { ...word, state: 'none' }; one(stood, sink);
    expect(other.handed[1]!.item).toEqual({ ...stood, look: 'other_look', form: 'namedElite', flags: OTHER_BIT });
    word = { ...word, state: 'share' }; one(stood, sink); one(beside, sink);
    expect(other.handed).toHaveLength(3);
    expect(whites(calls)).toEqual([1, 1, SHARE, SHARE]);
  });
});

describe('the foes of a drawn list', () => {
  // this file's own places, in the list's own measure: two foes 1 apart, a third 10 off, and a thing that is no foe at the first one's place
  const NEAR = 1;
  const list: WorldItem[] = [
    item(0, { kind: 'spark' as WorldItem['kind'], id: 9, x: 0, y: 0 }),
    item(FLAG.flash, { id: 1, x: 0, y: 0, look: 'a_look', form: 'regular', size: 0.5 }),
    item(0, { id: 2, x: NEAR, y: 0, look: 'b_look', form: 'elite', size: 0.75 }),
    item(FLAG.flash | OTHER_BIT, { id: 3, x: 10, y: 0, look: 'c_look', form: 'namedElite', size: 1.5 }),
  ];

  it('lists the foes alone, each with its id, look, form, place and size, the hit\'s bit, and the count of the other foes within the reach (its edge counted)', () => {
    const before = JSON.stringify(list);
    expect(foesOf(list, NEAR)).toEqual([
      { id: 1, look: 'a_look', form: 'regular', x: 0, y: 0, size: 0.5, hit: true, near: 1 },
      { id: 2, look: 'b_look', form: 'elite', x: NEAR, y: 0, size: 0.75, hit: false, near: 1 },
      { id: 3, look: 'c_look', form: 'namedElite', x: 10, y: 0, size: 1.5, hit: true, near: 0 },
    ]);
    expect(foesOf(list, NEAR / 2).map((f) => f.near), 'a shorter reach: none near').toEqual([0, 0, 0]);
    expect(JSON.stringify(list), 'the list is not written to').toBe(before);
  });
});

describe('the lone foe at a hit to cut next', () => {
  const foe = (id: number, look: string, form: string, hit: boolean, near: number): FoeDrawn => ({ id, look, form, x: 0, y: 0, size: 1, hit, near });
  // a foe that must never be picked stands FIRST in every list of this block
  const unhit = foe(1, 'a_look', 'regular', false, 0);
  const crowded = foe(2, 'a_look', 'regular', true, 1);
  const lone = foe(3, 'a_look', 'regular', true, 0);
  const loneElite = foe(4, 'b_look', 'elite', true, 0);
  const loneOther = foe(5, 'c_look', 'regular', true, 0);
  const want = { regular: 2, elite: 1 };

  it('passes over a foe not hit and a foe with another near, and picks the first lone foe at a hit', () => {
    expect(nextLone([unhit, crowded, lone, loneElite], want, {})).toBe(lone);
    expect(nextLone([crowded, unhit], want, {})).toBeNull();
  });

  it('passes over a form not wanted', () => {
    expect(nextLone([lone, loneElite], { elite: 1 }, {})).toBe(loneElite);
    expect(nextLone([lone], { elite: 1 }, {})).toBeNull();
  });

  it('passes over a look already cut for its form, and a form that has its count of looks', () => {
    expect(nextLone([lone, loneOther], want, { regular: ['a_look'] })).toBe(loneOther);
    expect(nextLone([lone, loneOther, loneElite], want, { regular: ['a_look', 'c_look'] })).toBe(loneElite);
    expect(nextLone([loneElite], want, { elite: ['z_look'] })).toBeNull();
  });
});

describe('the dev page and the stills tool: the words of --hits', () => {
  const page = readFileSync('src/world/effects/dev/dev.ts', 'utf8');
  const tool = readFileSync('src/world/effects/dev/still.mjs', 'utf8');
  /** A landmark stands once in a text, or the clause fails. */
  function once(text: string, mark: string): number {
    const at = text.indexOf(mark);
    expect(at, `the text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
    expect(text.indexOf(mark, at + 1), `the text holds "${mark}" more than once`).toBe(-1);
    return at;
  }

  it('the page wraps the game\'s own painter of a foe by the helper, asks the word at each call, and refuses a run that calms the foes too', () => {
    once(page, "import { foesOf, hitsAs, HIT_STATES, nextLone } from './hits';");
    const says = once(page, '  hitsShownAs(state: string, share = 1): HitsWord {');
    const text = page.slice(says, page.indexOf('\n  },', says));
    expect(text).toContain('sayingAs(game, hitsAs(game, () => hitsWord))');
    expect(text).toContain("kindsCalm.has('enemy')");
    const lists = once(page, '  foesDrawn(nearL: number): {');
    expect(page.slice(lists, page.indexOf('\n  },', lists))).toContain('foesOf(');
  });

  it('the tool cuts the states of one step by the page\'s words, tells the scene the word reduced as the app does, and proves the wrap and the way back turn nothing', () => {
    once(tool, "if (typeof a.hits === 'string') {");
    once(tool, "d.hitsShownAs('none')");
    once(tool, "d.hitsShownAs('share', sh)");
    once(tool, "d.sceneMotion(false, 'reduced')");
    once(tool, 'wrapTurnsNothing: standIn ? null : files.plain.sha256 === files.whole.sha256');
    once(tool, 'backAsItWas: files.back.sha256 === files.whole.sha256');
  });

  // A LOOK AT A STEP COSTS NO PICTURE. MEASURED Dec 13, 2026, 12:33:18 to 12:39:45 PM MT, tree 23b5678eb2772c1f24411a4346e6b77fa2fdfa30, the tool's first
  // run: 1,471 looks of the wide window, a whole picture each, 387 s (about 0.26 s a look), so a ride looked at to its step 18000 would not end in the 900 s
  // a run is given. The search reads the scene's list alone; a picture is drawn only where a cut is made (dev.ts, pngCut).
  /** The tool's block of --hits: from its own `if` to the head of the block after it. */
  const hitsBlock = (): string => {
    const from = once(tool, "if (typeof a.hits === 'string') {");
    return tool.slice(from, once(tool, "\n  // THE WILD HUNT'S MARK BY THE GAME'S OWN PAINTER, ITS FADE"));
  };

  it('the page lists a step by the scene\'s own draw of the state, and asks no picture of it', () => {
    const says = once(page, '  listedNow(alpha: number): number {');
    const text = page.slice(says, page.indexOf('\n  },', says));
    expect(text, 'the scene\'s own draw, as show calls it').toContain('scene.draw(shownState(), alpha);');
    expect(text, 'no picture asked').not.toContain('render');
  });

  it('the tool looks at a step by that word', () => {
    expect(hitsBlock()).toContain('d.listedNow(0);');
  });

  it('the tool asks a whole picture at no look: a picture is drawn by a cut alone', () => {
    expect(hitsBlock()).not.toContain('d.show(');
  });

  it('the tool writes down the size of every body it saw, by look and form (a stand-in of another ride reads its size there)', () => {
    expect(hitsBlock()).toContain('sizesSeen: sizes');
  });

  it('the search ends at its last step, found or not, and the crowd\'s stretch is ridden after it', () => {
    expect(hitsBlock()).toContain('const searching = (s) => s <= to && (wanted() || !stood);');
    expect(hitsBlock()).toContain('if (!searching(s) && crowd !== null && s < crowd[0]) s = crowd[0];');
  });

  it('a stand-in is not laid where the ride brought that body alone to a hit, and its size may be that of such a body seen in the ride', () => {
    expect(hitsBlock()).toContain('if (!stood && (taken[standAsked[2]] ?? []).includes(standAsked[1])) stood = true;');
    expect(hitsBlock()).toContain("standAsked[3] === 'seen' ? sizes[`${standAsked[1]}|${standAsked[2]}`] ?? 0 : Number(standAsked[3])");
  });
});
