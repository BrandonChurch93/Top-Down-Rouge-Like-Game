// THE THREE KEYS OF A NEUTRAL PATCH'S HARMLESS FADE (the mapper's row O1883, moved to the marks' painter on
// Dec 6, 2026, 11:37 PM MT: "the snag's harmless fade is drawn, not ruled; you draw the three fade keys";
// the scene's part is his row O1898: the patch is listed on through the fade with `endAt` and `keptUntil`).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.543, the Briar Snag's Recovery: "0.30 s harmless fade; tips
// unhook, fold and become flat leaf scraps"; l.544, Frames to draw: "3 / 1 / 3 overlay keys"; l.55: "At
// cutoff, remove the damage mark and leave only a harmless cosmetic fade if the card needs one";
// GAME-PLAN-settings.md l.138: "Harmless cues are not grown".
// Written BEFORE the painter (red first): `FADE`, `fadeKeyOf` and `fadeByHand` did not stand when it was
// first run.
// WHAT IS HELD:
//  - the keys are as many as the card's third count of its Frames to draw, read from the data;
//  - which key a tick wears: none while the rules list the patch (no `keptUntil`), none before `endAt`,
//    none where the sink says no tick; then the keys in their order, each as many ticks as the others where
//    the card's Recovery divides, the last at the last tick the scene lists it;
//  - WIRED (the lead looked at the sheet of MARKS 105 and ruled on Dec 7, 2026, 2:33 AM MT: "lay it again
//    and wire it as ONE sha over the scenes c97c7aa1"; his order of Dec 5, 3:56 AM MT, "TO ME FIRST, each: I
//    look before one is wired into the game", is so kept): FADE.inGame is true, and the game's row lays on
//    every tick of the fade what the door by hand lays, part for part; before its end the live patch;
//  - a key is a step and no tween: two ticks of one key lay the same parts;
//  - every key is the cue's colours at full strength, reaches no further out than the live cue (whose
//    line lies along the rim; in place, the first key's outer side is the live line's), leaves the middle bare,
//    and each of its pieces lies under the live arc it came from; the keys before the last wear the cue's
//    two colours, THE LAST THE DARK ONE ALONE (the lead's second cure of 2:33 AM MT: "key 3 flat and dull,
//    no pale core, so the scraps do not read as small gems or pickups");
//  - the fade is told by shape: the paint of each key is less than the one before;
//  - THE PIECES SHRINK IN PLACE (his first cure: "the pieces shrink IN PLACE, each on the radius it stood
//    at, so the ring does not read as drawing in on the knight"): the middle of every piece of every key
//    stands on the radius the middle of the live cue's line stands on, and no key comes nearer the middle
//    of the snag than the live cue does;
//  - no piece of a key is a block (the lead's fault on the spark: "reads as dominoes"): each is at least
//    SLENDER times as long as it is broad;
//  - the last key is leaf scraps: lozenges (two triangles base to base) in the dark colour, no arc;
//  - a neutral mark that is no whole circle, or wears another form, is laid as it stood, by hand too;
//  - an item that says half of it never throws.
// No picture is read. The radius, the Recovery and the count of keys are the data's by name; the item's
// place, its ticks and the point's length are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { landRuleAttack, views } from '../../../src/data/index';
import type { LandRuleAttackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { SNAG_RULE, snagRadius } from '../../../src/sim/enemies/landrule';
import { cardOf } from '../../../src/sim/enemies/reads';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { CUE, FADE, NEUTRAL } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, fadeByHand, fadeKeyOf, warning } from '../../../src/world/marks/paint';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the item's place, the tick the rules end it, the grid's step
// in shares of the radius and the share of the radius the middle is asked bare within.
const POINT_L = 1 / 80;
const AT = { x: 1.7, y: -2.2 };
const END_AT = 500;
const GRID = 1 / 60;
const MIDDLE = 1 / 4;
/** How many times as long as broad a piece is at the least: the test's own. */
const SLENDER = 1.75;
/** How far a piece's middle may stand off the radius it stood at, in dark edges: the test's own. */
const IN_PLACE = 1 / 4;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;

// The card's, by the names the rules and the scene read them by.
const CARD = (views.landRuleAttacks.order as readonly string[]).find((c) => c.split(',')[0]!.trim() === SNAG_RULE) as LandRuleAttackCard;
const R = snagRadius();
const RECOVERY = ticksOf(landRuleAttack(CARD).numbers.recovery_s ?? Number.NaN);
/** The third count of the card's Frames to draw: the keys of its Recovery. */
const KEYS = Number(/^\s*\d+\s*\/\s*\d+\s*\/\s*(\d+)/.exec(cardOf(CARD).fields['Frames to draw']?.raw ?? '')?.[1]);

const n = paintNumbers();
const w = widths(n, POINT_L, false, 0);
/** The cue's line on the snag's rim, as the painter measures it (paint.ts, brokenMark). */
const WIDE = w.dark * CUE.widthInDarks;

/** The snag as the scene lists it in its strike, and (with `now`) in its fade (src/scenes/level/patch-fades.ts). */
const snag = (more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'live', mark: 'patch', shape: 'circle', ...AT, size: R, t: 1, liveAt: END_AT - RECOVERY * 4, endAt: END_AT, ...more });
const fading = (more: Partial<WorldItem> = {}): WorldItem => snag({ keptUntil: END_AT + RECOVERY, ...more });
const laid = (painter: typeof warning, it0: WorldItem, now: number): Part[] => {
  const rec = recorder(POINT_L, now);
  painter(it0, rec.sink);
  return rec.parts;
};
/** The first tick of a key, where the Recovery divides by the keys. */
const firstOf = (k: number): number => END_AT + (RECOVERY * k) / KEYS;

/** What a picture covers: how many places of the grid, how far the farthest and the nearest lie from the middle, and the bearings of all. */
function cover(parts: readonly Part[]): { places: number; far: number; near: number; bearings: number[] } {
  const on = reader(parts);
  const step = R * GRID;
  let places = 0;
  let far = 0;
  let near = Infinity;
  const bearings: number[] = [];
  for (let y = -R * 1.5; y <= R * 1.5; y += step) {
    for (let x = -R * 1.5; x <= R * 1.5; x += step) {
      if (on(AT.x + x, AT.y + y) === 0) continue;
      const d = Math.hypot(x, y);
      places++;
      far = Math.max(far, d);
      near = Math.min(near, d);
      bearings.push(Math.atan2(y, x));
    }
  }
  return { places, far, near, bearings };
}

/** How far from the snag's middle a part's own middle lies. */
const out = (p: Part): number => Math.hypot(p.x - AT.x, p.y - AT.y);
/**
 * The radii the middles of a picture's dark pieces stand on: of an arc's boxes each one's; of a lozenge (two
 * triangles base to base, laid one after the other) the place half way between the two.
 */
function middles(parts: readonly Part[]): number[] {
  const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
  if (dark.every((p) => p.shape === 'box')) return dark.map(out);
  const radii: number[] = [];
  for (let i = 0; i + 1 < dark.length; i += 2) radii.push(Math.hypot((dark[i]!.x + dark[i + 1]!.x) / 2 - AT.x, (dark[i]!.y + dark[i + 1]!.y) / 2 - AT.y));
  return radii;
}

/** Whether a bearing lies under one of the live cue's arcs (numbers.ts, CUE), with `slack` at each end. */
function underAnArc(a: number, slack: number): boolean {
  for (let i = 0; i < CUE.arcs; i++) {
    const from = CUE.firstDeg * RAD + (TURN * i) / CUE.arcs;
    let d = (a - from) % TURN;
    if (d < -Math.PI) d += TURN;
    if (d >= Math.PI) d -= TURN;
    if (d >= -slack && d <= CUE.arcDeg * RAD + slack) return true;
  }
  return false;
}

describe('the three keys of a neutral patch\'s harmless fade (O1883; ENEMIES-behaviours.md l.543, l.544)', () => {
  it('the data: the snag\'s card names a Recovery of whole ticks and its keys; the painter holds as many keys', () => {
    expect(CARD).toBeDefined();
    expect(Number.isInteger(RECOVERY) && RECOVERY > 0).toBe(true);
    expect(Number.isInteger(KEYS) && KEYS > 0).toBe(true);
    expect(FADE.keys.length).toBe(KEYS);
    // the test's ticks below divide, so that each key is as long as the others
    expect(RECOVERY % KEYS).toBe(0);
  });

  it('which key a tick wears: none while the rules list it, none before endAt, none with no tick; then the keys in order, each as long as the others, the last to the scene\'s last tick', () => {
    expect(fadeKeyOf(snag(), END_AT - 1)).toBe(-1);
    expect(fadeKeyOf(snag(), END_AT)).toBe(-1);
    expect(fadeKeyOf(fading(), END_AT - 1)).toBe(-1);
    expect(fadeKeyOf(fading(), undefined)).toBe(-1);
    for (let k = 0; k < KEYS; k++) {
      expect(fadeKeyOf(fading(), firstOf(k)), `the first tick of key ${k}`).toBe(k);
      expect(fadeKeyOf(fading(), firstOf(k + 1) - 1), `the last tick of key ${k}`).toBe(k);
    }
    // between two ticks (a picture between two steps of the rules) the key is the earlier tick's
    expect(fadeKeyOf(fading(), firstOf(1) - 1 / 2)).toBe(0);
    // a tick past the scene's last never asks a key that is not there
    expect(fadeKeyOf(fading(), END_AT + RECOVERY + 3)).toBe(KEYS - 1);
    // half an item: no end, or a last tick that is not after its end
    expect(fadeKeyOf(fading({ endAt: undefined }), END_AT)).toBe(-1);
    expect(fadeKeyOf(fading({ keptUntil: END_AT }), END_AT)).toBe(-1);
    expect(fadeKeyOf(fading({ keptUntil: Number.NaN }), END_AT)).toBe(-1);
  });

  it('WIRED (the lead, Dec 7, 2026, 2:33 AM MT): FADE.inGame is true and the game\'s row lays on every tick of the fade what the door by hand lays, part for part, and never the live patch; before its end, and with no last tick, the live patch', () => {
    expect(FADE.inGame).toBe(true);
    const live = laid(warning, snag(), END_AT - 1);
    expect(live.length).toBeGreaterThan(0);
    expect(laid(warning, fading(), END_AT - 1)).toEqual(live);
    expect(laid(warning, snag(), END_AT + 1)).toEqual(live);
    for (let t = END_AT; t < END_AT + RECOVERY; t++) {
      const got = laid(warning, fading(), t);
      expect(got.length, `tick ${t}`).toBeGreaterThan(0);
      expect(got, `tick ${t}`).toEqual(laid(fadeByHand, fading(), t));
      expect(got, `tick ${t}`).not.toEqual(live);
    }
  });

  it('by hand: before its end and with no last tick the patch is the live one; in its fade every key is another picture, and a key is a step (the same parts on its first and its last tick)', () => {
    const live = laid(warning, snag(), END_AT - 1);
    expect(laid(fadeByHand, snag(), END_AT - 1)).toEqual(live);
    expect(laid(fadeByHand, fading(), END_AT - 1)).toEqual(live);
    expect(laid(fadeByHand, snag(), END_AT + 1)).toEqual(live);
    const keys: Part[][] = [];
    for (let k = 0; k < KEYS; k++) {
      const first = laid(fadeByHand, fading(), firstOf(k));
      expect(first.length, `key ${k}`).toBeGreaterThan(0);
      expect(laid(fadeByHand, fading(), firstOf(k + 1) - 1), `key ${k}`).toEqual(first);
      expect(first, `key ${k} and the live patch`).not.toEqual(live);
      for (const other of keys) expect(first, `key ${k} and an earlier one`).not.toEqual(other);
      keys.push(first);
    }
  });

  it('every key: the cue\'s colours at full strength, no further out than the live cue, the middle bare, every piece under the live arc it came from; the keys before the last wear both colours, the last the dark one alone (the lead: "key 3 flat and dull, no pale core")', () => {
    const live = cover(laid(warning, snag(), END_AT - 1));
    for (let k = 0; k < KEYS; k++) {
      const parts = laid(fadeByHand, fading(), firstOf(k));
      expect(parts.some((p) => p.colour === NEUTRAL.outer), `key ${k}`).toBe(true);
      expect(parts.some((p) => p.colour === NEUTRAL.inner), `key ${k}: a pale core`).toBe(k < KEYS - 1);
      for (const p of parts) {
        expect([NEUTRAL.outer, NEUTRAL.inner], `key ${k}`).toContain(p.colour);
        expect(p.alpha, `key ${k}`).toBe(1);
      }
      const c = cover(parts);
      expect(c.places, `key ${k}`).toBeGreaterThan(0);
      expect(c.far, `key ${k}: no further out than the live cue`).toBeLessThanOrEqual(live.far);
      expect(c.near, `key ${k}: the middle bare`).toBeGreaterThan(R * MIDDLE);
      // the slack: a step of the grid, as an angle at the nearest place
      const slack = (R * GRID) / c.near;
      for (const a of c.bearings) expect(underAnArc(a, slack), `key ${k}: a place at ${Math.round(a / RAD)} degrees`).toBe(true);
    }
  });

  it('the fade is told by shape: each key is less paint than the one before', () => {
    let before = cover(laid(warning, snag(), END_AT - 1));
    // the live cue's line lies along the rim, its outer side on the footprint's
    expect(before.far).toBeGreaterThan(R - WIDE / 2);
    for (let k = 0; k < KEYS; k++) {
      const c = cover(laid(fadeByHand, fading(), firstOf(k)));
      expect(c.places, `key ${k}`).toBeLessThan(before.places);
      before = c;
    }
  });

  it('the pieces shrink IN PLACE (the lead, Dec 7, 2026, 2:33 AM MT: "each on the radius it stood at, so the ring does not read as drawing in on the knight"): the middle of every piece stands on the radius of the live line\'s middle, and no key comes nearer the snag\'s middle than the live cue', () => {
    const liveParts = laid(warning, snag(), END_AT - 1);
    const stood = middles(liveParts);
    expect(stood.length).toBeGreaterThan(0);
    const at = stood.reduce((sum, r) => sum + r, 0) / stood.length;
    // the live line's own middles stand on one radius
    for (const r of stood) expect(Math.abs(r - at)).toBeLessThanOrEqual(w.dark * IN_PLACE);
    const live = cover(liveParts);
    for (let k = 0; k < KEYS; k++) {
      const parts = laid(fadeByHand, fading(), firstOf(k));
      const radii = middles(parts);
      expect(radii.length, `key ${k}`).toBeGreaterThanOrEqual(CUE.arcs);
      for (const r of radii) expect(Math.abs(r - at), `key ${k}: a piece's middle at ${r.toFixed(4)} L, the live line's at ${at.toFixed(4)} L`).toBeLessThanOrEqual(w.dark * IN_PLACE);
      // a step of the grid is the slack of the reading
      expect(cover(parts).near, `key ${k}`).toBeGreaterThanOrEqual(live.near - R * GRID);
    }
  });

  it('the last key is leaf scraps: as many lozenges as the cue has arcs, each two triangles in the dark colour and none in the pale, and no arc; the keys before it are arcs', () => {
    for (let k = 0; k < KEYS - 1; k++) {
      const parts = laid(fadeByHand, fading(), firstOf(k));
      expect(parts.every((p) => p.shape === 'box'), `key ${k}`).toBe(true);
    }
    const last = laid(fadeByHand, fading(), firstOf(KEYS - 1));
    expect(last.every((p) => p.shape === 'tri')).toBe(true);
    expect(last.filter((p) => p.colour === NEUTRAL.outer).length).toBe(CUE.arcs * 2);
    expect(last.filter((p) => p.colour === NEUTRAL.inner).length).toBe(0);
  });

  it('no piece of a key is a block (the lead on the spark, Dec 6, 2026, 6:58 AM MT: "reads as dominoes"): an arc\'s dark piece is at least so many times as long as it is broad, and a leaf\'s', () => {
    for (let k = 0; k < KEYS; k++) {
      const dark = laid(fadeByHand, fading(), firstOf(k)).filter((p) => p.colour === NEUTRAL.outer);
      if (dark.every((p) => p.shape === 'box')) {
        // an arc is boxes end to end along it, each as broad as the line and as long as its outer side: the
        // length of one arc along its middle is its share of all, less the outer side's share
        const long = dark.reduce((sum, p) => { const r = Math.hypot(p.x - AT.x, p.y - AT.y); return sum + (p.sx * r) / (r + p.sy / 2); }, 0) / CUE.arcs;
        for (const p of dark) expect(long / p.sy, `key ${k}`).toBeGreaterThanOrEqual(SLENDER);
      } else {
        // a leaf is two triangles base to base: as long as the two heights less their lap, as broad as a base
        // where the two meet; the cover's far and near places say the same of the whole picture
        const c = cover(dark);
        const broad = c.far - c.near;
        const tips = dark.map((p) => ({ x: p.x + Math.cos(p.rot) * p.sx / 2, y: p.y + Math.sin(p.rot) * p.sx / 2 }));
        const long = Math.hypot(tips[0]!.x - tips[1]!.x, tips[0]!.y - tips[1]!.y);
        expect(long / broad, `key ${k}`).toBeGreaterThanOrEqual(SLENDER);
      }
    }
  });

  it('a neutral mark that is no whole circle, or wears a form of its own, is laid as it stood, by hand too', () => {
    const others: Partial<WorldItem>[] = [
      { shape: 'capsule', x2: AT.x + R * 4, y2: AT.y, size: R / 2 },
      { mark: 'spark' },
      { mark: 'aura' },
      { mark: 'spot' },
    ];
    for (const o of others) {
      const live = laid(warning, snag(o), END_AT - 1);
      expect(live.length, JSON.stringify(o)).toBeGreaterThan(0);
      for (let k = 0; k < KEYS; k++) expect(laid(fadeByHand, fading(o), firstOf(k)), `${JSON.stringify(o)} key ${k}`).toEqual(live);
    }
  });

  it('half an item never throws, by hand or in the game\'s row', () => {
    const halves: Partial<WorldItem>[] = [{ endAt: undefined }, { keptUntil: undefined }, { liveAt: undefined }, { size: 0 }, { size: Number.NaN }, { t: Number.NaN }, { keptUntil: -1 }, { mark: undefined }];
    for (const h of halves) {
      for (const now of [END_AT - 1, END_AT, END_AT + RECOVERY - 1, END_AT + RECOVERY]) {
        expect(() => laid(fadeByHand, fading(h), now), JSON.stringify(h)).not.toThrow();
        expect(() => laid(warning, fading(h), now), JSON.stringify(h)).not.toThrow();
      }
    }
  });
});
