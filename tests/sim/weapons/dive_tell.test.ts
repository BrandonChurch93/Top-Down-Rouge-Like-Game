// THE TELL OF A DIVE, AT THE FOE (src/sim/weapons/storm_falcons.ts, `flock`: the Storm Falcons, the Storm
// Eagles and The Wild Hunt).
//
// THE ROW (the lead's, Dec 6, 2026, 5:41 PM MT: "a show at the foe for the dives of the Falcons, Eagles and
// the Wild Hunt"; the shape as the weapons builder settled it at 5:46 PM MT, as the Lance has its tell,
// knight_lance.ts): a shape of ITS OWN beside the dive's, phase 'tell' for its whole life, said again on
// every tick: a circle of the dive's own strike radius AT THE FOE THE DIVE GOES FOR, as he stands on that
// tick, from the tick the dive begins to the tick before its strike opens. The dive's own shape stays as it
// is, to the tick, and no hit moves (hits_before.test.ts carries the hits of the tree before the tell).
// PICK (storm_falcons.ts; the row names no place for a foe that is gone): a dive whose foe is gone flies on
// to the place it keeps for him and strikes there; the tell lies at that place, where the strike will open.
//
// RED FIRST on the src that said no tell: every case but the keeps. THE KEEPS: the dive's own shape is as
// it was (its place, its radius, its start, its end, its phase, its flight), tick by tick.
// The beds: the made ride of hits_before.ts (the crowd of still bodies), and the weapons' bed with one
// body laid by the test's hand; both on the view of 1 BY NAME (helper.ts, BED_VIEW). Every loop is a count
// of ticks or runs under the helper's bound. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { forward, run, runWhile, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';
import { MARK } from '../../../src/sim/weapons/shape_hits';
import { isWait, waitOf } from './falcons_wait';
import { HITS_MS, rideBed } from './hits_before';
import type { HitsRow } from './hits_before';

vi.setConfig({ testTimeout: HITS_MS });

/** The flocks: the Storm Falcons, the Storm Eagles (their evolved form) and The Wild Hunt (the fusion that keeps the falcons). */
const FLOCKS: HitsRow[] = [['storm_falcons', 'base'], ['storm_falcons', 'evolved'], ['the_wild_hunt', 'fusion']];

/** A dive as the flock keeps it (storm_falcons.ts, Dive): what a test reads of it. */
interface Dive { falcon: number; x: number; y: number; target: number; tx: number; ty: number; flyAt: Tick; until: Tick; radius: number; born: Tick }

/** The dives a flock keeps after a tick: the Falcons' in the slot's own, The Wild Hunt's in its flock's timers. */
function divesOf(fx: WeaponFixture): Dive[] {
  const own = fx.slot.own;
  const held = (own['flock'] ?? own) as Record<string, unknown>;
  return (held['dives'] ?? []) as Dive[];
}

/** The circles the weapon says that stand (no show of one step: the Eagles' lightning is one), with the tick they were read on. */
const circles = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.shape.kind === 'circle' && s.show !== true);

const at = (s: WeaponShape): Vec => {
  if (s.shape.kind !== 'circle') throw new Error('not a circle');
  return { x: s.shape.x, y: s.shape.y };
};
const radius = (s: WeaponShape): number => (s.shape.kind === 'circle' ? s.shape.r : NaN);

/** The dive's own shape, as the src before the tell said it and as it stays: at the falcon, of the dive's start. */
const own = (fx: WeaponFixture, d: Dive): WeaponShape[] => circles(fx).filter((s) => s.from === d.born && at(s).x === d.x && at(s).y === d.y);

/** The tells of a dive that lie at a place: a circle of the dive's start that is a tell and no shot in flight. */
const tellsAt = (fx: WeaponFixture, d: Dive, p: Vec): WeaponShape[] => circles(fx).filter((s) => s.from === d.born && s.phase === 'tell' && at(s).x === p.x && at(s).y === p.y);

/** True while a dive has not struck: it rises or flies. */
const out = (d: Dive): boolean => d.until < 0;

const keyOf = (d: Dive): string => `${d.falcon}@${d.born}`;
const cap = settingNumber('rank_cap');
const half = (n: number): number => n / 2;

/** A bed with one still body ahead of the knight, at half the reach, and the body. */
function one(id: DataId, form: Form): { fx: WeaponFixture; foe: Enemy } {
  const fx = weaponFixture(id, cap, form);
  const far = half(settingNumber('aim_reach_strongest_L'));
  const way = forward(fx);
  return { fx, foe: still(fx, way.x * far, way.y * far) };
}

/** The foe runs across the knight's way at the mount's speed, a step of the bed. */
function runs(fx: WeaponFixture, foe: Enemy): void {
  const way = forward(fx);
  const step = fx.state.build.derived.mountSpeed * stepSeconds();
  foe.prev = { ...foe.pos };
  foe.pos.x += -way.y * step;
  foe.pos.y += way.x * step;
}

for (const [id, form] of FLOCKS) {
  describe(`${id} (${form}): the tell of a dive, at the foe`, () => {
    it('THE KEEP, on the made ride: the dive\'s own shape stands as it was on every tick: at the falcon, the strike\'s radius, from the dive\'s start, a tell while it rises, a shot in flight while it flies, live while it strikes', () => {
      const { fx, span } = rideBed(id, form);
      let seen = 0;
      for (let i = 0; i < span; i++) {
        run(fx, 1);
        const now = fx.state.clock.tick - 1;
        for (const d of divesOf(fx)) {
          const shapes = own(fx, d).filter((s) => (out(d) ? s.until === now : s.until === d.until - 1));
          const rising = now < d.flyAt;
          const mine = shapes.filter((s) => s.phase === (rising ? 'tell' : 'live') && (s.flight === true) === (out(d) && !rising));
          expect(mine.length, `the dive ${keyOf(d)} at tick ${now}`).toBe(1);
          expect(radius(mine[0]!)).toBe(d.radius);
          seen += 1;
        }
      }
      expect(seen).toBeGreaterThan(1);
    });

    it('on the made ride: from the tick a dive begins to the tick before its strike opens one tell stands at its foe as he stands, a circle of the strike\'s radius; on the tick the strike opens it is gone; nothing else is said', () => {
      const { fx, bodies, span } = rideBed(id, form);
      const first = new Map<string, Tick>();
      const last = new Map<string, Tick>();
      const struck = new Map<string, Tick>();
      const born = new Map<string, Tick>();
      let flying = 0;
      for (let i = 0; i < span; i++) {
        run(fx, 1);
        const now = fx.state.clock.tick - 1;
        const dives = divesOf(fx);
        for (const d of dives) {
          const foe = bodies.find((e) => e.id === d.target)!;
          const tells = tellsAt(fx, d, foe.pos);
          born.set(keyOf(d), d.born);
          if (!out(d)) {
            // The strike is open: the tell is ended.
            expect(tells.length, `the dive ${keyOf(d)} at tick ${now}, its strike open`).toBe(0);
            if (!struck.has(keyOf(d))) struck.set(keyOf(d), now);
            continue;
          }
          expect(tells.length, `the dive ${keyOf(d)} at tick ${now}`).toBe(1);
          const tell = tells[0]!;
          expect(radius(tell)).toBe(d.radius);
          expect(tell.until).toBe(now);
          expect(tell.flight).toBeUndefined();
          if (!first.has(keyOf(d))) first.set(keyOf(d), now);
          last.set(keyOf(d), now);
          if (now >= d.flyAt) flying += 1;
        }
        // Nothing else: a circle that stands is a dive's own shape, or the tell of a dive that has not struck, or
        // it holds the contract's word (WeaponShape.what) and that word is the mark's (the_wild_hunt.ts; its
        // count and its place are held in the_wild_hunt_mark.test.ts).
        expect(circles(fx).filter((s) => !('what' in s)).length, `the circles at tick ${now}`).toBe(dives.length + dives.filter(out).length);
        // ... or it is the shape of a bird that waits (row O2951; falcons_wait.ts; held in
        // falcons_perch_shape.test.ts): of a bird that is in no dive, and with the birds in a dive the flock whole.
        for (const s of circles(fx).filter((x) => 'what' in x && !isWait(x))) expect(s.what, `a circle with a word at tick ${now}`).toBe(MARK);
        const waiting = circles(fx).map(waitOf).filter((w) => w !== undefined);
        const diving = new Set(dives.map((d) => d.falcon));
        expect(waiting.filter((w) => diving.has(w.bird)), `the waiting shapes of birds in a dive at tick ${now}`).toEqual([]);
        for (const w of waiting) expect(waiting.length + diving.size, `the flock at tick ${now}`).toBe(w.of);
      }
      // The case is the one named: dives began and struck in the ride, and a tell stood through a flight.
      expect(struck.size).toBeGreaterThan(1);
      expect(flying).toBeGreaterThan(0);
      for (const [key, tick] of struck) {
        expect(first.get(key), `the first tick of the tell of the dive ${key}`).toBe(born.get(key));
        expect(last.get(key)! + 1, `the tick after the last of the tell of the dive ${key}`).toBe(tick);
      }
    });

    it('a foe that runs: the tell lies where he stands on each tick, and goes with him', () => {
      const { fx, foe } = one(id, form);
      const places: Vec[] = [];
      let began = false;
      runWhile(fx, () => {
        const d = divesOf(fx)[0];
        if (d !== undefined) began = true;
        if (d !== undefined && out(d)) {
          const tells = tellsAt(fx, d, foe.pos);
          expect(tells.length, `at tick ${fx.state.clock.tick - 1}`).toBe(1);
          places.push(at(tells[0]!));
        }
        return !began || (d !== undefined && out(d));
      }, () => runs(fx, foe));
      expect(places.length).toBeGreaterThan(1);
      expect(places.at(-1)).not.toEqual(places[0]);
    });

    it.each(['while the bird rises', 'while the bird flies'])('a foe that is gone %s: the tell lies at the place the dive keeps for him to the tick before the strike, and the strike opens at that place', (when) => {
      const { fx, foe } = one(id, form);
      const flies = when === 'while the bird flies';
      // The foe runs until the dive has begun and, for the flight, until the bird has left its circle.
      runWhile(fx, () => {
        const d = divesOf(fx)[0];
        return d === undefined || (flies && fx.state.clock.tick - 1 < d.flyAt);
      }, () => runs(fx, foe));
      const d0 = divesOf(fx)[0]!;
      expect(out(d0)).toBe(true);
      expect(fx.state.clock.tick - 1 < d0.flyAt).toBe(!flies);
      foe.gone = true;
      let told = 0;
      let lastAt: Vec | undefined;
      runWhile(fx, () => {
        const d = divesOf(fx)[0];
        if (d === undefined || !out(d)) return false;
        const tells = tellsAt(fx, d, { x: d.tx, y: d.ty });
        expect(tells.length, `at tick ${fx.state.clock.tick - 1}`).toBe(1);
        expect(radius(tells[0]!)).toBe(d.radius);
        lastAt = at(tells[0]!);
        told += 1;
        return true;
      });
      expect(told).toBeGreaterThan(0);
      // The strike opened where the tell lay: the dive's place on the tick it struck.
      const d = divesOf(fx)[0]!;
      expect(out(d)).toBe(false);
      expect({ x: d.x, y: d.y }).toEqual(lastAt);
      expect(tellsAt(fx, d, { x: d.tx, y: d.ty }).length).toBe(0);
    });
  });
}
