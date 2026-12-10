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
import type { LevelId } from '../../../src/sim/contract/index';
import { laneOf } from '../../../src/scenes/level/footprint';
import { hazardLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, until } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { across, along, backOf, edgesOf, expectKept } from './lane-read';
import { modelLessEdges } from './less-edges';
import { copy } from './run';

interface Seen { attack: string; once: boolean; box: boolean; tell: number; live: number; cut: number; start: number; len: number }

/**
 * Walk a fight to the end of its first loop, the scene shown every tick, and hold every lane of a run it
 * lays against the rule. Gives what was seen, a lane a row.
 */
function walk(f: BossFixture, each: () => void): Seen[] {
  const model = modelLessEdges();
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
      // The lane's back edge and its far edge along its way (lane-read.ts): a square lane says its rectangle.
      const edge = edgesOf(lane);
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
        expect(bodyAt + body.hurtRadius, where).toBeGreaterThan(edge.back - NEAR);
        expect(bodyAt - body.radius, where).toBeLessThan(edge.far);
        // The cut: the back of what hurts, or the back of his drawn circle where that circle lies on the lane.
        const bodyOn = bodyAt + body.radius > edge.back && bodyAt - body.radius < edge.far;
        const cut = Math.min(backOf(lane, h), bodyOn ? bodyAt - body.radius : Infinity);
        // What is kept: a round lane's or a square one's, as lane-read.ts holds it.
        const start = expectKept(it, lane, cut, where);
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

/**
 * The limit of a test of this file, in milliseconds: each rides the real rules on a fixture (the lead's rule 1
 * of Dec 4, 2026, 1:22 AM MT: a test that rides the real rules names its limit). A named number of its own.
 */
const RIDE_MS = 240_000;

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
  }, RIDE_MS);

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
  }, RIDE_MS);
});
