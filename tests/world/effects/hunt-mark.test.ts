// THE WILD HUNT'S MARK (game-plan/BALANCE-weapons.md l.1122: "A falcon dive marks its target for 4.0 s"; the
// lead's fx26 and fx28 of Dec 9, 2026: step two on the weapons builder's word, "the ring broken into four arcs
// ... its edge stays weaker than the edge of a danger mark on the same floor"; his fx29: "The cap 0.35 of the
// plan STANDS; 0.55 is not taken", the fade over its last half second my pick).
// THE RULES' WORD (the weapons builder's mail of Dec 9, 2026, 9:03 PM MT; his 14e03ea5, src/sim/weapons/
// shape_hits.ts, MARK; on no main yet): for every body a slot holds marked, one circle of the_wild_hunt whose
// `what` is 'mark': x, y the body's place of that tick, r its hurtRadius, `from` the tick the mark was laid,
// `until` the last tick it stands, phase `live`, no flight. A mark laid again is a NEW circle under a new id; the
// old one is listed no more from that tick, before its own `until`.
// THE ITEM as the scene lays a shape of the rules (src/scenes/level/model.ts, shapeInto): size = r, state the
// phase, stateSince = from, until; `endAt` once the rules let it go and the scene keeps it.
// What the line must hold: a circle that says the word is the MARK's and never the Falcons' dive (on a tree with
// the word and without this, the dive's strike was laid on every marked foe for the mark's whole time: MEASURED
// on ae0f4a66, 4 parts a step at every step asked of the 240 ticks).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { dangerPalette, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { weaponLines } from '../../../src/world/effects/index';
import { FALCON_CUT } from '../../../src/world/effects/falcons';
import { HUNT_LOOK, HUNT_MARK, MARK, huntMark } from '../../../src/world/effects/hunt';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number };
type Laid = { parts: Part[]; pics: string[] };
function sink(now: number | undefined, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { parts: [], pics: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
      picture: (frame) => { laid.pics.push(frame); },
      ...over,
    } as WorldSink,
  };
}
// a book that holds every frame: the Falcons' dive lays its pictures where it is handed a circle
const book: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const CAP = settingNumber('weapon_ground_alpha_max');
const LIFE = ticksOf(settingNumber('f_wildhunt_mark_s'));
const FROM = 1000, UNTIL = FROM + LIFE - 1;
const AT = { x: 7, y: -3 };
// a body's radius of the test's own, in L: no number of the game (the painter takes the item's size, whatever it is)
const BODY = 0.4;
const mark = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'shape', id: 31, x: AT.x, y: AT.y, x2: AT.x, y2: AT.y, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1, look: HUNT_LOOK, form: 'fusion', t: 0,
  value: 0, shape: 'circle', state: 'live', stateSince: FROM, until: UNTIL, what: HUNT_MARK, ...over } as WorldItem);
const line = () => {
  const l = weaponLines(book).find((x) => x.look === HUNT_LOOK);
  if (!l) throw new Error('no line for the Wild Hunt');
  return l.painter;
};
const lay = (it: WorldItem, now: number | undefined = FROM + 10, over: Partial<WorldSink> = {}): Laid => { const s = sink(now, over); line()(it, s.sink); return s.laid; };
// a danger mark's dark edge where the sink names no point and no pixel: the data's own width (danger_mark_palette, by the marks' numbers)
const DARK = widths(paintNumbers(undefined, undefined), undefined, false, undefined).dark;
const WIDE = DARK * MARK.wideInDarks, CORE = DARK * MARK.coreInDarks;
const TURN = Math.PI * 2;
const strongest = (l: Laid): number => Math.max(0, ...l.parts.map((p) => p.alpha));
// the game's three danger palettes, by their words (game-plan/GAME-PLAN-settings.md l.43; the table's rows l.197 to l.199), as hunt.test.ts l.96 names them (row O4097)
const PALETTES = ['default', 'red_green', 'blue_yellow'];

describe('the Wild Hunt\'s mark: a ring of four arcs at the marked foe\'s feet, on the rules\' word', () => {
  it('the word is the rules\' own', () => {
    expect(HUNT_MARK).toBe('mark');
  });

  it('a circle that says the word is NOT the Falcons\' dive: no picture of a pack is laid for it at any tick of its life, and shapes of the scene alone', () => {
    for (let k = 0; k < LIFE; k += 7) {
      const l = lay(mark(), FROM + k);
      expect(l.pics, String(k)).toEqual([]);
      expect(l.parts.length, String(k)).toBeGreaterThan(0);
      for (const p of l.parts) expect(p.shape).toBe('sector');
    }
  });

  it('a circle that says no word is the dive as it was, and one that says a word the look does not know lays nothing', () => {
    const dive = lay(mark({ what: undefined, stateSince: FROM, until: FROM + 20 } as Partial<WorldItem>), FROM + 3);
    expect(dive.pics.length).toBeGreaterThan(0);
    const other = lay(mark({ what: 'bolt' } as Partial<WorldItem>));
    expect(other.pics).toEqual([]);
    expect(other.parts).toEqual([]);
  });

  it('MARK.arcs arcs, each MARK.halfRad to either side of its middle, the middles on the four straight ways and the gaps on the diagonals: no closed outline (LR290, LR328)', () => {
    expect(MARK.arcs).toBe(4);
    const l = lay(mark());
    const turns = [...new Set(l.parts.map((p) => Math.round(((p.rot % TURN) + TURN) % TURN * 1e6) / 1e6))].sort((a, b) => a - b);
    expect(turns.length).toBe(MARK.arcs);
    turns.forEach((r, i) => expect(r).toBeCloseTo((i * TURN) / MARK.arcs, 5));
    for (const p of l.parts) expect(p.p0).toBe(MARK.halfRad);
    // open between two arcs: more than a third of each quarter is left bare
    expect(2 * MARK.halfRad).toBeLessThan((TURN / MARK.arcs) * (2 / 3));
    for (const p of l.parts) { expect(p.x).toBe(AT.x); expect(p.y).toBe(AT.y); expect(p.sx).toBe(p.sy); }
  });

  it('the line\'s middle stands MARK.over of the body\'s own radius from his place: just outside his feet, whatever his size', () => {
    for (const r of [0.25, BODY, 1.3]) {
      const l = lay(mark({ size: r }));
      const outer = Math.max(...l.parts.map((p) => p.sx)), inner = Math.min(...l.parts.map((p) => p.sx * p.p1));
      expect((outer + inner) / 2, String(r)).toBeCloseTo(r * MARK.over, 9);
      expect(inner, String(r)).toBeGreaterThan(r);
    }
    expect(MARK.over).toBeGreaterThan(1);
  });

  it('the line is measured in a danger mark\'s own dark edge (the marks\' numbers, by the sink\'s point as theirs), a little wider than one such edge and so far thinner than a danger mark\'s rim: a dark edge of the falcon\'s own violet each side of a pale core, side by side and never one over the other', () => {
    const l = lay(mark());
    const r = BODY * MARK.over;
    const bands = [...new Map(l.parts.map((p) => [`${p.sx.toFixed(9)}`, { outer: p.sx, inner: p.sx * p.p1, colour: p.colour }])).values()].sort((a, b) => b.outer - a.outer);
    expect(bands.length).toBe(3);
    expect(bands[0]!.outer).toBeCloseTo(r + WIDE / 2, 9);
    expect(bands[2]!.inner).toBeCloseTo(r - WIDE / 2, 9);
    // side by side: each band ends where the next begins
    expect(bands[0]!.inner).toBeCloseTo(bands[1]!.outer, 9);
    expect(bands[1]!.inner).toBeCloseTo(bands[2]!.outer, 9);
    expect(bands[1]!.outer - bands[1]!.inner).toBeCloseTo(CORE, 9);
    expect(bands[0]!.outer - bands[0]!.inner).toBeCloseTo((WIDE - CORE) / 2, 9);
    expect(bands[2]!.outer - bands[2]!.inner).toBeCloseTo((WIDE - CORE) / 2, 9);
    expect(bands.map((b) => b.colour)).toEqual([FALCON_CUT.violet, MARK.pale, FALCON_CUT.violet]);
    expect(l.parts.length).toBe(3 * MARK.arcs);
    // at the data's own widths these are the widths of the sheet the lead looked at (Dec 9, 2026; the dev page's stand-in, in L)
    expect(WIDE).toBeCloseTo(0.075, 9);
    expect(CORE).toBeCloseTo(0.035, 9);
    // the whole line is under two dark edges of a danger mark (a mark's rim is a dark edge and a pale one beside its fill)
    expect(MARK.wideInDarks).toBeLessThan(2);
    expect(MARK.coreInDarks).toBeLessThan(MARK.wideInDarks);
    // where a screen is small the line holds the marks' own floor in points: wider in L, the same share
    const small = lay(mark(), FROM + 10, { pointL: DARK } as Partial<WorldSink>);
    const dark = widths(paintNumbers(undefined, undefined), DARK, false, undefined).dark;
    expect(dark).toBeGreaterThan(DARK);
    expect(Math.max(...small.parts.map((p) => p.sx)) - Math.min(...small.parts.map((p) => p.sx * p.p1))).toBeCloseTo(dark * MARK.wideInDarks, 9);
  });

  it('THE CAP (BALANCE-weapons.md l.1211, weapon_ground_alpha_max by name; the lead\'s fx29: "The cap 0.35 of the plan STANDS"): every part is laid at the cap while the mark is whole, and none ever over it', () => {
    for (const p of lay(mark(), FROM).parts) expect(p.alpha).toBe(CAP);
    for (let k = 0; k < LIFE; k++) expect(strongest(lay(mark(), FROM + k)), String(k)).toBeLessThanOrEqual(CAP);
  });

  it('it does not pop at its end: whole until the last MARK.fadeLast of its own life, then weaker at every tick, still seen on its last tick and gone after it', () => {
    const fade = Math.round(LIFE * MARK.fadeLast);
    // the half second of the pick, by the mark's own time of the data
    expect(fade).toBe(ticksOf(settingNumber('f_wildhunt_mark_s') * MARK.fadeLast));
    for (let k = 0; k <= LIFE - fade; k += 5) expect(strongest(lay(mark(), FROM + k)), String(k)).toBe(CAP);
    let before = CAP;
    for (let k = LIFE - fade + 1; k < LIFE; k++) {
      const s = strongest(lay(mark(), FROM + k));
      expect(s, String(k)).toBeLessThan(before);
      before = s;
    }
    expect(before).toBeGreaterThan(0);
    expect(lay(mark(), UNTIL + 1).parts).toEqual([]);
    expect(lay(mark(), UNTIL + 30).parts).toEqual([]);
  });

  it('between two ticks it does not pop either: the scene\'s sink says the tick AND the share of the step past it (view.ts: clock.tick + shareOf), and on the mark\'s last tick it is still seen at every share short of the whole step, weaker as the share grows, and gone when that step is over', () => {
    // found on the fade's own stills (Dec 9, 2026, 10:35 PM MT, this clause's own commit): the dev page draws a tick at the END of its step (share 1), and the mark laid with one tick left was not on the still at all
    let before = strongest(lay(mark(), UNTIL));
    expect(before).toBeGreaterThan(0);
    for (const share of [0.25, 0.5, 0.75, 0.99]) {
      const s = strongest(lay(mark(), UNTIL + share));
      expect(s, String(share)).toBeGreaterThan(0);
      expect(s, String(share)).toBeLessThan(before);
      before = s;
    }
    expect(lay(mark(), UNTIL + 1).parts).toEqual([]);
    // and inside the whole stretch a share changes nothing
    expect(strongest(lay(mark(), FROM + 10.5))).toBe(CAP);
  });

  it('a mark the rules let go lays nothing, kept by the scene or not: laid again, the new circle stands at the same body on that very tick, and two would pass the cap; a dead foe keeps no ring', () => {
    expect(lay(mark({ endAt: FROM + 50 } as Partial<WorldItem>), FROM + 50).parts).toEqual([]);
    expect(lay(mark({ endAt: FROM + 50, keptUntil: FROM + 80 } as Partial<WorldItem>), FROM + 60).parts).toEqual([]);
    // the new one is whole from its first tick: no fade in
    const again = lay(mark({ id: 32, stateSince: FROM + 50, until: FROM + 50 + LIFE - 1 }), FROM + 50);
    for (const p of again.parts) expect(p.alpha).toBe(CAP);
  });

  it('it is laid in the phase live alone', () => {
    for (const state of ['tell', 'reach', 'spent']) expect(lay(mark({ state } as Partial<WorldItem>)).parts, state).toEqual([]);
  });

  it('where its ticks cannot be told it stands whole and fades by nothing; with no size it lays nothing', () => {
    for (const over of [{ until: undefined }, { stateSince: undefined }] as Partial<WorldItem>[]) for (const p of lay(mark(over), UNTIL - 2).parts) expect(p.alpha).toBe(CAP);
    // and it IS laid there (row O4097): the loop above rides on nothing where no part is laid
    for (const over of [{ until: undefined }, { stateSince: undefined }] as Partial<WorldItem>[]) expect(lay(mark(over), UNTIL - 2).parts.length).toBeGreaterThan(0);
    for (const p of lay(mark(), undefined).parts) expect(p.alpha).toBe(CAP);
    // WITH NO TICK AT ALL (row O4097): the line above hands `lay` no tick and so takes its default (FROM + 10); here the sink itself says none, at an item whose told tick would stand in its fade
    const none = lay(mark(), UNTIL - 2, { now: undefined } as unknown as Partial<WorldSink>);
    expect(none.parts.length).toBeGreaterThan(0);
    for (const p of none.parts) expect(p.alpha).toBe(CAP);
    for (const size of [0, -1, Number.NaN]) expect(lay(mark({ size })).parts, String(size)).toEqual([]);
  });

  it('it is paint alone: nothing added as light, so the Flashing setting changes nothing of it; the player\'s brightness dims it and none of it shows at none', () => {
    const whole = lay(mark());
    for (const word of ['on', 'reduced', 'off']) expect(lay(mark(), FROM + 10, { flashing: word } as Partial<WorldSink>), word).toEqual(whole);
    const at = (brightness: number): Part[] => { const s = sink(FROM + 10); huntMark(() => ({ blood: true, brightness }), CAP)(mark(), s.sink); return s.laid.parts; };
    expect(at(1)).toEqual(whole.parts);
    // every part is still laid at half (row O4097): the line below rides on nothing where none is
    expect(at(0.5).length).toBe(whole.parts.length);
    at(0.5).forEach((p, i) => expect(p.alpha).toBeCloseTo(whole.parts[i]!.alpha / 2, 9));
    expect(at(0)).toEqual([]);
  });

  it('no colour set recolours it (the lead, Dec 9, 2026, 7:56 AM MT: "no weapon is recoloured by a colour set"): the same two colours under every mark palette the sink can say', () => {
    const own = lay(mark()).parts.map((p) => p.colour);
    for (const markPalette of PALETTES) expect(lay(mark(), FROM + 10, { markPalette } as unknown as Partial<WorldSink>).parts.map((p) => p.colour), markPalette).toEqual(own);
    expect(FALCON_CUT.violet).not.toBe(MARK.pale);
  });

  it('NOT THE DANGER COLOUR (game-plan/BALANCE-weapons.md l.1212, weapon_mark_colour_rule: no weapon effect uses the enemy danger mark colour or its dark outer border): under each of the three palettes no part of it is in a colour of any of the three', () => {
    // the palettes by the marks' own reader, as hunt.test.ts l.303 reads them (row O4097)
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const markPalette of PALETTES) for (const p of lay(mark(), FROM + 10, { markPalette } as unknown as Partial<WorldSink>).parts) expect(danger, markPalette).not.toContain(p.colour);
  });

  it('it stands still and reads the tick of the rules alone: the same item at the same tick lays the same twice, and the foe\'s place alone moves it', () => {
    expect(lay(mark(), FROM + 40)).toEqual(lay(mark(), FROM + 40));
    const moved = lay(mark({ x: AT.x + 2, y: AT.y - 1 }), FROM + 40);
    lay(mark(), FROM + 40).parts.forEach((p, i) => { const q = moved.parts[i]!; expect(q.x - p.x).toBeCloseTo(2, 9); expect(q.y - p.y).toBeCloseTo(-1, 9); expect(q.rot).toBe(p.rot); expect(q.sx).toBe(p.sx); });
    // no turn with time
    expect(lay(mark(), FROM + 41).parts.map((p) => p.rot)).toEqual(lay(mark(), FROM + 40).parts.map((p) => p.rot));
  });

  it('the look is on the list the scene holds down inside a danger mark (l.1208: "all six fusions"): the mark is never dimmed for it, the ring is', () => {
    expect(DIM_IN_MARK).toContain(HUNT_LOOK);
  });
});
