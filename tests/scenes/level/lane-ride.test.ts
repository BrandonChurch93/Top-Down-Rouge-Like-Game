// The boss's own lanes of a run in the picture, made by the boss's module on its tests' fixture
// (tests/sim/boss/helpers.ts, the boss's builder's; read here, not changed): the Siege-Breaker's Charge (a
// lane that stays, its hurt a leading edge across it) and the lunges of the giant made of the Telegraphed
// Charger (a `once` lane, a box from the feet to the lunge's end, its hurt the ground the body swept in the
// tick). R53's half of the scene (the lead's order of Dec 3, 2026, 7:21 AM MT): the lane drawn from
// Hazard.mark, whole in the tell, and live "the part behind the body cleared, the part ahead kept", the cut
// never across the body that runs it (the lead's ruling of 8:41 AM MT). It is a
// walk of the boss's module with every other module a stub, no ride of the whole rules. No number of the
// game is typed: every place is the state's, every range a card's of the data.
import { describe, expect, it } from 'vitest';
import { enemyCardNumber, levels } from '../../../src/data/index';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import { laneOf } from '../../../src/scenes/level/footprint';
import type { Lane } from '../../../src/scenes/level/footprint';
import { hazardLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, until } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { copy } from './run';

/** The unit way along a lane: a square lane's own way (its two ends may be one place), a round one's by its two ends. */
function wayOf(lane: Lane): { x: number; y: number } {
  if ((lane.half ?? 0) > 0) return { x: Math.cos(lane.way ?? 0), y: Math.sin(lane.way ?? 0) };
  const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
  return { x: (lane.x1 - lane.x0) / len, y: (lane.y1 - lane.y0) / len };
}
/** How far along a lane's way a place lies, from the lane's first end. */
function along(lane: Lane, x: number, y: number): number {
  const u = wayOf(lane);
  return (x - lane.x0) * u.x + (y - lane.y0) * u.y;
}
/** How far off a lane's middle line a place lies, with its side. */
function across(lane: Lane, x: number, y: number): number {
  const u = wayOf(lane);
  return (x - lane.x0) * u.y - (y - lane.y0) * u.x;
}
/** The back of what hurts along the lane's way: its hindmost middle less its radius. */
function backOf(lane: Lane, h: Hazard): number {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error(`hazard ${h.id}: what hurts is a ${s.kind}; a capsule was read`);
  return Math.min(along(lane, s.x0, s.y0), along(lane, s.x1, s.y1)) - s.r;
}

interface Seen { attack: string; once: boolean; box: boolean; tell: number; live: number; cut: number; start: number; len: number }

/**
 * Walk a fight to the end of its first loop, the scene shown every tick, and hold every lane of a run it
 * lays against the rule. Gives what was seen, a lane a row.
 */
function walk(f: BossFixture, each: () => void): Seen[] {
  const model = new SceneModel();
  const seen = new Map<number, Seen>();
  until(f, () => {
    if (own(f).loop >= 1) return true;
    each();
    model.tick(f.state, []);
    const list: DrawItem[] = copy(model.list(f.state, 0));
    const body = bossBody(f);
    for (const h of f.state.hazards) {
      if (h.phase === 'spent' || h.mark?.kind !== 'lane') continue;
      const where = `${h.attack}, hazard ${h.id}, tick ${f.state.clock.tick}`;
      const lane = laneOf(h.mark.shape)!;
      const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
      const s = seen.get(h.id) ?? { attack: h.attack, once: h.once, box: h.mark.shape.kind === 'box', tell: 0, live: 0, cut: 0, start: 0, len };
      seen.set(h.id, s);
      // One thing of the list, a ground mark: a lane with a footprint is no missile, `once` or not.
      const got = list.filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
      expect(got.map((it) => it.kind), where).toEqual(['hazard']);
      const it = got[0]!;
      expect(it, where).toMatchObject({ mark: 'lane', look: hazardLook('capsule', h.class), form: h.phase });
      // A lane with square ends (a box's: footprint.ts, Lane) says its rectangle; a round one says none.
      const square = (lane.half ?? 0) > 0;
      // The lane's back edge and its far edge along its way, from its first end: its half width past its two
      // ends (a box's capsule lies in it end to end, so the same holds of a box longer than wide).
      const edge0 = square ? len / 2 - lane.half! : 0 - lane.r;
      const edge1 = square ? len / 2 + lane.half! : len + lane.r;
      if (h.phase === 'tell') {
        // The tell: the whole lane, its share counted from the tick its maker wrote.
        expect([it.x, it.y, it.x2, it.y2, it.size], where).toEqual([lane.x0, lane.y0, lane.x1, lane.y1, lane.r]);
        expect([it.size2, it.angle], where).toEqual([lane.half ?? 0, lane.way ?? 0]);
        expect(it.t, where).toBeCloseTo((f.state.clock.tick - h.tellAt!) / (h.liveAt - h.tellAt!));
        s.tell++;
      } else {
        // The strike: kept to the far end from the back of what hurts, or from the back of the body's circle
        // where that lies farther back (the lead's ruling of Dec 3, 2026, 8:41 AM MT), on the lane's own
        // line, never growing back. The body is where this picture draws it: at its place of the tick before.
        const bodyAt = along(lane, body.prev.x, body.prev.y);
        const bodyOff = Math.abs(across(lane, body.prev.x, body.prev.y));
        // He runs his own lane: he lies on its band, and what of him hurts reaches its back edge (a card's
        // lane starts at his front by his hurt radius, game-plan/ENEMIES-bosses.md l.153, so his drawn circle
        // may still stand behind it on the strike's first picture: the boss's builder's mail of Dec 3, 2026,
        // 5:54 PM MT).
        expect(bodyOff, where).toBeLessThan(lane.r + body.radius);
        expect(bodyAt + body.hurtRadius, where).toBeGreaterThan(edge0 - NEAR);
        expect(bodyAt - body.radius, where).toBeLessThan(edge1);
        // The cut: the back of what hurts, or the back of his drawn circle where that circle lies on the lane.
        const bodyOn = bodyAt + body.radius > edge0 && bodyAt - body.radius < edge1;
        const cut = Math.min(backOf(lane, h), bodyOn ? bodyAt - body.radius : Infinity);
        let start: number;
        if (!square) {
          // Round ends: the first end moved, the far end where it was; less left than the lane is wide = the far end.
          start = Math.max(0, Math.min(len, cut + lane.r));
          expect(along(lane, it.x, it.y), where).toBeCloseTo(start);
          expect([it.x2, it.y2, it.size, it.size2, it.angle], where).toEqual([lane.x1, lane.y1, lane.r, 0, 0]);
          expect(across(lane, it.x, it.y), where).toBeCloseTo(0);
        } else {
          // Square ends: what is kept is the rectangle from the cut to the far flat end, said by the item's
          // middle (between its two ends), its half length and its way.
          const back = Math.max(edge0, Math.min(edge1, cut));
          const mx = (it.x + it.x2) / 2;
          const my = (it.y + it.y2) / 2;
          expect(across(lane, mx, my), where).toBeCloseTo(0);
          expect(across(lane, it.x, it.y), where).toBeCloseTo(0);
          if (back >= edge1) {
            // Nothing is left: the far end's middle, with no width.
            expect([it.size, it.size2], where).toEqual([0, 0]);
            expect(along(lane, mx, my), where).toBeCloseTo(edge1);
          } else {
            expect(it.size, where).toBe(lane.r);
            expect(it.angle, where).toBe(lane.way);
            expect(along(lane, mx, my) - it.size2, where).toBeCloseTo(back);
            expect(along(lane, mx, my) + it.size2, where).toBeCloseTo(edge1);
            // The two ends: the capsule that lies in what is left, or one place where less is left than it is wide.
            const inner = Math.max(0, it.size2 - lane.r);
            expect(along(lane, it.x, it.y), where).toBeCloseTo(along(lane, mx, my) - inner);
            expect(along(lane, it.x2, it.y2), where).toBeCloseTo(along(lane, mx, my) + inner);
          }
          start = back + lane.r;
        }
        expect(start, where).toBeGreaterThanOrEqual(s.start - NEAR);
        // The cut edge never crosses the body: where anything is cut, it lies at the back of his circle or
        // behind it, wherever his circle lies on the lane.
        // (Something is cut where the kept part starts past the lane's own start by more than the rounding.)
        const some = start > NEAR;
        if (some && bodyOn) expect(start - lane.r, where).toBeLessThanOrEqual(bodyAt - body.radius + NEAR);
        s.start = start;
        if (some) s.cut++;
        s.live++;
      }
    }
    return false;
  }, 'the end of the first loop');
  return [...seen.values()];
}

describe('the boss\'s lanes of a run in the picture, on the boss\'s fixture', () => {
  it('the Siege-Breaker\'s Charge: the whole lane in the tell, cleared behind the leading edge in the strike', () => {
    // The first fight of the first level's list after its giant (tests/sim/boss/breaker.test.ts, `ogre`).
    const f = bossFixture();
    enter(f, levels[0]!.levels[0]!.fights.findIndex((x) => x.giantOf === undefined || x.giantOf === null));
    expect(own(f).kind).toBe('breaker');
    const lanes = walk(f, () => undefined);
    expect(lanes.length).toBeGreaterThan(0);
    for (const s of lanes) {
      expect(s.once, s.attack).toBe(false);
      expect(s.tell, s.attack).toBeGreaterThan(0);
      expect(s.live, s.attack).toBeGreaterThan(0);
      expect(s.cut, s.attack).toBeGreaterThan(0);
      // By the end of the run more than half of the lane lies cleared.
      expect(s.start, s.attack).toBeGreaterThan(s.len / 2);
    }
  });

  it('the giant Charger\'s lunges: a `once` lane with a box for a footprint is ground, whole in the tell, cleared behind the body in the strike', () => {
    const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';
    let where: { level: LevelId; fight: number } | null = null;
    for (const lv of levels[0]!.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Charger');
      if (fight >= 0 && !where) where = { level: `LA${levels[0]!.number}.${lv.level}` as LevelId, fight };
    }
    expect(where).not.toBeNull();
    const f = bossFixture({ level: where!.level });
    enter(f, where!.fight);
    expect(own(f).kind).toBe('giant');
    // The rider kept inside the Ram's range between two attacks, on the ring's middle side of the giant.
    const away = (enemyCardNumber(RAM, 'When', 'from_L') + enemyCardNumber(RAM, 'When', 'to_L')) / 2;
    const lanes = walk(f, () => {
      const o = own(f);
      if (o.phase === 'tell' || o.phase === 'strike' || o.phase === 'slam') return;
      const ring = f.state.boss!.ring!;
      const b = bossBody(f).pos;
      rideTo(f, at(b, Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0, away));
    });
    expect(lanes.length).toBeGreaterThan(0);
    for (const s of lanes) {
      expect(s.once, s.attack).toBe(true);
      expect(s.box, s.attack).toBe(true);
      expect(s.tell, s.attack).toBeGreaterThan(0);
      expect(s.live, s.attack).toBeGreaterThan(0);
      expect(s.cut, s.attack).toBeGreaterThan(0);
    }
  });
});
