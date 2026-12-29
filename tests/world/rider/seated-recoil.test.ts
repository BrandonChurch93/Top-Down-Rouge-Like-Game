// G1, LR69: a hit moves the painted knight, never his mount. Observe the painter's actual calls,
// not just the pose it was given. The ink and the outlines must stay on the same moving key.
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { HOLY, KNIGHT, MOUNT, SHADOW_FRAME, aimAt, lanceAt, muzzleAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';
import { collarShare, helmY, tipShare } from './seated-marks';

const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });
const plan = riderPlan();
const HIT = 17;
const bearings = [0, Math.PI / 2, Math.PI, -Math.PI / 2, Math.PI / 4, -3 * Math.PI / 4];
const body = KNIGHT + '/knight';
const edge = KNIGHT + '/edge-knight';
const raised = rig.wing.raised;
const item = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: '', t: 0, value: 1, flags: 0, speed: plan.rideSpeed, ...over,
});
const paint = riderPainter(() => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 }));
function calls(rider: WorldItem, now: number, sinceEnd?: number) {
  const ink: Parameters<WorldSink['picture']>[] = [];
  const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
  paint(rider, { now, sinceEnd, add() { throw new Error('stand-in'); },
    picture: (...args) => { ink.push(args); }, shapeOf: (...args) => { shapes.push(args); } });
  return { ink, shapes };
}

for (const facing of [-1, 1] as const) {
  it(`moves the outlined Greatsword through guard without rotating the boar facing ${facing}`, () => {
    const rider = item({ facing, mountId: 'mount_giant_boar', starterId: 'greatsword' });
    const draw = (swordSweep: number, flags = 0) => calls({ ...rider, swordSweep, flags }, HIT).ink;
    const guard = draw(0);
    const rotation = (ink: typeof guard, key: string) => ink.find(([name]) => name === key + '-greatsword')![5];
    const boar = (ink: typeof guard) => ink.filter(([name]) => name.startsWith('ride-mount_giant_boar/'));
    expect(boar(guard).length).toBeGreaterThan(0);
    for (const sense of [-1, 1]) {
      const cut = draw(sense);
      expect((rotation(cut, body) - rotation(guard, body)) * sense).toBeGreaterThan(0);
      expect(rotation(cut, edge)).toBe(rotation(cut, body));
      expect(boar(cut)).toEqual(boar(guard));
      expect(draw(sense, FLAG.reduceMotion)).toEqual(draw(0, FLAG.reduceMotion));
    }
  });
}

// Independent landmarks of the rounded stroke: age / duration, distance / amplitude.
// The first and last tenth of each half stroke accelerate and brake symmetrically.
const stroke = [
  [0, 0], [0.025, 1 / 72], [0.05, 1 / 18], [0.25, 1 / 2], [0.45, 17 / 18],
  [0.475, 71 / 72], [0.5, 1], [0.525, 71 / 72], [0.55, 17 / 18], [0.75, 1 / 2],
  [0.95, 1 / 18], [0.975, 1 / 72], [1, 0], [1 + 1 / plan.recoilTicks, 0],
] as const;

for (const facing of [-1, 1] as const) for (const speed of [0, plan.rideSpeed]) {
  it(`keeps the horse, its wings and its shadow anchored at speed ${speed} facing ${facing}`, () => {
    const clear = item({ facing, speed, look: HOLY + raised.fromStage });
    const mount = (r: WorldItem, now: number) => calls(r, now).ink.filter(([key]) =>
      key === SHADOW_FRAME || key.startsWith(MOUNT + '/'));
    for (const angle of bearings) {
      const hurt = { ...clear, hitAt: HIT, angle };
      for (const [phase, share] of stroke) {
        const age = phase * plan.recoilTicks;
        const now = HIT + age;
        const plain = mount(clear, now), actual = mount(hurt, now);
        const horse = (row: typeof plain) => row.find(([key]) => key.startsWith(MOUNT + '/horse-'))!;
        expect(plain.map(([key]) => key)).toContain(MOUNT + '/' + raised.near);
        expect(horse(plain)[0]).toContain(speed === 0 ? 'halt-' : 'gallop-');
        expect(horse(actual), `horse at contact + ${age}, angle ${angle}`).toEqual(horse(plain));
        expect(actual).toEqual(plain);
        expect(muzzleAt(hurt, now)).toEqual(muzzleAt(clear, now));
        const { ink, shapes } = calls(hurt, now);
        const knight = ink.find(([name]) => name === body)!;
        const neutral = calls(clear, now).ink;
        expect(knight.slice(0, 11)).toEqual(neutral.find(([name]) => name === body));
        const bend = knight[12];
        const far = plan.recoilL * share;
        const dx = far * Math.cos(angle), dy = far * Math.sin(angle);
        if (far > 0) {
          expect(bend?.seated).toBe(true);
          expect(bend!.from).toBe(0);
          expect(bend!.to).toBeCloseTo(helmY, 12);
          expect(bend!.dx).toBeCloseTo(dx, 12);
          expect(bend!.dy).toBeCloseTo(dy, 12);
        } else {
          expect(bend).toBeUndefined();
          expect(ink).toEqual(neutral);
        }
        expect(ink.find(([name]) => name === edge)![12]).toEqual(bend);
        for (const [key, x, y] of ink.filter(([name]) => name.includes('cape'))) {
          const original = neutral.find(([name]) => name === key)!;
          expect(x - original[1]).toBeCloseTo(dx * collarShare, 12);
          expect(y - original[2]).toBeCloseTo(dy * collarShare, 12);
        }
        expect(shapes.filter(([name]) => name === body).length).toBeGreaterThan(0);
        for (const shape of shapes) expect(shape[11]).toEqual(shape[0] === body ? bend : undefined);
        for (const dir of [{ x: 0, y: -1 }, { x: -facing, y: 0 }, { x: facing, y: 2 }]) {
          expect(aimAt(hurt, now, dir, 'muzzle')).toEqual(aimAt(clear, now, dir, 'muzzle'));
          const before = aimAt(clear, now, dir, 'lance')!, after = aimAt(hurt, now, dir, 'lance')!;
          expect(after.x - before.x).toBeCloseTo(dx * tipShare, 12);
          expect(after.y - before.y).toBeCloseTo(dy * tipShare, 12);
        }
      }
    }
  });
}

it('joins the live stroke with continuous velocity, including rest at its ends and reversal', () => {
  const hurt = item({ hitAt: HIT, angle: 0 });
  const distance = (phase: number): number =>
    (calls(hurt, HIT + phase * plan.recoilTicks).ink.find(c => c[0] === body)![12]?.dx ?? 0) / plan.recoilL;
  const step = 1e-5;
  for (const phase of [0, 0.05, 0.45, 0.5, 0.55, 0.95, 1]) {
    const left = (distance(phase) - distance(phase - step)) / step;
    const right = (distance(phase + step) - distance(phase)) / step;
    const speed = phase === 0 || phase === 0.5 || phase === 1 ? 0 : Math.sign(0.5 - phase) * 20 / 9;
    expect(left).toBeCloseTo(speed, 3);
    expect(right).toBeCloseTo(speed, 3);
  }
});

it('charts the full-width hit including its flash rim but keeps a narrow flip on the row bend', () => {
  const flash = { body: [1], light: [1], edge: true, own: true, pale: 'plan' as const, reduced: { body: [], light: [] } };
  const rim = KNIGHT + '/rim-knight';
  for (const flipTicks of [0, 2]) {
    const draw = riderPainter(() => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 }), undefined, true, undefined, { flash, flipTicks });
    for (const facing of [-1, 1] as const) for (const age of [0, 0.5]) {
      const seen = new Set<string>();
      draw(item({ facing, since: HIT, hitAt: HIT, flags: FLAG.flash }), {
        now: HIT + age, add() { throw new Error('stand-in'); },
        picture(...args) {
          const key = args[0], bend = args[12];
          if (key === body || key === edge || key === rim) seen.add(key);
          if (!seen.has(key) || age === 0) expect(bend).toBeUndefined();
          else if (flipTicks === 0) expect(bend?.seated).toBe(true);
          else {
            expect(bend).toBeDefined();
            expect(bend).not.toHaveProperty('seated');
          }
        },
      });
      expect(seen).toEqual(new Set([body, edge, rim]));
    }
  }
});

it('joins the flash, edges and both rings to the bent ink; the cape translates, never bends', () => {
  for (const flags of [FLAG.flash, FLAG.hitTint, FLAG.hitTint | FLAG.reduceMotion]) for (const age of [0, plan.recoilTicks / 4]) {
    expect(age).toBeLessThan(plan.flashTicks);
    const { ink, shapes } = calls(item({ hitAt: HIT, angle: Math.PI / 4, flags }), HIT + age);
    const knight = ink.find(([name]) => name === body)!;
    const bend = knight[12];
    const expected = flags & FLAG.reduceMotion ? plan.steadyJoltL : age === 0 ? 0 : plan.recoilL / 2;
    expect(bend?.seated).toBe(expected === 0 ? undefined : true);
    if (expected === 0) expect(bend).toBeUndefined();
    else expect(Math.hypot(bend!.dx, bend!.dy)).toBeCloseTo(expected, 12);
    expect(ink.find(([name]) => name === edge)![12]).toEqual(bend);
    for (const c of ink) if (c[0] !== body && c[0] !== edge) expect(c[12]).toBeUndefined();
    const whites = shapes.slice(-5);
    expect(whites.map(s => s[0])).toEqual(ink.slice(1).filter(c => !c[0].includes('/edge-')).map(c => c[0]));
    for (const s of whites) {
      const base = ink.find(c => c[0] === s[0])!;
      expect(s.slice(1, 6)).toEqual(base.slice(1, 6));
      expect(s[6]).toBe(plan.flashRgb);
      expect(s[7]).toBe(flags & FLAG.flash ? .62 : rig.look.flashCap);
    }
    const rings = shapes.slice(0, -5);
    expect(new Set(rings.filter(s => s[0] === body).map(s => s[6]))).toEqual(new Set([plan.hurt.dark, plan.hurt.pale]));
    for (const s of shapes) expect(s[11]).toEqual(s[0] === body ? bend : undefined);
  }
});

it('holds the seated flinch through lethal white; no stale bend on the fall or a rise', () => {
  const down = item({ hitAt: HIT, angle: 2, state: 'down', stateSince: HIT, flags: FLAG.down | FLAG.flash });
  const first = calls(down, HIT, 0);
  const held = first.ink.find(c => c[0] === body)![12];
  expect(Math.hypot(held!.dx, held!.dy)).toBeCloseTo(plan.recoilL, 12);
  expect(first.shapes.find(s => s[0] === body)![11]).toEqual(held);
  expect(calls(down, HIT, plan.flashTicks - 0.125)).toEqual(first);
  const fall = calls(down, HIT, plan.flashTicks);
  expect(fall.shapes).toEqual([]);
  expect(fall.ink.some(c => c[0] === body || c[12])).toBe(false);
  expect(lanceAt(down, HIT, plan.flashTicks)).toBeNull();
  const risen = item({ state: 'risen', stateSince: HIT, until: HIT + plan.hurt.safetyTicks });
  const gold = calls(risen, HIT);
  expect(gold.ink.some(c => c[0] === KNIGHT + '/rim-knight')).toBe(true);
  expect(calls({ ...risen, hitAt: HIT - 1, flags: FLAG.flash }, HIT)).toEqual(gold);
});
