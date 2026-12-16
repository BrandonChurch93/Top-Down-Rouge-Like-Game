// THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT: "the dark edge baked into the key ... behind one
// word of the pack that says whether the edge of a body is baked or a frame of its own, so every other body draws as
// today ... Red first where a test can hold it (... a baked body lays one picture)").
// The word is the pack's (`parts[<part>].edge = 'baked'`, the sheets builder's packer); the sheets' frameInfo says
// `baked` of every frame of such a part, and the painter reads it there (src/world/bodies/regular.ts, FrameFacts).
// This file holds: what the painter lays of a baked body and of any other; where the lines by code stand round a
// baked elite; and, on the sources, that a part with the word names no `edge-` frame and that each of its keys is
// its edge laid over its plain key (assets-src/body-common/bake.py), pixel for pixel.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { settingWord } from '../../../src/data/index';
import { regularBody, regularPainter, SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { GLASS, ICE, glassStands, iceVeil } from '../../../src/world/bodies/ice';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';
import { readPng } from './png';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The tint that leaves a picture as it is (the contract's plain tint). */
const WHITE = 0xffffff;
/** The colour of a hit's pulse: the setting HitFlash_rgb of the data as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md), read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);
const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite === true)!;
const item = (look: string, form: string, over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over });
type Laid = { frame: string; x: number; y: number; tint: number; alpha: number; add: boolean };
function sink(now: number, more: Record<string, unknown> = {}): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame, x, y, _sx, _sy, _rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, tint, alpha, add: add === true }); }, ...more } as WorldSink) };
}
/** The test's own frames (a picture's size and anchor, none of the game's): a book of a part with the edge a frame of its own, and one of a part with the word. */
const FACTS: FrameFacts = { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
const two: FrameBook = () => FACTS;
/** A baked part's book as the sheets give it: `baked` on every frame, and no `edge-` frame. */
const baked: FrameBook = (name) => (name.includes('/edge-') ? null : { ...FACTS, baked: true });
/** A book that says the word and yet holds `edge-` frames (the packer refuses such a part: the painter is held apart from it). */
const bakedWithEdges: FrameBook = () => ({ ...FACTS, baked: true });

describe('THE BAKED EDGE: what the painter lays (src/world/bodies/regular.ts)', () => {
  const body = regularBody(BOAR.id, BOAR.part);

  it('a body whose edge is a frame of its own lays its key and its edge, as before', () => {
    const s = sink(0);
    regularPainter(body, two)(item(BOAR.id, 'regular'), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/edge-move-1`]);
  });

  it('A BAKED BODY LAYS ONE PICTURE: its shadow and its key, and no frame named edge-, even where a book holds one', () => {
    for (const book of [baked, bakedWithEdges]) {
      const s = sink(0);
      regularPainter(body, book)(item(BOAR.id, 'regular'), s.sink);
      expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`]);
    }
  });

  it('a baked body at a hit lays its key and the white shape of that key, and nothing else', () => {
    const s = sink(0);
    regularPainter(body, bakedWithEdges)(item(BOAR.id, 'regular', { flags: FLAG.flash }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`, `${BOAR.part}/flash-move-1`]);
  });

  it('a baked body that fades lays its one picture at the fade\'s opacity', () => {
    const s = sink(0);
    regularPainter(body, baked)(item(BOAR.id, 'regular', { flags: FLAG.untargetable }), s.sink);
    expect(s.laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, `${BOAR.part}/move-1`]);
    expect(s.laid[1]!.alpha).toBe(edgeAndShadow().contourAlpha);
  });

  it('THE VEIL OF A BAKED BODY HELD IN ITS ICE (the lead\'s ruling of Dec 6, 2026, 6:58 AM MT: "the veil laid so that the edge stays dark"): its key drawn in the ice\'s colour, and no wash laid over it', () => {
    const ice = iceVeil().rgb;
    const heldOf = (book: FrameBook, form: 'regular' | 'elite' = 'regular', over: Partial<WorldItem> = {}): Laid[] => {
      const s = sink(0);
      const of = form === 'elite' ? regularBody(ELITE.id, ELITE.part, true) : body;
      regularPainter(of, book)(item(of.id, form, { flags: FLAG.stunned, ...over }), s.sink);
      return s.laid.filter((l) => l.frame.startsWith(`${of.part}/`));
    };
    const keyOf = (laid: Laid[]): Laid[] => laid.filter((l) => !l.frame.includes('/flash-') && !l.frame.includes('/edge-'));
    const washOf = (laid: Laid[]): Laid[] => laid.filter((l) => l.frame.includes('/flash-') && l.tint === ice);
    // the painted ice stands in both books: every held body is within it
    expect([glassStands(two), glassStands(baked)]).toEqual([true, true]);
    // RED CONTROL: a body whose edge is a frame of its own, as before: its key plain, its edge, and the wash over them
    const a = heldOf(two);
    expect(keyOf(a).map((l) => l.tint)).toEqual([WHITE]);
    expect(a.filter((l) => l.frame.includes('/edge-'))).toHaveLength(1);
    expect(washOf(a).map((l) => l.alpha)).toEqual([ICE.fill * GLASS.wash]);
    // ONE SHAPE AND NO SECOND (row O3709): the wash above is found by its colour, so a shape laid beside it in any
    // other colour was not counted; here every shape of the held body is, whatever its colour
    expect(a.filter((l) => l.frame.includes('/flash-'))).toHaveLength(1);
    // the baked body: its key in the ice's colour (the colour times the key: a dark edge stays dark), whole; and no shape of it
    for (const book of [baked, bakedWithEdges]) {
      const b = heldOf(book);
      expect(b.every((l) => l.frame === keyOf(a)[0]!.frame && l.tint === ice)).toBe(true);
      expect(b.filter((l) => !l.add).map((l) => l.alpha)).toEqual([1]);
      expect(b[0]!.add).toBe(false);
    }
    // a baked elite: its lines by code as they are, its key in the ice's colour, and no wash
    const e = heldOf(baked, 'elite');
    expect(keyOf(e).map((l) => [l.tint, l.add])).toEqual([[ice, false]]);
    expect(washOf(e)).toHaveLength(0);
    expect(e.filter((l) => l.frame.includes('/flash-')).length).toBeGreaterThan(0);
    // ITS SHAPES ARE ITS LINES AND NO MORE (row O3709): `more than none` and `none in the ice's colour` let a shape
    // in any other colour stand beside the lines; held, it lays the shapes the same elite lays not held, each in its
    // colour, at its opacity, laid as that one is laid, and not one more
    const shapesOf = (laid: Laid[]): [number, number, boolean][] => laid.filter((l) => l.frame.includes('/flash-')).map((l) => [l.tint, l.alpha, l.add]);
    expect(shapesOf(e)).toEqual(shapesOf(heldOf(baked, 'elite', { flags: 0 })));
    // a baked body that is not held is drawn plain
    const s = sink(0);
    regularPainter(body, baked)(item(BOAR.id, 'regular'), s.sink);
    expect(s.laid.filter((l) => l.frame.startsWith(`${BOAR.part}/`)).map((l) => l.tint)).toEqual([WHITE]);
    // a held baked body at a hit: the hit's shape in the pulse's colour over the key in the ice's colour, and still no wash
    const h = heldOf(baked, 'regular', { flags: FLAG.stunned | FLAG.flash });
    expect(h.filter((l) => !l.add).map((l) => [l.frame.includes('/flash-'), l.tint])).toEqual([[false, ice], [true, PULSE]]);
  });

  it('THE FIFTH WAY (the lead\'s order of Dec 6, 2026, 7:53 AM MT: "the tint AND the key added at the wash\'s opacity") OVER A MARK ALONE (his order of 8:18 AM MT: "if it costs more than a tenth of the frame, the added lay only over a mark"): a held baked body over a danger mark is laid once more, ADDED, in the ice\'s colour at the opacity its wash had; clear of a mark it is its one picture in the ice\'s colour', () => {
    const ice = iceVeil().rgb;
    const heldOn = (book: FrameBook, over: boolean, flags: number = FLAG.stunned): Laid[] => {
      const s = sink(0, { markOver: () => over });
      regularPainter(body, book)(item(BOAR.id, 'regular', { flags }), s.sink);
      return s.laid.filter((l) => l.frame.startsWith(`${BOAR.part}/`));
    };
    for (const over of [false, true]) {
      const wash = iceVeil(baked, over).alpha;
      expect(wash).toBe(ICE.fill * (over ? GLASS.washOnMark : GLASS.wash));
      // the key in the ice's colour; over a mark the same key added at the same place, last of the body's pictures;
      // clear of a mark NOTHING ADDED: one picture a held body, and no batch ended (the measure: ice-phial.test.ts)
      const on = heldOn(baked, over);
      expect(on.map((l) => [l.frame, l.x, l.y, l.tint, l.alpha, l.add])).toEqual(over ? [[on[0]!.frame, 3, 4, ice, 1, false], [on[0]!.frame, 3, 4, ice, wash, true]] : [[on[0]!.frame, 3, 4, ice, 1, false]]);
      expect(on[0]!.frame.includes('/flash-')).toBe(false);
      // RED CONTROL: a body whose edge is a frame of its own: the wash at that opacity, laid over, and nothing added
      const plain = heldOn(two, over);
      expect(plain.some((l) => l.add)).toBe(false);
      expect(plain.filter((l) => l.frame.includes('/flash-') && l.tint === ice).map((l) => l.alpha)).toEqual([wash]);
      // and that wash is its one shape, of whatever colour (row O3709)
      expect(plain.filter((l) => l.frame.includes('/flash-'))).toHaveLength(1);
    }
    // at a hit the added key is the last picture still, over the hit's shape in the pulse's colour
    const hit = heldOn(baked, true, FLAG.stunned | FLAG.flash);
    expect(hit.map((l) => [l.frame.includes('/flash-'), l.tint, l.add])).toEqual([[false, ice, false], [true, PULSE, false], [false, ice, true]]);
    expect(heldOn(baked, false, FLAG.stunned | FLAG.flash).map((l) => [l.frame.includes('/flash-'), l.tint, l.add])).toEqual([[false, ice, false], [true, PULSE, false]]);
    // RED CONTROL: a baked body that is not held lays nothing added
    const free = sink(0, { markOver: () => true });
    regularPainter(body, baked)(item(BOAR.id, 'regular'), free.sink);
    expect(free.laid.some((l) => l.add)).toBe(false);
  });

  it('THE LINES BY CODE ROUND A BAKED ELITE stand where they stood: each reaches the dark edge\'s outer strip less far from its key\'s shape, which holds that strip now', () => {
    const elite = regularBody(ELITE.id, ELITE.part, true);
    // a still key of the elite (the head does not travel: the lines are the whole key's shape)
    const still = (book: FrameBook): Laid[] => {
      const s = sink(0);
      // a book with no layer of a head: the painter lays the whole key
      const whole: FrameBook = (name) => (/\/(?:flash-)?(?:no)?head-/.test(name) ? null : book(name));
      regularPainter(elite, whole)(item(ELITE.id, 'elite'), s.sink);
      return s.laid.filter((l) => l.frame.includes('/flash-'));
    };
    const a = still(two), b = still(baked);
    expect(a.length).toBeGreaterThan(0);
    expect(b).toHaveLength(a.length);
    const outside = edgeAndShadow().darkOutsideL;
    expect(outside).toBeGreaterThan(0);
    for (let n = 0; n < a.length; n++) {
      const ra = Math.hypot(a[n]!.x - 3, a[n]!.y - 4), rb = Math.hypot(b[n]!.x - 3, b[n]!.y - 4);
      expect(ra).toBeGreaterThan(outside);
      expect(rb).toBeCloseTo(ra - outside, 9);
      expect(b[n]!.tint).toBe(a[n]!.tint);
    }
  });
});

/**
 * THE PARTS AHEAD OF THE LEDGER'S RECORD: a baked part whose head's layers (crest.py) were cut after the record
 * (assets-src/body-common/proof/baked-ledger.json) was made. The record is made of a pack; the pack is the sheets'
 * builder's and holds the cut only once he has packed it. Each line names its row and what is owed; it goes when the
 * record is made anew over his pack (the case under the record's holds it: a line whose part the record counts whole fails).
 */
const AHEAD: Record<string, string> = {
  'body-la1-brigand-crossbowman-elite': 'row O1535, Dec 10, 2026: his head on its own layer (109 frames more, crest.py); the record anew over the sheets\' builder\'s pack of this cut is owed by the bodies\' builder',
};
/** The frames the source of a part names (assets-src/<part>/part.json). */
const framesOfPart = (name: string): number => (JSON.parse(readFileSync(resolve(`assets-src/${name}/part.json`), 'utf8')) as { frames: unknown[] }).frames.length;

/**
 * The ruled parts a tree lays (each with its part.json under `src`), for the clauses of the sources below.
 * ROW O3353 (the lead's pm308 (6) of Dec 12, 2026, 4:04 AM MT: "a test that finds nothing to look at says so and
 * fails"; his bod215 of 6:11 AM MT): on a tree that lays no part.json those clauses passed having asked 0 parts.
 */
function ruledLaid(src: string, ruled: readonly string[]): string[] {
  for (const d of ruled) if (!existsSync(join(src, d, 'part.json'))) throw new Error(`NOT RUN FOR THE TREE: ${join(src, d, 'part.json')} is not laid`);
  return [...ruled];
}

/**
 * The baked parts of a tree that hold no trail (`marks.json` beside the part.json), for the clause of the sources below.
 * PICK (row O3841 of work/OWED.md, Dec 13, 2026, 4:59 PM MT; rule 24 (1), the seat's own test): the clause of each baked
 * part that asks its trail stands inside `if (existsSync(marksFile))`, so a baked part with no marks.json passed it
 * having asked nothing of the trail (the maker lets such a part through too: assets-src/body-common/bake.py l.70).
 * Every baked part holds its trail, by name. UNDO: take out this function, its two cases and the one case of the
 * sources that calls it; the clauses that stood before are not touched.
 */
function noTrail(src: string, dirs: readonly string[]): string[] {
  return dirs.filter((d) => !existsSync(join(src, d, 'marks.json')));
}

describe('the ruled parts a tree lays for the clauses of the baked sources to look at (row O3353)', () => {
  /** A folder under the system's temp place, made and removed here, with a part.json for each name given. */
  const tree = (laid: readonly string[], ask: (src: string) => void): void => {
    const src = mkdtempSync(join(tmpdir(), 'dusk-baked-laid-'));
    try {
      for (const d of laid) {
        mkdirSync(join(src, d));
        writeFileSync(join(src, d, 'part.json'), '{}');
      }
      ask(src);
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  };
  it('a tree that lays every ruled part gives them all', () => {
    tree(['a', 'b'], (src) => expect(ruledLaid(src, ['a', 'b'])).toEqual(['a', 'b']));
  });
  it('a tree that lays no ruled part is NOT RUN FOR THE TREE, and the words name the first part.json not laid', () => {
    tree([], (src) => expect(() => ruledLaid(src, ['a', 'b'])).toThrow(`NOT RUN FOR THE TREE: ${join(src, 'a', 'part.json')} is not laid`));
  });
  it('a tree that lays some of the ruled parts is NOT RUN FOR THE TREE too', () => {
    tree(['a'], (src) => expect(() => ruledLaid(src, ['a', 'b'])).toThrow(`NOT RUN FOR THE TREE: ${join(src, 'b', 'part.json')} is not laid`));
  });
});

describe('the baked parts of a tree that hold no trail (row O3841)', () => {
  /** A folder under the system's temp place, made and removed here: a part.json for each name, and a marks.json for those of `trailed`. */
  const tree = (laid: readonly string[], trailed: readonly string[], ask: (src: string) => void): void => {
    const src = mkdtempSync(join(tmpdir(), 'dusk-baked-trail-'));
    try {
      for (const d of laid) {
        mkdirSync(join(src, d));
        writeFileSync(join(src, d, 'part.json'), '{}');
        if (trailed.includes(d)) writeFileSync(join(src, d, 'marks.json'), '{}');
      }
      ask(src);
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  };
  it('a tree whose every part holds its marks.json names none', () => {
    tree(['a', 'b'], ['a', 'b'], (src) => expect(noTrail(src, ['a', 'b'])).toEqual([]));
  });
  it('a part with a part.json and no marks.json is named, and it alone', () => {
    tree(['a', 'b'], ['a'], (src) => expect(noTrail(src, ['a', 'b'])).toEqual(['b']));
  });
});

describe('THE BAKED EDGE: the sources (assets-src/body-common/bake.py)', () => {
  const SRC = resolve('assets-src');
  type Frame = { name: string; file: string; of?: [string, string] };
  const parts = readdirSync(SRC).filter((d) => existsSync(join(SRC, d, 'part.json'))).map((d) => ({ dir: d, json: JSON.parse(readFileSync(join(SRC, d, 'part.json'), 'utf8')) as { part: string; edge?: string; frames: Frame[] } }));
  const withWordOf = parts.filter((p) => p.json.edge !== undefined);

  it('the word is `baked` or it is not there', () => {
    ruledLaid(SRC, RULED);
    for (const p of withWordOf) expect(`${p.dir} ${p.json.edge}`).toBe(`${p.dir} baked`);
  });

  // WHICH PARTS ARE BAKED IS RULED, not found (the lead, Dec 6, 2026: 12:49 AM MT, the eight regulars of land 1;
  // 1:27 AM MT, the four elite forms and the two tougher forms; "the named elites, the giants, the bosses and the
  // lord are NOT ruled yet"). A part's own scripts write its part.json anew (bake.py, `--again`): a ruled part that
  // lost the word, and a part that says it with no ruling, are both red here.
  // Dec 11, 2026, 4:17 AM MT (the lead's gp195): body-la1-battering-rammer-tougher, a tougher form of a baked regular follows it.
  // Dec 11, 2026, 5:28 AM MT (the lead's bod193): body-la1-ironclad-captain, his edge alone, a working pick that brings the tougher
  // Battering Rammer under the ledger's peak line; the other named elites, the giants, the bosses and the lord stay not ruled.
  // Dec 14, 2026, 1:45 AM MT (the lead's pr325, on the ground of gp195): body-la1-ogre-knight-tougher and body-la1-boar-raider-tougher,
  // each the tougher form of a baked regular. The list says how a part's edge is made and calls no look finished: both are working
  // pictures until their look sample is approved. The Boar Raider's says the word and holds no baked picture while its keys are red
  // (the lead's bod297a (1)): its own case below stays red until then.
  // Dec 14, 2026, 4:56 AM MT (a WORKING PICK of the bodies builder, read by floor reader 2 and named by him to the lead; on the ground
  // of gp195, as pr325 ruled the Boar Raider's): body-la1-siege-sapper-tougher, the tougher form of a baked regular. It says the word and
  // holds no baked picture while the first two keys of its wind-up are red by the plan's first gate: its own case below stays red until
  // then. One line of the lead takes the name off again.
  // Dec 14, 2026, 5:33 PM MT (a WORKING PICK of the bodies builder, read by floor reader 2 and named by him to the lead; on the ground
  // of gp195, as pr325 ruled the Ogre Knight's): body-la1-camp-looter-tougher, the tougher form of a baked regular, baked by the bodies
  // builder: working pictures until its look sample is approved, in no pack. One line of the lead takes the name off again.
  // Dec 14, 2026, 8:08 PM MT (the lead's bod304a (b) and Q1): body-la1-boar-raider-tougher and body-la1-siege-sapper-tougher STAND APART
  // BY THE PART from this head: their two names are off this list and off RECORD_OWED, with their folders, their files of cases and
  // their rows of pipeline/art/held.json. They lie, their own cases red by name, at a0670eb4008bf385761ecfe0990802ccf6d77f7c
  // (agent/world-bodies-o1607) and come back whole by one revert (tests/world/bodies/tougher-painted-controls.test.ts holds it).
  const RULED = [
    'body-la1-boar-raider', 'body-la1-gargoyle-hound', 'body-la1-ogre-knight', 'body-la1-siege-sapper', 'body-la1-rookery-gargoyle',
    'body-la1-carrion-crow-swarm', 'body-la1-camp-looter', 'body-la1-brigand-crossbowman', 'body-la1-warhorn-herald', 'body-la1-battering-rammer',
    'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-ogre-knight-elite', 'body-la1-brigand-crossbowman-elite',
    'body-la1-brigand-crossbowman-tougher', 'body-la1-warhorn-herald-tougher',
    'body-la1-battering-rammer-tougher', 'body-la1-ironclad-captain',
    'body-la1-ogre-knight-tougher',
    'body-la1-camp-looter-tougher',
    'body-la1-rookery-gargoyle-tougher',
  ];
  /** Ruled and not yet baked: another owner's folder. A listed part that says the word is red: its owner takes it off the list in the sha that bakes it. */
  // The knight painter's four folders came off on Dec 6, 2026 (the lead's ruling of 9:58 AM MT): baked in his agent/knight-t53 b2ab5f53, merged into the sha that takes them off.
  const OWED: Record<string, string> = {
  };
  /** Ruled and baked, its line of the ledger's record owed: the record (assets-src/body-common/proof/baked-ledger.json) is made of a pack and holds a part only once the sheets' builder has packed it. A listed part the record names is red: its line goes in the sha that makes the record anew. */
  const RECORD_OWED: Record<string, string> = {
    'body-la1-battering-rammer-tougher': 'Dec 11, 2026, 4:17 AM MT, the lead\'s gp195: baked by the giants painter; the record anew over the pack that holds it is owed by the bodies builder',
    'body-la1-ironclad-captain': 'Dec 11, 2026, 5:28 AM MT, the lead\'s bod193: his edge baked by the giants painter; the record anew over the pack that holds it is owed by the bodies builder',
    'body-la1-ogre-knight-tougher': 'Dec 14, 2026, 1:45 AM MT, the lead\'s pr325: baked by the bodies builder, working pictures, in no pack; the record anew over the pack that holds it is owed by the bodies builder',
    'body-la1-camp-looter-tougher': 'Dec 14, 2026, 5:33 PM MT, a working pick of the bodies builder read by floor reader 2, on the ground of the lead\'s gp195 as his pr325 has the Ogre Knight\'s: baked by the bodies builder, working pictures, in no pack; the record anew over the pack that holds it is owed by the bodies builder',
    'body-la1-rookery-gargoyle-tougher': 'Dec 15, 2026, 6:22 AM MT, the lead\'s fr9xl (2) on his bod329a to bod332a: baked by the bodies builder, working pictures, three keys filled, in no pack; the record anew over the pack that holds it is owed by the bodies builder',
  };
  it('the parts that say the word are the ruled ones, and every ruled part says it but those owed by another owner (OWED)', () => {
    expect(withWordOf.map((p) => p.dir).filter((d) => !RULED.includes(d))).toEqual([]);
    expect(Object.keys(OWED).filter((d) => !RULED.includes(d))).toEqual([]);
    for (const why of Object.values(OWED)) expect(why).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT, \S/);
    const said = new Set(withWordOf.map((p) => p.dir));
    // every ruled part is asked: a tree that does not lay one of them stops here and says so (ruledLaid, row O3353)
    const here = ruledLaid(SRC, RULED);
    expect(here.filter((d) => !said.has(d) && OWED[d] === undefined), 'ruled, here, and not baked: python3 assets-src/body-common/bake.py --again <folder>').toEqual([]);
    expect(here.filter((d) => said.has(d) && OWED[d] !== undefined), 'baked and still on OWED').toEqual([]);
  });

  for (const p of withWordOf) {
    it(`${p.dir}: no frame named edge-, every whole key names the two files it is made of, and is the second laid over the first, pixel for pixel`, () => {
      expect(p.json.frames.filter((f) => f.name.startsWith('edge-')).map((f) => f.name)).toEqual([]);
      const keys = p.json.frames.filter((f) => f.of !== undefined);
      expect(keys.length).toBeGreaterThan(0);
      // a frame that is no layer is a whole key, and every whole key is baked
      const LAYERS = ['flash-', 'rim-', 'head-', 'nohead-'];
      for (const f of p.json.frames) if (!LAYERS.some((l) => f.name.startsWith(l))) expect(`${f.name} ${f.of !== undefined}`).toBe(`${f.name} true`);
      const FULL = 255;
      for (const f of keys) {
        expect(f.file).toBe(`baked/${f.name}.png`);
        const made = readPng(join(SRC, p.dir, f.file)), key = readPng(join(SRC, p.dir, f.of![0])), edge = readPng(join(SRC, p.dir, f.of![1]));
        expect([made.width, made.height, key.width, key.height]).toEqual([edge.width, edge.height, edge.width, edge.height]);
        let most = 0;
        for (let i = 0; i < made.rgba.length; i += 4) {
          const ea = edge.rgba[i + 3]! / FULL, ka = key.rgba[i + 3]! / FULL, out = ea + ka * (1 - ea);
          most = Math.max(most, Math.abs(made.rgba[i + 3]! - out * FULL));
          if (out > 0) for (let c = 0; c < 3; c++) most = Math.max(most, Math.abs(made.rgba[i + c]! - (edge.rgba[i + c]! * ea + key.rgba[i + c]! * ka * (1 - ea)) / out));
        }
        // within the rounding to 8 bits
        expect(`${f.name} ${most <= 0.5 + 1e-9}`).toBe(`${f.name} true`);
      }
      // baked/ holds the baked keys and nothing else, and the mark's trail names each of them with its key's original
      expect(readdirSync(join(SRC, p.dir, 'baked')).sort()).toEqual(keys.map((f) => `${f.name}.png`).sort());
      const marksFile = join(SRC, p.dir, 'marks.json');
      if (existsSync(marksFile)) {
        const marks = JSON.parse(readFileSync(marksFile, 'utf8')) as { made_by: string[]; files: Record<string, { original: string; sha256: string }> };
        expect(marks.made_by).toContain('../body-common/bake.py');
        for (const f of keys) expect(marks.files[`assets-src/${p.dir}/${f.file}`], f.file).toEqual(marks.files[`assets-src/${p.dir}/${f.of![0]}`]);
        for (const f of keys) expect(marks.files[`assets-src/${p.dir}/${f.file}`], f.file).toBeDefined();
      }
    });
  }

  // ROW O3841 (noTrail, above): the clause of the trail in the case of each part is asked only where a marks.json stands
  it('every baked part holds its trail: a marks.json beside its part.json', () => {
    ruledLaid(SRC, RULED);
    expect(noTrail(SRC, withWordOf.map((p) => p.dir)), 'baked, and no marks.json: the trail of its baked keys is asked of nothing').toEqual([]);
  });

  // THE FIGURE OF THE LEDGER (the lead, Dec 6, 2026, 12:49 AM MT: "the megabytes MEASURED by the ledger before and
  // after ... Red first where a test can hold it (the figure of the ledger ...)"). The record is written by
  // `python3 assets-src/body-common/baked-proof.py ledger <two|baked>` on a tree where the packer, the levels and the
  // picture ledger ran (npm run art; pipeline/art/dev/levels.mjs --write; src/app/doorways/picture-memory.mjs), once
  // with every part of this painter two-layered (bake.py --undo) and once baked: it says of each part its frames, its
  // edge frames and the bytes of its own sheets as the pack says them, and the ledger's peak. Held here: the record
  // names every baked part; a baked part holds no edge frame and its plain frames, and no more bytes than it had;
  // and THE PACK OF THIS TREE agrees with the record's side it is of (the pack's own word of each part says which),
  // frame for frame, and byte for byte where the part is cut at the size the record was measured at.
  const LEDGER = join(SRC, 'body-common', 'proof', 'baked-ledger.json');
  type Side = { frames: number; edgeFrames: number; bytes: number };
  type Ledger = { two: { tree: string; la1Bytes: number; peakMB: number }; baked: { tree: string; la1Bytes: number; peakMB: number }; parts: Record<string, { sizeL: number; pxPerL: number; two: Side; baked: Side }> };
  it('the ledger\'s record names every baked part: baked, it holds its plain frames and no edge frame, and no more bytes than two-layered; the land and the peak are no heavier', () => {
    expect(existsSync(LEDGER), 'python3 assets-src/body-common/baked-proof.py ledger <two|baked>').toBe(true);
    const led = JSON.parse(readFileSync(LEDGER, 'utf8')) as Ledger;
    // every ruled part but those still owed (OWED): the record is made of the pack, which says the word of the knight painter's four since his bake b2ab5f53
    expect(Object.keys(led.parts).sort()).toEqual(RULED.filter((d) => OWED[d] === undefined && RECORD_OWED[d] === undefined).sort());
    expect(Object.keys(RECORD_OWED).filter((d) => !RULED.includes(d) || led.parts[d] !== undefined), 'not ruled, or the record names it: its line comes off RECORD_OWED').toEqual([]);
    for (const name of Object.keys(led.parts)) expect(withWordOf.map((p) => p.dir)).toContain(name);
    let two = 0, bakedBytes = 0;
    for (const [name, part] of Object.entries(led.parts)) {
      expect(part.two.edgeFrames, name).toBeGreaterThan(0);
      expect(part.baked.edgeFrames, name).toBe(0);
      expect(part.baked.frames, name).toBe(part.two.frames - part.two.edgeFrames);
      expect(part.baked.bytes, name).toBeLessThanOrEqual(part.two.bytes);
      two += part.two.bytes;
      bakedBytes += part.baked.bytes;
    }
    expect(bakedBytes).toBeLessThan(two);
    expect(led.baked.la1Bytes).toBeLessThan(led.two.la1Bytes);
    expect(led.baked.peakMB).toBeLessThanOrEqual(led.two.peakMB);
    expect(led.two.tree).toMatch(/^[0-9a-f]{40}$/);
    expect(led.baked.tree).toMatch(/^[0-9a-f]{40}$/);
  });

  it('a part ahead of the record (AHEAD) names more frames in its part.json than the record\'s baked side holds: when the record is made anew its line goes', () => {
    const led = JSON.parse(readFileSync(LEDGER, 'utf8')) as Ledger;
    for (const name of Object.keys(AHEAD)) {
      expect(led.parts[name], name).toBeDefined();
      expect(`${name}: ${framesOfPart(name) > led.parts[name]!.baked.frames}`).toBe(`${name}: true`);
    }
  });

  /**
   * THE PARTS THE PACK CUTS AT ANOTHER SIZE THAN THE RECORD'S: their bytes are not judged below until the record is
   * made anew over that pack. Each line opens with its date, as OWED's, and names its row and what is owed.
   * PICK (row O3841 of work/OWED.md, Dec 13, 2026, 4:59 PM MT; rule 24 (1), the seat's own test): the case below
   * passed over a part of the record the pack does not name and over a part cut at another size, and asked at its end
   * only that one part or more was held. Now a part of the record the pack does not name is red (the record is made
   * of a pack), and the parts at another size are these lines, name for name: a part at another size with no line
   * is red, and so is a line whose part stands at the record's size. UNDO: take out this list, the two lists the
   * case fills and its three last lines; the clauses that stood before are not touched.
   */
  const OTHER_SIZE: Record<string, string> = {
  };
  it('the pack of this tree agrees with the ledger\'s record: each part\'s frames on the side the pack\'s word says, and its sheets\' bytes the record\'s of one lay where it is cut at the record\'s size', () => {
    const packFile = resolve('public/assets/la1/pack.json');
    const led = JSON.parse(readFileSync(LEDGER, 'utf8')) as Ledger;
    // the pack is the sheets builder's, committed by him over a sha of this painter: a tree may hold it of either side
    const pack = JSON.parse(readFileSync(packFile, 'utf8')) as { parts: Record<string, { sizeL: number; pxPerL: number; edge?: string }>; frames: Record<string, unknown>; groups: Record<string, { memoryBytes: number }> };
    let held = 0;
    const lays = new Set<string>();
    const notNamed: string[] = [], otherSize: string[] = [];
    for (const [name, part] of Object.entries(led.parts)) {
      const said = pack.parts[name];
      if (said === undefined) { notNamed.push(name); continue; }
      const side = said.edge === 'baked' ? part.baked : part.two;
      const names = Object.keys(pack.frames).filter((n) => n.startsWith(`${name}/`));
      // A PART AHEAD OF THE RECORD (AHEAD): its head's layers were cut after the record was made, and the record is
      // made of a pack, which is the sheets' builder's. Until he has packed the cut, the pack holds the part as the
      // record says it; once he has, it holds every frame part.json names and no edge, and its bytes are owed to the
      // record (made anew over his head, as for bod168): they are not judged here until then.
      if (AHEAD[name] !== undefined && names.length !== side.frames) {
        expect(said.edge, name).toBe('baked');
        expect(`${name} ${names.length} frames, ${names.filter((n) => n.includes('/edge-')).length} edge`).toBe(`${name} ${framesOfPart(name)} frames, 0 edge`);
        held++;
        continue;
      }
      expect(`${name} ${names.length} frames, ${names.filter((n) => n.includes('/edge-')).length} edge`).toBe(`${name} ${side.frames} frames, ${side.edgeFrames} edge`);
      // THE BYTES ARE THE RECORD'S OF ONE LAY OF THE PACK. The record is made anew over the sheets' builder's head
      // whose pack is laid anew (the lead's bod168 of Dec 10, 2026, 4:53 AM MT; baked-proof.py, `ledger baked --of`),
      // and the side it held until then stays in it as `<side>Before`: until that head lands, this painter's own tree
      // holds the pack of the lay before. A part's sheets hold the bytes of the record or of the record before, and
      // every part of one pack is of the same lay (below): a pack of neither is the fault.
      if (said.sizeL === part.sizeL && said.pxPerL === part.pxPerL) {
        const sideName = said.edge === 'baked' ? 'baked' : 'two';
        const before = (part as unknown as Record<string, Side | undefined>)[`${sideName}Before`];
        const bytes = pack.groups[name]!.memoryBytes;
        const lay = bytes === side.bytes ? (before === undefined || before.bytes === bytes ? 'either' : 'now') : before !== undefined && bytes === before.bytes ? 'before' : 'neither';
        expect(`${name} ${bytes}: ${lay}`, `the record says ${side.bytes}${before ? `, before ${before.bytes}` : ''}`).not.toBe(`${name} ${bytes}: neither`);
        // a side the record holds no `Before` of was not moved by the new lay or was not measured on it: it tells no lay
        if (before !== undefined && lay !== 'either') lays.add(lay);
      } else otherSize.push(name);
      held++;
    }
    expect(held).toBeGreaterThan(0);
    // ONE PACK, ONE LAY: no pack holds some parts of the record and some of the record before
    expect([...lays].sort().join(' and ')).not.toBe('before and now');
    // ROW O3841 (OTHER_SIZE, above): what the case passed over is said, by name
    for (const why of Object.values(OTHER_SIZE)) expect(why).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT, \S/);
    expect(notNamed, 'the record names it and the pack of this tree does not').toEqual([]);
    expect(otherSize.sort(), 'cut at another size than the record\'s: its bytes are not judged; each such part has its line of OTHER_SIZE, and no other part has one').toEqual(Object.keys(OTHER_SIZE).sort());
  });
});
