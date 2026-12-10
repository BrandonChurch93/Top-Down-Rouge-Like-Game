// A hit's spark on a BIG body (the lead's ruling of Dec 5, 2026, 2:58 AM MT on the giants' painter's finding, "a
// pale blue dome round the giant's feet with a spark at its middle": "on a body of a big form (giant, lord, a
// lord's part) a guarded hit lays THE GLINT ALONE, no ring, at the body's mid height on the side the blow came
// from, its size kept; the hit's spark is lifted the same way; the ring stays on a regular body as painted and
// approved"). The scene's word (its T47): the spark's item says the struck body's `form` and, as `size2`, its
// radius in L. The numbers of the items are the test's own, none of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BIG_FORMS, GLINT, LOOK, PART, guardSpark, hitSpark, sparkAt } from '../../../src/world/effects/steel';
import { SMITE, SMITE_FRAME, smiteSpark } from '../../../src/world/effects/smite';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const on = (): EffectSettings => ({ blood: true, brightness: 1 });
/** The test's own: the radius the pieces were painted for, a big body's radius, a hit's place, a blow's way. */
const UNIT = 0.2;
const BIG_R = 0.9;
const AT = { x: 3, y: 4 };
const WAY = 0.5;
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'spark', id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: 0.2, size2: 0, angle: WAY, arc: 0, facing: 1, look: '', form: '', t: 0.1, value: 0, flags: 0, ...over } as WorldItem);
function lay(painter: ReturnType<typeof hitSpark>, it0: WorldItem): Laid[] {
  const laid: Laid[] = [];
  painter(it0, {
    now: 0,
    add: () => { throw new Error('a spark lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number) => { laid.push({ frame, x, y, sx, sy, alpha }); },
  } as unknown as WorldSink);
  return laid;
}
const short = (l: Laid[]): string[] => l.map((x) => x.frame.startsWith(`${PART}/`) ? x.frame.slice(PART.length + 1) : x.frame);
const BIG = [...BIG_FORMS];
/** Where the ruling puts it: the body's mid height, on the side the blow came from. */
const WANT = { x: AT.x - Math.cos(WAY) * BIG_R * LOOK.bigSide, y: AT.y - Math.sin(WAY) * BIG_R * LOOK.bigSide * LOOK.bigSideUp - BIG_R * LOOK.bigMid };

describe('where a spark stands', () => {
  it('names the big forms: a giant, a boss or lord, a part of one, and no other', () => {
    expect(BIG.sort()).toEqual(['boss', 'giant', 'part']);
  });
  it('is over the hit\'s place by the chest\'s lift on a body that is not big, or of which the item says nothing (the scene before its T47)', () => {
    const chest = { x: AT.x, y: AT.y - UNIT * LOOK.hitLift, big: false };
    expect(sparkAt(item({}), UNIT)).toEqual(chest);
    for (const form of ['regular', 'elite', 'namedElite', 'helper', 'event', 'child']) expect(sparkAt(item({ form, size2: BIG_R }), UNIT)).toEqual(chest);
    // a big form with no radius said: as a regular
    expect(sparkAt(item({ form: 'giant', size2: 0 }), UNIT)).toEqual(chest);
  });
  it('is at a big body\'s mid height on the side the blow came from (RED before the build: at the chest\'s lift of a regular, his feet)', () => {
    for (const form of BIG) {
      const at = sparkAt(item({ form, size2: BIG_R }), UNIT);
      expect(at.big).toBe(true);
      expect(at.x).toBeCloseTo(WANT.x, 12);
      expect(at.y).toBeCloseTo(WANT.y, 12);
    }
    // higher than a regular's chest, and on the knight's side of the body's middle line (the blow goes to +x here)
    expect(WANT.y).toBeLessThan(AT.y - UNIT * LOOK.hitLift);
    expect(WANT.x).toBeLessThan(AT.x);
    // inside his ground circle's breadth: on his flank, not beside him
    expect(Math.abs(WANT.x - AT.x)).toBeLessThan(BIG_R);
  });
  it('follows the blow\'s side round the body', () => {
    const from = (angle: number): { x: number; y: number } => sparkAt(item({ form: 'giant', size2: BIG_R, angle }), UNIT);
    expect(from(0).x).toBeLessThan(AT.x);
    expect(from(Math.PI).x).toBeGreaterThan(AT.x);
    expect(from(Math.PI / 2).y).toBeLessThan(from(-Math.PI / 2).y);
    expect(from(Number.NaN)).toEqual({ x: AT.x, y: AT.y - BIG_R * LOOK.bigMid, big: true });
  });
});

describe('the three sparks on a big body', () => {
  it('stays on his trunk whatever side the blow came from: the side step counts in full across and by a share up and down (RED before the cure: at his knee for a blow from the near side)', () => {
    // seen on the still of Dec 5, 2026 (upright phone, a blow from below him): the glint sat between his knees
    expect(LOOK.bigSideUp).toBeGreaterThan(0);
    expect(LOOK.bigSideUp).toBeLessThan(1);
    const low = AT.y - BIG_R * (LOOK.bigMid - LOOK.bigSide * LOOK.bigSideUp), high = AT.y - BIG_R * (LOOK.bigMid + LOOK.bigSide * LOOK.bigSideUp);
    for (let i = 0; i < 16; i++) {
      const way = (i / 16) * Math.PI * 2;
      const at = sparkAt({ ...item({ form: 'giant', size2: BIG_R }), angle: way }, UNIT);
      expect(at.y).toBeLessThanOrEqual(low + 1e-9);
      expect(at.y).toBeGreaterThanOrEqual(high - 1e-9);
      expect(at.x).toBeCloseTo(AT.x - Math.cos(way) * BIG_R * LOOK.bigSide, 12);
    }
    // never lower than half his mid height
    expect(low).toBeLessThanOrEqual(AT.y - BIG_R * LOOK.bigMid / 2);
  });
  it('a guarded hit lays the glint alone, no ring, at that place, its size kept (RED before the build: glint and ring at his feet)', () => {
    for (const t of [0, 0.1, 0.3, 0.6, 0.9]) {
      const small = lay(guardSpark(every, on, UNIT), item({ t }));
      const big = lay(guardSpark(every, on, UNIT), item({ t, form: 'giant', size2: BIG_R }));
      expect(short(big).filter((n) => n === 'guard-2')).toEqual([]);
      const glints = big.filter((l) => l.frame.endsWith(`/${GLINT}`)), was = small.filter((l) => l.frame.endsWith('/guard-1'));
      // one glint while the spark lives; a regular's is out where its ring takes over (PICK B3, the test below)
      expect(glints.length).toBe(1);
      for (let i = 0; i < was.length; i++) {
        expect(glints[i]!.x).toBeCloseTo(WANT.x, 12);
        expect(glints[i]!.y).toBeCloseTo(WANT.y, 12);
        expect([glints[i]!.sx, glints[i]!.sy]).toEqual([was[i]!.sx, was[i]!.sy]);
        // as strong as a regular's at the hit, and never fainter after it (PICK B3, the test below)
        expect(glints[i]!.alpha).toBeGreaterThanOrEqual(was[i]!.alpha);
        if (t === 0) expect(glints[i]!.alpha).toBe(was[i]!.alpha);
      }
    }
    // the glint is laid at all
    expect(short(lay(guardSpark(every, on, UNIT), item({ t: 0, form: 'boss', size2: BIG_R })))).toContain(GLINT);
  });
  it('the glint of a big body lasts the spark\'s whole life, since no ring takes its place (RED before the cure: gone at the share the ring takes over)', () => {
    // seen on the still of Dec 5, 2026 (a giant\'s tell at 300 percent): a third of its life in, the glint alone was all but gone
    const paint = guardSpark(every, on, UNIT);
    for (const t of [LOOK.fadeFrom, (LOOK.fadeFrom + 1) / 2]) {
      const big = lay(paint, item({ look: 'guard', form: 'giant', size2: BIG_R, t }));
      expect(short(big)).toEqual([GLINT]);
      expect(big[0]!.alpha).toBeGreaterThan(0);
      // on a regular the glint is out by then and the ring is what shows
      const regular = lay(paint, item({ look: 'guard', form: 'regular', size2: UNIT, t }));
      expect(regular.find((l) => l.frame.endsWith('guard-1'))?.alpha ?? 0).toBe(0);
      expect(short(regular)).toContain('guard-2');
    }
    // it fades all the way: fainter with every share, nothing at the end
    const at = (t: number): number => lay(paint, item({ look: 'guard', form: 'giant', size2: BIG_R, t }))[0]?.alpha ?? 0;
    expect(at(0)).toBe(1);
    expect(at(0.5)).toBeLessThan(at(0.25));
    expect(at(1)).toBe(0);
  });
  it('the glint of a big body is the CLEAN glint, the star without the small arcs and shards of the regular\'s piece (RED before the cut: guard-1, arcs and all)', () => {
    // the lead's ruling of Dec 5, 2026, 7:43 AM MT: "The clean glint as a new cut of the kept take, no take: YES"
    expect(GLINT).toBe('glint');
    for (const form of BIG) expect(short(lay(guardSpark(every, on, UNIT), item({ look: 'guard', form, size2: BIG_R, t: 0.2 })))).toEqual([GLINT]);
    // a regular keeps its own piece
    expect(short(lay(guardSpark(every, on, UNIT), item({ look: 'guard', form: 'regular', size2: UNIT, t: 0.2 })))).toContain('guard-1');
    // a pack that does not hold the clean glint yet (packed before this cut) shows the regular's piece, never nothing
    const old: FrameBook = (name) => (name.endsWith(`/${GLINT}`) ? undefined : every(name));
    expect(short(lay(guardSpark(old, on, UNIT), item({ look: 'guard', form: 'giant', size2: BIG_R, t: 0.2 })))).toEqual(['guard-1']);
  });
  it('under flashing off a guarded hit on a big body keeps its sign: the glint as paint, no light, at or under the reduced cap (RED before the cure: nothing at all)', () => {
    // O234, the lead's ruling of 4:33 AM MT: "They stay as debris, so a blow keeps its sign; the broken ring of a guarded
    // hit stands": a big body has no ring, so under off its glint is the sign
    const laid: { frame: string; alpha: number; add: boolean }[] = [];
    const sink = {
      now: 0, flashing: 'off',
      add: () => { throw new Error('a spark lays no stand-in shape'); },
      picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { laid.push({ frame, alpha, add: add === true }); },
    } as unknown as WorldSink;
    guardSpark(every, on, UNIT)(item({ look: 'guard', form: 'giant', size2: BIG_R, t: 0 }), sink);
    expect(laid.map((l) => l.frame)).toEqual([`${PART}/${GLINT}`]);
    expect(laid[0]!.add).toBe(false);
    expect(laid[0]!.alpha).toBeGreaterThan(0);
    expect(laid[0]!.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
    // a regular under off: no glint, the ring stands (as ruled)
    laid.length = 0;
    guardSpark(every, on, UNIT)(item({ look: 'guard', form: 'regular', size2: UNIT, t: 0.7 }), sink);
    expect(laid.map((l) => l.frame)).toEqual([`${PART}/guard-2`]);
  });
  it('the ring stays on a regular body, as painted and approved', () => {
    const names = short(lay(guardSpark(every, on, UNIT), item({ t: 0.6, form: 'regular', size2: 0.2 })));
    expect(names).toContain('guard-2');
  });
  it('a hit\'s spark is lifted the same way, its embers thrown from there, its pieces and sizes as on a regular', () => {
    for (const t of [0, 0.2, 0.7]) {
      const small = lay(hitSpark(every, on, UNIT), item({ t }));
      const big = lay(hitSpark(every, on, UNIT), item({ t, form: 'part', size2: BIG_R }));
      expect(short(big)).toEqual(short(small));
      expect(big.length).toBeGreaterThan(0);
      for (let i = 0; i < big.length; i++) {
        expect(big[i]!.x - small[i]!.x).toBeCloseTo(WANT.x - AT.x, 12);
        expect(big[i]!.y - small[i]!.y).toBeCloseTo(WANT.y - (AT.y - UNIT * LOOK.hitLift), 12);
        expect([big[i]!.sx, big[i]!.sy, big[i]!.alpha]).toEqual([small[i]!.sx, small[i]!.sy, small[i]!.alpha]);
      }
    }
  });
  it('and the spark of a hit that took the Smite bonus, in the plain spark\'s place there too', () => {
    const small = lay(smiteSpark(every, on, UNIT), item({ look: SMITE }));
    const big = lay(smiteSpark(every, on, UNIT), item({ look: SMITE, form: 'giant', size2: BIG_R }));
    expect(big.length).toBe(small.length);
    expect(big.length).toBeGreaterThan(0);
    for (let i = 0; i < big.length; i++) {
      expect(big[i]!.frame).toBe(SMITE_FRAME);
      expect(big[i]!.x).toBeCloseTo(WANT.x, 12);
      expect(big[i]!.y).toBeCloseTo(WANT.y, 12);
      expect([big[i]!.sx, big[i]!.sy, big[i]!.alpha]).toEqual([small[i]!.sx, small[i]!.sy, small[i]!.alpha]);
    }
  });
});
