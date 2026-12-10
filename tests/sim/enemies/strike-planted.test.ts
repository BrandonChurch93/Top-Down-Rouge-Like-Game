// Row O708 (work/OWED.md), the manager's BUILD-34, point 2 (Dec 3, 2026, 2:20 PM MT): "a push moves no regular
// through the tell and the strike of the moves l.36 names, the close strikes and the shots whose wind-up is
// the warning (BALANCE-build.md l.112 `A pose written as planted has zero movement`)".
// tests/sim/enemies/tell-planted.test.ts asks the whole roster in the TELL of those moves. This file asks the
// same bodies in the STRIKE of the same moves, the other half of the ruling's sentence, and no more:
//   1. card by card, every regular body of the rosters that plays a move l.36 names takes none of a push
//      while its stage is the strike (the stage is all the share reads: src/sim/enemies/index.ts, planted);
//   2. a shot played on the bed to its real strike: on every tick of it the share is none, and a push written
//      across the way the body looks leaves its feet where they stood.
// The moves l.36 names are the data's own, as in tell-planted.test.ts: the cards of the behaviours whose ground
// mark is none for a regular (attackCard(...).groundMark.regularNone). Which of them are shots is read from
// the hand that plays them (the Skirmisher's hand, src/sim/enemies/skirmisher.ts), not typed.
// No number of the game is typed; no file of src is moved. A test that fails here is the owner's to rule:
// the enemies' builder's, by the row.
import { describe, expect, it } from 'vitest';
import { attackCards } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { handOf } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { has, num } from '../../../src/sim/enemies/reads';
import { skirmisher } from '../../../src/sim/enemies/skirmisher';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** This file's own limit for each test: the bed and the data's tables are read, the real loop is not ridden. */
const BED_TEST_MS = 60_000;

/** The set of the regulars' cards in the data (src/sim/enemies/reads.ts reads the same). */
const SET = 'behaviours';

const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);

/** The cards of the behaviours l.36 names: no ground mark for a regular, the wind-up is the warning. */
const NAMED: string[] = attackCards.cards.filter((c) => c.set === SET && c.groundMark.regularNone).map((c) => c.card);

type Row = { land: string; name: string };

/** Every body of every land's roster that is no elite by its class, in the roster's order. */
function regulars(bed: Bed): Row[] {
  return bed.data.tables.rosters.flatMap((land) => land.bodies
    .filter((b) => b.fields['Stats']?.classes?.['health']?.class !== 'Elite')
    .map((b) => ({ land: land.code, name: b.name })));
}

/** The card a regular body plays: its hand's, or the first of the module's own. */
function cardOfBody(bed: Bed, e: Enemy): string {
  return handOf(e)?.card?.(bed.ctx, e) ?? bodyDef(bed.data, e.body, e.form).cards[0]!.heading;
}

/** The regular bodies of the rosters by the card each plays, and whether a hand of shots plays it. */
function byCard(): Map<string, { rows: Row[]; shot: boolean }> {
  const bed = makeBed();
  const out = new Map<string, { rows: Row[]; shot: boolean }>();
  for (const row of regulars(bed)) {
    const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y });
    const card = cardOfBody(bed, e);
    const at = out.get(card) ?? { rows: [], shot: handOf(e) === skirmisher };
    at.rows.push(row);
    out.set(card, at);
    e.gone = true;
  }
  return out;
}

const PLAYED = byCard();
/** The moves l.36 names that a body of the rosters plays as its own card. */
const MOVES = NAMED.filter((card) => PLAYED.has(card));
/** Of them, the shots: the cards the Skirmisher's hand plays. */
const SHOTS = MOVES.filter((card) => PLAYED.get(card)!.shot);

/** A push written as a weapon writes it (SharedStatus.push), across the way the body looks. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - keysOf(e).fy * d, y: keysOf(e).fx * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));

/** Step until the body's act says its tell; false when it never does within the bound. */
function untilTell(bed: Bed, e: Enemy): boolean {
  for (let i = waitOf(bed); i > 0 && e.act?.state !== 'tell'; i--) bed.step();
  return e.act?.state === 'tell';
}

/** The ticks the stage under way has left, by the hand's own clock (hand.ts, enter: `until`), and one more. */
const leftOf = (bed: Bed, e: Enemy): number => keysOf(e).until - bed.state.clock.tick + 1;

describe('BUILD-34 point 2, the strike: a push moves no regular through the strike of a move ENEMIES-behaviours.md l.36 names (row O708)', () => {
  it('the data names such moves, bodies of the rosters play them, and shots are among them', () => {
    expect(NAMED.length).toBeGreaterThan(0);
    expect(MOVES.length).toBeGreaterThan(0);
    expect(SHOTS.length).toBeGreaterThan(0);
    expect(SHOTS.length).toBeLessThan(MOVES.length);
  }, BED_TEST_MS);

  for (const card of MOVES) {
    const at = PLAYED.get(card)!;
    it(`${card} (${at.shot ? 'a shot' : 'a close strike'}; ${at.rows.length} bodies): none of a push in its strike, body by body`, () => {
      const bed = makeBed();
      for (const row of at.rows) {
        const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y });
        // The strike as the module and every hand write it (hand.ts, enter): the stage, which is all the share reads.
        keysOf(e).st = 'strike';
        expect(shareOf(bed, e), `${row.land} ${row.name}: in the strike of ${card}`).toBe(0);
        e.gone = true;
      }
    }, BED_TEST_MS);
  }

  for (const card of SHOTS) {
    const row = PLAYED.get(card)!.rows[0]!;
    it(`${card}, played by the ${row.land} ${row.name} to its real strike: on every tick of it the share is none and a push across its way leaves its feet where they stood`, () => {
      const bed = makeBed();
      const { state } = bed;
      // In the middle of the card's band, as tests/sim/enemies/build26.test.ts sets a hand's body down.
      const band = has(card, 'range_L') ? card : SHOTS.find((c) => has(c, 'range_L'))!;
      const near = has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
      const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: state.rider.pos.x + near, y: state.rider.pos.y });
      e.slowMult = 0;
      expect(untilTell(bed, e), `${card}: its tell`).toBe(true);
      // The tell is played out by its own clock, and no longer.
      for (let i = leftOf(bed, e); i > 0 && e.act?.state === 'tell'; i--) bed.step();
      expect(e.act?.state, `${card}: its strike follows its tell`).toBe('strike');
      const at = { ...e.pos };
      let struck = 0;
      // Bounded by the strike's own clock: the stage ends of itself.
      for (let i = leftOf(bed, e); i > 0 && e.act?.state === 'strike'; i--) {
        expect(shareOf(bed, e), `${card}: in the strike, tick ${struck}`).toBe(0);
        shove(bed, e);
        bed.step();
        if (e.act?.state !== 'strike') break;
        expect(e.pos, `${card}: the feet, tick ${struck}`).toEqual(at);
        struck += 1;
      }
      expect(struck, `${card}: ticks of the strike asked`).toBeGreaterThan(0);
    }, BED_TEST_MS);
  }
});
