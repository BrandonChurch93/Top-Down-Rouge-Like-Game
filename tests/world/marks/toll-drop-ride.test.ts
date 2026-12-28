// THE TOLL'S DROP IN A RIDE OF THE RULES: THE MARK SAYS ITS CARD, AND THE PAINTER LAYS NO FILL AND NO SECOND
// PALE LINE AT THE RIM (the keeper's row O2573, its second half; my own fault 10 of MARKS 206, PICK 102 and
// PICK 109 of MARKS 212).
// THE FAULT AS FOUND: B5 The Toll Returns, The Drowned Baron: between its two beats the rules put the mark
// back into its tell, past its own `liveAt` ("The drop between the two beats hurts nobody; the mark stands
// whole for the crest to come", src/sim/boss/lords/baron.ts). A row in its tell past `liveAt` is drawn with
// its growing fill FULL, and the fill's head lays a pale line some 0.1 L inside the rim's own pale line: a
// doubled line at the rim. With the card's word on the item the painter lays the drop as the card's own
// look (toll-signs.test.ts, "the drop between the two beats"): the wash and the two dotted stripes, no fill.
// WHAT WAS MISSING: the card on the item. It is the lords' builder's cure f5d088e9 ("a lord's mark that can
// hurt says its card", the keeper's row O2565; tests/sim/boss/lords/hazard-card.test.ts), under main now.
// toll-signs.test.ts asks the painter with items of the test's own hand. THIS FILE asks the three seams as
// one, on the rules' own fight: the Baron's ring, the scene's model ticked beside the rules, the game's
// painter on the scene's own item, at every tick of the drop.
// A HELD LAW, NOT A CURE: no painter is changed. Its last test shows the fault it guards against: the same
// item with its card taken away lays the fill.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Hazard } from '../../../src/sim/contract/index';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, TOLL_SIGNS, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { hazards, lordFixture, own, tick, toGate, warn } from '../../sim/boss/lords/helpers';
import type { LordFixture } from '../../sim/boss/lords/helpers';
import { recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The Drowned Baron's land (src/sim/boss/lords/baron.ts, BARON_LAND). */
const LAND = 3;
const CARD = TOLL_SIGNS.card;
/** The phase of the fight the card comes in (baron.ts, his order: III: B6, B3, B5). */
const PHASE = 3;
/** The test's own: the length of a point in L; the most ticks it waits (a limit of the test, no number of the game). */
const POINT_L = 1 / 96;
const TICKS_LIMIT = 200_000;

const n = paintNumbers();
const BRIGHT = n.palette.bright;
const DARK = n.edge;

interface Seen {
  /** The rules' tick. */
  at: number;
  /** The rules' hazard as it stands on the tick, copied. */
  rule: Hazard;
  /** The scene's items of that hazard on the ground, copied. */
  items: WorldItem[];
}

/** The fight from the warning to the end of the card's first strike; what stood at every tick of that strike. */
function ride(): Seen[] {
  const f: LordFixture = lordFixture({ land: LAND });
  const model = new SceneModel();
  const step = (): void => {
    tick(f);
    model.tick(f.state, []);
  };
  warn(f);
  model.tick(f.state, []);
  for (let i = 0; f.state.boss!.stage !== 'fight'; i++) {
    if (i > TICKS_LIMIT) throw new Error('the ring never locked');
    step();
  }
  // His order (baron.ts): the card comes in his third phase. Through each gate and its break, as the lords'
  // own helper `toPhase` goes, the scene's model ticked at every tick of it.
  for (let i = 0; own(f).phase < PHASE; i++) {
    if (i > TICKS_LIMIT) throw new Error(`phase ${PHASE} never came`);
    if (own(f).step !== 'break') toGate(f);
    step();
  }
  const seen: Seen[] = [];
  for (let i = 0; i < TICKS_LIMIT; i++) {
    const o = own(f);
    const inStrike = o.card === CARD && o.step === 'strike';
    if (!inStrike && seen.length > 0) break;
    if (inStrike) {
      const marks = hazards(f);
      if (marks.length === 1) {
        const rule = marks[0]!;
        const items = model.list(f.state, 0).filter((it) => it.id === rule.id && it.edges !== true && it.kind === 'hazard').map((it) => ({ ...it }) as WorldItem);
        seen.push({ at: f.state.clock.tick, rule: structuredClone(rule), items });
      }
    }
    step();
  }
  return seen;
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

/** What the game's painter lays of an item at a moment of the rules' clock, its wash left out. */
function laid(it: WorldItem, now: number): Part[] {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

/** What a row lays before the edge lines it shares with the same row without its card: the card's signs, and whatever else. */
function front(it: WorldItem, now: number): { dots: Part[]; line: Part[]; dark: Part[]; rest: Part[]; plainFront: Part[] } {
  const said = laid(it, now);
  const plain = laid({ ...it, card: undefined } as WorldItem, now);
  let edges = 0;
  while (edges < said.length && edges < plain.length && key(said[said.length - 1 - edges]!) === key(plain[plain.length - 1 - edges]!)) edges++;
  const mine = said.slice(0, said.length - edges);
  return {
    dots: mine.filter((p) => p.colour === BRIGHT && p.shape === 'disc'),
    line: mine.filter((p) => p.colour === BRIGHT && p.shape !== 'disc'),
    dark: mine.filter((p) => p.colour === DARK),
    rest: mine.filter((p) => p.colour !== DARK && p.colour !== BRIGHT),
    plainFront: plain.slice(0, plain.length - edges),
  };
}

describe('B5 The Toll Returns in a ride of the rules: the drop between its two beats', () => {
  const seen = ride();
  /** The drop: in the card's strike the rules' mark stands in its tell again, at or past its own liveAt. */
  const drop = seen.filter((s) => s.rule.phase === 'tell' && s.at >= s.rule.liveAt);

  it('points back toward the seal before the second crest without crossing the dry escape', () => {
    function preview(s: typeof drop[number], quiet = false) {
      const row = s.items[0]!;
      const { dots } = front(quiet ? { ...row, flags: row.flags | REDUCE_MOTION_BIT } : row, s.at);
      const radii = dots.map(p => Math.hypot(p.x - row.x, p.y - row.y));
      expect(Math.max(...radii)).toBeGreaterThan(row.size - TOLL_SIGNS.rowGapL);
      // The stationary rows extend into the painted outset. Check the
      // moving tips themselves against the narrower, unpadded sector.
      const tips = dots.filter((_, i) => radii[i]! < Math.max(...radii) - 1.5*TOLL_SIGNS.rowGapL);
      expect(tips.length).toBeGreaterThan(0);
      for (const p of tips) {
        const a = Math.atan2(p.y - row.y, p.x - row.x) - row.angle;
        const half = Math.asin(p.sx / Math.hypot(p.x - row.x, p.y - row.y));
        expect(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) + half).toBeLessThan(row.arc);
      }
      return Math.min(...radii);
    }
    const radii = drop.map(s => preview(s));
    for (let i = 1; i < radii.length; i++) expect(radii[i]).toBeLessThan(radii[i - 1]!);
    expect(radii.at(-1)!).toBeLessThan(radii[0]! / 2);
    expect(preview(drop[0]!, true)).toEqual(preview(drop[1]!, true));
    expect(preview(drop.at(-1)!, true)).toBeLessThan(preview(drop[0]!, true));
  });

  it('a guard against a green for nothing: the card comes, its strike has ticks that hurt and, between them, ticks of the drop', () => {
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.some((s) => s.rule.phase === 'live')).toBe(true);
    expect(drop.length).toBeGreaterThan(1);
    const first = seen.findIndex((s) => s.rule.phase === 'tell');
    const last = seen.length - 1 - [...seen].reverse().findIndex((s) => s.rule.phase === 'tell');
    // Ticks that hurt stand before the drop and after it.
    expect(first).toBeGreaterThan(0);
    expect(last).toBeLessThan(seen.length - 1);
  });

  it('at every tick of the drop the scene lists one mark on the ground, in its tell, and it says the card', () => {
    for (const s of drop) {
      expect(s.items, `tick ${s.at}`).toHaveLength(1);
      const it = s.items[0]!;
      expect(it.form, `tick ${s.at}`).toBe('tell');
      expect(it.card, `tick ${s.at}`).toBe(CARD);
    }
  });

  it('at every tick of the drop the painter lays the card\'s dotted stripes in their dark, and before the edge lines no fill and no pale line', () => {
    for (const s of drop) {
      const got = front(s.items[0]!, s.at);
      expect(got.dots.length, `tick ${s.at}: the dots`).toBeGreaterThan(0);
      expect(got.dark.length, `tick ${s.at}: their dark`).toBeGreaterThan(0);
      expect(got.rest.length, `tick ${s.at}: a fill in the drop`).toBe(0);
      expect(got.line.length, `tick ${s.at}: a pale line beside the rim's`).toBe(0);
    }
  });

  it('the fault this guards against: the same item with its card taken away lays a fill before its edge lines at every tick of the drop', () => {
    for (const s of drop) {
      const got = front(s.items[0]!, s.at);
      // The same two counts the test above holds at 0, on the row without its card: the fill and its pale head.
      const fill = got.plainFront.filter((p) => p.colour !== DARK && (p.colour !== BRIGHT || p.shape !== 'disc'));
      expect(fill.length, `tick ${s.at}`).toBeGreaterThan(0);
    }
  });
});
