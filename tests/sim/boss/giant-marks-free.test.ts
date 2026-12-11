// A GIANT'S WARCRY RALLY TELLS NO ENTRY MARK WHERE A HELPER CANNOT STAND (a seam named by the roles' builder
// on the keeper's row O2753, Dec 10, 2026, 1:26 PM MT: "the giant's warcry marks ... are laid the same way
// (even steps of the ring wall, no word of the field asked), so the same fault can sleep there").
//
// The plan: game-plan/ENEMIES-bosses.md l.628, card G1, the entry marks stand at "six points of the ring wall";
// l.630, "Six regulars enter at the marks"; l.108, "Helpers enter at least 2 L from the rider through the
// ring wall or on an entry mark"; game-plan/ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points". The
// lead's standing word: "a helper that enters during a fight enters on a mark that was told through the
// beat's tell, unless the land's card says by name that it does not."
// What stood (src/sim/boss/index.ts, startTell, the case 'warcry'): the marks were laid at even steps round
// the ring's wall and no word of the field was asked. Where a solid of the field stood on such a point the
// mark was told on it, and the helper was born at the field's nearest free place BESIDE the told mark
// (src/sim/enemies/index.ts, spawn; contract 2, FieldModule.freePlace). MEASURED on 3408e828 by clause 3 of
// this file, Dec 10, 2026, 1:37 PM MT: 8 rides of 16 red, the field moving a told mark 0.02 to 0.78 L, a
// helper born 0.08 to 0.78 L off its mark in LA3.1, LA5.1, LA6.2 and LA8.4.
//
// What is held (the form of the roles' builder's tests/sim/boss/warlord-marks-free.test.ts, by his word):
//   1. ON THE BOSS'S FIXTURE with a field of the test's own (one round post): with a post on the point of a
//      mark, the call tells as many marks as with none; every other mark stands where it stood; the mark of
//      the post is told on the ring's wall, is a free place for the body the giant calls by the field's own
//      word, and lies in its own share of the wall (nearer its own point than any other mark's); and the
//      helpers are asked at the points told;
//   2. with a post that covers a mark's whole share of the wall the mark is left out (l.29, skipped) and the
//      others stand where they stood;
//   3. IN A RIDDEN GAME, the real loop with every real module on the levels' own fields, every level of the
//      data that holds a fight of a giant that calls, both seeds of the bed: every mark a call tells is a
//      free place for the body of the regular it calls, by the field's own word; and every helper that steps
//      in at such a call, farther from the knight than the clearance and its own body, stands on a point the
//      call told.
//      A body the land's rule sets in a file behind another born with it (Land 8, the Giant Marble Acolyte,
//      whose card says by name that the called "arrive in files of up to three": see `firstOf`) is held to
//      stand straight behind its file's first, and the first to a point told.
// NOT HELD HERE: a helper the frame sends through the wall because the knight stood nearer its mark than the
// clearance (src/sim/boss/index.ts, entryOf; tests/sim/boss/entry-call.test.ts); what else a land's rule
// makes of the born (landRuleCalled): how far apart a file stands, its march and its release.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { bossOwn } from '../../../src/sim/boss/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { FILE_KEY } from '../../../src/sim/enemies/formation';
import { buildModules, createSim, makeFixture } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { bossFixture, enter, hookMeasure, own, planNumber, rideRound, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). No number
 * of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The calls a ridden fight is read through: a limit of the test, no number of the game. */
const CALLS = 6;

/** The giant that calls: the giant of this behaviour plays the Warcry Rally (card G1; src/sim/boss/index.ts, addedOf). A name, no number. */
const CALLER = 'Swarmer';

/** Every fight of a giant that calls, as the data holds them: its level, its place among the level's fights, its land. */
const GIANTS: { level: LevelId; fight: number; land: number }[] = levels.flatMap((land) =>
  land.levels.flatMap((lv) =>
    lv.fights.flatMap((x, fight) => (x.giantOf?.[NONE] === CALLER ? [{ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number }] : [])),
  ),
);

/**
 * A helper's file of the land's rule, as its bag holds it (src/sim/enemies/formation.ts, FILE_KEY: the file's
 * number and its bearing); null for a helper in no file.
 */
function fileOf(e: Enemy): { id: number; x: number; y: number } | null {
  const w = e.ai[FILE_KEY];
  if (w === undefined || w === null || typeof w !== 'object' || Array.isArray(w)) return null;
  const { id, x, y } = w;
  return typeof id === 'number' && typeof x === 'number' && typeof y === 'number' ? { id, x, y } : null;
}

/**
 * The first body of a helper's file among those born with it: the one farthest along the file's bearing. The
 * helper itself where it is in no file, or is its file's first.
 * WHY (game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble Acolyte's Warcry Rally: "Called
 * Acolytes: they carry the land rule as their regular does: the six arrive in files of up to three, 0.80 L
 * apart"; formation.ts, `called`, the PICK of its owner on the keeper's row O2391: "the first of a file enters
 * on its mark and the others leave theirs for their places behind it, outside the wall"): the land's card says
 * by name that the others of a file do not stand on a mark. So the first of a file is held to a told mark as
 * every helper is, and each other body of it is held to stand straight behind its first, against the bearing.
 * How far behind is the rule's own measure and is not read here.
 */
function firstOf(e: Enemy, born: readonly Enemy[]): Enemy {
  const w = fileOf(e);
  if (w === null) return e;
  const along = (b: Enemy): number => b.pos.x * w.x + b.pos.y * w.y;
  return born.filter((b) => fileOf(b)?.id === w.id).reduce((a, b) => (along(b) > along(a) ? b : a), e);
}

/** Whether a body of a file stands straight behind the file's first, against the file's bearing. */
function behind(e: Enemy, first: Enemy): boolean {
  const w = fileOf(e)!;
  const dx = first.pos.x - e.pos.x;
  const dy = first.pos.y - e.pos.y;
  return dx * w.x + dy * w.y > HAIR && Math.abs(dx * w.y - dy * w.x) < HAIR;
}

/** The body radius of a land's regular of a behaviour, by its health class (as src/sim/enemies/bodies.ts reads a body). */
function radiusOf(land: number, behaviour: string): number {
  const roster = data.tables.rosters.find((l) => l.number === land);
  const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  const size = body?.fields['Stats']?.classes?.['health']?.class;
  expect(size, `land ${land} has a body of the behaviour ${behaviour}`).toBeDefined();
  return data.number(`enemy_${size!.toLowerCase()}_body_radius_L` as Parameters<typeof data.number>[0]);
}

/** A round post of a test's field. */
interface Post { x: number; y: number; r: number }

/** True while the fixture's giant tells its Warcry Rally. */
const telling = (f: BossFixture): boolean => own(f).phase === 'tell' && own(f).attack === 'warcry';

/** The fixture's giant in its ring, the rider standing inside the Hook's range (as tests/sim/boss/entry-marks.test.ts rides it). */
function giantInRange(): BossFixture {
  const f = bossFixture();
  enter(f, NONE);
  rideRound(f, hookMeasure('When', 'L') / TWICE, Math.PI);
  return f;
}

/** The ticks the fixture's giant plays before the first tick of its first call's tell. */
function ticksToCall(): number {
  const f = giantInRange();
  return until(f, () => telling(f), 'the tell of the first Warcry Rally');
}

/**
 * The fixture's giant on the first tick of its first call's tell, its field answering freePlace for one
 * round post from the tick before that tell (none: every place is free), so that nothing before the call
 * reads the post. The field's word as the contract has it (FieldModule.freePlace): a free place comes back
 * as it is, another is moved out of the post.
 */
function called(ticks: number, post: Post | null): BossFixture {
  const f = giantInRange();
  for (let i = ONE; i < ticks; i += ONE) tick(f);
  expect(telling(f), 'no call is told a tick before the bare ride tells it').toBe(false);
  f.ctx.modules.field.freePlace = (_state: State, _ctx: Ctx, pos: Vec, radius: number): Vec => {
    if (post === null) return pos;
    const away = far(pos, post);
    const room = post.r + radius;
    if (away >= room) return pos;
    return away > NONE ? { x: post.x + ((pos.x - post.x) / away) * room, y: post.y + ((pos.y - post.y) / away) * room } : { x: post.x + room, y: post.y };
  };
  tick(f);
  expect(telling(f), 'the call is told on the tick the bare ride tells it').toBe(true);
  return f;
}

/** True where the field's word leaves a place as it is for a body of a radius. */
const freeFor = (f: BossFixture, p: Vec, radius: number): boolean => {
  const to = f.ctx.modules.field.freePlace!(f.state, f.ctx, p, radius);
  return to.x === p.x && to.y === p.y;
};

const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

describe('a giant\'s Warcry Rally tells no entry mark where a helper cannot stand (ENEMIES-bosses.md l.108, l.628, l.630; ENEMIES-behaviours.md l.29)', () => {
  it('1. a post on the point of a mark: as many marks are told, the others stand, the mark is told on the wall on a free place of its own share, and the helpers are asked at the points told', () => {
    const ticks = ticksToCall();
    const bare = called(ticks, null);
    const at = copyOf(own(bare).marks);
    const body = radiusOf(bare.state.meta.level.land, CALLER);
    expect(at.length, 'the card\'s count of marks').toBe(planNumber('giant.warcry.helper_cap'));
    for (let k = NONE; k < at.length; k += ONE) {
      const f = called(ticks, { x: at[k]!.x, y: at[k]!.y, r: body });
      const told = copyOf(own(f).marks);
      const ring = f.state.boss!.ring!;
      expect(told.length, `mark ${k}: as many marks told`).toBe(at.length);
      for (let j = NONE; j < told.length; j += ONE) {
        const mark = told[j]!;
        if (j !== k) expect(far(mark, at[j]!), `mark ${k}: mark ${j} stands where it stood`).toBeLessThan(HAIR);
        expect(Math.abs(far(mark, ring) - ring.r), `mark ${k}: mark ${j} on the ring's wall`).toBeLessThan(HAIR);
        expect(freeFor(f, mark, body), `mark ${k}: mark ${j} is a free place for the helper's body`).toBe(true);
        for (let o = NONE; o < at.length; o += ONE) {
          if (o !== j) expect(far(mark, at[j]!), `mark ${k}: mark ${j} in its own share of the wall`).toBeLessThan(far(mark, at[o]!));
        }
      }
      // The key the scene reads holds the points told.
      expect(f.state.boss!.entryMarks?.marks, `mark ${k}: the key's marks`).toEqual(told);
      // The helpers are asked at the points told.
      const before = f.calls.spawned.length;
      until(f, () => !telling(f), 'the end of the call\'s tell');
      const came = f.calls.spawned.slice(before);
      expect(came.length, `mark ${k}: helpers asked`).toBeGreaterThan(NONE);
      came.forEach((c) => expect(Math.min(...told.map((m) => far(m, c.pos))), `mark ${k}: a helper is asked at a point told`).toBeLessThan(HAIR));
    }
  });

  it('2. a post over a mark\'s whole share of the wall: that mark is left out and the others stand', () => {
    const ticks = ticksToCall();
    const bare = called(ticks, null);
    const at = copyOf(own(bare).marks);
    const body = radiusOf(bare.state.meta.level.land, CALLER);
    expect(at.length).toBeGreaterThan(ONE);
    for (let k = NONE; k < at.length; k += ONE) {
      // A post that reaches every point of the mark's share and no other mark's point: its edge twice a
      // helper's body short of the nearest other mark.
      const next = Math.min(...at.filter((_, j) => j !== k).map((m) => far(m, at[k]!)));
      const f = called(ticks, { x: at[k]!.x, y: at[k]!.y, r: next - TWICE * body });
      const told = copyOf(own(f).marks);
      const others = at.filter((_, j) => j !== k);
      expect(told.length, `mark ${k}: one mark fewer`).toBe(others.length);
      told.forEach((m, j) => expect(far(m, others[j]!), `mark ${k}: the others stand where they stood`).toBeLessThan(HAIR));
    }
  });

  it('the data holds fights of a giant that calls to ride', () => {
    expect(GIANTS.length).toBeGreaterThan(NONE);
  });

  for (const where of GIANTS) {
    for (const seed of BED_SEEDS) {
      it(`3. a ridden game, ${where.level}, fight ${where.fight}, seed ${seed}: every mark told is a free place for the helper's body, and every helper steps in on a point told`, () => {
        const row = data.level(where.level);
        const who = where.fight;
        const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
        // The field's own word, asked on the game's state (as tests/lands/la3/level.ts asks it).
        const asker = makeFixture({ modules: buildModules(), init: false });
        const state = sim.state;
        state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
        state.clock.wave = ticksOf(row.fights[who]!.atS) - ONE;
        const rider = new EveryTickRider(seed);
        const cap = ticksOf(row.lengthS);
        const body = radiusOf(where.land, CALLER);
        const clearance = data.number('boss_helper_clearance_L');
        const known = new Set<number>();
        const wrong: string[] = [];
        let calls = NONE;
        let marks = NONE;
        let helpers = NONE;
        let filed = NONE;
        let from = -ONE;
        let told: Vec[] = [];
        let liveAt = -ONE;
        // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
        for (let steps = NONE; state.run.end === null && steps < (TWICE + TWICE) * cap && calls <= CALLS; steps += ONE) {
          state.rider.hp = state.rider.maxHp;
          const events = sim.step(rider.inputs(state)).events;
          if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
          const fight = state.boss;
          if (fight === null || fight.fight !== who || fight.stage !== 'fight') continue;
          const bag = bossOwn(fight);
          const key = fight.entryMarks;
          if (key !== undefined && key.from !== from && bag.phase === 'tell' && bag.attack === 'warcry') {
            from = key.from;
            liveAt = key.liveAt;
            told = key.marks.map((p) => ({ x: p.x, y: p.y }));
            calls += ONE;
            for (const m of told) {
              marks += ONE;
              const to = asker.modules.field.freePlace?.(state, asker.ctx, m, body);
              if (to !== undefined && (to.x !== m.x || to.y !== m.y)) wrong.push(`the call of tick ${from} tells a mark at (${m.x}, ${m.y}) that is no free place for a body of ${body} L: the field moves it ${far(to, m)} L`);
            }
          }
          const born: Enemy[] = [];
          for (const e of state.enemies) {
            if (e.form !== 'helper' || known.has(e.id)) continue;
            known.add(e.id);
            // A helper of the call steps in on the tick its tell ends.
            if (state.clock.tick === liveAt) born.push(e);
          }
          for (const e of born) {
            // A body the land's rule set in a file behind its first (see `behind`) is read by its file.
            const first = firstOf(e, born);
            if (first !== e) {
              filed += ONE;
              if (!behind(e, first)) wrong.push(`${e.body} of tick ${state.clock.tick} carries the file of the body ${first.id} and does not stand straight behind it`);
              continue;
            }
            helpers += ONE;
            const off = Math.min(...told.map((m) => far(m, e.pos)));
            if (off > HAIR && far(e.pos, state.rider.pos) > clearance + e.radius) wrong.push(`${e.body} of tick ${state.clock.tick} stands ${off} L off the nearest told mark, ${far(e.pos, state.rider.pos)} L from the knight`);
          }
        }
        console.log(`  ${where.level}, fight ${who}, seed ${seed}: ${calls} calls, ${marks} marks, ${helpers} helpers stepped in at them, ${filed} more set behind them in a file of the land's rule; ${wrong.length} wrong`);
        expect(calls, 'calls of the giant were told').toBeGreaterThan(NONE);
        expect(wrong).toEqual([]);
      });
    }
  }
});
