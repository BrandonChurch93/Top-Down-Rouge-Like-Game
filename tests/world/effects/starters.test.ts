// The other three starters: each piece is laid on the shape its item carries, sized by the item over the
// setting its part.json names, and is a function of the item alone.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { ARROW_PART_SETTING, FLAIL, FLAIL_PART, FLAIL_PART_SETTING, LANCE, LANCE_PART, LANCE_PART_SETTING, LONGBOW_PART, SUNDER, SUNDER_PART, SUNDER_PART_SETTING, arrowFlight, flailBall, lanceThrust, sunderBurst } from '../../../src/world/effects/starters';
import { sunderLifeTicks } from '../../../src/world/effects/index';
import lancePart from '../../../assets-src/fx-lance/part.json';
import flailPart from '../../../assets-src/fx-flail/part.json';
import longbowPart from '../../../assets-src/fx-longbow/part.json';
import sunderPart from '../../../assets-src/fx-sunder/part.json';
import sunderPieces from '../../../assets-src/fx-sunder/pieces/index.json';
import flailPieces from '../../../assets-src/fx-flail/pieces/index.json';
import arrowPieces from '../../../assets-src/fx-longbow/pieces/index.json';
import { FLARE } from '../../../src/world/effects/flare';
import { raised, wholeLight } from './flare-pairs';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax: number; ay: number; add: boolean };
function run(painter: (item: WorldItem, sink: WorldSink) => void, item: WorldItem): Laid[] {
  const laid: Laid[] = [];
  painter(item, {
    now: 0,
    add: () => { throw new Error('a weapon piece lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
  });
  return laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'trace', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
// a book in the pack's manner: sizes in L for the part's setting; the lance's pieces end on their anchor
const LANE = settingNumber('w_lance_lane_width_L');
// the burst's canvas is three of its rim's radii across in this book (the pack's is its own)
const BURST = settingNumber('w_lance_burst_radius_L_evolved');
const book: FrameBook = (name) => {
  if (name === `${LANCE_PART}/thrust-tip`) return { wL: LANE * 1.5, hL: LANE, ax: 1, ay: 0.5 };
  if (name === `${LANCE_PART}/thrust-body` || name === `${LANCE_PART}/after`) return { wL: LANE * 5, hL: LANE * 0.9, ax: 1, ay: 0.5 };
  if (name === `${FLAIL_PART}/ball`) return { wL: 0.8, hL: 0.8, ax: 0.5, ay: 0.5 };
  if (name === `${FLAIL_PART}/chain`) return { wL: 0.9, hL: 0.14, ax: 0.5, ay: 0.5 };
  if (name === `${SUNDER_PART}/burst`) return { wL: BURST * 3, hL: BURST * 3, ax: 0.5, ay: 0.5 };
  if (name === `${LONGBOW_PART}/arrow`) return { wL: 0.96, hL: 0.15, ax: 0.89, ay: 0.5 };
  return null;
};

describe('the parts name the settings the code reads', () => {
  it('each part.json sizes its pieces by the setting its painter is given, in the pack common', () => {
    expect(lancePart.size.setting).toBe(LANCE_PART_SETTING);
    expect(flailPart.size.setting).toBe(FLAIL_PART_SETTING);
    expect(longbowPart.size.setting).toBe(ARROW_PART_SETTING);
    for (const p of [lancePart, flailPart, longbowPart]) { expect(p.pack).toBe('common'); expect(p.alpha).toBe('asis'); expect(p.anchor).toEqual([512, 512]); }
    expect([lancePart.part, flailPart.part, longbowPart.part]).toEqual([LANCE_PART, FLAIL_PART, LONGBOW_PART]);
  });
  it("the ball's size lies between its iron round and its spikes' points; the arrow's head root is the anchor", () => {
    expect(flailPart.size.px).toBeGreaterThan(flailPieces.ballRoundPx);
    expect(flailPart.size.px).toBeLessThan(flailPieces.ballReachPx);
    expect(arrowPieces.headRootPx).toBeGreaterThan(arrowPieces.arrowPx / 2);
    expect(arrowPieces.headRootPx + arrowPieces.headPx).toBe(arrowPieces.arrowPx);
  });
});

describe("the Knight's Lance's thrust", () => {
  const half = LANE / 2;
  const jab = settingNumbers('w_lance_jab_length_L')[0]!;
  const paint = lanceThrust(book, bright, LANE);
  const thrust = (over: Partial<WorldItem>, p = paint): Laid[] => run(p, item({ x: 3, y: 4, x2: 3 + jab, y2: 4, size: half, ...over }));
  const tips = (l: Laid[]): Laid[] => l.filter((p) => p.frame.endsWith('thrust-tip'));
  const bodies = (l: Laid[]): Laid[] => l.filter((p) => p.frame.endsWith('thrust-body'));
  const afters = (l: Laid[]): Laid[] => l.filter((p) => p.frame.endsWith('/after'));
  it('lays nothing without a lane, a width or its frames', () => {
    expect(thrust({ x2: 3 })).toEqual([]);
    expect(thrust({ size: 0 })).toEqual([]);
    expect(run(lanceThrust(() => null, bright, LANE), item({ x: 0, y: 0, x2: jab, y2: 0, size: half }))).toEqual([]);
  });
  it("once out, the point's foremost paint lies on the foremost point of the capsule, and the streak begins where the point ends", () => {
    const l = thrust({ t: LANCE.outBy });
    const tip = tips(l)[0]!;
    expect(tip.x).toBeCloseTo(3 + jab + half * LANCE.cap, 12);
    expect(tip.y).toBeCloseTo(4, 12);
    expect(tip.rot).toBeCloseTo(0, 12);
    const body = bodies(l)[0]!;
    expect(body.x).toBeCloseTo(tip.x - tip.sx, 12);
    // the streak reaches back to the lane's near end: stretched to what is left of the lane, its height untouched
    expect(body.x - body.sx).toBeCloseTo(3, 12);
    expect(body.sy).toBeCloseTo(LANE * 0.9, 12);
    expect(tip.sy).toBeCloseTo(LANE, 12);
  });
  it('never reaches past the capsule, at any moment, and goes out and stays out', () => {
    let before = 0;
    for (let i = 0; i <= 20; i++) {
      const tip = tips(thrust({ t: i / 20 }))[0]!;
      expect(tip.x).toBeLessThanOrEqual(3 + jab + half + 1e-9);
      expect(tip.x).toBeGreaterThanOrEqual(before - 1e-9);
      before = tip.x;
    }
    expect(tips(thrust({ t: 0 }))[0]!.x).toBeCloseTo(3 + (jab + half) * LANCE.from, 12);
  });
  it('is laid twice in one place, as paint and then as light, and is never dark while it lives', () => {
    for (const t of [0, 0.3, 0.6, 1]) {
      const l = tips(thrust({ t }));
      expect(l.map((p) => p.add)).toEqual([false, true]);
      // the light at its share with Flashing on, the paint raised by what the light gave up (flare.ts, FLARE)
      const whole = wholeLight(l[1]!.alpha);
      expect(l[0]!.alpha).toBeCloseTo(raised((whole / LANCE.glow) * LANCE.body, whole), 12);
      expect(l[0]!.alpha).toBeGreaterThan(0);
    }
    expect(tips(thrust({ t: 1 }))[0]!.alpha).toBeCloseTo(raised(LANCE.fadeTo * LANCE.body, LANCE.fadeTo * LANCE.glow), 12);
  });
  it('shows its afterimage only late, under the thrust, growing to the end', () => {
    expect(afters(thrust({ t: LANCE.fadeFrom }))).toEqual([]);
    const late = thrust({ t: 1 });
    expect(late[0]!.frame.endsWith('/after')).toBe(true);
    expect(afters(late)[0]!.alpha).toBeCloseTo(raised(LANCE.after * LANCE.body, LANCE.after * LANCE.glow), 12);
    expect(afters(thrust({ t: 0.8 }))[0]!.alpha).toBeLessThan(afters(late)[0]!.alpha);
  });
  it('turns with the lane: facing left it is the mirror about the knight; any way, it lies along the lane', () => {
    const right = thrust({ t: 0.4 }), left = thrust({ t: 0.4, x2: 3 - jab });
    expect(left.length).toBe(right.length);
    left.forEach((p, i) => { expect(p.x - 3).toBeCloseTo(-(right[i]!.x - 3), 12); expect(Math.abs(p.rot)).toBeCloseTo(Math.PI, 12); });
    const down = tips(thrust({ t: 0.4, x2: 3, y2: 4 + jab }))[0]!;
    expect(down.x).toBeCloseTo(3, 12);
    expect(down.rot).toBeCloseTo(Math.PI / 2, 12);
  });
  it('scales across with the lane the item carries, and dims with the brightness', () => {
    const wide = tips(thrust({ t: 0.4, size: half * 2 }))[0]!;
    expect(wide.sy).toBeCloseTo(LANE * 2, 12);
    const a = tips(thrust({ t: 0.4 }))[0]!, b = tips(thrust({ t: 0.4 }, lanceThrust(book, dim, LANE)))[0]!;
    expect(b.alpha).toBeCloseTo(a.alpha / 2, 12);
  });
  it('is a function of its item alone', () => {
    expect(thrust({ t: 0.37 })).toEqual(thrust({ t: 0.37 }));
  });
});

describe("the Spiked Flail's ball", () => {
  const r = settingNumber('w_flail_ball_radius_L');
  const chain = settingNumbers('w_flail_chain_L')[0]!;
  const paint = flailBall(book, bright, r);
  const at = (turn: number, p = paint, size = r): Laid[] => run(p, item({ x: 2 + Math.cos(turn) * chain, y: 1 + Math.sin(turn) * chain, x2: 2, y2: 1, size }));
  const balls = (l: Laid[]): Laid[] => l.filter((p) => p.frame.endsWith('/ball'));
  const links = (l: Laid[]): Laid[] => l.filter((p) => p.frame.endsWith('/chain'));
  it('lays nothing without a radius or its frames', () => {
    expect(at(0, paint, 0)).toEqual([]);
    expect(at(0, flailBall(() => null, bright, r))).toEqual([]);
  });
  it('lays the ball last, whole, on its place, turned with its chain', () => {
    const l = at(0.7);
    const ball = l[l.length - 1]!;
    expect(ball.frame).toBe(`${FLAIL_PART}/ball`);
    expect(ball.x).toBeCloseTo(2 + Math.cos(0.7) * chain, 12);
    expect(ball.y).toBeCloseTo(1 + Math.sin(0.7) * chain, 12);
    expect(ball.alpha).toBe(1);
    expect(ball.rot).toBeCloseTo(0.7, 12);
    expect(ball.sx).toBeCloseTo(0.8, 12);
  });
  it('lays whole lengths of chain end to end from the hand to the disc of the ball, none added as light', () => {
    const l = links(at(0));
    expect(l.length).toBeGreaterThan(0);
    const each = l[0]!.sx;
    expect(l[0]!.x - each / 2).toBeCloseTo(2 + chain * FLAIL.chainFrom, 12);
    expect(l[l.length - 1]!.x + each / 2).toBeCloseTo(2 + chain - r * FLAIL.socket, 12);
    for (let i = 1; i < l.length; i++) expect(l[i]!.x - l[i - 1]!.x).toBeCloseTo(each, 12);
    // each length is near its painted length: stretched or squeezed by less than half
    expect(each / 0.9).toBeGreaterThan(0.5);
    expect(each / 0.9).toBeLessThan(1.5);
    expect(l.every((p) => !p.add && p.alpha === 1)).toBe(true);
  });
  it('joins the iron between spikes on each already-interpolated orbit of a moving knight', () => {
    for (const evolved of [false, true]) {
      const length = evolved ? settingNumber('w_flail_chain_L_evolved') : chain;
      const count = evolved ? settingNumber('w_flail_balls_evolved') : 1;
      for (let b = 0; b < count; b++) for (const t of [0, .35, 1]) {
        const area = 1.28, size = r * area;
        const angle = b * Math.PI - .05;
        const x2 = 3 + t * .07, y2 = -1 - t * .04;
        const x = x2 + length * area * ((1-t)*Math.cos(angle) + t*Math.cos(angle + .1));
        const y = y2 + length * area * ((1-t)*Math.sin(angle) + t*Math.sin(angle + .1));
        const laid = run(paint, item({ x, y, x2, y2, size, t, form: evolved ? 'evolved' : 'base' }));
        const head = laid.at(-1)!, last = links(laid).at(-1)!;
        expect([head.x, head.y, head.alpha]).toEqual([x, y, 1]);
        const tipX = last.x + Math.cos(last.rot) * last.sx / 2;
        const tipY = last.y + Math.sin(last.rot) * last.sx / 2;
        const iron = size * flailPieces.ballRoundPx / flailPart.size.px;
        expect(Math.hypot(tipX - x, tipY - y)).toBeLessThan(iron);
        expect(last.rot).toBeCloseTo(Math.atan2(y-y2, x-x2), 12);
      }
    }
  });
  it('trails its afterimages behind it on its circle: the ball turns clockwise, so they lie at smaller angles, fainter the farther', () => {
    const l = balls(at(1));
    expect(l.length).toBe(FLAIL.ghosts + 1);
    const ghosts = l.slice(0, FLAIL.ghosts);
    const angles = ghosts.map((p) => Math.atan2(p.y - 1, p.x - 2));
    for (const p of ghosts) expect(Math.hypot(p.x - 2, p.y - 1)).toBeCloseTo(chain, 12);
    // laid the farthest first
    expect(angles[0]!).toBeLessThan(angles[1]!);
    expect(angles[FLAIL.ghosts - 1]!).toBeLessThan(1);
    expect(angles[FLAIL.ghosts - 1]!).toBeCloseTo(1 - FLAIL.ghostStep * 2 * Math.PI, 12);
    expect(ghosts[0]!.alpha).toBeLessThan(ghosts[FLAIL.ghosts - 1]!.alpha);
    expect(ghosts[FLAIL.ghosts - 1]!.alpha).toBeCloseTo(FLAIL.ghost, 12);
  });
  it('dims its afterimages with the brightness, never the iron; scales with the radius the item carries', () => {
    const l = balls(at(1, flailBall(book, dim, r)));
    expect(l[FLAIL.ghosts - 1]!.alpha).toBeCloseTo(FLAIL.ghost / 2, 12);
    expect(l[FLAIL.ghosts]!.alpha).toBe(1);
    const big = at(1, paint, r * 2);
    expect(big[big.length - 1]!.sx).toBeCloseTo(1.6, 12);
  });
  it('with the ball on its root lays the ball alone, by the angle of the item', () => {
    const l = run(paint, item({ x: 2, y: 1, x2: 2, y2: 1, size: r, angle: 0.4 }));
    expect(l.length).toBe(1);
    expect(l[0]!.rot).toBeCloseTo(0.4, 12);
  });
});

describe("the Longbow's arrow", () => {
  const r = settingNumber('w_longbow_arrow_radius_L');
  const paint = arrowFlight(book, r);
  it('lays one arrow with its anchor on the disc, pointing the way it flies', () => {
    const l = run(paint, item({ x: 5, y: 5, x2: 4, y2: 4, size: r }));
    expect(l.length).toBe(1);
    expect(l[0]!).toMatchObject({ frame: `${LONGBOW_PART}/arrow`, x: 5, y: 5, alpha: 1, add: false, ax: 0.89, ay: 0.5 });
    expect(l[0]!.rot).toBeCloseTo(Math.PI / 4, 12);
    expect(l[0]!.sx).toBeCloseTo(0.96, 12);
  });
  it('where it has not moved it points by the angle of the item; it scales with the radius; nothing without one', () => {
    const still = run(paint, item({ x: 5, y: 5, x2: 5, y2: 5, size: r * 2, angle: 2 }));
    expect(still[0]!.rot).toBe(2);
    expect(still[0]!.sx).toBeCloseTo(1.92, 12);
    expect(run(paint, item({ x: 5, y: 5, x2: 4, y2: 4, size: 0 }))).toEqual([]);
    expect(run(arrowFlight(() => null, r), item({ x: 5, y: 5, x2: 4, y2: 4, size: r }))).toEqual([]);
  });
});

describe("the Sunder's burst (the evolved Lance)", () => {
  const paint = sunderBurst(book, bright, BURST);
  const burst = (over: Partial<WorldItem>, p = paint): Laid[] => run(p, item({ x: 7, y: 2, size: BURST, ...over }));
  it('its part sizes the rim by the burst radius of the data, never grown from the painted rim, in the pack common', () => {
    expect(sunderPart.part).toBe(SUNDER_PART);
    expect(sunderPart.size.setting).toBe(SUNDER_PART_SETTING);
    expect(sunderPart.pack).toBe('common');
    expect(sunderPart.alpha).toBe('asis');
    expect(sunderPart.anchor).toEqual([sunderPieces.canvas / 2, sunderPieces.canvas / 2]);
    expect(sunderPart.size.px).toBe(sunderPieces.rimPx);
    expect(sunderPieces.rimOnCanvas).toBe(sunderPieces.rimPx);
    for (const r of sunderPieces.rimPainted) expect(sunderPieces.rimPx).toBeLessThanOrEqual(r);
    expect(sunderPieces.reachPx).toBeLessThan(sunderPieces.canvas / 2);
  });
  it('lays nothing without a radius or its frame', () => {
    expect(burst({ size: 0 })).toEqual([]);
    expect(run(sunderBurst(() => null, bright, BURST), item({ size: BURST }))).toEqual([]);
    expect(run(sunderBurst(book, bright, 0), item({ size: BURST }))).toEqual([]);
  });
  it('is laid twice on the middle of the circle, as paint and then as light', () => {
    const l = burst({ t: 0 });
    expect(l.map((p) => p.add)).toEqual([false, true]);
    for (const p of l) { expect([p.x, p.y]).toEqual([7, 2]); expect(p.frame).toBe(`${SUNDER_PART}/burst`); }
    // the light at its share with Flashing on, the paint raised by what the light gave up (flare.ts, FLARE)
    expect(l[0]!.alpha).toBeCloseTo(raised(SUNDER.body, SUNDER.glow));
    expect(l[1]!.alpha).toBeCloseTo(SUNDER.glow * FLARE.share);
  });
  it('is thrown open to the circle that hurts and never past it: the rim lies on it from the share the picks name', () => {
    // the book's canvas is three radii across: the rim is at a third of the width from the middle
    const rim = (t: number): number => burst({ t })[0]!.sx / 3;
    expect(rim(0)).toBeCloseTo(BURST * SUNDER.from);
    let before = 0;
    for (let t = 0; t < 1; t += 0.05) { const r = rim(t); expect(r).toBeGreaterThanOrEqual(before - 1e-9); expect(r).toBeLessThanOrEqual(BURST + 1e-9); before = r; }
    expect(rim(SUNDER.outBy)).toBeCloseTo(BURST);
    expect(rim(0.9)).toBeCloseTo(BURST);
  });
  it('is whole until its fade begins, then goes out, and is gone on its last tick', () => {
    expect(burst({ t: SUNDER.fadeFrom })[0]!.alpha).toBeCloseTo(raised(SUNDER.body, SUNDER.glow));
    // it goes out: its light is weaker in the middle of the fade, and its paint, raised under the light and held at 1, no stronger
    const [midPaint, midLight] = burst({ t: (1 + SUNDER.fadeFrom) / 2 }).map((p) => p.alpha);
    expect(midLight).toBeLessThan(SUNDER.glow * FLARE.share);
    expect(midLight).toBeGreaterThan(0);
    expect(midPaint).toBeLessThanOrEqual(raised(SUNDER.body, SUNDER.glow));
    expect(midPaint).toBeGreaterThan(0);
    expect(burst({ t: 1 })).toEqual([]);
    expect(burst({ t: 4 })).toEqual([]);
  });
  it('scales with the radius the item carries, turns with its angle, and dims with the brightness', () => {
    expect(burst({ t: 0.6, size: BURST * 2 })[0]!.sx).toBeCloseTo(burst({ t: 0.6 })[0]!.sx * 2);
    expect(burst({ t: 0.6, angle: 1.25 }).map((p) => p.rot)).toEqual([1.25, 1.25]);
    const d = burst({ t: 0 }, sunderBurst(book, dim, BURST));
    expect(d[0]!.alpha).toBeCloseTo(raised(SUNDER.body * 0.5, SUNDER.glow * 0.5));
    expect(burst({ t: 0 }, sunderBurst(book, () => ({ blood: true, brightness: 2 }), BURST))[0]!.alpha).toBeCloseTo(raised(SUNDER.body, SUNDER.glow));
  });
  it('is a function of its item alone, and its life is whole ticks of the data', () => {
    expect(burst({ t: 0.37 })).toEqual(burst({ t: 0.37 }));
    expect(Number.isInteger(sunderLifeTicks())).toBe(true);
    expect(sunderLifeTicks()).toBeGreaterThan(1);
  });
});
