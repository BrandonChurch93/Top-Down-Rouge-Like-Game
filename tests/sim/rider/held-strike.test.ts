// ROW O2842: A STRIKE THAT STANDS WITH A BODY THE FREEZE CAUGHT ON THIS VERY STEP DOES NOT LAND.
//
// THE RULING (the lead's ct72 (2) of Dec 10, 2026, 3:24 PM MT, as the contract builder's judge carries it,
// tests/sim/integration/freeze-hold-ride.test.ts, EXPECTED FAIL O2842): "a Freeze laid after the enemies
// move leaves a standing strike live for the riders step of that same step. LR80 says a Freeze stops the
// body and all its clocks, so that strike should not land: a FAULT, a small one". And his ruling of 1:16 PM
// MT that day (the enemies' holdStrikes): "a frozen body lands no strike, and at the thaw the strike goes on
// from the same point. The touch of a frozen body stays as it is".
// THE PLAN. game-plan/ENEMIES-behaviours.md l.28: "Freeze on a regular or elite pauses the body and its
// clocks, including warning fill and attack poses. Keep the mark at its paused state and resume from
// exactly there on thaw; shots already released continue". game-plan/BALANCE-build.md l.94 (LR80): "At the
// thaw the body, clocks and marks resume from the same point".
// THE CAUSE (the loop's order, src/sim/loop/sim.ts: the enemies move, the boss moves, the weapons fire, the
// field collects, the knight takes the hits): a Freeze of a weapon or of the Stillwater Phial is laid after
// the bodies' move of its step, so the enemies' module has no step between the Freeze and the knight's
// step 10 in which to hold the strike. From the next step on it holds the mark itself (holdStrikes). The
// enemies' builder asked it of the rider (his mail of 5:06 PM MT; his yes to this shape, 5:36 PM MT).
// THE RULE HELD HERE, by the contract's words alone: in step 10 a live hazard is passed over, and not
// spent, on a tick where all of these hold: its owner is 'enemies'; its maker is a living body held on
// this tick (tick < Enemy.stunUntil); the maker's Enemy.act says `strike`; the hazard is `once`; it carries
// no `prev` (H9, the word of a travelling shot) and prints no missile's line (H7, `mark.kind` 'boltLine': the
// elites' builder's word of Dec 10, 9:19 PM MT: every shot of a named elite is `once`, writes no `prev`,
// flies inside its caster's Strike and prints that word; src/sim/enemies/elites/play.ts, `loosed`, "it flies
// on whatever holds its caster (ENEMIES-elites.md l.20)"). So a shot already loosed flies on and hurts, a
// pool that stays hurts, and a blast of a thing thrown lands when its maker stands in no strike.
// One clause, one test. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, EnemyAct, Fixture, Hazard, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const HURT = settingNumber('rider_hurt_radius_L');
/** The Phial's hold, the Freeze of the judge's stage: how long a body of these tests is held. */
const HOLD = ticksOf(settingNumber('phial_freeze_s'));
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = ONE + ONE;

/** A rider at the first tick with a pool of health no hit of a test can empty. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + (HOLD + SAFETY) * classDamage(f.state, f.ctx, 'Crushing');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = ONE;
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT });
/** What a body's card does: its strike, begun on this tick. */
const striking = (f: Fixture, state: EnemyAct['state'] = 'strike'): EnemyAct => ({ state, since: f.state.clock.tick, until: f.state.clock.tick + HOLD, card: 'the card', dir: { x: ONE, y: NONE } });
/** A body out of his reach (its touch is no part of these clauses but where named), in the strike of its card, held from this tick for the Phial's time or not held. */
function maker(f: Fixture, held: boolean, more: Partial<Enemy> = {}): Enemy {
  const far = f.state.view.base.w;
  return body(f, f.state.rider.pos.x + far, f.state.rider.pos.y, { contact: false, act: striking(f), stunUntil: held ? f.state.clock.tick + HOLD : NONE, ...more });
}
/** The strike of a body's card: a live mark of one hit that lies over him, with the body's id. */
const strikeOf = (f: Fixture, e: Enemy, more: Partial<Hazard> = {}): Hazard => hazard(f, over(f), 'Hit', { ownerId: e.id, attack: 'the strike', ...more });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
/** Step 10 on this tick: the hits that landed in it. */
function step(f: Fixture): Landed[] {
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
}

describe('row O2842: a strike that stands with a body held on this tick lands no hit (ENEMIES-behaviours.md l.28; BALANCE-build.md l.94, LR80)', () => {
  it('the ruling, "that strike should not land": a live strike of one hit whose maker is held on this tick and stands in the strike of its card takes no health and sends no riderHit', () => {
    const f = bed();
    const hp = f.state.rider.hp;
    strikeOf(f, maker(f, true));
    expect(step(f)).toEqual([]);
    expect(f.state.rider.hp).toBe(hp);
  });

  it('l.28, "Keep the mark at its paused state": the strike passed over is not spent and starts no clock of his: it stands live as it stood, and his safety and his touch clock are where they were', () => {
    const f = bed();
    const mark = strikeOf(f, maker(f, true));
    const before = { phase: mark.phase, seen: mark.seen, liveAt: mark.liveAt, endAt: mark.endAt, safety: f.state.rider.safetyUntil, contact: f.state.rider.contactUntil, hits: f.state.stats.hitsTaken };
    step(f);
    expect({ phase: mark.phase, seen: mark.seen, liveAt: mark.liveAt, endAt: mark.endAt, safety: f.state.rider.safetyUntil, contact: f.state.rider.contactUntil, hits: f.state.stats.hitsTaken }).toEqual(before);
  });

  it('l.28, "resume from exactly there on thaw": on the first tick its maker is held no more, the same strike lands', () => {
    const f = bed();
    const e = maker(f, true);
    strikeOf(f, e);
    expect(step(f)).toEqual([]);
    f.state.clock.tick = e.stunUntil;
    expect(step(f).map((h) => h.attack)).toEqual(['the strike']);
  });

  it('the control: the same strike of a body that is not held lands on this tick', () => {
    const f = bed();
    strikeOf(f, maker(f, false));
    expect(step(f).map((h) => h.attack)).toEqual(['the strike']);
  });

  it('l.28, "shots already released continue": a travelling shot (the contract\'s H9, `prev` written) of a held maker in its strike lands', () => {
    const f = bed();
    const at = f.state.rider.pos;
    strikeOf(f, maker(f, true), { attack: 'the bolt', prev: { x: at.x - HURT, y: at.y } });
    expect(step(f).map((h) => h.attack)).toEqual(['the bolt']);
  });

  it('l.28, "shots already released continue", a shot that writes no `prev`: a live mark of one hit whose printed footprint is a missile\'s line (the contract\'s H7, `mark.kind` \'boltLine\': an elite\'s shot, ENEMIES-elites.md l.20) of a held maker in its strike lands', () => {
    const f = bed();
    const at = f.state.rider.pos;
    // The ground its disk sweeps, as its maker printed it at the tell: a line through him.
    const line: Shape = { kind: 'capsule', x0: at.x - HURT, y0: at.y, x1: at.x + HURT, y1: at.y, r: HURT };
    strikeOf(f, maker(f, true), { attack: 'the elite\'s shot', mark: { kind: 'boltLine', shape: line, from: f.state.clock.tick } });
    expect(step(f).map((h) => h.attack)).toEqual(['the elite\'s shot']);
  });

  it('a pool that stays (`once` false) of a held maker in its strike hurts, as the enemies\' own hold leaves it from the next step on', () => {
    const f = bed();
    strikeOf(f, maker(f, true), { attack: 'the pool', once: false });
    expect(step(f).map((h) => h.attack)).toEqual(['the pool']);
  });

  it('a mark of a held maker that stands in no strike (its card recovers, or it has none) lands: a thing thrown is loosed', () => {
    for (const act of [striking(bed(), 'recover'), striking(bed(), 'tell'), undefined]) {
      const f = bed();
      const e = maker(f, true);
      if (act === undefined) delete e.act;
      else e.act = { ...act };
      strikeOf(f, e, { attack: 'the blast' });
      expect(step(f).map((h) => h.attack), `the maker's act: ${act?.state ?? 'none'}`).toEqual(['the blast']);
    }
  });

  it('a mark whose maker is gone, or is no body of the state, or is the field\'s (no maker), lands as before', () => {
    const gone = bed();
    strikeOf(gone, maker(gone, true, { gone: true }), { attack: 'of the dead' });
    expect(step(gone).map((h) => h.attack)).toEqual(['of the dead']);
    const none = bed();
    const e = maker(none, true);
    strikeOf(none, e, { attack: 'of no body', ownerId: e.id + TWO });
    expect(step(none).map((h) => h.attack)).toEqual(['of no body']);
    const fields = bed();
    maker(fields, true);
    hazard(fields, over(fields), 'Hit', { attack: 'of the field' });
    expect(step(fields).map((h) => h.attack)).toEqual(['of the field']);
  });

  it('LR80 holds a regular or an elite, the enemies\' bodies: a mark of the owner `boss` whose maker carries a hold lands as before', () => {
    const f = bed();
    strikeOf(f, maker(f, true, { owner: 'boss', form: 'boss', hpClass: 'Boss' }), { owner: 'boss', attack: 'the boss\'s' });
    expect(step(f).map((h) => h.attack)).toEqual(['the boss\'s']);
  });

  it('the ruling of 1:16 PM MT, "The touch of a frozen body stays as it is": a held body that stands on him and hurts by touch lands its touch', () => {
    const f = bed();
    const e = body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: true, act: striking(f), stunUntil: f.state.clock.tick + HOLD });
    expect(step(f).map((h) => ({ attack: h.attack, from: h.from }))).toEqual([{ attack: 'contact', from: e.id }]);
  });

  it('the strike passed over is no hit of this tick: another body\'s strike under it in the order lands in the same step', () => {
    const f = bed();
    strikeOf(f, maker(f, true), { attack: 'the held one', class: 'Crushing' });
    strikeOf(f, maker(f, false), { attack: 'the free one', class: 'Graze' });
    expect(step(f).map((h) => h.attack)).toEqual(['the free one']);
  });

  it('a cast of one hit (the contract\'s H2, `group`): the held maker\'s marks of a cast are passed over together, none is spent, and the cast lands its one hit at the thaw', () => {
    const f = bed();
    const e = maker(f, true);
    const group = TWO;
    const marks = [strikeOf(f, e, { attack: 'the fan', group }), strikeOf(f, e, { attack: 'the fan', group })];
    expect(step(f)).toEqual([]);
    expect(marks.map((m) => m.phase)).toEqual(['live', 'live']);
    f.state.clock.tick = e.stunUntil;
    expect(step(f).map((h) => h.attack)).toEqual(['the fan']);
    expect(marks.map((m) => m.phase)).toEqual(['spent', 'spent']);
  });
});
