// The painter of the knight on the Destrier: what it lays, in which order, by which clock, and that it keeps no memory.
import { describe, expect, it, vi } from 'vitest';
import type { PictureBend, WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { collarShare } from './seated-marks';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/index';
import { hitPulseRgb, lineColour, lineNumber } from '../../../src/world/bodies/plan';
import { CAPE, FLASH_LINE, KNIGHT, MOUNT, PACK, SHADOW_FRAME, fallAt, flashShare, hurtWidth, installRider, momentOf, pingPong, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; bend?: PictureBend };
// THE WHITE SHAPE OF A WHOLE KEY IS MADE AT THE DRAW (the sink's `shapeOf`, src/contracts/world.ts; no pack holds its
// `flash-` frame since the lead's ruling of Dec 4, 2026, 11:03 PM MT): this file's sink has the word and reads a shape
// under the name `<part>/flash-<key>`, the name its stored frame had, so every expect stands as written.
function sink(now: number, sinceEnd?: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: { now, ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add, _cut, bend) => {
      laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, bend });
    },
    shapeOf: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add, bend) => {
      laid.push({ frame: frame.replace('/', '/flash-'), x, y, sx, sy, rot, tint, alpha, add: add === true, bend });
    },
  } };
}
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Partial<WorldItem>, now: number, frames: FrameBook = every, sinceEnd?: number): Laid[] => {
  const s = sink(now, sinceEnd);
  riderPainter(frames)(item(over), s.sink);
  return s.laid;
};
const part = (frame: string): string => frame.split('/')[1]!;
// The squash flip's tests hold its code on a length of THE TESTS' OWN, NOT THE PLAN'S: since BUILD-38 the data's
// `facing_flip_s` is to be 0 (he is mirrored whole) and the flip runs only for a value above 0.
const FLIP_TICKS = 6;
const flipPose = (it: WorldItem, now: number): ReturnType<typeof poseAt> => poseAt(it, now, { ...riderPlan(), flipTicks: FLIP_TICKS });
const flipPaint = (over: Partial<WorldItem>, now: number): Laid[] => {
  const s = sink(now);
  riderPainter(every, CAPE, true, FLASH_LINE, { flipTicks: FLIP_TICKS })(item(over), s.sink);
  return s.laid;
};

describe('the painter of the knight on the Destrier', () => {
  const plan = riderPlan();
  const hz = stepHz();

  it('keeps one planted stride through a one-tick stop and opposite restart', () => {
    const { state, ctx } = makeFixture({ modules: { rider } });
    const scene = new SceneModel();
    const step = (x: number) => {
      rider.steer(state, ctx, { type: 'steer', x: x * STEER_GRID, y: 0, tick: state.run.gateTick });
      state.clock.tick++;
      rider.move(state, ctx);
      scene.tick(state, []);
      const q = scene.list(state, 1).find(v => v.kind === 'rider' && v.speed !== undefined)!;
      return { ...q };
    };
    // Brake into the compressed third gallop cut, not an airborne key.
    for (let i = 0; i < 32; i++) step(1);
    step(0); step(0);
    const before = step(0), stop = step(0), after = step(-1);
    expect([before.speed! > 0, stop.speed, after.facing]).toEqual([true, 0, -1]);
    const frames = [before, stop, after].map((q, i) => paint(q, state.clock.tick - 2 + i));
    const layer = (key: string) => frames.map(row => row.find(l => l.frame === key)!);
    const seats = layer(KNIGHT + '/knight-greatsword').map(l => l.y);
    expect(Math.max(...seats) - Math.min(...seats)).toBeCloseTo(0, 9);
    expect(layer(KNIGHT + '/edge-knight-greatsword').map(l => l.y)).toEqual(seats);
    expect(frames[1]!.map(l => l.frame)).toEqual(frames[0]!.map(l => l.frame));
    expect(layer(MOUNT + '/edge-horse-gallop-3').map(l => l.sx)).toEqual([1, 1, -1]);
    expect(poseAt(stop, state.clock.tick - .5).state).toBe('gallop-3');
    expect(poseAt(stop, state.clock.tick).state).toMatch(/^halt-/);
    expect(poseAt({ ...stop, flags: FLAG.reduceMotion }, state.clock.tick - 1).state).toMatch(/^halt-/);
  });

  it('is named once for the pack common, for every look and form of the kind rider, and is safe twice', () => {
    const named: string[] = [];
    const register = { paint: (pack: string, kind: string, look: string, form: string, _p: WorldPainter) => { named.push(`${pack} ${kind} ${look} ${form}`); }, frameInfo: every, ANY: '*' };
    expect(installRider(register)).toBe(1);
    expect(installRider(register)).toBe(1);
    expect(new Set(named)).toEqual(new Set([`${PACK} rider * *`]));
    expect(installRider({})).toBe(0);
  });

  it('lays the shadow, the tail, the horse, the mane, the cape and the knight in that order, each layer with its outline pair', () => {
    const laid = paint({}, 0).map((l) => l.frame);
    const s = rig.gallop[0]!;
    expect(laid).toEqual([
      SHADOW_FRAME,
      `${MOUNT}/${rig.tail[1]}`, `${MOUNT}/edge-${rig.tail[1]}`,
      `${MOUNT}/horse-${s}`, `${MOUNT}/edge-horse-${s}`,
      `${MOUNT}/${rig.mane[0]}`, `${MOUNT}/edge-${rig.mane[0]}`,
      `${KNIGHT}/${rig.cape[0]}`, `${KNIGHT}/edge-${rig.cape[0]}`,
      `${KNIGHT}/knight`, `${KNIGHT}/edge-knight`,
    ]);
  });

  it('keeps the cape without the edge by name: the look bare lays the same pictures at the same places less the cape\'s edge, at a gallop, at a halt and in a flash; the game lays edged', () => {
    expect(CAPE).toBe('edged');
    const both = (over: Partial<WorldItem>, now: number): [Laid[], Laid[]] => {
      const e = sink(now), b = sink(now);
      riderPainter(every)(item(over), e.sink);
      riderPainter(every, 'bare')(item(over), b.sink);
      return [e.laid, b.laid];
    };
    for (const over of [{}, { speed: 0 }, { flags: FLAG.flash }, { speed: 0, flags: FLAG.flash }] as Partial<WorldItem>[]) {
      for (const now of [0, 7, 31]) {
        const [edged, bare] = both(over, now);
        const capeEdge = edged.filter((l) => l.frame.startsWith(`${KNIGHT}/edge-cape`));
        expect(capeEdge).toHaveLength(1);
        expect(bare.some((l) => l.frame.startsWith(`${KNIGHT}/edge-cape`))).toBe(false);
        expect(bare).toEqual(edged.filter((l) => l !== capeEdge[0]));
      }
    }
    const named: WorldPainter[] = [];
    installRider({ paint: (_a: string, _b: string, _c: string, _d: string, p: WorldPainter) => { named.push(p); }, frameInfo: every }, 'bare');
    const s = sink(0);
    named[0]!(item(), s.sink);
    expect(s.laid.some((l) => l.frame.startsWith(`${KNIGHT}/edge-cape`))).toBe(false);
  });

  it('keeps the shadow on the rider\'s place at the plan\'s width and strength, and the horse on it too', () => {
    const laid = paint({}, 0);
    expect(laid[0]).toMatchObject({ x: 3, y: 4, rot: 0, alpha: lineNumber('contact_shadow_alpha_pct') / 100 });
    expect(laid[0]!.sx).toBeCloseTo(lineNumber('contact_shadow_w_L'), 9);
    expect(laid[3]).toMatchObject({ x: 3, y: 4, sx: 1, sy: 2, alpha: 1 });
  });

  it('steps the six gallop keys by the tick of the rules, at the plan\'s rate, and comes round', () => {
    const perKey = hz / plan.gallopRate;
    const seen = rig.gallop.map((_, i) => poseAt(item(), i * perKey + perKey / 2).state);
    expect(seen).toEqual(rig.gallop);
    expect(poseAt(item(), rig.gallop.length * perKey + perKey / 2).state).toBe(rig.gallop[0]);
  });

  it('gives the same picture for the same moment, whatever was drawn before (no memory, no clock of the machine)', () => {
    const a = paint({ since: 90, hitAt: 95, angle: 1 }, 100.5);
    paint({ facing: -1, speed: 0 }, 7);
    expect(paint({ since: 90, hitAt: 95, angle: 1 }, 100.5)).toEqual(a);
  });

  it('stands at a halt on the two halt keys, with the tail and the cape hanging, and is never a still picture longer than the plan allows', () => {
    const still = lineNumber('hold_still_max_s') * hz;
    for (let now = 0; now < hz * 3; now += 1) {
      const p = poseAt(item({ speed: 0 }), now);
      expect(rig.halt).toContain(p.state);
      expect(p.tailRot).not.toBe(0);
      // the cape is the painted hanging one, never the streaming one turned down
      expect(rig.capeHang).toContain(p.cape);
      expect(Math.abs(p.capeRot)).toBeLessThanOrEqual(rig.haltTurn.swing);
      expect(paint({ speed: 0 }, now + still)).not.toEqual(paint({ speed: 0 }, now));
    }
  });

  it('gallops where the scene gives no speed, and where it gives one above nothing', () => {
    expect(rig.gallop).toContain(poseAt(item({ speed: undefined }), 3).state);
    expect(rig.gallop).toContain(poseAt(item({ speed: 0.01 }), 3).state);
  });

  it('lets the cape and the tail fall with the speed between gallop and halt: level at the riding speed, step by step lower over rider_stop_s, never past the hanging ones', () => {
    const ride = settingNumber('knight_ride_speed_L_s');
    const stop = Math.round(settingNumber('rider_stop_s') * hz);
    expect(stop).toBeGreaterThan(1);
    for (const speed of [ride, ride + 1, undefined]) {
      const p = poseAt(item({ speed }), 3);
      expect([p.capeRot, p.tailRot]).toEqual([0, 0]);
    }
    let last = poseAt(item({ speed: ride }), 3);
    for (let k = 1; k < stop; k += 1) {
      // the rules' stop: the speed falls evenly to nothing over its ticks
      const p = poseAt(item({ speed: ride * (1 - k / stop) }), 3);
      expect(rig.cape).toContain(p.cape);
      expect(rig.gallop).toContain(p.state);
      expect(Math.abs(p.capeRot)).toBeGreaterThan(Math.abs(last.capeRot));
      expect(Math.abs(p.tailRot)).toBeGreaterThan(Math.abs(last.tailRot));
      expect(Math.abs(p.capeRot)).toBeLessThan(Math.abs(rig.haltTurn.cape));
      expect(Math.abs(p.tailRot)).toBeLessThan(Math.abs(rig.haltTurn.tail));
      expect(Math.sign(p.capeRot)).toBe(Math.sign(rig.haltTurn.cape));
      last = p;
    }
    expect(poseAt(item({ speed: ride / 2 }), 3).capeRot).toBeCloseTo(rig.haltTurn.cape / 2, 9);
    // and it is laid so: the cape's picture and its outline carry the turn
    const laid = paint({ speed: ride / 2 }, 3).filter((l) => rig.cape.some((c) => part(l.frame).endsWith(c)));
    expect(laid.length).toBe(2);
    for (const l of laid) expect(l.rot).toBeCloseTo(rig.haltTurn.cape / 2, 9);
  });

  it('mirrors the whole rig by the facing, about the rider\'s place', () => {
    const right = paint({}, 11), left = paint({ facing: -1 }, 11);
    right.forEach((r, i) => {
      const l = left[i]!;
      expect(l.frame).toBe(r.frame);
      if (r.frame === SHADOW_FRAME) return;
      expect(l.sx).toBeCloseTo(-r.sx, 9);
      expect(l.x - 3).toBeCloseTo(-(r.x - 3), 9);
      expect(l.y).toBeCloseTo(r.y, 9);
      expect(l.rot).toBeCloseTo(-r.rot, 9);
    });
  });

  it('turns by a squash flip where the flip has ticks (the tests\' own length, not the plan\'s): the width runs from the old facing through nothing to the new, and no tick lays a rider of no width', () => {
    const ticks = FLIP_TICKS;
    const at = (tick: number) => flipPose(item({ facing: -1, since: 200 }), 200 + tick).width;
    const widths = Array.from({ length: ticks }, (_, i) => at(i));
    // read at the middle of each tick: the steps are even, and stand evenly either side of nothing
    widths.forEach((w, i) => expect(w).toBeCloseTo(1 - (2 * i + 1) / ticks, 9));
    expect(widths[0]!).toBeGreaterThan(0);
    expect(widths[ticks - 1]!).toBeLessThan(0);
    for (const w of widths) expect(Math.abs(w)).toBeGreaterThan(0);
    const steps = [1, ...widths, -1].slice(1).map((w, i) => [1, ...widths, -1][i]! - w);
    // no step of the turn is larger than another, but the half steps at its two ends
    expect(Math.max(...steps)).toBeCloseTo(2 / ticks, 9);
    expect(at(-1)).toBe(-1);
    expect(at(ticks)).toBe(-1);
    expect(at(5 * ticks)).toBe(-1);
    // the horse's width follows, and every layer is laid at every tick of the turn
    for (let i = 0; i < ticks; i += 1) {
      const laid = flipPaint({ facing: -1, since: 200 }, 200 + i);
      expect(laid.length).toBe(flipPaint({ facing: -1 }, 200 + i).length);
      expect(laid[3]!.sx).toBeCloseTo(widths[i]!, 9);
    }
  });

  it('never lays a rider of no width between two ticks either (the scene draws at any share of a tick): at every quarter of every tick of a turn, and of a turn inside a turn, each layer is at least one part in the flip\'s ticks of its width, and as wide as on the whole tick', () => {
    const flip = FLIP_TICKS;
    const least = 1 / flip;
    const turns: Partial<WorldItem>[] = [{ facing: -1, since: 149 }, { facing: 1, since: 149 }];
    for (let k = 1; k < flip; k++) turns.push({ facing: -1, since: 149, sinceBefore: 149 - k });
    for (const over of turns) {
      for (let n = 0; n < flip + 2; n++) {
        const whole = flipPaint(over, 149 + n).slice(1).map((l) => l.sx);
        for (const share of [0, 0.25, 0.5, 0.75, 0.999]) {
          const laid = flipPaint(over, 149 + n + share).slice(1);
          expect(laid.length).toBeGreaterThan(0);
          for (const l of laid) expect(Math.abs(l.sx)).toBeGreaterThanOrEqual(least - 1e-9);
          expect(laid.map((l) => l.sx)).toEqual(whole);
        }
      }
    }
    // Q1's measure: seed 20261202, the knight 2 ticks into a turn begun at tick 149, the picture drawn half way to the next tick
    const q1 = flipPaint({ facing: -1, since: 149 }, 151.5).slice(1);
    for (const l of q1) expect(l.sx).not.toBe(0);
  });

  it('takes a turn begun inside an unfinished turn up where that one stood, where the scene names the turn before (sinceBefore): no jump of width, and none of no width', () => {
    const ticks = FLIP_TICKS;
    const back = Math.floor(ticks / 2);
    // he turns to the left at 200 and back to the right before that turn is done
    const first = (tick: number) => flipPose(item({ facing: -1, since: 200 }), tick).width;
    const second = (tick: number) => flipPose(item({ facing: 1, since: 200 + back, sinceBefore: 200 }), tick).width;
    const widths = [1];
    for (let t = 200; t < 200 + back; t += 1) widths.push(first(t));
    for (let t = 200 + back; t <= 200 + back + ticks; t += 1) widths.push(second(t));
    for (const w of widths) expect(Math.abs(w)).toBeGreaterThan(0);
    for (let i = 1; i < widths.length; i += 1) expect(Math.abs(widths[i]! - widths[i - 1]!)).toBeLessThanOrEqual(2 / ticks + 1e-9);
    // he never came to face left, and he is back at his full width in the time he was away from it
    expect(Math.min(...widths)).toBeGreaterThan(0);
    expect(second(200 + 2 * back - 1)).toBeLessThan(1);
    expect(second(200 + 2 * back)).toBe(1);
    // without the name of the turn before, the second turn starts from the old facing whole
    expect(flipPose(item({ facing: 1, since: 200 + back }), 200 + back).width).toBeCloseTo(-1 + 1 / ticks, 9);
    // a turn before that was long done changes nothing
    for (let t = 300; t <= 300 + ticks; t += 1)
      expect(flipPose(item({ facing: 1, since: 300, sinceBefore: 300 - ticks }), t).width).toBe(flipPose(item({ facing: 1, since: 300 }), t).width);
  });

  it('takes a third turn inside the second, and every turn of a row, up where he stood, where the scene gives the tick a whole flip would have begun (turnFrom, asked of the scene): on every row of five turns 1 to 7 ticks apart no jump of width and none of no width, at any quarter of a tick', () => {
    const T = FLIP_TICKS;
    // the rule as it was mailed to the scene's builder: on the tick `now` his facing changes
    const turnFrom = (before: number | undefined, now: number): number => now - (T - (before === undefined ? T : Math.min(T, now - before)));
    const gaps = [1, 2, 3, 4, 5, 6, 7];
    let rows = 0;
    for (const a of gaps) for (const b of gaps) for (const c of gaps) for (const d of gaps) {
      rows += 1;
      const at = [100, 100 + a, 100 + a + b, 100 + a + b + c, 100 + a + b + c + d];
      let facing: 1 | -1 = 1, since: number | undefined, from: number | undefined, last = 1;
      for (let tick = 98; tick <= at[4]! + T + 1; tick += 1) {
        if (at.includes(tick)) { facing = facing === 1 ? -1 : 1; from = turnFrom(from, tick); since = tick; }
        const it = item(since === undefined ? { facing } : { facing, since, turnFrom: from } as Partial<WorldItem>);
        const w = flipPose(it, tick).width;
        expect(Math.abs(w)).toBeGreaterThan(0);
        expect(Math.abs(w - last), `turns at ${at.join(', ')}, tick ${tick}`).toBeLessThanOrEqual(2 / T + 1e-9);
        for (const share of [0.25, 0.5, 0.75]) expect(flipPose(it, tick + share).width).toBe(w);
        last = w;
      }
      // whole at his last facing once the last turn's flip is run
      expect(last).toBe(facing);
    }
    expect(rows).toBe(gaps.length ** 4);
    // one turn inside one turn: the same widths as by sinceBefore, tick for tick
    for (let back = 1; back < T; back += 1)
      for (let tick = 200 + back; tick <= 200 + back + T; tick += 1)
        expect(flipPose(item({ facing: 1, since: 200 + back, turnFrom: turnFrom(200, 200 + back) } as Partial<WorldItem>), tick).width)
          .toBeCloseTo(flipPose(item({ facing: 1, since: 200 + back, sinceBefore: 200 }), tick).width, 9);
    // a lone turn: turnFrom is `since`, and the widths are the plain flip's
    for (let tick = 300; tick <= 300 + T; tick += 1)
      expect(flipPose(item({ facing: -1, since: 300, turnFrom: turnFrom(undefined, 300) } as Partial<WorldItem>), tick).width).toBe(flipPose(item({ facing: -1, since: 300 }), tick).width);
  });

  it('flips at once where the scene gives no tick of the turn (Reduce motion, R18): the full width of the new facing on the first tick, the same layers, no squash', () => {
    const ticks = FLIP_TICKS;
    for (let i = 0; i <= ticks; i += 1) {
      expect(flipPose(item({ facing: -1 }), 200 + i).width).toBe(-1);
      expect(flipPose(item({ facing: 1 }), 200 + i).width).toBe(1);
      const turned = flipPaint({ facing: -1 }, 200 + i);
      const same = flipPaint({ facing: 1 }, 200 + i);
      expect(turned.map((l) => l.frame)).toEqual(same.map((l) => l.frame));
      turned.forEach((l, k) => {
        if (l.frame !== SHADOW_FRAME) expect(l.sx).toBeCloseTo(-same[k]!.sx, 9);
      });
    }
  });

  it('lifts and leans the knight with the stride: he does not sit the same on every key of the gallop, and the cape hangs from his collar', () => {
    const states = rig.states as Record<string, { seat: number[]; rise: number; lean: number }>;
    const seats = new Set<string>(), leans = new Set<number>();
    for (let now = 0; now < hz * 2; now += 1) {
      const pose = poseAt(item({}), now);
      const join = states[pose.state]!;
      const laid = paint({}, now);
      const knight = laid.find((l) => l.frame === `${KNIGHT}/knight`)!;
      expect(knight.x).toBeCloseTo(3 + join.seat[0]!, 9);
      expect(knight.y).toBeCloseTo(4 + join.seat[1]! - join.rise, 9);
      expect(knight.rot).toBeCloseTo(join.lean, 9);
      expect(laid.find((l) => l.frame === `${KNIGHT}/edge-knight`)!.rot).toBeCloseTo(join.lean, 9);
      const cape = laid.find((l) => l.frame === `${KNIGHT}/${pose.cape}`)!;
      const far = Math.hypot(rig.collar[0]!, rig.collar[1]!);
      expect(Math.hypot(cape.x - knight.x, cape.y - knight.y)).toBeCloseTo(far, 9);
      seats.add((knight.y - 4).toFixed(4));
      leans.add(knight.rot);
    }
    // at least the two keys a stride asks: a high seat and a low one, a lean forward and a lean back from it
    expect(seats.size).toBeGreaterThanOrEqual(2);
    expect(leans.size).toBeGreaterThanOrEqual(2);
    // at a halt he sits upright and still in the saddle
    for (const k of rig.halt) expect([states[k]!.rise, states[k]!.lean]).toEqual([0, 0]);
  });

  it('flinches rider_hit_recoil_L at the helm and is back after rider_hit_recoil_s; horse and shadow stay', () => {
    const far = settingNumber('rider_hit_recoil_L');
    const ticks = settingNumber('rider_hit_recoil_s') * hz;
    const angle = 2;
    const horse = (laid: Laid[]): Laid => laid.find((l) => l.frame.startsWith(`${MOUNT}/horse-`))!;
    const first = paint({ hitAt: 300, angle }, 300);
    expect(first[0]).toMatchObject({ frame: SHADOW_FRAME, x: 3, y: 4 });
    const knight = (laid: Laid[]): Laid => laid.find(l => l.frame === `${KNIGHT}/knight`)!;
    expect([horse(first).x, horse(first).y]).toEqual([3, 4]);
    expect(knight(first).bend).toBeUndefined();
    const mid = paint({ hitAt: 300, angle }, 300 + ticks / 2);
    expect([horse(mid).x, horse(mid).y]).toEqual([3, 4]);
    expect(knight(mid).bend!.dx).toBeCloseTo(Math.cos(angle) * far, 9);
    expect(knight(mid).bend!.dy).toBeCloseTo(Math.sin(angle) * far, 9);
    for (const phase of [0.25, 0.75]) {
      const half = knight(paint({ hitAt: 300, angle }, 300 + ticks * phase)).bend!;
      expect(Math.hypot(half.dx, half.dy)).toBeCloseTo(far / 2, 9);
    }
    const after = paint({ hitAt: 300, angle }, 300 + ticks);
    expect([horse(after).x, horse(after).y]).toEqual([3, 4]);
    expect(knight(after).bend).toBeUndefined();
    // no hit known: the item's angle is not read
    expect(horse(paint({ angle }, 300))).toMatchObject({ x: 3, y: 4 });
  });

  // The hurt's outline: kit/addenda/012-sizes-and-lengths.md, rule 7.
  const h = plan.hurt;
  const safety = settingNumber('safety_after_hit_s') * hz;
  const QUARTER = 0.25;

  it('lays the hurt\'s outline from the tick of the hit to the end of the safety that hit began, never thinner than edge_dark_L, and not a tick more', () => {
    expect(h.leastL).toBe(lineNumber('edge_dark_L'));
    expect(h.peakL).toBeGreaterThan(h.leastL);
    const m = momentOf(item({ hitAt: 300, endAt: 300 + safety }));
    expect(m.end).toBe(300 + safety);
    expect(hurtWidth(m, 300 - QUARTER, h)).toBe(0);
    expect(hurtWidth(m, 300, h)).toBe(h.peakL);
    let before = Infinity, seen = 0;
    for (let now = 300; now < 300 + safety; now += QUARTER) {
      const w = hurtWidth(m, now, h);
      expect(w).toBeGreaterThanOrEqual(h.leastL);
      expect(w).toBeLessThanOrEqual(before);
      before = w;
      seen++;
    }
    expect(seen).toBe(safety / QUARTER);
    // one pulse: it draws in, and stands at its least as the safety ends
    expect(before).toBeLessThan(h.leastL + (h.peakL - h.leastL) * QUARTER * QUARTER);
    expect(hurtWidth(m, 300 + safety, h)).toBe(0);
    expect(hurtWidth(m, 300 + safety + 1, h)).toBe(0);
    expect(hurtWidth(momentOf(item()), 300, h)).toBe(0);
  });

  it('ends the outline where the scene says the safety ends (a lord\'s hit: lord_hit_grace_s), and safety_after_hit_s after the hit where the scene gives no end', () => {
    const grace = settingNumber('lord_hit_grace_s') * hz;
    expect(grace).toBeGreaterThan(safety);
    const lord = momentOf(item({ hitAt: 300, endAt: 300 + grace }));
    expect(hurtWidth(lord, 300 + safety, h)).toBeGreaterThan(h.leastL);
    expect(hurtWidth(lord, 300 + grace - QUARTER, h)).toBeGreaterThanOrEqual(h.leastL);
    expect(hurtWidth(lord, 300 + grace, h)).toBe(0);
    const bare = momentOf(item({ hitAt: 300 }));
    expect(bare.end).toBeUndefined();
    expect(hurtWidth(bare, 300 + safety - QUARTER, h)).toBeGreaterThanOrEqual(h.leastL);
    expect(hurtWidth(bare, 300 + safety, h)).toBe(0);
    // the pulse is the same shape over either length: the same width at the same share of the safety
    expect(hurtWidth(lord, 300 + grace / 2, h)).toBeCloseTo(hurtWidth(bare, 300 + safety / 2, h), 12);
  });

  it('holds one width and no pulse where the moment is steady (Reduce Motion), from the hit to the safety\'s end, and throws him by reduce_motion_rider_hit_jolt_L in the recoil\'s place; nothing is timed by reduce_motion_rider_hit_tint_s; the bit reduceMotion of the item\'s flags, read by its name where FLAG holds it, and no item is steady where FLAG holds none', () => {
    const tint = proseNumber('reduce_motion_rider_hit_tint_s') * hz;
    const recoil = settingNumber('rider_hit_recoil_s') * hz;
    expect(plan.steadyJoltL).toBe(proseNumber('reduce_motion_rider_hit_jolt_L'));
    const m = { ...momentOf(item({ hitAt: 300, angle: 2 })), steady: true };
    const one = (h.leastL + h.peakL) / 2;
    const widths = new Set<number>();
    for (let now = 300; now < 300 + safety; now += QUARTER) widths.add(hurtWidth(m, now, h));
    expect([...widths]).toEqual([one]);
    expect(one).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    expect(hurtWidth(m, 300 + safety, h)).toBe(0);
    expect(hurtWidth(m, 300 - QUARTER, h)).toBe(0);
    // the same width either side of the tick the plan's 0.15 s would end
    expect(hurtWidth(m, 300 + tint - 1, h)).toBe(hurtWidth(m, 300 + tint, h));
    const thrown = poseAt(item({ hitAt: 300, angle: 2 }), 300 + recoil / 2), still = poseAt(item({ hitAt: 300, angle: 2 }), 300, plan, m);
    expect(Math.hypot(thrown.dx, thrown.dy)).toBeCloseTo(settingNumber('rider_hit_recoil_L'), 9);
    expect(Math.hypot(still.dx, still.dy)).toBe(plan.steadyJoltL);
    expect(still.hurt).toBe(one);
    // the jolt is the plan's by its name: a plan with another one throws him that far, back in place over the recoil's own ticks
    const jolted = { ...plan, steadyJoltL: 0.5 };
    const at = (now: number): number => { const pose = poseAt(item({ hitAt: 300, angle: 2 }), now, jolted, m); return Math.hypot(pose.dx, pose.dy); };
    expect(at(300)).toBeCloseTo(0.5, 12);
    expect(at(300 + recoil / 2)).toBeCloseTo(0.5 / 2, 12);
    expect(at(300 + recoil)).toBeCloseTo(0, 12);
    expect(at(300 + recoil + 1)).toBe(0);
    expect(at(299)).toBe(0);
    expect(momentOf(item({ hitAt: 300 })).steady).toBe(false);
    const bit = FLAG.reduceMotion;
    const all = Object.values(FLAG as unknown as Record<string, number>).reduce((x, y) => x | y, 0);
    expect(momentOf(item({ hitAt: 300, flags: bit })).steady).toBe(true);
    expect(momentOf(item({ hitAt: 300, flags: all & ~bit })).steady).toBe(false);
    const held = poseAt(item({ hitAt: 300, angle: 2, flags: bit }), 300);
    expect(Math.hypot(held.dx, held.dy)).toBe(plan.steadyJoltL);
    expect(held.hurt).toBe(one);
  });

  it('draws the outline on his own picture, under his layers and never on the floor: every layer\'s white shape laid round its place, the dark line under the pale one, both whole', () => {
    const now = 300 + safety / 2;
    const over = { hitAt: 300, angle: 2 };
    const pose = poseAt(item(over), now);
    expect(pose.hurt).toBe(hurtWidth(momentOf(item(over)), now, h));
    const laid = paint(over, now);   // the sink throws on any stand-in shape: no ring on the floor
    const plain = paint({}, now);
    const names = [`${MOUNT}/flash-${pose.tail}`, `${MOUNT}/flash-horse-${pose.state}`, `${MOUNT}/flash-${pose.mane}`, `${KNIGHT}/flash-${pose.cape}`, `${KNIGHT}/flash-knight`];
    const ring = laid.slice(1, laid.length - (plain.length - 1));
    // the shadow first, then the outline, then the rig as it is laid without a hit
    expect(laid[0]).toEqual(plain[0]);
    expect(laid.slice(1 + ring.length).map((l) => l.frame)).toEqual(plain.slice(1).map((l) => l.frame));
    expect(ring.length % (names.length * 2)).toBe(0);
    const lays = ring.length / (names.length * 2);
    expect(lays).toBeGreaterThanOrEqual(8);
    const dark = ring.slice(0, ring.length / 2), pale = ring.slice(ring.length / 2);
    expect(new Set(dark.map((l) => l.tint))).toEqual(new Set([lineColour('edge_dark_rgb')]));
    expect(new Set(pale.map((l) => l.tint))).toEqual(new Set([lineColour('edge_ivory_rgb')]));
    for (const l of ring) expect(l.alpha).toBe(1);
    for (const [half, far] of [[dark, h.fromL + pose.hurt + h.rimL], [pale, h.fromL + pose.hurt]] as [Laid[], number][]) {
      names.forEach((name, i) => {
        const mine = half.slice(i * lays, (i + 1) * lays);
        expect(new Set(mine.map((l) => l.frame))).toEqual(new Set([name]));
        // round the layer's own place, each as far out as the line ends, evenly about it
        const own = laid.slice(1 + ring.length).find((l) => l.frame === name.replace('flash-', ''))!;
        for (const l of mine) {
          expect(Math.hypot(l.x - own.x, l.y - own.y)).toBeCloseTo(far, 9);
          expect([l.sx, l.sy, l.rot]).toEqual([own.sx, own.sy, own.rot]);
        }
        expect(mine.reduce((a, l) => a + l.x - own.x, 0)).toBeCloseTo(0, 9);
        expect(mine.reduce((a, l) => a + l.y - own.y, 0)).toBeCloseTo(0, 9);
      });
    }
    // the pale line is never thinner than the rule's least, whatever the facing or the squash of a turn
    expect(h.fromL + pose.hurt - (lineNumber('edge_dark_L') - lineNumber('edge_dark_inside_L'))).toBeGreaterThanOrEqual(lineNumber('edge_dark_L'));
    const turning = paint({ ...over, facing: -1, since: 300 + safety / 2 - 1 }, now);
    expect(turning.filter((l) => l.frame === `${KNIGHT}/flash-knight`)).toHaveLength(lays * 2);
  });

  it('lays no outline before the hit, after the safety, on a rider at no health, or where the painter is made without it (the proof\'s still of the flash as it was)', () => {
    const count = (laid: Laid[]): number => laid.filter((l) => part(l.frame).startsWith('flash-')).length;
    expect(count(paint({ hitAt: 300 }, 300))).toBeGreaterThan(0);
    expect(count(paint({ hitAt: 300 }, 299))).toBe(0);
    expect(count(paint({ hitAt: 300 }, 300 + safety))).toBe(0);
    expect(count(paint({ hitAt: 300, flags: FLAG.down }, 300))).toBe(0);
    expect(count(paint({}, 300))).toBe(0);
    const s = sink(300);
    riderPainter(every, CAPE, false)(item({ hitAt: 300 }), s.sink);
    expect(count(s.laid)).toBe(0);
    expect(s.laid).toEqual(paint({ hitAt: 300 }, 300).filter((l) => !part(l.frame).startsWith('flash-')));
  });

  it('lays the white shape of every layer over the rig while the flash is set', () => {
    const laid = paint({ flags: FLAG.flash }, 0).map((l) => part(l.frame));
    expect(laid.slice(-5)).toEqual([`flash-${rig.tail[1]}`, `flash-horse-${rig.gallop[0]}`, `flash-${rig.mane[0]}`, `flash-${rig.cape[0]}`, 'flash-knight']);
  });

  it('keeps the white shape whole in the flash as the game lays it (FLASH_LINE), and lays each layer\'s dark edge over its white shape where the painter is made with the line `edge` and the outline stands', () => {
    expect(FLASH_LINE).toBe('pale');
    const names = (now: number): string[] => {
      const pose = poseAt(item(), now);
      return [`flash-${pose.tail}`, `flash-horse-${pose.state}`, `flash-${pose.mane}`, `flash-${pose.cape}`, 'flash-knight'];
    };
    const edgeOf = (f: string): string => f.replace('flash-', 'edge-');
    const made = (over: Partial<WorldItem>, now: number, cape = CAPE): string[] => {
      const s = sink(now);
      riderPainter(every, cape, true, 'edge')(item(over), s.sink);
      return s.laid.map((l) => part(l.frame));
    };
    const lit = names(300);
    // the game's own: the five white shapes last, nothing over them, with the outline or without
    expect(paint({ flags: FLAG.flash, hitAt: 300 }, 300).map((l) => part(l.frame)).slice(-5)).toEqual(lit);
    // the line `edge`: every white shape with its own edge next over it, in the rig's order
    expect(made({ flags: FLAG.flash, hitAt: 300 }, 300).slice(-10)).toEqual(lit.flatMap((f) => [f, edgeOf(f)]));
    // at the same place, size and turn as the white shape under it
    const s = sink(300);
    riderPainter(every, CAPE, true, 'edge')(item({ flags: FLAG.flash, hitAt: 300, angle: 2 }), s.sink);
    const last = s.laid.slice(-10);
    // (the edge is its own picture, laid untinted; the shape under it is laid in the hit's colour: the tint is
    // left out of this expect since the hit's colour is the data's, and held by the tests of that colour below)
    for (let i = 0; i < last.length; i += 2) expect({ ...last[i + 1]!, frame: '', tint: 0 }).toEqual({ ...last[i]!, frame: '', tint: 0 });
    for (let i = 0; i < last.length; i += 2) expect([last[i]!.tint, last[i + 1]!.tint]).toEqual([hitPulseRgb(), 0xffffff]);
    // the cape without the rig's edge wears none over its white shape either
    expect(made({ flags: FLAG.flash, hitAt: 300 }, 300, 'bare').slice(-9)).toEqual(lit.flatMap((f) => (f.includes('cape') ? [f] : [f, edgeOf(f)])));
    // a flash with no outline standing (no hit, or the safety over) is the white shape whole
    expect(made({ flags: FLAG.flash }, 300).slice(-5)).toEqual(lit);
    expect(made({ flags: FLAG.flash }, 300).slice(-6, -5)[0]!.startsWith('flash-')).toBe(false);
    expect(made({ flags: FLAG.flash, hitAt: 300 }, 300 + safety).slice(-5)).toEqual(names(300 + safety));
    // and without the flash the line changes nothing
    expect(made({ hitAt: 300 }, 300)).toEqual(paint({ hitAt: 300 }, 300).map((l) => part(l.frame)));
  });

  it('lays the hit\'s white shape under the three values of flashing: whole while the item carries flash (on), at the cap of rig.json while it carries hitTint and no flash (reduced), and nothing over him with neither (off)', () => {
    const all = Object.values(FLAG as unknown as Record<string, number>).reduce((x, y) => x | y, 0);
    // the sheets' word's own name (src/world/sheets/words.ts); no other flag of this tree holds its bit
    const cap = FLAG.hitTint;
    expect(cap & all & ~FLAG.hitTint).toBe(0);
    expect(flashShare(cap)).toBe(rig.look.flashCap);
    expect(rig.look.flashCap).toBeGreaterThan(0);
    expect(rig.look.flashCap).toBeLessThan(1);
    expect(flashShare(FLAG.flash, cap)).toBe(1);
    expect(flashShare(FLAG.flash | cap, cap)).toBe(1);
    expect(flashShare(cap, cap)).toBe(rig.look.flashCap);
    expect(flashShare(all & ~FLAG.flash & ~cap, cap)).toBe(0);
    expect(flashShare(0, cap)).toBe(0);
    const white = (laid: Laid[]): Laid[] => laid.filter((l) => part(l.frame).startsWith('flash-'));
    const made = (flashing: 'reduced' | 'off' | undefined, flags: number): Laid[] => {
      const s = sink(300);
      riderPainter(every, CAPE, true, FLASH_LINE, flashing ? { flashing } : {})(item({ flags }), s.sink);
      return s.laid;
    };
    const on = made(undefined, FLAG.flash), reduced = made('reduced', FLAG.flash), off = made('off', FLAG.flash);
    expect(white(on)).toHaveLength(5);
    // whole and not as light; its colour is the test after this one
    for (const l of white(on)) expect([l.alpha, l.add]).toEqual([1, false]);
    // reduced: the same five shapes at the same places, at the cap's share, so his colours stand under them
    expect(white(reduced).map((l) => ({ ...l, alpha: 1 }))).toEqual(white(on));
    for (const l of white(reduced)) expect(l.alpha).toBe(rig.look.flashCap);
    // off: never a white shape; the rig as it is laid with no flash
    expect(white(off)).toHaveLength(0);
    expect(off).toEqual(made(undefined, 0));
    // the rig under the white shape is the same under all three
    const under = (laid: Laid[]): Laid[] => laid.filter((l) => !part(l.frame).startsWith('flash-'));
    expect(under(on)).toEqual(under(off));
    expect(under(reduced)).toEqual(under(off));
    // with no flash on the item the proof's word lays nothing
    expect(made('reduced', 0)).toEqual(made(undefined, 0));
    const said = paint({ flags: cap }, 300);
    expect(white(said)).toHaveLength(5);
    for (const l of white(said)) expect(l.alpha).toBe(rig.look.flashCap);
  });

  // THE COLOUR OF HIS OWN FLASH AT A HIT (kit/addenda/047-a-hits-pulse-is-warm-white.md, rule 4: `The knight is not
  // ruled here. His own flash at a hit stays as it is built until a sheet of his shows it in this colour`; the sheet:
  // assets-src/rider/flash-colour-look.py, Dec 7, 2026; the mapper's row O1889, its painter's by rule 24, his pick
  // YES). The colour is the data's, read by the bodies' one reader (rule 2: read, not typed) and typed in no test.
  const shapes = (laid: Laid[]): Laid[] => laid.filter((l) => part(l.frame).startsWith('flash-'));

  it('lays the shape of a hit in the colour of the data\'s HitFlash_rgb, the colour every foe\'s pulse is laid in: whole with Flashing on and at the cap with reduced', () => {
    for (const flags of [FLAG.flash, FLAG.hitTint]) {
      const laid = shapes(paint({ flags }, 300));
      expect(laid).toHaveLength(5);
      expect(new Set(laid.map((l) => l.tint))).toEqual(new Set([hitPulseRgb()]));
    }
  });

  it('lays the shape of the hit that felled him in that colour too, on the pose he was struck in', () => {
    for (const bit of [FLAG.flash, FLAG.hitTint]) {
      const laid = shapes(paint({ state: 'down', stateSince: 300, flags: FLAG.down | bit, hitAt: 300, endAt: 400 }, 300, every, 0));
      expect(laid).toHaveLength(5);
      expect(new Set(laid.map((l) => l.tint))).toEqual(new Set([hitPulseRgb()]));
    }
  });

  // The golden aura of a rise: game-plan/SCREENS-run.md l.1130, l.1143; the manager's BUILD-31 (e).
  const a = plan.aura;
  const life = settingNumber('revive_safety_s') * hz;
  const risen = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ state: 'risen', stateSince: 300, until: 300 + life, speed: 0, ...over });

  it('reads the gold of the safety after a rise from the plan\'s one gold, and the aura as a share while the item says risen (the look itself: aura.test.ts)', () => {
    expect(a.gold).toBe(lineColour('elite_rim_gold_rgb'));
    expect(poseAt(item(risen({ flags: FLAG.down })), 300).aura).toBe(0);
    expect(poseAt(item(risen()), 300).aura).toBe(1);
    expect(poseAt(item(risen()), 300 + life).aura).toBe(0);
  });

  it('lays no line of a hit over the gold of a rise, and the rig as it is when the safety has ended or with no rise', () => {
    const now = 300 + life / 2;
    const plain = paint({ speed: 0 }, now);
    // with a hit told too (the hit that felled him): the gold alone, no line of a hit over it
    const both = paint(risen({ hitAt: 300, endAt: 300 + life }), now);
    expect(both.filter((l) => l.tint === a.gold).length).toBeGreaterThan(0);
    expect(both.filter((l) => l.tint === h.dark || l.tint === h.pale)).toEqual([]);
    expect(both).toEqual(paint(risen(), now));
    expect(paint(risen(), 300 + life)).toEqual(paint({ speed: 0 }, 300 + life));
    expect(paint({ speed: 0, stateSince: 300, until: 300 + life }, now)).toEqual(plain);
  });

  // The death moment: kit/addenda/012-sizes-and-lengths.md, rule 4; game-plan/SOUND.md M013, M014. Its age is
  // the sink's `sinceEnd`, the gate's ticks since the run's end (the lead's ruling of Dec 3, 2026, R79): the
  // world's clock stands still then, and so does `sink.now`.
  const death = plan.deathTicks;
  const fallen = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ state: 'down', stateSince: 300, flags: FLAG.down, ...over });

  it('reads the length of the death moment by its name in the data', () => {
    expect(death).toBe(settingNumber('death_moment_s') * hz);
    expect(death).toBeGreaterThan(0);
  });

  it('plays the fall in the death moment by the sink\'s ticks since the end, never by the world\'s clock: after the white\'s length the horse rears and comes down, the knight is thrown from the saddle to the ground behind it and lies there; the last picture where the scene gives no such ticks (the eased play is held in fall-eased.test.ts)', () => {
    const play = rig.fallPlay;
    const flash = plan.flashTicks, span = death - flash;
    expect(fallAt(item(), flash, death, flash)).toBeNull();
    expect(fallAt(item({ state: 'risen' }), flash, death, flash)).toBeNull();
    expect(poseAt(item({ flags: FLAG.down }), 300, plan, undefined, flash).fall).toBeNull();
    // the white's length: no fall yet, he stands in the pose he was struck in
    for (const since of [-1, 0, flash - 1]) expect(fallAt(item(fallen()), since, death, flash)).toBeNull();
    // the horse: its standing key first, a rearing key at the top of the rear, the standing key last
    const first = fallAt(item(fallen()), flash, death, flash)!;
    expect(first.state).toBe(rig.halt[0]);
    expect(rig.rear).toContain(fallAt(item(fallen()), flash + play.rise * span, death, flash)!.state);
    expect(fallAt(item(fallen()), death, death, flash)!.state).toBe(rig.halt[0]);
    // the knight: out of the standing key's saddle, along an arc, down behind the horse
    expect(first.key).toBe(rig.fall[0]);
    expect(first.at).toEqual(rig.states[rig.halt[0] as keyof typeof rig.states].seat);
    const mid = fallAt(item(fallen()), flash + play.fly * span / 2, death, flash)!;
    expect(mid.key).toBe(rig.fall[0]);
    expect(mid.at[0]!).toBeCloseTo((first.at[0]! + play.land[0]!) / 2, 9);
    expect(mid.at[1]!).toBeCloseTo((first.at[1]! + play.land[1]!) / 2 - play.arc, 9);
    const landed = fallAt(item(fallen()), flash + play.fly * span, death, flash)!;
    expect(landed).toMatchObject({ key: rig.fall[1], at: play.land, rot: 0 });
    expect(play.land[0]!).toBeLessThan(rig.states['halt-1'].dock[0]!);
    // the last picture: where the sink gives no ticks since the end, and from the moment's end on
    const last = fallAt(item(fallen()), death, death, flash)!;
    expect(fallAt(item(fallen()), undefined, death, flash)).toEqual(last);
    expect(fallAt(item(fallen()), death * 3, death, flash)).toEqual(last);
    // the world's clock and the tick of the end move nothing of it
    for (const since of [flash, death / 2, death]) {
      const a = poseAt(item(fallen()), 300, plan, undefined, since), b = poseAt(item(fallen({ stateSince: 7 })), 9000, plan, undefined, since);
      expect(b.fall).toEqual(a.fall);
      expect(b.state).toBe(a.state);
    }
    expect(poseAt(item(fallen()), 300, plan, undefined, flash).fall).not.toEqual(poseAt(item(fallen()), 300, plan, undefined, death).fall);
  });

  it('lays the fall as the tail, the horse, the mane and the knight\'s one key, each with its outline pair, whole and not faint, with no outline of a hurt and no aura; mirrored by his facing', () => {
    for (const since of [plan.flashTicks, death / 2, death]) {
      const pose = poseAt(item(fallen({ hitAt: 300, endAt: 400 })), 300, plan, undefined, since);
      expect(pose.fall).not.toBeNull();
      expect([pose.hurt, pose.aura]).toEqual([0, 0]);
      const laid = paint(fallen({ hitAt: 300, endAt: 400, angle: 2 }), 300, every, since);
      const names = [pose.tail, `horse-${pose.state}`, pose.mane].map((k) => `${MOUNT}/${k}`).concat(`${KNIGHT}/${pose.fall!.key}`);
      expect(laid.map((l) => l.frame)).toEqual([SHADOW_FRAME, ...names.flatMap((n) => [n, n.replace('/', '/edge-')])]);
      for (const l of laid.slice(1)) expect(l.alpha).toBe(1);
      const horse = laid.find((l) => l.frame === `${MOUNT}/horse-${pose.state}`)!;
      const knight = laid.find((l) => l.frame === `${KNIGHT}/${pose.fall!.key}`)!;
      // The horse turns about its hind hooves. The fall is from the saddle, without the seated bend.
      const here = [pose.pivot[0]! - pose.pivot[0]! * Math.cos(pose.turn) + pose.pivot[1]! * Math.sin(pose.turn), pose.pivot[1]! - pose.pivot[0]! * Math.sin(pose.turn) - pose.pivot[1]! * Math.cos(pose.turn)];
      expect(knight.x - horse.x).toBeCloseTo(pose.fall!.at[0]! - here[0]!, 9);
      expect(knight.y - horse.y).toBeCloseTo(pose.fall!.at[1]! - here[1]!, 9);
      expect(knight.rot).toBe(pose.fall!.rot);
      const left = paint(fallen({ facing: -1, angle: 2 }), 300, every, since);
      const horseL = left.find((l) => l.frame === `${MOUNT}/horse-${pose.state}`)!, knightL = left.find((l) => l.frame === `${KNIGHT}/${pose.fall!.key}`)!;
      expect(knightL.x - horseL.x).toBeCloseTo(-(pose.fall!.at[0]! - here[0]!), 9);
      expect(knightL.sx).toBe(-knight.sx);
      expect(knightL.rot).toBeCloseTo(-pose.fall!.rot, 12);
    }
    // the same moment gives the same picture: nothing but the item and the sink's ticks is read
    expect(paint(fallen(), 300, every, death / 2)).toEqual(paint(fallen(), 300, every, death / 2));
    // the sink's ticks since the end are what moves it: the same item at the same world tick, two pictures
    expect(paint(fallen(), 300, every, plan.flashTicks)).not.toEqual(paint(fallen(), 300, every, death));
  });

  it('lays the white shape of the hit that felled him for the flash\'s own ticks since the end and not a tick more: the world\'s tick stands in the death moment, so the item\'s flash bit never ends by it (seen on a death by the rules, the scene\'s rev 05e31912)', () => {
    const flashTicks = proseNumber('flash_hit_pulse_s') * stepHz();
    const whites = (laid: Laid[]): string[] => laid.map((l) => part(l.frame)).filter((n) => n.startsWith('flash-'));
    expect(flashTicks).toBeGreaterThan(0);
    expect(flashTicks).toBeLessThan(death);
    for (const bit of [FLAG.flash, FLAG.hitTint]) {
      const over = fallen({ hitAt: 300, endAt: 400 });
      const felled = { ...over, flags: (over.flags ?? 0) | bit };
      for (const since of [0, flashTicks - 1]) {
        // on the pose he was struck in (the lead's ruling of Dec 6, 2026, 9:34 AM MT): his five layers, the knight in the saddle
        const laid = paint(felled, 300, every, since);
        expect(whites(laid).length).toBe(5);
        for (const l of laid.filter((x) => part(x.frame).startsWith('flash-'))) expect(l.alpha).toBe(bit === FLAG.flash ? 1 : rig.look.flashCap);
      }
      for (const since of [flashTicks, flashTicks + 1, death / 2, death, death * 2]) expect(whites(paint(felled, 300, every, since))).toEqual([]);
      // a tree whose sink says no ticks since the end: the last picture of the fall, and no white shape on it
      expect(whites(paint(felled, 300, every))).toEqual([]);
      // and he falls the same with the bit as without it
      expect(paint(felled, 300, every, death / 2)).toEqual(paint(over, 300, every, death / 2));
    }
    // a living rider's flash is the scene's bit alone, whatever the sink says of an end
    expect(whites(paint({ flags: FLAG.flash }, 300, every, death)).length).toBe(5);
  });

  // THE MAPPER'S ROW O673, MY PICK OF Dec 9, 2026, 3:28 PM MT: `the fall plays the same under Reduce Motion` (the plan
  // names, of the rider under Reduce Motion, the hit's jolt alone). A pin of the pick as built: green when written.
  it('plays the same fall under Reduce Motion; only the seated bend and its collar differ during the held pose', () => {
    const steadied = (over: Partial<WorldItem>): Partial<WorldItem> => ({ ...over, flags: (over.flags ?? 0) | FLAG.reduceMotion });
    // felled by no hit the world's tick still tells (the press of Fall): the same pictures whole
    const lone = fallen({ endAt: 400 });
    for (let since = 0; since <= death; since++) expect(paint(steadied(lone), 300, every, since)).toEqual(paint(lone, 300, every, since));
    expect(paint(steadied(lone), 300, every)).toEqual(paint(lone, 300, every));
    // A held hit at angle zero: normalize only the cape's attachment and the seated bend.
    const hit = fallen({ hitAt: 300, endAt: 400 });
    for (let since = 0; since <= death; since++) {
      const a = paint(steadied(hit), 300, every, since), b = paint(hit, 300, every, since);
      if (since >= plan.flashTicks) {
        expect(a).toEqual(b);
        expect(b).toEqual(paint(lone, 300, every, since));
        continue;
      }
      expect(a).toHaveLength(b.length);
      for (const [i, layer] of b.entries()) {
        const { x, bend, ...rest } = layer;
        const { x: stillX, bend: stillBend, ...still } = a[i]!;
        expect(rest).toEqual(still);
        const cape = layer.frame.startsWith(KNIGHT + '/') && layer.frame.includes('cape');
        expect(x - stillX).toBeCloseTo(cape ? (plan.recoilL - plan.steadyJoltL) * collarShare : 0, 10);
        const seated = layer.frame === KNIGHT + '/knight' || layer.frame === KNIGHT + '/edge-knight';
        expect(bend?.dx ?? 0).toBe(seated ? plan.recoilL : 0);
        expect(stillBend?.dx ?? 0).toBe(seated ? plan.steadyJoltL : 0);
      }
    }
  });

  it('lays no white shape of a hit where no hit can be told by the world\'s ticks: under the revive prompt (the world stands, the bit of the hit that felled him stands with it) and through the safety of a rise (no hit lands in it; the bit is that hit\'s, left over)', () => {
    const white = (laid: Laid[]): Laid[] => laid.filter((l) => part(l.frame).startsWith('flash-') && l.tint === hitPulseRgb() && !l.add);
    for (const bit of [FLAG.flash, FLAG.hitTint]) {
      // under the prompt: no health, the run not ended; the same picture with the bit as without it
      for (const now of [300, 301, 330]) {
        expect(white(paint({ flags: FLAG.down | bit, hitAt: 300 }, now))).toEqual([]);
        expect(paint({ flags: FLAG.down | bit, hitAt: 300 }, now)).toEqual(paint({ flags: FLAG.down, hitAt: 300 }, now));
      }
      // through the rise's safety, from its first tick to its last; the aura stands
      for (const now of [300, 301, 302, 300 + life / 2, 300 + life - 1]) {
        const laid = paint(risen({ flags: bit }), now);
        expect(white(laid)).toEqual([]);
        expect(laid).toEqual(paint(risen(), now));
        expect(laid.some((l) => l.add)).toBe(true);
      }
      // the safety over: a hit's white shape is laid again
      expect(white(paint(risen({ flags: bit }), 300 + life)).length).toBe(5);
    }
    // a living rider outside a rise: as before
    expect(white(paint({ flags: FLAG.flash }, 300)).length).toBe(5);
  });

  it('lays no outline of a hit through the safety of a rise: the aura is that safety\'s picture, and the hit is the one that felled him (seen on a rise by the rules: a white line of a hit round a rising knight)', () => {
    const safety = settingNumber('safety_after_hit_s') * hz;
    // felled on tick 299, risen on tick 300: the hit's own safety would still run
    expect(hurtWidth(momentOf(item({ hitAt: 299 })), 300, plan.hurt)).toBeGreaterThan(0);
    for (const now of [300, 301, 299 + safety - 1, 300 + life - 1]) {
      const pose = poseAt(item(risen({ hitAt: 299 })), now);
      expect(pose.aura).toBeGreaterThan(0);
      expect(pose.hurt).toBe(0);
    }
    // once the hit's throw is over, the picture is the one of a rise with no hit told
    const calm = 299 + settingNumber('safety_after_hit_s') * hz - 1;
    expect(paint(risen({ hitAt: 299 }), calm)).toEqual(paint(risen(), calm));
    // the rise's safety over: a hit is outlined as ever
    expect(poseAt(item(risen({ hitAt: 300 + life })), 300 + life).hurt).toBe(plan.hurt.peakL);
  });

  it('draws the rider at no health still', () => {
    const a = paint({ flags: FLAG.down }, 10), b = paint({ flags: FLAG.down }, 400);
    expect(a).toEqual(b);
    expect(rig.halt).toContain(poseAt(item({ flags: FLAG.down }), 10).state);
  });

  // BUILD-37 10 (b), the manager's word through the lead (Dec 3, 10:51 PM MT): `Faint is not the plan's`;
  // game-plan/SCREENS-run.md l.1129, `nothing is tinted within 4 L of the rider's ground pivot`.
  it('draws the rider at no health whole under the revive prompt: no share of alpha on his pictures, and his shadow at its own', () => {
    const a = paint({ flags: FLAG.down }, 300);
    expect(a.length).toBeGreaterThan(1);
    expect(a[0]!.alpha).toBe(plan.shadowAlpha);
    for (const l of a.slice(1)) expect(l.alpha).toBe(1);
  });

  it('lays nothing where the pack does not hold the horse, and only what it holds', () => {
    expect(paint({}, 0, () => null)).toEqual([]);
    const some: FrameBook = (name) => (name.includes('edge-') || name === SHADOW_FRAME ? null : every(name));
    expect(paint({}, 0, some).map((l) => l.frame).some((f) => f.includes('edge-') || f === SHADOW_FRAME)).toBe(false);
  });

  it('steps there and back over a row of keys', () => {
    expect([0, 1, 2, 3, 4, 5].map((s) => pingPong(s, 3))).toEqual([0, 1, 2, 1, 0, 1]);
    expect(pingPong(7, 1)).toBe(0);
  });
});
