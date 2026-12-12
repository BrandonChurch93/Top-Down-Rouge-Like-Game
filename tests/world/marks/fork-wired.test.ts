// THE SAND-KHAN'S ENTRY TRAILS ON THE REAL FORK (MARKS 254; the keeper's row O2610: "`forkTrail` on the
// real fork: a wired test ... owed once the boss roles' builder's c8e9b512 lies in a main under the marks'
// painter's head; today the two words are held equal by two mails alone").
//
// fork-trail.test.ts holds the painter and the scene's listing with a ground LAID BY HAND. This file asks
// the same of the grounds the Sand-Khan's own Outrider Fork lays (src/sim/boss/warlord-la4.ts,
// FORK_TRAIL_KIND and `outriderFork`), on the loop of LA4.4 with the game's own roles.
//
// THE LAW ASKED:
//   - THE TWO WORDS ARE ONE: the marks' word of the look (numbers.ts, FORK_TRAIL.look) is the role's word
//     of the ground (FORK_TRAIL_KIND), read from the two files and not typed here;
//   - WIRED: through the Sand-Khan's fight, on every tick, the scene lists one `warning` of the look for
//     each ground of the word in the fight's list and no other: its two ends the ground's, its two ticks
//     the ground's, a capsule of size nought; where the marks are not named it lists none;
//   - THE DUST, by the register's painter of that item: its reach along the trail's line never falls back
//     from tick to tick, and at the trail's last tick it has come over half the line.
// NOT ASKED: the look (a still of the game's page is owed beside this file, row O2610); the cut at the
// ring's wall (row O2612); Reduce Motion (fork-trail.test.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { FORK_TRAIL_KIND } from '../../../src/sim/boss/warlord-la4';
import { groundsOf } from '../../../src/sim/contract/index';
import type { FightGround, LevelId } from '../../../src/sim/contract/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { FORK_TRAIL } from '../../../src/world/marks/numbers';
import { bossFixture, tick, warn } from '../../sim/boss/helpers';
import { recorder } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The test's own: the most ticks it waits for the ring to lock, and the ticks of the fight it rides. */
const WAIT_LIMIT = 100_000;
const FIGHT_TICKS = 3600;
const EPS = 1e-9;

const marksOff = (): void => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
};
afterEach(marksOff);

describe('the two words of the fork\'s trails', () => {
  it('the marks\' word of the look is the role\'s word of the ground', () => {
    expect(FORK_TRAIL.look).toBe(FORK_TRAIL_KIND);
  });
});

describe('wired: the grounds the Sand-Khan\'s own Outrider Fork lays (LA4.4, the game\'s roles)', () => {
  it('the scene lists one warning of the look for each ground of the word, with the ground\'s ends and ticks; none where the marks are not named; the painter lays dust that comes on', () => {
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
    const listed = (): WorldItem[] => model.list(f.state, 0).filter((it) => it.kind === 'warning' && it.look === FORK_TRAIL.look).map((it) => ({ ...it }) as WorldItem);
    const endsOf = (g: FightGround): number[] => (g.shape.kind === 'capsule' ? [g.shape.x0, g.shape.y0, g.shape.x1, g.shape.y1] : []);
    /** Each ground of the word seen, by its id and its first tick: how far along its line the dust had come at its second tick and at its last. */
    const seen = new Map<string, { len: number; run: number; last: number; lastAt: number; until: number }>();
    let withGrounds = 0;
    for (let i = 0; i < FIGHT_TICKS && f.state.boss !== null && f.state.boss.stage === 'fight'; i++) {
      // The knight is kept alive, so that the fight lasts the test's span.
      f.state.rider.hp = f.state.rider.maxHp;
      tick(f);
      model.tick(f.state, []);
      if (f.state.boss === null) break;
      const now = f.state.clock.tick;
      const grounds = groundsOf(f.state.boss).filter((g) => g.kind === FORK_TRAIL_KIND);
      marksOff();
      expect(listed(), `tick ${now}, the marks not named`).toHaveLength(0);
      installMarks();
      const got = listed();
      expect(got.map((it) => [it.x, it.y, it.x2, it.y2, it.since, it.until]), `tick ${now}`).toEqual(grounds.map((g) => [...endsOf(g), g.since, g.until]));
      if (grounds.length === 0) continue;
      withGrounds += 1;
      got.forEach((it0, nth) => {
        const g = grounds[nth]!;
        expect(it0.shape, `tick ${now}`).toBe('capsule');
        expect(it0.size, `tick ${now}`).toBe(0);
        const rec = recorder(1 / 32, now);
        lookFor('warning', FORK_TRAIL.look, '')!(it0, rec.sink);
        const [x0, y0, x1, y1] = endsOf(g) as [number, number, number, number];
        const len = Math.hypot(x1 - x0, y1 - y0);
        const reach = rec.parts.reduce((most, p) => Math.max(most, ((p.x - x0) * (x1 - x0) + (p.y - y0) * (y1 - y0)) / len), 0);
        const key = `${g.id} since ${g.since}`;
        const was = seen.get(key);
        if (was === undefined) seen.set(key, { len, run: g.until - g.since, last: reach, lastAt: now, until: g.until });
        else {
          expect(reach, `tick ${now}, ground ${key}: the dust's reach fell back`).toBeGreaterThanOrEqual(was.last - EPS);
          was.last = reach;
          was.lastAt = now;
        }
      });
    }
    console.info(`fork-wired: ${withGrounds} ticks with grounds of the word, ${seen.size} grounds seen`);
    expect(seen.size).toBeGreaterThan(0);
    for (const [key, g] of seen) {
      console.info(`  ${key}: ${g.len.toFixed(3)} L long, ${g.run} ticks, last seen at ${g.lastAt} of until ${g.until}, the dust ${g.last.toFixed(3)} L along`);
      // Seen to the tick before its `until`, and by then the dust has come over half its line.
      expect(g.lastAt, key).toBe(g.until - 1);
      expect(g.last, key).toBeGreaterThan(g.len / 2);
    }
  });
});
