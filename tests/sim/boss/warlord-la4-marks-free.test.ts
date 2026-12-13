// THE OUTRIDER FORK TELLS NO ENTRY MARK WHERE A GUARD CANNOT STAND (the keeper's row O2753, for Land 4; the
// lead's bb43 of Dec 10, 2026, 2:39 PM MT: "O2753 for Land 4, the marks laid by marksOf in
// src/sim/boss/warlord-la4.ts ... Cure it as those two are cured, a mark no guard can stand on told on a free
// place or left out: a failing test first"; the Land 4 seat's yes for the file, 2:41 PM MT).
//
// The plan: game-plan/boss-cards/LA4-scorched-wastes.md l.157, "two entry marks 4.0 L left and right of the
// Khan"; l.160, "Never spawns a sand trail or Outrider on top of the rider"; game-plan/ENEMIES-bosses.md
// l.108, "Helpers enter at least 2 L from the rider through the ring wall or on an entry mark";
// game-plan/ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points". The lead's standing word: "a helper
// that enters during a fight enters on a mark that was told through the beat's tell, unless the land's card
// says by name that it does not."
// What stood (src/sim/boss/warlord-la4.ts, marksOf): each arm's mark was laid at the card's length to his
// left and his right and only the rider's clearance was asked. Where a solid of the field stood on such a
// point the mark was told on it, and the guard was born at the field's nearest free place BESIDE the told
// mark (src/sim/enemies/index.ts, spawn; contract 2, FieldModule.freePlace).
// The two cures this one is laid by: the role's own marks (the roles' builder's, src/sim/boss/warlord.ts,
// entryMarks; tests/sim/boss/warlord-marks-free.test.ts, whose clause 3 leaves Land 4 to this file) and the
// giants' (src/sim/boss/index.ts, callMarks; tests/sim/boss/giant-marks-free.test.ts).
//
// What is held:
//   1. THE SIGNATURE'S OWN READING, asked by hand on the role's fixture with a field of the test's own (one
//      round post), he in the ring's middle: with a post on the point of an arm's mark both arms are laid;
//      the other arm's mark stands where it stood; the mark of the post is a free place for the land's
//      largest guard by the field's own word, lies the card's length from him, on its own side of him
//      (nearer its own point than the other arm's), its trail runs to it from the same place of the wall,
//      and mark and trail are clear of the rider;
//   2. with a post over an arm's whole share the arm is left out whole, mark and trail, and the other stands;
//      with a post over both shares no fork is laid (the kit's own marks stand, the file's head);
//   3. PLAYED BY THE ROLE: with a post on a mark the first call told, the call tells as many marks, each a
//      free place, and the guards are asked at the points told;
//   4. IN A RIDDEN GAME, the real loop with every real module on the levels' own fields, the land's fights of
//      the Warlord in both forms, both seeds of the bed: every mark of a call whose fork is laid is a free
//      place for the land's largest guard, and every guard that steps in at such a call, farther from the
//      knight than the clearance and its own body, stands on a point the call told. NOT HELD HERE: a call
//      with no arm laid (the kit's own marks: tests/sim/boss/warlord-marks-free.test.ts), and a guard the
//      frame sends through the wall because the knight stood nearer its mark than the clearance
//      (src/sim/boss/index.ts, entryOf; tests/sim/boss/entry-call.test.ts).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { WARLORD_KEY, warlord, warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { forkOwn, outriderFork } from '../../../src/sim/boss/warlord-la4';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Ctx, HazardShape, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim, makeFixture } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { at, fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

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
/** A quarter turn: his left and his right of the way he faces. */
const QUARTER = Math.PI / TWICE;

/** The Wastes, by the signature's own word. */
const LAND = outriderFork().land;
/** The fork's side and its clear of the rider (LA4 l.157, l.160), by their names. */
const SIDE = data.number('sandkhan.fork_side_L');
const CLEAR = data.number('sandkhan.fork_clear_L');

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call' && own(f).marks.length > NONE;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));
/** The two ends of a trail: a trail that is no line fails here by its kind. */
const ends = (s: HazardShape): [Vec, Vec] => {
  if (s.kind !== 'capsule') throw new Error('a trail is a line');
  return [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }];
};

/**
 * The body radius of the largest guard of a land: of the land's regular of each of the kit's guards'
 * behaviours, the radius of its health class by the data's name (as src/sim/enemies/bodies.ts reads a body).
 */
function largestGuard(land: number): number {
  const roster = data.tables.rosters.find((l) => l.number === land);
  let most = NONE;
  for (const behaviour of warlordKit(data, land).guards) {
    const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
    const size = body?.fields['Stats']?.classes?.['health']?.class;
    if (size !== undefined) most = Math.max(most, data.number(`enemy_${size.toLowerCase()}_body_radius_L` as Parameters<typeof data.number>[0]));
  }
  expect(most, `land ${land} has a guard with a body`).toBeGreaterThan(NONE);
  return most;
}
const MOST = largestGuard(LAND);

/** A round post of a test's field. */
interface Post { x: number; y: number; r: number }

/**
 * The Khan on the role's fixture, its field answering freePlace for one round post (none: every place is
 * free). The field's word as the contract has it (FieldModule.freePlace): a free place comes back as it is,
 * another is moved out of the post.
 */
function khan(post: Post | null, strong = false) {
  const sign = outriderFork();
  const f = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong, LAND) as F;
  f.answer = () => true;
  f.ctx.modules.field.freePlace = (_state: State, _ctx: Ctx, pos: Vec, radius: number): Vec => {
    if (post === null) return pos;
    const away = far(pos, post);
    const room = post.r + radius;
    if (away >= room) return pos;
    return away > NONE ? { x: post.x + ((pos.x - post.x) / away) * room, y: post.y + ((pos.y - post.y) / away) * room } : { x: post.x + room, y: post.y };
  };
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  return { f, marksOf: () => sign.seams.marksOf!(f.state, f.ctx, f.fight, f.body) };
}
type Khan = ReturnType<typeof khan>;

/**
 * He stands at the ring's middle, facing along the first axis, the rider the fork's side before him: both of
 * the fork's marks lie inside the wall and both trails pass clear of the rider.
 */
function midRing(post: Post | null): Khan {
  const k = khan(post);
  const ring = k.f.fight.ring!;
  k.f.body.pos.x = ring.x;
  k.f.body.pos.y = ring.y;
  own(k.f).aim = NONE;
  rideTo(k.f, at(k.f.body.pos, NONE, SIDE));
  expect(SIDE, 'both marks lie inside the wall').toBeLessThan(ring.r);
  return k;
}
/** The own point of an arm's mark (0 his left, 1 his right), he in the ring's middle. */
const pointOf = (k: Khan, arm: number): Vec => at(k.f.body.pos, own(k.f).aim + (arm === NONE ? QUARTER : -QUARTER), SIDE);

/** True where the field's word leaves a place as it is for a body of a radius. */
const freeFor = (f: F, p: Vec, radius: number): boolean => {
  const to = f.ctx.modules.field.freePlace!(f.state, f.ctx, p, radius);
  return to.x === p.x && to.y === p.y;
};

/** How far a place lies from a line between two places. */
function offLine(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len > NONE ? Math.max(NONE, Math.min(ONE, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : NONE;
  return far(p, { x: a.x + dx * t, y: a.y + dy * t });
}

const ARMS = [NONE, ONE] as const;

describe('the Outrider Fork tells no entry mark where a guard cannot stand (LA4-scorched-wastes.md l.157, l.160; ENEMIES-bosses.md l.108; ENEMIES-behaviours.md l.29; the keeper\'s row O2753)', () => {
  it('the fixture\'s own ground: with no post both arms are laid at their own points, each given twice, the arms in turn', () => {
    const k = midRing(null);
    const laid = k.marksOf()!;
    expect(forkOwn(k.f.fight).fork.map((m) => m.arm)).toEqual([...ARMS]);
    expect(laid.marks).toHaveLength(ARMS.length * TWICE);
    laid.marks.forEach((m, i) => expect(far(m, pointOf(k, i % ARMS.length)), `mark ${i}`).toBeLessThan(HAIR));
  });

  for (const arm of ARMS) {
    const other = ARMS.length - ONE - arm;

    it(`1. a post on the point of arm ${arm}'s mark: both arms are laid, the other stands, the mark is told on a free place of its own side at the card's length from him, and its trail runs to it`, () => {
      const bare = midRing(null);
      const plain = bare.marksOf()!;
      const point = pointOf(bare, arm);
      const k = midRing({ x: point.x, y: point.y, r: MOST });
      const laid = k.marksOf()!;
      const fork = forkOwn(k.f.fight).fork;
      const rider = k.f.state.rider.pos;
      expect(fork.map((m) => m.arm), 'both arms are laid').toEqual([...ARMS]);
      expect(laid.marks, 'each arm\'s mark is given twice').toHaveLength(ARMS.length * TWICE);
      expect(laid.neutral, 'a trail to each arm').toHaveLength(ARMS.length);
      laid.marks.forEach((m, i) => expect(far(m, fork[i % ARMS.length]!), `mark ${i} is its arm's`).toBeLessThan(HAIR));
      expect(far(fork[other]!, pointOf(k, other)), 'the other arm stands where it stood').toBeLessThan(HAIR);
      const mark = fork[arm]!;
      expect(freeFor(k.f, point, MOST), 'the arm\'s own point is no free place').toBe(false);
      expect(freeFor(k.f, mark, MOST), 'the mark is a free place for the largest guard').toBe(true);
      expect(Math.abs(far(mark, k.f.body.pos) - SIDE), 'the card\'s length from him').toBeLessThan(HAIR);
      expect(far(mark, point), 'on its own side of him').toBeLessThan(far(mark, pointOf(k, other)));
      const [from, to] = ends(laid.neutral[arm]!);
      expect(far(to, mark), 'its trail runs to it').toBeLessThan(HAIR);
      expect(far(from, ends(plain.neutral[arm]!)[NONE]), 'from the same place of the wall').toBeLessThan(HAIR);
      expect(offLine(rider, from, to), 'mark and trail clear of the rider').toBeGreaterThanOrEqual(CLEAR);
    });

    it(`2. a post over the whole share of arm ${arm}: the arm is left out whole, mark and trail, and the other stands`, () => {
      const bare = midRing(null);
      const point = pointOf(bare, arm);
      // Every place of the arm's side at the card's length from him lies nearer its own point than this.
      const k = midRing({ x: point.x, y: point.y, r: SIDE * Math.SQRT2 });
      const laid = k.marksOf()!;
      expect(freeFor(k.f, pointOf(k, other), MOST), 'the other arm\'s point is free').toBe(true);
      expect(forkOwn(k.f.fight).fork.map((m) => m.arm), 'the one arm left').toEqual([other]);
      expect(laid.neutral, 'one trail').toHaveLength(ONE);
      expect(laid.marks, 'its mark given twice').toHaveLength(TWICE);
      for (const m of laid.marks) expect(far(m, pointOf(k, other)), 'the other stands where it stood').toBeLessThan(HAIR);
    });
  }

  it('2. a post over both shares: no fork is laid, the kit\'s own marks stand', () => {
    const bare = midRing(null);
    const k = midRing({ x: bare.f.body.pos.x, y: bare.f.body.pos.y, r: SIDE });
    expect(k.marksOf()).toBeNull();
    expect(forkOwn(k.f.fight).fork).toEqual([]);
  });

  for (const strong of [false, true]) {
    it(`3. played by the role, ${strong ? 'the stronger form' : 'the plain form'}, a post on a mark the first call told: as many marks are told, each a free place, and the guards are asked at the points told`, () => {
      const bare = khan(null, strong);
      until(bare.f, () => telling(bare.f), 'the tell of the first Call to Arms');
      const stood = copyOf(own(bare.f).marks);
      const arms = forkOwn(bare.f.fight).fork.length;
      expect(arms, 'the first call lays its fork').toBeGreaterThan(NONE);
      for (let a = NONE; a < arms; a += ONE) {
        const k = khan({ x: stood[a]!.x, y: stood[a]!.y, r: MOST }, strong);
        const f = k.f;
        until(f, () => telling(f), 'the tell of the first Call to Arms');
        const told = copyOf(own(f).marks);
        expect(forkOwn(f.fight).fork.length, `arm ${a}: the fork is laid`).toBe(arms);
        expect(told.length, `arm ${a}: as many marks told`).toBe(stood.length);
        told.forEach((m, j) => {
          expect(freeFor(f, m, MOST), `arm ${a}: mark ${j} is a free place for the largest guard`).toBe(true);
          expect(far(m, f.state.rider.pos), `arm ${a}: mark ${j} from the rider`).toBeGreaterThanOrEqual(f.kit.call.clearL - HAIR);
          expect(far(m, f.fight.ring!), `arm ${a}: mark ${j} inside the ring`).toBeLessThanOrEqual(f.fight.ring!.r + HAIR);
        });
        const before = f.calls.helpers.length;
        until(f, () => !telling(f), 'the end of the call\'s tell');
        const came = f.calls.helpers.slice(before);
        expect(came.length, `arm ${a}: guards asked`).toBeGreaterThan(NONE);
        came.forEach((c) => expect(Math.min(...told.map((m) => far(m, c.mark))), `arm ${a}: a guard is asked at a point told`).toBeLessThan(HAIR));
      }
    });
  }

  for (const strong of [false, true]) {
    for (const seed of BED_SEEDS) {
      it(`4. a ridden game, land ${LAND}, ${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}: every mark of the fork is a free place for the land's largest guard, and every guard steps in on a point told`, () => {
        const where = fightOf('Warlord', strong, LAND);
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
        const clearance = data.number('boss_helper_clearance_L');
        const known = new Set<number>();
        const wrong: string[] = [];
        let calls = NONE;
        let kits = NONE;
        let marks = NONE;
        let guards = NONE;
        let from = -ONE;
        let told: Vec[] = [];
        let liveAt = -ONE;
        // The steps of the gate (a reward's pause is a step and no tick), as the bed has it.
        for (let steps = NONE; state.run.end === null && steps < (TWICE + TWICE) * cap && calls <= CALLS; steps += ONE) {
          state.rider.hp = state.rider.maxHp;
          const events = sim.step(rider.inputs(state)).events;
          if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
          const fight = state.boss;
          if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[WARLORD_KEY] === undefined) continue;
          const bag = warlordOwn(fight);
          const key = fight.entryMarks;
          if (key !== undefined && key.from !== from && bag.phase === 'tell' && bag.attack === 'call') {
            from = key.from;
            // A call with no arm laid tells the kit's own marks: the role's, held by its own test.
            if (forkOwn(fight).fork.length === NONE) {
              kits += ONE;
              liveAt = -ONE;
              told = [];
            } else {
              liveAt = key.liveAt;
              told = copyOf(key.marks);
              calls += ONE;
              for (const m of told) {
                marks += ONE;
                const to = asker.modules.field.freePlace?.(state, asker.ctx, m, MOST);
                if (to !== undefined && (to.x !== m.x || to.y !== m.y)) wrong.push(`the call of tick ${from} tells a mark at (${m.x}, ${m.y}) that is no free place for a body of ${MOST} L: the field moves it ${far(to, m)} L`);
              }
            }
          }
          for (const g of bag.guards) {
            if (known.has(g.id)) continue;
            known.add(g.id);
            const e = state.enemies.find((x) => x.id === g.id);
            // A guard of the fork's call steps in on the tick its tell ends.
            if (e === undefined || state.clock.tick !== liveAt) continue;
            guards += ONE;
            const off = Math.min(...told.map((m) => far(m, e.pos)));
            if (off > HAIR && far(e.pos, state.rider.pos) > clearance + e.radius) wrong.push(`${e.body} of tick ${state.clock.tick} stands ${off} L off the nearest told mark, ${far(e.pos, state.rider.pos)} L from the knight`);
          }
        }
        console.log(`  ${where.level}, seed ${seed}: ${calls} calls with the fork laid (${kits} with the kit's own marks), ${marks} marks, ${guards} guards stepped in at them; ${wrong.length} wrong`);
        expect(calls, 'calls with the fork laid were told').toBeGreaterThan(NONE);
        expect(wrong).toEqual([]);
      });
    }
  }
});
