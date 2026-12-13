// THE SAND-KHAN'S ENTRY TRAILS (MARKS 209; the lead's order mp165b of Dec 10, 2026, 2:38 AM MT: "the entry
// trails of the Sand-Khan stand as grounds under the word forkTrail and a player sees nothing until you name
// a line for the look: name it to him"; the boss roles builder's mail of 2:37 AM MT, the keeper's row O2238).
//
// THE PLAN (game-plan/boss-cards/LA4-scorched-wastes.md l.157, Outrider Fork): "two paired neutral tan
// sand-ripple trails race inward from the ring wall for `sandkhan.fork_trail_s` = 1.6 s to two entry marks
// 4.0 L left and right of the Khan, forming a readable V-fork"; l.151: "Paired neutral tan sand-ripple trails
// (1.6 s, never danger colour)"; l.160: "never deals damage from the sand trails". A harmless effect that
// spreads is things in motion, never a line or band that travels (LEAD-RULINGS.md, LR328 (2) and (7)).
//
// THE FORM IT REACHES THE PAINTER IN (the boss roles builder, STATED; src/contracts/world.ts, "On a warning
// whose `look` is the kind of a fight's neutral ground"; src/scenes/level/model.ts, fightGround): an item of
// the kind `warning`, its look the ground's word, `shape` capsule, `x`, `y` the wall's point, `x2`, `y2` the
// arm's entry mark, `size` nought, `since` the tick the call locks, `until` the tick the trail is over, and
// Reduce Motion's bit. THE SCENE LISTS IT ONLY WHERE THE LOOK HAS A LINE OF ITS OWN in the register.
//
// THE LAW ASKED:
//   - THE LINE: the marks' rows hold one row of the kind `warning` and this look, and with the marks named
//     the register answers the look with a painter that is not the painter of every warning;
//   - WIRED: on the real loop of LA4.4, the Sand-Khan's ring locked, a ground of the stated form laid by
//     hand in the fight's list is listed by the scene once, with the fields above, where the marks are named,
//     and not at all where they are not;
//   - THE DUST: things alone (rounds), in the land's dust and no other tone; nothing at the call's own tick;
//     nothing behind the wall's point, nothing beyond the entry mark, nothing farther off the trail's line
//     than the Fox's trail's bound; nothing ahead of the front;
//   - IT LIES STILL AND GROWS: a round once laid stays where it is, as it is, and never weaker, from tick to
//     tick; the dust's reach along the line never falls back; at the trail's last tick the dust has come to
//     the entry mark within the longest bare stretch the Fox's trail allows, with no longer bare stretch
//     behind it;
//   - REDUCE MOTION: no growth between steps: three pictures in the whole run, each a picture of the run
//     without it, changing at the data's steps of a mark;
//   - never a throw: an item with no second end, a trail of no length and a thing that is no item's numbers
//     lay nothing; an item with no ticks lays the whole trail;
//   - two trails of one fork are not one picture moved; the cost of the longest trail a ring holds is bound.
// The pieces that stand before the painter does are read as things that may not be there (red first).
// NOT ASKED: the look of a puff (trail.test.ts holds the Fox's, whose dust this is); a cut at the wall (the
// scene says none on a ground: model.ts, fightGrounds, NOT DONE); the real fork's two grounds, which stand in
// c8e9b5124b36f2207d43b5f974929c94c8018b43 and in no main (not fetched, at the lead's word).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { levels, proseNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { FightGround, LevelId } from '../../../src/sim/contract/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import * as numbers from '../../../src/world/marks/numbers';
import { TRAIL, landDust } from '../../../src/world/marks/numbers';
import { bossBody, bossFixture, tick, warn } from '../../sim/boss/helpers';
import { item, outline, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The word, read as a thing that may not be there yet; else the boss roles builder's own (FORK_TRAIL_KIND, STATED). */
const LOOK = (numbers as unknown as { FORK_TRAIL?: { look?: string } }).FORK_TRAIL?.look ?? 'forkTrail';
const DUST = landDust('LA4');
const EPS = 1e-9;
/** The test's own: the first tick of a hand-made trail, and its ticks: the plan's 1.6 s at the rules' 60 steps a second (the rules count their own). */
const SINCE = 1000;
const RUN = 96;
/** The test's own: the most ticks it waits for the ring to lock. */
const WAIT_LIMIT = 100_000;

interface Ends { x: number; y: number; x2: number; y2: number }
/** Two arms of a fork as a ring of 6 L could hold them, and the longest line such a ring holds. */
const LEFT: Ends = { x: -5.2, y: 3, x2: -0.4, y2: -3.6 };
const RIGHT: Ends = { x: 5.2, y: 3, x2: 0.4, y2: 4.4 };
const LONGEST: Ends = { x: -6, y: 0, x2: 6, y2: 0 };

const trailOf = (e: Ends, more: Partial<WorldItem> = {}): WorldItem =>
  ({ ...item('warning', { id: 0, look: LOOK, x: e.x, y: e.y, x2: e.x2, y2: e.y2, size: 0, value: 1 }), shape: 'capsule', since: SINCE, until: SINCE + RUN, ...more }) as WorldItem;

const marksOff = (): void => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
};
afterEach(marksOff);

/** The painter the register answers the look with, the marks named. */
function painter(): WorldPainter {
  installMarks();
  const by = lookFor('warning', LOOK, '');
  if (by === null) throw new Error('no painter answers the look');
  return by;
}
const paint = (it: WorldItem, now: number): Part[] => {
  const rec = recorder(1 / 32, now);
  painter()(it, rec.sink);
  return rec.parts;
};

/** A place by the trail's own line: how far along it from the wall's point, how far off it. */
function byLine(e: Ends, x: number, y: number): { along: number; off: number; len: number } {
  const len = Math.hypot(e.x2 - e.x, e.y2 - e.y);
  const ux = (e.x2 - e.x) / len, uy = (e.y2 - e.y) / len;
  return { along: (x - e.x) * ux + (y - e.y) * uy, off: Math.abs((x - e.x) * -uy + (y - e.y) * ux), len };
}
const keyOf = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join('|');
/** The farthest any round's rim reaches along the line. */
const reachOf = (e: Ends, parts: readonly Part[]): number => parts.reduce((most, p) => Math.max(most, ...outline(p, 32).map((q) => byLine(e, q.x, q.y).along)), 0);

describe('the line of the look', () => {
  it('the marks\' rows hold ONE row of the kind `warning` and the look, and the register answers it with a painter of its own', () => {
    expect(LOOK).toBe('forkTrail');
    expect(MARK_ROWS.filter(([kind, look]) => kind === 'warning' && look === LOOK)).toHaveLength(1);
    installMarks();
    const every = lookFor('warning', '', '');
    const own = lookFor('warning', LOOK, '');
    expect(every).not.toBeNull();
    expect(own).not.toBeNull();
    expect(own).not.toBe(every);
    // In every form the scene may ask with.
    for (const form of ['', 'tell', 'live']) expect(lookFor('warning', LOOK, form), form).toBe(own);
  });
});

describe('wired: the scene lists a ground of the word where the marks are named (LA4.4, the Sand-Khan\'s ring; the ground laid by hand in the stated form)', () => {
  it('listed once with the two ends, the two ticks and the side; not listed where the marks are not named; with Reduce Motion its bit', () => {
    const level = levels.find((l) => l.number === 4)!.levels.find((lv) => lv.level === 4)!;
    const fight = level.fights.findIndex((x) => x.role === 'Warlord');
    expect(fight).toBeGreaterThan(-1);
    const f = bossFixture({ level: 'LA4.4' as LevelId });
    const model = new SceneModel();
    warn(f, fight);
    model.tick(f.state, []);
    for (let i = 0; f.state.boss!.stage !== 'fight'; i++) {
      if (i > WAIT_LIMIT) throw new Error('the ring never locked');
      tick(f);
      model.tick(f.state, []);
    }
    const ring = f.state.boss!.ring!;
    const khan = bossBody(f).pos;
    // The stated form: a capsule of radius nought from the wall's point to the arm's entry mark.
    const mark = { x: khan.x, y: khan.y + 4 };
    const way = Math.atan2(mark.y - ring.y, mark.x - ring.x) + 0.6;
    const wall = { x: ring.x + Math.cos(way) * ring.r, y: ring.y + Math.sin(way) * ring.r };
    const now = f.state.clock.tick;
    const ground: FightGround = { id: 0, kind: LOOK, shape: { kind: 'capsule', x0: wall.x, y0: wall.y, x1: mark.x, y1: mark.y, r: 0 }, since: now, until: now + RUN, side: 1 };
    f.state.boss!.grounds = [...(f.state.boss!.grounds ?? []), ground];

    const listed = (m: SceneModel): WorldItem[] => m.list(f.state, 0).filter((it) => it.kind === 'warning' && it.look === LOOK).map((it) => ({ ...it }) as WorldItem);
    marksOff();
    expect(listed(model)).toHaveLength(0);
    installMarks();
    const got = listed(model);
    expect(got).toHaveLength(1);
    const it0 = got[0]!;
    expect(it0.shape).toBe('capsule');
    expect([it0.x, it0.y, it0.x2, it0.y2]).toEqual([wall.x, wall.y, mark.x, mark.y]);
    expect(it0.size).toBe(0);
    expect(it0.since).toBe(now);
    expect(it0.until).toBe(now + RUN);
    expect(it0.value).toBe(1);
    expect(it0.flags & FLAG.reduceMotion).toBe(0);
    // And the painter lays dust of it, midway through its run, by the item as the scene made it.
    const rec = recorder(1 / 32, now + RUN / 2);
    lookFor('warning', LOOK, '')!(it0, rec.sink);
    expect(rec.parts.length).toBeGreaterThan(0);
  });
});

describe('the dust of a trail', () => {
  it('things alone, in the land\'s dust and no other tone; nothing at the call\'s own tick', () => {
    for (const e of [LEFT, RIGHT]) {
      expect(paint(trailOf(e), SINCE)).toHaveLength(0);
      const parts = paint(trailOf(e), SINCE + RUN - 1);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) {
        expect(p.shape).toBe('disc');
        expect([DUST.dust, DUST.light]).toContain(p.colour);
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
      }
      expect(new Set(parts.map((p) => p.colour)).size).toBe(2);
    }
  });

  it('nothing behind the wall\'s point, nothing beyond the entry mark, nothing farther off the line than the Fox\'s trail\'s bound, nothing ahead of the front', () => {
    for (const e of [LEFT, RIGHT, LONGEST]) {
      for (let k = 1; k < RUN; k += 9) {
        const share = k / RUN;
        for (const p of paint(trailOf(e), SINCE + k)) {
          for (const q of outline(p, 32)) {
            const at = byLine(e, q.x, q.y);
            expect(at.along, `tick ${k}, behind the wall`).toBeGreaterThanOrEqual(-EPS);
            expect(at.along, `tick ${k}, beyond the mark`).toBeLessThanOrEqual(at.len + EPS);
            expect(at.along, `tick ${k}, ahead of the front`).toBeLessThanOrEqual(at.len * share + EPS);
            expect(at.off, `tick ${k}, off the line`).toBeLessThanOrEqual(TRAIL.offMostL + EPS);
          }
        }
      }
    }
  });

  it('it lies still and grows: a round once laid stays where and as it is, never weaker; the reach never falls back; no travelling thing', () => {
    for (const e of [LEFT, RIGHT]) {
      let before = new Map<string, number>();
      let reach = 0;
      let grew = 0;
      let changed = 0;
      for (let k = 1; k < RUN; k++) {
        const parts = paint(trailOf(e), SINCE + k);
        const now = new Map<string, number>();
        for (const p of parts) now.set(keyOf(p), (now.get(keyOf(p)) ?? 0) + p.alpha);
        let more = now.size > before.size;
        for (const [key, alpha] of before) {
          expect(now.has(key), `tick ${k}: a round of the tick before is gone or moved`).toBe(true);
          expect(now.get(key)!, `tick ${k}`).toBeGreaterThanOrEqual(alpha - EPS);
          if (now.get(key)! > alpha + EPS) more = true;
        }
        if (more) changed++;
        const r = reachOf(e, parts);
        expect(r, `tick ${k}`).toBeGreaterThanOrEqual(reach - EPS);
        if (r > reach + EPS) grew++;
        reach = r;
        before = now;
      }
      // It grows through the whole run, not in a few jumps (the test's own figures): in more than a third of
      // the ticks a round comes or thickens, and in more than a tenth the dust reaches farther than before.
      expect(changed).toBeGreaterThan(RUN / 3);
      expect(grew).toBeGreaterThan(RUN / 10);
    }
  });

  it('at its last tick the dust has come to the entry mark, with no bare stretch longer than the Fox\'s trail allows from the wall to it', () => {
    for (const e of [LEFT, RIGHT, LONGEST]) {
      const parts = paint(trailOf(e), SINCE + RUN - 1);
      const len = byLine(e, e.x, e.y).len;
      const spans = parts.map((p) => outline(p, 32).map((q) => byLine(e, q.x, q.y).along)).map((a) => [Math.min(...a), Math.max(...a)] as const).sort((a, b) => a[0] - b[0]);
      let covered = 0;
      let bare = 0;
      for (const [from, to] of spans) {
        bare = Math.max(bare, from - covered);
        covered = Math.max(covered, to);
      }
      bare = Math.max(bare, len - covered);
      expect(bare).toBeLessThanOrEqual(TRAIL.gapMostL);
      // And the first dust lies by the wall: within that stretch of its point.
      expect(spans[0]![0]).toBeLessThanOrEqual(TRAIL.gapMostL);
    }
  });

  it('Reduce Motion: three pictures in the whole run, each a picture of the run without it, changing at the data\'s steps of a mark and nowhere else', () => {
    const steps = [proseNumber('reduce_motion_mark_step1_pct'), proseNumber('reduce_motion_mark_step2_pct'), proseNumber('reduce_motion_mark_step3_pct')].map((v) => v / 100).sort((a, b) => a - b);
    const still = (parts: readonly Part[]): string => parts.map((p) => `${keyOf(p)}@${p.alpha.toFixed(9)}`).sort().join('\n');
    for (const e of [LEFT, RIGHT]) {
      const seen: string[] = [];
      const changes: number[] = [];
      for (let k = 0; k < RUN; k++) {
        const pic = still(paint(trailOf(e, { flags: FLAG.reduceMotion }), SINCE + k));
        if (seen.length === 0 || seen[seen.length - 1] !== pic) {
          seen.push(pic);
          changes.push(k);
        }
      }
      expect(seen).toHaveLength(3);
      // Dust from the first tick: a reader with Reduce Motion sees where the arm comes from at once.
      expect(seen[0]!.length).toBeGreaterThan(0);
      // It changes where the run reaches the second and the third step (the first is its own first tick).
      expect(changes).toEqual([0, Math.ceil(steps[1]! * RUN - EPS), Math.ceil(steps[2]! * RUN - EPS)]);
      // Each is a picture of the run without the bit: the front at the step ahead (the last: the whole trail).
      const ahead = [steps[1]!, steps[2]!, 1];
      for (let i = 0; i < 3; i++) expect(seen[i], `picture ${i}`).toBe(still(paint(trailOf(e, { until: SINCE + 1000 }), SINCE + ahead[i]! * 1000)));
    }
  });

  it('never a throw: no second end, no length, numbers that are none lay nothing; an item with no ticks lays the whole trail', () => {
    const whole = paint(trailOf(LEFT), SINCE + RUN);
    expect(whole.length).toBeGreaterThan(0);
    const nothing: Partial<WorldItem>[] = [
      { x2: undefined as unknown as number }, { y2: Number.NaN }, { x: Number.POSITIVE_INFINITY }, { x2: LEFT.x, y2: LEFT.y },
    ];
    for (const more of nothing) expect(paint(trailOf(LEFT, more), SINCE + RUN / 2), JSON.stringify(more)).toHaveLength(0);
    const keys = (parts: readonly Part[]): string[] => parts.map(keyOf).sort();
    expect(keys(paint(trailOf(LEFT, { since: undefined, until: undefined }), 5))).toEqual(keys(whole));
    expect(keys(paint(trailOf(LEFT, { until: SINCE }), SINCE))).toEqual(keys(whole));
    // A moment before the call: nothing. A moment after the end (the scene lists none then): the whole.
    expect(paint(trailOf(LEFT), SINCE - 40)).toHaveLength(0);
    expect(keys(paint(trailOf(LEFT), SINCE + RUN + 40))).toEqual(keys(whole));
    // The side and the id change nothing.
    expect(keys(paint(trailOf(LEFT, { value: -1, id: 1 }), SINCE + RUN))).toEqual(keys(whole));
  });

  it('two arms of one fork are not one picture moved; the longest trail a ring holds costs no more than the Fox\'s whole trail may', () => {
    const along = (e: Ends): string => paint(trailOf(e), SINCE + RUN - 1).map((p) => `${byLine(e, p.x, p.y).along.toFixed(3)}|${p.sx.toFixed(3)}`).sort().join(' ');
    expect(along(LEFT)).not.toBe(along(RIGHT));
    expect(paint(trailOf(LONGEST), SINCE + RUN - 1).length).toBeLessThanOrEqual(TRAIL.partsMost);
  });
});
