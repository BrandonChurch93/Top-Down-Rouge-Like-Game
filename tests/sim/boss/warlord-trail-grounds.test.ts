// The Warlord's neutral trails, shown: where the land's signature gives the word of their look
// (WarlordSeams.marksOf's `ground`), the role says each trail among the fight's grounds (the contract's
// BossFight.grounds, FightGround: kit/REQUESTS.md R26) while it runs, so that the picture may read it. The
// mapper's row O2238 (the marks' painter's ask: the Sand-Khan's entry trails stood in the role's bag alone,
// fight.own, which no picture reads).
// The plan's lines (game-plan/boss-cards/LA4-scorched-wastes.md): l.157 "On W1 (Outrider Summons), two paired
// neutral tan sand-ripple trails race inward from the ring wall for `sandkhan.fork_trail_s` ... to two entry
// marks"; l.160 "never deals damage from the sand trails".
// The contract's sentences held (src/sim/contract/types.ts, FightGround; grounds.ts, groundStrays): "the key
// absent where no ground is shown, never an empty list"; no two grounds of one list say the same id; a ground
// stands "from its `since` and only while `until` is ahead of the world's tick: its owner takes it out in its
// own step of the tick `until`, ... and at once where the fight gives it up (a Rise again, the death, the
// fight's end)"; its shape is one of the four first shapes.
// No number of the game is typed here: the test's lengths and times are stand-ins of its own, and the Khan's
// are read by their names from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: a test rides the role's fixture, not the real loop.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
// The one test that rides the real loop (hold 10) has a limit of its own, by the same rule.
const REAL_LOOP_MS = 240_000;
import { groundStrays, groundsOf, shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { FightGround, HazardShape, Shape } from '../../../src/sim/contract/index';
import type { Frame, Role } from '../../../src/sim/boss/role';
import { showGround } from '../../../src/sim/boss/grounds';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import { FORK_TRAIL_KIND, outriderFork } from '../../../src/sim/boss/warlord-la4';
import { levels } from '../../../src/data/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { fightOf, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;

/** Counts and stand-ins of the test: no number of the game. */
const NONE = 0;
const ONE = 1;
const R = 3 / 8;
const TRAIL_S = 1 / 4;
const OPEN_S = 1 / 2;
/** Hold 10's ride: a seed of the test's own (any whole number), its length from the fight's first tick in seconds, and the warnings it may wait. */
const SEED = 20261210;
const SPAN_S = 60;
const WARNINGS = 4;
/** A word of the test's own for the trails' look, and a ground of another kind that stands before them. */
const WORD = 'a trail of the test';
const OTHER = 'another ground of the test';

const war = (seams: WarlordSeams) => (frame: Frame): Role<WarlordKit> => warlord(frame, [{ land: fightOf('Warlord', false).land, role: 'Warlord', name: 'a test', key: 'test', seams }]);

/** Two lines from the wall to two places inside it: the test's trails. */
function lines(f: { fight: F['fight'] }): Shape[] {
  const ring = f.fight.ring!;
  return [
    { kind: 'capsule', x0: ring.x - ring.r, y0: ring.y, x1: ring.x - ring.r / 2, y1: ring.y + ring.r / 2, r: 0 },
    { kind: 'capsule', x0: ring.x - ring.r, y0: ring.y, x1: ring.x - ring.r / 2, y1: ring.y - ring.r / 2, r: 0 },
  ];
}

/** A Warlord whose land answers the test's trails, with the word or without it; at the lock of its first call. */
function atLock(extra: Partial<WarlordSeams> = {}, word: string | null = WORD, shapes?: (f: { fight: F['fight'] }) => HazardShape[]): F {
  const f: F = roleFixture(war({
    marksOf: (_s, _c, fight) => {
      const ring = fight.ring!;
      const neutral = (shapes ?? lines)({ fight });
      return { marks: [{ x: ring.x - ring.r / 2, y: ring.y + ring.r / 2 }, { x: ring.x - ring.r / 2, y: ring.y - ring.r / 2 }], neutral, trailS: TRAIL_S, ...(word === null ? {} : { ground: word }) };
    },
    ...extra,
  }), 'Warlord');
  untilPhase(f, 'tell', 'call');
  return f;
}

const shown = (f: F, kind = WORD): FightGround[] => groundsOf(f.fight).filter((g) => g.kind === kind);

describe('the Warlord\'s neutral trails among the fight\'s grounds (row O2238; LA4-scorched-wastes.md l.157, l.160)', () => {
  it('hold 1, from the lock: each trail is a ground of the land\'s word, its shape the trail\'s, since the lock\'s tick, until the tick the trails end; no two of one id; the contract\'s guard finds no fault', () => {
    const f = atLock();
    const began = f.state.clock.tick;
    const trails = lines(f);
    const grounds = shown(f);
    expect(grounds).toHaveLength(trails.length);
    expect(grounds.map((g) => g.shape)).toEqual(trails);
    for (const g of grounds) {
      expect(g.since).toBe(began);
      expect(g.until).toBe(began + f.ctx.ticks(TRAIL_S));
    }
    expect(new Set(grounds.map((g) => g.id)).size).toBe(trails.length);
    expect(groundStrays(f.fight, began)).toEqual([]);
    // The bag keeps them as before, and the grounds are plain values (a checkpoint holds them).
    expect(warlordOwn(f.fight).trails!.shapes).toEqual(trails);
    expect(JSON.parse(JSON.stringify(f.fight.grounds))).toEqual(f.fight.grounds);
    // They never hurt (l.160): no hazard carries a trail's shape.
    expect(f.state.hazards.filter((h) => trails.some((t) => JSON.stringify(t) === JSON.stringify(h.shape)))).toEqual([]);
  });

  it('hold 2, while they run and at their end: on every tick before `until` the grounds stand with their ids kept and the guard finds no fault; in the step of the tick `until` they are out, and the key with them', () => {
    const f = atLock();
    const ids = shown(f).map((g) => g.id);
    const until_ = shown(f)[NONE]!.until;
    expect(ids.length).toBeGreaterThan(NONE);
    let stood = NONE;
    for (;;) {
      tick(f);
      const now = f.state.clock.tick;
      expect(groundStrays(f.fight, now), `on tick ${now}`).toEqual([]);
      if (now >= until_) break;
      expect(shown(f).map((g) => g.id)).toEqual(ids);
      stood += ONE;
    }
    expect(stood).toBeGreaterThan(NONE);
    expect(f.state.clock.tick).toBe(until_);
    expect(shown(f)).toEqual([]);
    expect(f.fight.grounds).toBeUndefined();
    expect(warlordOwn(f.fight).trails).toBeNull();
  });

  it('hold 3, a stagger in the call\'s tell: the trails leave the grounds at once, with the bag\'s', () => {
    let armed = false;
    const f = atLock({ staggers: () => (armed ? { openS: OPEN_S } : null) });
    expect(shown(f).length).toBeGreaterThan(NONE);
    armed = true;
    tick(f);
    armed = false;
    expect(warlordOwn(f.fight).trails).toBeNull();
    expect(f.fight.grounds).toBeUndefined();
    expect(groundStrays(f.fight, f.state.clock.tick)).toEqual([]);
  });

  it('hold 4, a Rise again in the call\'s tell: the trails leave the grounds at once', () => {
    const f = atLock();
    expect(shown(f).length).toBeGreaterThan(NONE);
    f.role.rest(f.state, f.ctx, f.fight, f.body, OPEN_S);
    expect(warlordOwn(f.fight).trails).toBeNull();
    expect(f.fight.grounds).toBeUndefined();
  });

  it('hold 5, the death in the call\'s tell: the trails leave the grounds at once', () => {
    const f = atLock();
    expect(shown(f).length).toBeGreaterThan(NONE);
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(f.fight.grounds).toBeUndefined();
  });

  it('hold 6, no word, no ground: a land that gives no word of the look keeps its trails in the bag alone, and the fight says no key', () => {
    const f = atLock({}, null);
    expect(warlordOwn(f.fight).trails!.shapes).toEqual(lines(f));
    expect(Object.keys(warlordOwn(f.fight).trails!).sort()).toEqual(['from', 'shapes', 'until']);
    expect(f.fight.grounds).toBeUndefined();
  });

  it('hold 7, a trail that is none of the contract\'s four first shapes (a box, a holed shape) is shown by no ground: the line beside it is, and the guard finds no fault', () => {
    const mixed = (f: { fight: F['fight'] }): HazardShape[] => {
      const ring = f.fight.ring!;
      const box = shapeBox(ring.x - ring.r, ring.y, ring.x, ring.y, R);
      const whole = shapeBox(ring.x + ring.r, ring.y, ring.x, ring.y, R);
      return [box, lines(f)[NONE]!, shapeHoled(whole, shapeBox(ring.x + ring.r / 2, ring.y, ring.x + ring.r / 4, ring.y, R))];
    };
    const f = atLock({}, WORD, mixed);
    expect(warlordOwn(f.fight).trails!.shapes.map((s) => s.kind)).toEqual(['box', 'capsule', 'holed']);
    expect(shown(f).map((g) => g.shape)).toEqual([lines(f)[NONE]]);
    expect(groundStrays(f.fight, f.state.clock.tick)).toEqual([]);
  });

  it('hold 8, beside a ground that is not theirs: the trails take ids no ground of the list says, the other ground keeps its own, and it stays when they go', () => {
    let f!: F;
    const lay = (fight: F['fight'], now: number): void => showGround(fight, { id: NONE, kind: OTHER, shape: { kind: 'circle', x: fight.ring!.x, y: fight.ring!.y, r: R }, since: now, until: now + f.ctx.ticks(TRAIL_S + OPEN_S + OPEN_S) });
    let laid = false;
    f = roleFixture(war({
      marksOf: (s, _c, fight) => {
        if (!laid) lay(fight, s.clock.tick);
        laid = true;
        return { marks: [], neutral: lines({ fight }), trailS: TRAIL_S, ground: WORD };
      },
    }), 'Warlord');
    untilPhase(f, 'tell', 'call');
    expect(shown(f, OTHER).map((g) => g.id)).toEqual([NONE]);
    expect(shown(f)).toHaveLength(lines(f).length);
    expect(shown(f).every((g) => g.id !== NONE)).toBe(true);
    expect(groundStrays(f.fight, f.state.clock.tick)).toEqual([]);
    until(f, () => warlordOwn(f.fight).trails === null, 'the trails end');
    expect(shown(f)).toEqual([]);
    expect(shown(f, OTHER).map((g) => g.id)).toEqual([NONE]);
  });

  it('hold 9, the Sand-Khan (LA4 l.157): at the lock of his call each trail of the fork stands among the grounds under the fork\'s word, a line from the wall to its arm\'s mark, for sandkhan.fork_trail_s', () => {
    const sign = outriderFork();
    const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', false, sign.land);
    f.answer = () => true;
    rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    until(f, () => warlordOwn(f.fight).attack === 'call' && warlordOwn(f.fight).phase === 'tell', 'the call locks');
    const bag = warlordOwn(f.fight).trails!;
    expect(bag.shapes.length).toBeGreaterThan(NONE);
    const grounds = shown(f, FORK_TRAIL_KIND);
    expect(grounds.map((g) => g.shape)).toEqual(bag.shapes);
    expect(grounds.every((g) => g.shape.kind === 'capsule' && g.since === bag.from && g.until === bag.until)).toBe(true);
    expect(bag.until - bag.from).toBe(f.ctx.ticks(f.data.number('sandkhan.fork_trail_s')));
    expect(groundStrays(f.fight, f.state.clock.tick)).toEqual([]);
    until(f, () => warlordOwn(f.fight).trails === null, 'the trails end');
    expect(f.fight.grounds).toBeUndefined();
  });

  it('hold 10, on the real loop (the real modules, the Sand-Khan\'s own fight of the data): through his fight the contract\'s guard finds no fault of the grounds on any tick; his calls show the fork\'s trails, each from its `since` to the tick before its `until` and on no tick after', () => {
    const sign = outriderFork();
    const land = levels.find((l) => l.number === sign.land)!;
    const lv = land.levels.find((row) => row.fights.some((x) => x.role === 'Warlord'))!;
    const id = `LA${land.number}.${lv.level}` as LevelId;
    const place = lv.fights.findIndex((x) => x.role === 'Warlord');
    const data = buildData();
    const row = data.level(id);
    const modules = buildModules();
    const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, SEED, 'computer', modules);
    const { state, ctx } = sim;
    // The knight strikes nothing and is kept alive, so that the fight lasts the test's span.
    state.build.weapons = [];
    modules.weapons.rebuild(state, ctx);
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < place);
    state.clock.wave = ctx.ticks(row.fights[place]!.atS) - ONE;
    const span = ctx.ticks(SPAN_S);
    const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
    const faults: string[] = [];
    /** Each ground of the fork seen: its id and `since`, its `until`, the first and the last tick it was seen on. */
    const seen = new Map<string, { until: number; first: number; last: number; since: number }>();
    let fought = NONE;
    for (let i = NONE; i < cap && fought < span; i += ONE) {
      state.rider.hp = state.rider.maxHp;
      sim.step([]);
      const fight = state.boss;
      const now = state.clock.tick;
      for (const fault of groundStrays(fight, now)) faults.push(`tick ${now}: ${fault}`);
      if (fight === null || fight.stage !== 'fight') {
        if (fought > NONE) break;
        continue;
      }
      fought += ONE;
      for (const g of groundsOf(fight)) {
        if (g.kind !== FORK_TRAIL_KIND) continue;
        const key = `${g.id} since ${g.since}`;
        const was = seen.get(key);
        if (was === undefined) seen.set(key, { until: g.until, first: now, last: now, since: g.since });
        else was.last = now;
      }
    }
    const trailTicks = ctx.ticks(data.number('sandkhan.fork_trail_s'));
    console.log(`  the Sand-Khan on ${id}, the real loop: ${fought} ticks of his fight, ${seen.size} grounds of the look ${FORK_TRAIL_KIND} seen, ${faults.length} faults of the contract's guard`);
    expect(faults).toEqual([]);
    expect(fought).toBeGreaterThan(NONE);
    expect(seen.size).toBeGreaterThan(NONE);
    for (const [key, g] of seen) {
      expect(g.first, key).toBe(g.since);
      expect(g.until - g.since, key).toBe(trailTicks);
      expect(g.last, key).toBeLessThan(g.until);
    }
  }, REAL_LOOP_MS);
});
