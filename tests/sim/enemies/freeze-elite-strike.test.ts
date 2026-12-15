// A STRIKE HELD WITH A FROZEN ELITE STANDS AS IT WAS CAUGHT, TICK AFTER TICK (the join of the freeze under
// LR80, the cards and chests builder's 4dd79fda on the enemies' lend, with the elites' hand; the lead's en43
// of Dec 10, 2026: what the join shows is cured at the join, a failing test first).
//
// The plan: game-plan/BALANCE-build.md l.94, LR80, "When a regular or an elite freezes, its body and all its
// clocks stop. Its danger marks stay as they are and stop filling ... At the thaw the body, clocks and marks
// resume from the same point"; ENEMIES-elites.md l.20, "Freeze ... pauses the elite, all its clocks, and its
// marks in place until thaw while shots already loosed fly on".
//
// THE FAULT, MET on the contract's ride of a Freeze (tests/sim/integration/freeze-hold-ride.test.ts at
// a6fdba52, LA1.5, seed 20261202, body 834, a named elite in its strike): the enemies' pass writes a live
// strike that stands with its held body back to the phase that cannot hurt, live on the next tick
// (holdStrikes); the elites' hand, at its own hold, takes a hazard that is live before its `liveAt` back to
// its tell (./elites/play.ts, hold: "a mark the module's pass set live on the very tick the hold began waits
// as a mark again"). On every second held tick the pass then found the strike in its tell, read that as the
// hold's end, and wrote its `liveAt` back as at a thaw: the time the list showed left to the strike sprang
// to and fro, and the strike thawed some ticks older than it was caught.
//
// HELD HERE, on the enemies' bed, a view of 1 by name (the test is not about the view), for every body of
// the elite slots of two levels of the first land, played by its own hand to the first live hazard of its
// strike and held there for the length of a Freeze:
//  - a strike that stands with its body is, on every held tick after the first, in the phase that cannot
//    hurt, live on the next tick and no nearer, its end as far off as when it was caught, the age the pass
//    keeps of it the same;
//  - at the thaw it is live, as old as when it was caught and one tick more, its end one tick nearer;
//  - a shot already loosed flies on: one tick older and one tick nearer its end on every held tick.
// No number of the game is typed: the hold's length is the data's, the bodies are the levels' own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, EnemyForm, Hazard, LevelId } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, bodiesOf, hazardsOf, makeBed } from './driver';

/** Two levels of the first land whose elite slots hold its elites and its named elites: names, no number of the game. */
const LEVELS: readonly LevelId[] = ['LA1.2', 'LA1.5'];
/** The key the enemies' pass keeps a held strike's age under in the hazard's own bag (src/sim/enemies/index.ts, HELD_AGE). */
const HELD_AGE = 'heldAge';

/** What the list shows of one hazard on one tick. */
interface Shown { tick: number; phase: Hazard['phase']; left: number; toEnd: number; age: unknown }

interface Held {
  /** The tick the hold was laid on (the strike's hazards were live after its move), and the first tick the body is not held. */
  caughtAt: number;
  thawAt: number;
  /** Each hazard of the body that was live when the hold was laid, as the list showed it after each move from then to the thaw. */
  seen: Map<number, Shown[]>;
}

/** The body walks in by its own hand and plays to the first live hazard of its strike; held there for a Freeze's length. */
function heldInStrike(level: LevelId, body: DataId, form: EnemyForm): Held | null {
  const bed = makeBed(undefined, VIEW_OF_ONE, level);
  const knight = bed.state.rider.pos;
  // Inside the view, a quarter of its width off the knight: the body comes on by its own walk.
  const e = bed.put(body, form, { x: knight.x + bed.state.view.w / 4, y: knight.y });
  const live = (): Hazard[] => hazardsOf(bed, e).filter((h) => h.phase === 'live');
  // A bound of the wait: the level's own length, long over a walk across a quarter of the view and a card's tell.
  const most = bed.ctx.ticks(bed.data.level(level).lengthS);
  for (let i = 0; i < most && !(e.act?.state === 'strike' && live().length > 0); i++) bed.step();
  if (!(e.act?.state === 'strike' && live().length > 0)) return null;
  const caughtAt = bed.state.clock.tick;
  const held = bed.ctx.ticks(settingNumber('status_freeze_s'));
  e.stunUntil = caughtAt + held + 1;
  const thawAt = e.stunUntil;
  const ids = live().map((h) => h.id);
  const seen = new Map<number, Shown[]>(ids.map((id) => [id, []]));
  const show = (): void => {
    const tick = bed.state.clock.tick;
    for (const h of hazardsOf(bed, e)) {
      if (h.phase !== 'spent') seen.get(h.id)?.push({ tick, phase: h.phase, left: h.liveAt - tick, toEnd: h.endAt - tick, age: h.own[HELD_AGE] });
    }
  };
  show();
  for (let i = 0; i < held + 1; i++) {
    bed.step();
    show();
  }
  expect(bed.state.clock.tick).toBe(thawAt);
  return { caughtAt, thawAt, seen };
}

/** The bodies of the levels' elite slots: every body the first Ride's list holds that is no regular. */
const BODIES = LEVELS.flatMap((level) => bodiesOf(makeBed(undefined, VIEW_OF_ONE, level)).filter((b) => b.form !== 'regular').map((b) => ({ level, ...b })));

describe('a strike held with a frozen elite stands as it was caught (BALANCE-build.md l.94, LR80; ENEMIES-elites.md l.20)', () => {
  it('the levels hold elites and named elites', () => {
    expect(BODIES.some((b) => b.form === 'elite')).toBe(true);
    expect(BODIES.some((b) => b.form === 'namedElite')).toBe(true);
  }, RIDE_LIMIT_MS);

  it.each(BODIES)('$level, $name: held in its strike, a hazard that stands with it shows the same on every held tick and thaws as old as it was caught and one tick more; a shot loosed flies on', ({ level, body, form }) => {
    const held = heldInStrike(level, body, form);
    expect(held, 'the body played its card to a live strike').not.toBeNull();
    const { caughtAt, thawAt, seen } = held!;
    expect(seen.size).toBeGreaterThan(0);
    for (const [id, rows] of seen) {
      const what = `hazard ${id}`;
      const caught = rows.find((r) => r.tick === caughtAt)!;
      expect(caught.phase, what).toBe('live');
      const first = rows.find((r) => r.tick === caughtAt + 1);
      expect(first, `${what}: it outlives the first held tick`).toBeDefined();
      const during = rows.filter((r) => r.tick > caughtAt && r.tick < thawAt);
      if (first!.phase === 'live') {
        // A shot already loosed: it flies on through the hold.
        for (const r of during) expect({ phase: r.phase, left: r.left, toEnd: r.toEnd }, `${what}, tick ${r.tick}`).toEqual({ phase: 'live', left: caught.left - (r.tick - caughtAt), toEnd: caught.toEnd - (r.tick - caughtAt) });
        continue;
      }
      // A strike that stands with its body.
      expect(during.length, what).toBe(thawAt - caughtAt - 1);
      for (const r of during) expect({ ...r, tick: 0 }, `${what}, tick ${r.tick}`).toEqual({ ...first!, tick: 0 });
      expect(first!.phase, what).toBe('tell');
      expect(first!.left, `${what}: live on the next tick and no nearer`).toBe(caughtAt + 1 - caughtAt);
      expect(typeof first!.age, `${what}: the pass keeps its age`).toBe('number');
      const thawed = rows.find((r) => r.tick === thawAt);
      expect(thawed, `${what}: it stands at the thaw`).toBeDefined();
      expect({ phase: thawed!.phase, left: thawed!.left, toEnd: thawed!.toEnd, age: thawed!.age }, `${what}, at the thaw`).toEqual({ phase: 'live', left: caught.left - 1, toEnd: first!.toEnd - 1, age: undefined });
    }
  }, RIDE_LIMIT_MS);
});
