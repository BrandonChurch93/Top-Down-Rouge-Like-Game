// THE BOMBARDIER'S CALL OF HELPERS HAS A SEAM (asked by the team of Land 8, Dec 9, 2026, 4:10 PM MT: the
// Smoke-Chain Bearer's called Acolytes come as no file. game-plan/boss-cards/LA8-dawnreach-terrace.md l.117:
// "the kit calls up to 3 Marble Acolytes each loop. On this fight they use the land rule, Geometric
// Formation, exactly as the behaviours file sets it"; game-plan/ENEMIES-behaviours.md l.517: "arena helpers
// keep the plain attack unless the fight explicitly calls for the land variant").
// The kit's call (game-plan/ENEMIES-bosses.md l.362: "Helpers: up to 3 of the land's Swarmers ..., called at
// the start of each loop in through the ring wall"; l.107, the cap; l.108, "Helpers enter at least 2 L from
// the rider through the ring wall or on an entry mark") handed the frame its marks and dropped the bodies
// the frame gave back: a land's signature could neither set where its helpers come in nor learn which
// bodies were born. The shared role takes no land's `if` (the boss builder's rule): it asks two seams.
//
// What is held here, in the role alone:
//  1. `calls` is asked at each call of helpers, before any is born: the behaviour, the marks they would
//     enter on (the kit's) and the room the cap leaves.
//  2. The answer's marks stand in the place of the kit's, in their order.
//  3. Never more are born than the room, however many marks the answer names; with no room it is not asked.
//  4. An answer of null leaves the kit's marks.
//  5. `called` is told each helper born of the call, on the tick of its birth, with its number in the call
//     from nought: the body the frame gave, so what the signature writes in its bag stands on the body.
//  6. A mark the frame gives no body for is told of nobody and takes no number.
//  7. A beat's call of helpers at its own places is asked and told the same way.
//  8. A signature that answers neither rides as the kit alone: the same helpers on the same marks on the
//     same ticks.
// Every number of the game is read by its name from the data or the kit; the places a test answers with,
// the counts of ticks and the word it writes are the test's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: each test rides the
// role's fixture for a loop or two, seconds alone, and a whole run on two cores has made a file many times
// slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Frame } from '../../../src/sim/boss/role';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { fightOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The test's own choices, no numbers of the game: the lengths of a beat in seconds, the loops of the twin ride. */
const T = { tell: 1 / 2, life: 1 / 4 };
const LOOPS = 2;
/** How far from the ring's middle a test's own places lie, as a share of the ring's radius, and how far apart round it, in turns. */
const SHARE = 1 / 2;
const APART = 1 / 8;
const TURN = 2 * Math.PI;
/** The word a test writes in a helper's bag at its birth. */
const WORD = 'a test\'s word';

const CAP = bossHelperCap('Bombardier');
const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
/** The rider stands in the ring's middle: every card of the loop leaves him a way out and no blast reaches a helper at the wall. */
const park = (f: F): void => rideTo(f, middle(f));

/** The Bombardier with the seams a test hands it (none: the kit alone), standing where the frame lays it, with no ride and no stun. */
const fixture = (seams?: BombardierSeams, wrap: (frame: Frame) => Frame = (frame) => frame): F => {
  const f: F = roleFixture(
    (frame) => bombardier(wrap(frame), seams ? [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []),
    'Bombardier', false,
  );
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  return f;
};

/** So many places of a test's own inside the ring, round its middle. */
const places = (f: F, count: number): Vec[] => {
  const ring = f.fight.ring!;
  return Array.from({ length: count }, (_, k) => ({ x: ring.x + Math.cos(TURN * APART * k) * ring.r * SHARE, y: ring.y + Math.sin(TURN * APART * k) * ring.r * SHARE }));
};

/** What a test's `calls` was asked. */
interface Asked {
  tick: number;
  behaviour: string;
  marks: Vec[];
  room: number;
  /** The helpers that stood when it was asked. */
  stood: number;
}
/** What a test's `called` was told. */
interface Told {
  tick: number;
  id: number;
  nth: number;
  form: string;
  at: Vec;
}

/** Seams that write down what they are asked and told; `answer` is what `calls` says. */
function listening(answer: (f: F, asked: Asked) => Vec[] | null = () => null): { seams: BombardierSeams; asked: Asked[]; told: Told[]; bind(f: F): void } {
  const asked: Asked[] = [];
  const told: Told[] = [];
  let fx: F | null = null;
  const seams: BombardierSeams = {
    calls(state, _ctx, _fight, _body, behaviour, marks, room) {
      const a: Asked = { tick: state.clock.tick, behaviour, marks: marks.map((p) => ({ ...p })), room, stood: state.enemies.filter((e) => e.form === 'helper' && !e.gone).length };
      asked.push(a);
      return fx === null ? null : answer(fx, a);
    },
    called(state, _ctx, _fight, _body, helper, nth) {
      told.push({ tick: state.clock.tick, id: helper.id, nth, form: helper.form, at: { ...helper.pos } });
      helper.ai['word'] = WORD;
    },
  };
  return { seams, asked, told, bind: (f) => { fx = f; } };
}

/** Ride until the loop's first call is past: the first tick of the fixture calls the helpers (l.366). */
function firstCall(f: F): void {
  park(f);
  tick(f);
}

describe('the Bombardier\'s call of helpers asks two seams (LA8-dawnreach-terrace.md l.117; ENEMIES-bosses.md l.362, l.107, l.108)', () => {
  it('`calls` is asked at the loop\'s call, before any helper is born: the kit\'s behaviour, the kit\'s marks and the room the cap leaves', () => {
    const twin = fixture();
    firstCall(twin);
    const l = listening();
    const f = fixture(l.seams);
    l.bind(f);
    firstCall(f);
    expect(l.asked).toHaveLength(1);
    const a = l.asked[0]!;
    expect(a.tick).toBe(f.state.clock.tick);
    expect(a.behaviour).toBe(f.kit.helper);
    expect(a.stood, 'no helper is born before it is asked').toBe(0);
    expect(a.room).toBe(CAP);
    expect(a.room).toBe(f.kit.helperCap);
    // The kit's marks: what the kit alone handed the frame, in that order.
    expect(twin.calls.helpers.length).toBeGreaterThan(0);
    expect(a.marks).toEqual(twin.calls.helpers.map((h) => h.mark));
  });

  it('the answer\'s marks stand in the place of the kit\'s, in their order: the frame is asked for those and the helpers are born there', () => {
    const l = listening((f, a) => places(f, a.room));
    const f = fixture(l.seams);
    l.bind(f);
    firstCall(f);
    const want = places(f, CAP);
    expect(f.calls.helpers.map((h) => h.mark)).toEqual(want);
    expect(f.calls.helpers.every((h) => h.behaviour === f.kit.helper)).toBe(true);
    expect(helpersOf(f).map((e) => e.pos)).toEqual(want);
  });

  it('never more are born than the room, however many marks the answer names; and with no room left it is not asked', () => {
    // More marks than the room: the kit's own, at the wall, and two of them again.
    const l = listening((_f, a) => [...a.marks, ...a.marks.slice(0, 2)]);
    // A beat that calls two more at the loop's first joint, while the cap is full.
    let played = false;
    let stoodAtBeat = -1;
    l.seams.beat = (state, _c, _f, body, joint) => {
      if (played || joint.next !== 'rest') return null;
      played = true;
      stoodAtBeat = state.enemies.filter((e) => e.form === 'helper' && !e.gone).length;
      return {
        name: 'a call', marks: [], clearOf: null, tellS: T.tell, strikeS: T.life, recoveryS: T.life, openS: 0, instead: true, by: body.id, face: null,
        helpers: { behaviour: 'Swarmer', count: 2 },
      };
    };
    const f = fixture(l.seams);
    l.bind(f);
    firstCall(f);
    expect(l.asked[0]!.room).toBe(CAP);
    expect(l.asked[0]!.marks.length + 2).toBeGreaterThan(CAP);
    expect(helpersOf(f)).toHaveLength(CAP);
    expect(f.calls.helpers).toHaveLength(CAP);
    // The beat's call with the cap full: nobody is asked, the frame is asked for none, none is born.
    until(f, () => {
      park(f);
      return played && own(f).phase !== 'beat';
    }, 'the beat\'s end');
    expect(stoodAtBeat).toBe(CAP);
    expect(l.asked).toHaveLength(1);
    expect(f.calls.helpers).toHaveLength(CAP);
    expect(helpersOf(f)).toHaveLength(CAP);
    // One has died: the next loop's call is asked with the room the cap leaves on that tick, and fills it.
    helpersOf(f)[0]!.gone = true;
    until(f, () => {
      park(f);
      return l.asked.length > 1;
    }, 'the next call that has room');
    const next = l.asked[1]!;
    expect(next.room).toBeGreaterThan(0);
    expect(next.room).toBe(CAP - next.stood);
    expect(helpersOf(f)).toHaveLength(CAP);
    expect(f.calls.helpers).toHaveLength(CAP + next.room);
    expect(f.calls.helpers.slice(CAP).map((h) => h.mark)).toEqual(next.marks.slice(0, next.room));
    expect(l.told.slice(CAP).map((t) => t.nth)).toEqual(Array.from({ length: next.room }, (_, k) => k));
  });

  it('an answer of null leaves the kit\'s marks', () => {
    const twin = fixture();
    firstCall(twin);
    const l = listening(() => null);
    const f = fixture(l.seams);
    l.bind(f);
    firstCall(f);
    expect(l.asked).toHaveLength(1);
    expect(f.calls.helpers).toEqual(twin.calls.helpers);
    expect(helpersOf(f).map((e) => e.pos)).toEqual(helpersOf(twin).map((e) => e.pos));
  });

  it('`called` is told each helper born of the call, on the tick of its birth, its number in the call from nought: the body the frame gave, and what is written in its bag there stands', () => {
    const l = listening((f, a) => places(f, a.room));
    const f = fixture(l.seams);
    l.bind(f);
    firstCall(f);
    const born = helpersOf(f);
    expect(born).toHaveLength(CAP);
    expect(l.told.map((t) => t.id)).toEqual(born.map((e) => e.id));
    expect(l.told.map((t) => t.nth)).toEqual(born.map((_, k) => k));
    expect(l.told.every((t) => t.tick === f.state.clock.tick && t.form === 'helper')).toBe(true);
    expect(l.told.map((t) => t.at)).toEqual(places(f, CAP));
    expect(born.every((e) => e.ai['word'] === WORD)).toBe(true);
    // The numbers begin again at each call.
    born[0]!.gone = true;
    born[1]!.gone = true;
    until(f, () => {
      park(f);
      return own(f).loop >= 1;
    }, 'the second loop');
    const again = l.told.slice(CAP);
    expect(again.length).toBeGreaterThanOrEqual(2);
    expect(again.map((t) => t.nth)).toEqual(again.map((_, k) => k));
    expect(again.every((t) => t.tick === again[0]!.tick && t.tick > l.told[0]!.tick)).toBe(true);
  });

  it('a mark the frame gives no body for is told of nobody and takes no number: the next mark\'s helper is the next number', () => {
    const l = listening((f) => places(f, CAP + 1));
    let refuse: Vec | null = null;
    const f = fixture(l.seams, (frame) => ({
      ...frame,
      helper: (state, ctx, fight, behaviour, mark) => (refuse !== null && mark.x === refuse.x && mark.y === refuse.y ? null : frame.helper(state, ctx, fight, behaviour, mark)),
    }));
    l.bind(f);
    refuse = places(f, CAP + 1)[1]!;
    firstCall(f);
    const born = helpersOf(f);
    expect(born).toHaveLength(CAP);
    expect(l.told.map((t) => t.nth)).toEqual(born.map((_, k) => k));
    expect(l.told.map((t) => t.at)).toEqual(places(f, CAP + 1).filter((_, k) => k !== 1));
  });

  it('a beat\'s call of helpers at its own places is asked and told the same way', () => {
    const l = listening();
    let played = false;
    let at: Vec[] = [];
    l.seams.beat = (_s, _c, _f, body, joint) => {
      if (played || joint.next !== 'rest') return null;
      played = true;
      return {
        name: 'a call', marks: [], clearOf: null, tellS: T.tell, strikeS: T.life, recoveryS: T.life, openS: 0, instead: true, by: body.id, face: null,
        helpers: { behaviour: 'Swarmer', count: 2, at },
      };
    };
    const f = fixture(l.seams);
    l.bind(f);
    at = places(f, 2);
    firstCall(f);
    expect(l.asked).toHaveLength(1);
    // Two have died: the beat's call is asked with its own places and the room of two.
    helpersOf(f)[0]!.gone = true;
    helpersOf(f)[0]!.gone = true;
    until(f, () => {
      park(f);
      return played && own(f).phase !== 'beat';
    }, 'the beat\'s end');
    expect(l.asked).toHaveLength(2);
    expect(l.asked[1]).toMatchObject({ behaviour: 'Swarmer', marks: at, room: 2, stood: CAP - 2 });
    expect(l.told).toHaveLength(CAP + 2);
    expect(l.told.slice(CAP).map((t) => t.nth)).toEqual([0, 1]);
    expect(l.told.slice(CAP).map((t) => t.at)).toEqual(at);
    expect(helpersOf(f)).toHaveLength(CAP);
  });

  it('a signature that answers neither rides as the kit alone: the same helpers on the same marks on the same ticks, the same bag of the fight', () => {
    const twin = fixture();
    const f = fixture({});
    const seen = (g: F): string[] => {
      const out: string[] = [];
      let last = 0;
      until(g, () => {
        park(g);
        if (g.calls.helpers.length !== last) {
          out.push(`${g.state.clock.tick}: ${JSON.stringify(g.calls.helpers.slice(last))}`);
          last = g.calls.helpers.length;
          // Every helper dies as it comes, so that each loop calls again.
          for (const e of helpersOf(g)) e.gone = true;
        }
        return own(g).loop >= LOOPS;
      }, 'the loops of the twin ride');
      return out;
    };
    const a = seen(twin);
    const b = seen(f);
    expect(a.length).toBeGreaterThanOrEqual(LOOPS);
    expect(b).toEqual(a);
    expect(JSON.stringify(f.fight.own)).toBe(JSON.stringify(twin.fight.own));
  });
});
