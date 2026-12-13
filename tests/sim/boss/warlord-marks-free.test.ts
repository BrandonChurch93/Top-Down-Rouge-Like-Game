// A CALL TO ARMS TELLS NO ENTRY MARK WHERE A GUARD CANNOT STAND (the keeper's row O2753; the lead's br172 of
// Dec 10, 2026, 11:56 AM MT: "the cure of the Warlords entry marks as ONE head ..., failing test first").
//
// The plan: game-plan/ENEMIES-bosses.md l.490, the entry marks stand "at four points of the ring, at least 2 L
// from the rider"; l.108, "Helpers enter at least 2 L from the rider through the ring wall or on an entry
// mark"; l.492, the guards step in at the marks; game-plan/ENEMIES-behaviours.md l.29, "Skip blocked or unsafe
// points". The lead's standing word: "a helper that enters during a fight enters on a mark that was told
// through the beat's tell, unless the land's card says by name that it does not."
// What stood (src/sim/boss/warlord.ts, entryMarks): the marks were laid at equal steps round the ring's wall
// and only the rider's clearance was asked. Where a solid of the field stood on such a point the mark was told
// on it, and the guard was born at the field's nearest free place BESIDE the told mark (src/sim/enemies/
// index.ts, spawn; contract 2, FieldModule.freePlace). Found by the team of Land 3's rides on the join of trial
// t64 (tests/lands/la3/level.ts, EXPECTED FAIL D6): one guard of twelve on each of three levels, 0.33 to
// 0.73 L off its mark.
//
// What is held:
//   1. THE ROLE'S OWN READING, on the role's fixture with a field of the test's own (one round post): with a
//      post on the point of a mark, the call tells as many marks as with none; every other mark stands where
//      it stood; the mark of the post is told on the ring's wall, is a free place for the land's largest guard
//      by the field's own word, lies in its own share of the wall (nearer its own point than any other
//      mark's) and no nearer the rider than the card's length; and the guards step in at the points told;
//   2. with a post that covers a mark's whole share of the wall the mark is left out (l.29, skipped) and the
//      others stand where they stood;
//   3. IN A RIDDEN GAME, the real loop with every real module on the levels' own fields, in every land and
//      form, both seeds of the bed: every mark of a call of the role's own laying is a free place for the
//      land's largest guard, and every guard that steps in at such a call, farther from the knight than the
//      clearance and its own body, stands on a point the call told. NOT HELD HERE: a call whose marks a
//      land's signature lays itself (WarlordSeams.marksOf: Land 4, src/sim/boss/warlord-la4.ts, its team's),
//      a beat's own points, and a guard the frame sends through the wall because the knight stood nearer its
//      mark than the clearance (src/sim/boss/index.ts, entryOf; tests/sim/boss/entry-call.test.ts).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { WARLORD_KEY, warlord, warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Ctx, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim, makeFixture } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf, roleFixture, until } from './role-helpers';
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
/** The calls of its own a ridden fight is read through: a count of the test, no number of the game. */
const CALLS = 6;
/** The lands whose signature lays the marks of a call itself (WarlordSeams.marksOf): their own teams'. */
const OWN_MARKS: readonly number[] = [4];

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call' && own(f).marks.length > NONE;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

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

/** A round post of a test's field. */
interface Post { x: number; y: number; r: number }

/**
 * The plain Warlord on the role's fixture, its field answering freePlace for one round post (none: every
 * place is free), ridden to the first tick of its first call's tell. The field's word as the contract has it
 * (FieldModule.freePlace): a free place comes back as it is, another is moved out of the post.
 */
function called(strong: boolean, post: Post | null): F {
  const f = roleFixture((frame) => warlord(frame, []), 'Warlord', strong) as F;
  f.answer = () => true;
  f.ctx.modules.field.freePlace = (_state: State, _ctx: Ctx, pos: Vec, radius: number): Vec => {
    if (post === null) return pos;
    const away = far(pos, post);
    const room = post.r + radius;
    if (away >= room) return pos;
    return away > NONE ? { x: post.x + ((pos.x - post.x) / away) * room, y: post.y + ((pos.y - post.y) / away) * room } : { x: post.x + room, y: post.y };
  };
  until(f, () => telling(f), 'the tell of the first Call to Arms');
  return f;
}

/** True where the field's word leaves a place as it is for a body of a radius. */
const freeFor = (f: F, p: Vec, radius: number): boolean => {
  const to = f.ctx.modules.field.freePlace!(f.state, f.ctx, p, radius);
  return to.x === p.x && to.y === p.y;
};

describe('the Warlord\'s Call to Arms tells no entry mark where a guard cannot stand (ENEMIES-bosses.md l.108, l.490; ENEMIES-behaviours.md l.29; the keeper\'s row O2753)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`1. ${form}, a post on the point of a mark: as many marks are told, the others stand, the mark is told on the wall on a free place of its own share, and the guards step in at the points told`, () => {
      const bare = called(strong, null);
      const at = copyOf(own(bare).marks);
      const land = bare.state.meta.level.land;
      const most = largestGuard(land);
      const clear = bare.kit.call.clearL;
      expect(at.length, 'the card\'s count of marks, the knight in the ring\'s middle').toBe(bare.kit.call.marks);
      for (let k = NONE; k < at.length; k += ONE) {
        const f = called(strong, { x: at[k]!.x, y: at[k]!.y, r: most });
        const told = copyOf(own(f).marks);
        const ring = f.fight.ring!;
        const rider = f.state.rider.pos;
        expect(told.length, `mark ${k}: as many marks told`).toBe(at.length);
        for (let j = NONE; j < told.length; j += ONE) {
          const mark = told[j]!;
          if (j !== k) expect(far(mark, at[j]!), `mark ${k}: mark ${j} stands where it stood`).toBeLessThan(HAIR);
          expect(Math.abs(far(mark, ring) - ring.r), `mark ${k}: mark ${j} on the ring's wall`).toBeLessThan(HAIR);
          expect(freeFor(f, mark, most), `mark ${k}: mark ${j} is a free place for the largest guard`).toBe(true);
          expect(far(mark, rider), `mark ${k}: mark ${j} from the rider`).toBeGreaterThanOrEqual(clear - HAIR);
          for (let o = NONE; o < at.length; o += ONE) {
            if (o !== j) expect(far(mark, at[j]!), `mark ${k}: mark ${j} in its own share of the wall`).toBeLessThan(far(mark, at[o]!));
          }
        }
        // The guards step in at the points told, in their order.
        const before = f.calls.helpers.length;
        until(f, () => !telling(f), 'the end of the call\'s tell');
        const came = f.calls.helpers.slice(before);
        expect(came.length, `mark ${k}: guards asked`).toBeGreaterThan(NONE);
        came.forEach((c) => expect(Math.min(...told.map((m) => far(m, c.mark))), `mark ${k}: a guard is asked at a point told`).toBeLessThan(HAIR));
      }
    });

    it(`2. ${form}, a post over a mark's whole share of the wall: that mark is left out and the others stand`, () => {
      const bare = called(strong, null);
      const at = copyOf(own(bare).marks);
      const most = largestGuard(bare.state.meta.level.land);
      expect(at.length).toBeGreaterThan(ONE);
      for (let k = NONE; k < at.length; k += ONE) {
        // A post that reaches every point of the mark's share and no other mark's point: its edge twice a
        // guard's body short of the nearest other mark.
        const next = Math.min(...at.filter((_, j) => j !== k).map((m) => far(m, at[k]!)));
        const f = called(strong, { x: at[k]!.x, y: at[k]!.y, r: next - TWICE * most });
        const told = copyOf(own(f).marks);
        const others = at.filter((_, j) => j !== k);
        expect(told.length, `mark ${k}: one mark fewer`).toBe(others.length);
        told.forEach((m, j) => expect(far(m, others[j]!), `mark ${k}: the others stand where they stood`).toBeLessThan(HAIR));
      }
    });
  }

  /** The lands whose levels hold a fight of the Warlord in a form. */
  const landsOf = (strong: boolean): number[] =>
    levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Warlord' && (x.strongerForm === true) === strong))).map((l) => l.number);

  for (const strong of [false, true]) {
    for (const land of landsOf(strong).filter((n) => !OWN_MARKS.includes(n))) {
      for (const seed of BED_SEEDS) {
        it(`3. a ridden game, land ${land}, ${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}: every mark of the role's own call is a free place for the land's largest guard, and every guard steps in on a point told`, () => {
          const where = fightOf('Warlord', strong, land);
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
          const most = largestGuard(land);
          const clearance = data.number('boss_helper_clearance_L');
          const known = new Set<number>();
          const wrong: string[] = [];
          let calls = NONE;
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
              liveAt = key.liveAt;
              told = copyOf(key.marks);
              calls += ONE;
              for (const m of told) {
                marks += ONE;
                const to = asker.modules.field.freePlace?.(state, asker.ctx, m, most);
                if (to !== undefined && (to.x !== m.x || to.y !== m.y)) wrong.push(`the call of tick ${from} tells a mark at (${m.x}, ${m.y}) that is no free place for a body of ${most} L: the field moves it ${far(to, m)} L`);
              }
            }
            for (const g of bag.guards) {
              if (known.has(g.id)) continue;
              known.add(g.id);
              const e = state.enemies.find((x) => x.id === g.id);
              // A guard of the role's own call steps in on the tick its tell ends.
              if (e === undefined || state.clock.tick !== liveAt) continue;
              guards += ONE;
              const off = Math.min(...told.map((m) => far(m, e.pos)));
              if (off > HAIR && far(e.pos, state.rider.pos) > clearance + e.radius) wrong.push(`${e.body} of tick ${state.clock.tick} stands ${off} L off the nearest told mark, ${far(e.pos, state.rider.pos)} L from the knight`);
            }
          }
          console.log(`  ${where.level}, seed ${seed}: ${calls} calls of the role's own, ${marks} marks, ${guards} guards stepped in at them; ${wrong.length} wrong`);
          expect(calls, 'calls of the role\'s own were told').toBeGreaterThan(NONE);
          expect(wrong).toEqual([]);
        });
      }
    }
  }
});
