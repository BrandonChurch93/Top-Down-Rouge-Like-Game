// Castellan Vane's fight as a whole (game-plan/ENEMIES-lords.md l.38 to l.43, l.54): the loop of each phase in
// its order and its time, the two gates and their breaks, the death, the mount won and the land opened, the
// Rise again, and one fight from his warning to his death.
import { describe, expect, it, vi } from 'vitest';
import { owedSince } from '../../../../src/sim/boss/lords/index';
import { TEST_WEAPON, enter, events, hazards, hit, kit, lordBody, lordFixture, own, rideRound, rideTo, stepLog, tick, ticks, toGate, toPhase, until, untilStep, view, warn } from './helpers';
import type { LordFixture, StepLine } from './helpers';
import { SHARED_PHASES, SHARED_SPACE, loopSeconds, take, takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SECTION = 'Borderland Keep: Castellan Vane';

/** The shares of the plan's words: words of English, no numbers of the game. */
const SHARES: Record<string, number> = { 'two thirds': 2 / 3, 'one third': 1 / 3 };

/** The rider keeps within the reach of every card: a step from Vane's front, below him on the screen. */
function inRange(f: LordFixture): void {
  rideRound(f, lordBody(f).hurtRadius + 1, Math.PI / 2);
}

/** One whole loop of the phase the fight is in, from the first tell of a loop to the first tell of the next. */
function oneLoop(f: LordFixture): StepLine[] {
  const loop = own(f).loop + 1;
  until(f, () => { inRange(f); return own(f).loop === loop && own(f).slot === 0 && own(f).step === 'tell'; }, 'a loop begins');
  return stepLog(f, () => { inRange(f); return own(f).loop === loop + 1; });
}

describe("the loops of Castellan Vane's three phases", () => {
  const order = takeWords(SECTION, 'Fight order', '^I: ([^.]+)\\. II: ([^.]+)\\. III: ([^.]+)\\.').map((p) => p.split(', '));
  const [fallback, signature] = takeWords(SECTION, 'Fight order', 'Plain fallback: (\\w+)\\. Signature: (\\w+)\\.');
  const printed = loopSeconds(1);

  for (const phase of [1, 2, 3]) {
    it(`phase ${phase}: its cards in the plan's order, the loop's time the table's, one opening in the last slot`, () => {
      const f = lordFixture();
      enter(f);
      toPhase(f, phase);
      const log = oneLoop(f);
      const tells = log.filter((l) => l.step === 'tell');
      expect(tells.map((l) => l.card)).toEqual(order[phase - 1]);
      expect(log.every((l) => l.phase === phase)).toBe(true);
      // No walk was needed and no fallback stood in.
      expect(log.some((l) => l.step === 'approach')).toBe(false);
      // The loop's time: the table prints it to a hundredth of a second; each step is a whole number of ticks.
      const total = log.reduce((sum, l) => sum + l.ticks, 0);
      const steps = log.length;
      expect(Math.abs(total / f.data.stepHz - printed[phase - 1]!)).toBeLessThanOrEqual(steps / (2 * f.data.stepHz) + 1 / 100);
      // The opening: the last slot's recovery, and no other (the signature of III is in its last slot).
      const recoveries = log.filter((l) => l.step === 'recovery');
      expect(recoveries.map((l) => l.open)).toEqual(recoveries.map((_, i) => i === recoveries.length - 1));
      if (phase === 3) expect(recoveries[recoveries.length - 1]!.card).toBe(signature);
      expect(fallback).toBe('V2');
    });
  }

  it('a slot whose range the rider keeps out of is taken by the plain fallback, plain unless it is the last', () => {
    const f = lordFixture();
    enter(f);
    // The rider keeps to the far side of the ring from wherever Vane walks.
    const far = () => {
      const ring = f.state.boss!.ring!;
      const b = lordBody(f).pos;
      const d = Math.hypot(ring.x - b.x, ring.y - b.y);
      rideTo(f, { x: ring.x + ((ring.x - b.x) / d) * (ring.r - 1), y: ring.y + ((ring.y - b.y) / d) * (ring.r - 1) });
    };
    until(f, () => { far(); return own(f).loop === 1; }, 'the first loop ends');
    const log = stepLog(f, () => { far(); return own(f).loop === 2; });
    expect(log.filter((l) => l.step === 'tell').map((l) => l.card)).toEqual([fallback, fallback, fallback]);
    expect(log.filter((l) => l.step === 'recovery').map((l) => l.open)).toEqual([false, false, true]);
    expect(log.filter((l) => l.step === 'approach').map((l) => l.ticks)).toEqual([f.ctx.ticks(kit(f).approachS), f.ctx.ticks(kit(f).approachS)]);
  });

  it('an opening adds the bonus of the plan to every hit inside it, and nothing outside it', () => {
    const f = lordFixture();
    const body = enter(f);
    const bonus = f.data.number('open_bonus_lord');
    untilStep(f, 'tell');
    expect(hit(f, 1).dealt).toBe(1);
    until(f, () => { inRange(f); return f.state.boss!.open; }, 'an opening');
    const before = body.hp;
    expect(hit(f, 1).dealt).toBeCloseTo(1 + bonus);
    expect(before - body.hp).toBeCloseTo(1 + bonus);
    expect(events(f, 'enemyHit').map((e) => e.amount)).toEqual([1, 1 + bonus]);
    until(f, () => !f.state.boss!.open, 'the opening ends');
    expect(hit(f, 1).dealt).toBe(1);
  });
});

describe('the gates', () => {
  const shares = takeWords(SHARED_PHASES, 'Phases', '`lord_three_phase_gate_first_share` = ([a-z ]+) and `lord_three_phase_gate_second_share` = ([a-z ]+) of maximum health').map((w) => SHARES[w]!);
  const [breakS] = take(SHARED_PHASES, 'Phases', '`lord_phase_break_s` = NUM s');

  it("his health is the plan's: hp_lord by the shared scaling and the land's factor", () => {
    const f = lordFixture();
    const body = enter(f);
    const n = f.data.number;
    const level = f.state.meta.level;
    const growth = (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
    const expected = n('hp_lord') * (1 + n('boss_scaling_share') * (growth - 1)) * f.data.numbers('lord_hp_land_mult')[level.land - 1]! * (1 + n('lord_land_step') * (level.land - 1));
    expect(body.maxHp).toBeCloseTo(expected);
    expect(body.hp).toBe(body.maxHp);
    expect(view(f).notches.map((h) => h / body.maxHp)).toEqual([expect.closeTo(shares[0]!), expect.closeTo(shares[1]!)]);
  });

  it('stops the damage at each gate and discards the rest, cancels what he was doing, and stands unhittable and harmless through the break', () => {
    const f = lordFixture();
    const body = enter(f);
    inRange(f);
    untilStep(f, 'strike', 'V1');
    expect(hazards(f).length).toBeGreaterThan(0);
    const at = f.state.clock.tick;
    const result = hit(f, body.maxHp * 2);
    // The whole bar was thrown at him: he lost what stood above the first notch and no more.
    expect(result.killed).toBe(false);
    expect(result.dealt).toBeCloseTo(body.maxHp * (1 - shares[0]!));
    expect(body.hp).toBeCloseTo(body.maxHp * shares[0]!);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ phase: 2, step: 'break' });
    expect(view(f)).toMatchObject({ phase: 2, phases: 3, shield: true, dying: false });
    expect(body.targetable).toBe(false);
    expect(owedSince(f.state.boss, at)).toEqual([{ type: 'lordPhase', tick: at, fight: f.state.boss!.fight, card: 'Castellan Vane', phase: 2 }]);
    // Through the break: no hit lands on him and nothing of his can hurt.
    const breakTicks = f.ctx.ticks(breakS!);
    for (let i = 0; i < breakTicks - 1; i++) {
      tick(f);
      expect(own(f).step).toBe('break');
      expect(hit(f, 1)).toEqual({ dealt: 0, killed: false });
      expect(hazards(f)).toHaveLength(0);
    }
    expect(body.hp).toBeCloseTo(body.maxHp * shares[0]!);
    tick(f);
    // "The next phase begins with a full tell and includes at least one fresh attack": Phase II opens on V3,
    // from his stand in the gate's half, with no first-pass hold.
    expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3', slot: 0, loop: 0 });
    expect(body.targetable).toBe(true);
    const ring = f.state.boss!.ring!;
    expect(body.pos.x).toBeCloseTo(ring.x);
    expect(body.pos.y).toBeCloseTo(ring.y - take(SHARED_SPACE, 'Arena', 'gate-side offset up to NUM L')[0]!);
    expect(view(f).shield).toBe(false);

    // The second gate.
    const second = hit(f, body.maxHp * 2);
    expect(second.killed).toBe(false);
    expect(second.dealt).toBeCloseTo(body.maxHp * (shares[0]! - shares[1]!));
    expect(body.hp).toBeCloseTo(body.maxHp * shares[1]!);
    expect(own(f)).toMatchObject({ phase: 3, step: 'break' });
    ticks(f, breakTicks);
    expect(own(f)).toMatchObject({ phase: 3, card: 'V5', slot: 0, loop: 0 });
    expect(['approach', 'tell']).toContain(own(f).step);
  });

  it('removes his helpers at a gate without a kill', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'recovery', 'V6');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    expect(helpers).toHaveLength(2);
    toGate(f);
    expect(f.calls.removed).toEqual(helpers.map((h) => ({ id: h.id, how: 'faded' })));
    expect(f.calls.killed).toHaveLength(0);
    expect(view(f).marks).toHaveLength(0);
    // Phase III has no call: no helper comes back.
    until(f, () => own(f).loop === 2, 'two loops of Phase III');
    expect(f.calls.spawned).toHaveLength(2);
  });
});

describe('the death of Castellan Vane', () => {
  const [deathS] = take(SHARED_PHASES, 'End states', '`lord_death_s` = NUM s');
  const [mount, picture, land] = takeWords(SECTION, 'Death and reward', 'First clear: (.+?) \\((MO[\\d-]+)\\) and ([^.]+)\\.');

  it('locks victory at zero in the last phase, plays his death, then breaks the ring: the payment once, the gold, no chest, the level cleared', () => {
    const f = lordFixture();
    const body = enter(f);
    toPhase(f, 3);
    inRange(f);
    untilStep(f, 'strike', 'V5');
    const at = f.state.clock.tick;
    const result = hit(f, body.maxHp);
    expect(result.killed).toBe(true);
    expect(body.hp).toBe(0);
    // Victory is locked at once: every hazard is gone and no more damage counts, but the ring still stands.
    expect(hazards(f)).toHaveLength(0);
    expect(own(f).step).toBe('dying');
    expect(view(f)).toMatchObject({ dying: true, shield: false, phase: 3 });
    expect(f.state.stats.bossKillTicks).toEqual([at]);
    expect(body.targetable).toBe(false);
    expect(hit(f, 1)).toEqual({ dealt: 0, killed: false });
    // seam.ts, LORD_WRITES_BREAK_AND_DYING_STAGES (on since LORD 36): the stage is 'dying' from the killing hit.
    expect(f.state.boss!.stage).toBe('dying');
    expect(f.state.clock.held).toBe('fight');
    expect(f.calls.xp).toHaveLength(0);
    expect(events(f, 'bossKilled')).toHaveLength(0);

    // The mount won and the land opened, known from the tick victory is locked.
    const stable = f.data.tables.catalogue['Stable']!;
    const owed = owedSince(f.state.boss, at);
    expect(owed).toHaveLength(1);
    expect(owed[0]).toMatchObject({ type: 'lordKilled', tick: at, card: 'Castellan Vane', land: 1 });
    const won = view(f).won!;
    expect(stable.items[won.mount!]!['Shown name']!.raw).toBe(mount);
    expect(stable.items[won.mount!]!['Picture']!.raw).toBe(picture);
    expect(f.data.tables.levels.find((l) => l.number === won.opensLand)!.name).toBe(land);

    const death = f.ctx.ticks(deathS!);
    ticks(f, death - 1);
    expect(f.state.boss!.stage).toBe('dying');
    expect(hazards(f)).toHaveLength(0);
    tick(f);
    expect(f.state.clock.tick - at).toBe(death);
    expect(f.state.boss!.stage).toBe('dead');
    expect(f.state.fightsDone).toEqual([f.state.boss!.fight]);
    expect(f.state.clock.held).toBe('cleared');
    expect(f.calls.xp).toEqual([{ amount: f.data.number('lord_payout_levels') * f.xpNeed, source: 'boss' }]);
    expect(f.calls.placed).toMatchObject([{ kind: 'coin', gold: f.data.number('boss_gold_pile'), line: 'boss_gold_pile' }]);
    expect(f.calls.chestsDropped).toBe(0);
    expect(f.state.stats.kills).toBe(1);
    expect(events(f, 'bossKilled')).toMatchObject([{ fight: f.state.boss!.fight, card: 'Castellan Vane', last: true }]);
    expect(events(f, 'enemyKilled')).toMatchObject([{ id: body.id, weapon: TEST_WEAPON, credit: true }]);
    expect(f.state.departed.filter((d) => d.enemyId === body.id)).toHaveLength(1);
    // Nothing more happens to a dead lord.
    const hash = JSON.stringify(f.state.boss);
    ticks(f, death);
    expect(JSON.stringify(f.state.boss)).toBe(hash);
    expect(f.calls.xp).toHaveLength(1);
  });
});

describe('a Rise again in his fight', () => {
  it('keeps his phase and his health, cancels every tell and strike, rests him, then starts the loop of the phase again from its first slot with plain tells', () => {
    const f = lordFixture();
    const body = enter(f);
    toPhase(f, 2);
    hit(f, 1);
    untilStep(f, 'strike', 'V2');
    const hp = body.hp;
    const seconds = f.data.number('revive_boss_rest_s');
    f.modules.boss.rest!(f.state, f.ctx, seconds);
    expect(hazards(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ phase: 2, step: 'rest', card: '' });
    const from = f.state.clock.tick;
    until(f, () => own(f).step !== 'rest', 'the rest ends');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(seconds));
    expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3', slot: 0 });
    expect(body.hp).toBe(hp);
  });

  it('gives no first-pass hold again after it, even in the first loop of Phase I', () => {
    const f = lordFixture();
    enter(f);
    rideRound(f, 2, Math.PI / 2);
    untilStep(f, 'tell', 'V1');
    expect(own(f).loop).toBe(0);
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    until(f, () => { rideRound(f, 2, Math.PI / 2); return own(f).step === 'tell'; }, 'the tell after the rest');
    expect(own(f)).toMatchObject({ phase: 1, loop: 0, slot: 0, card: 'V1' });
    const from = f.state.clock.tick;
    untilStep(f, 'strike', 'V1');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(take('V1. Gate Sweep, Castellan Vane', 'Tell', '^Cone, NUM s')[0]!));
  });
});

describe('a Freeze on him (l.40, LR67)', () => {
  /** The test's own hold: its length is the weapons' to write, not a number of the game. */
  const HOLD = 30;

  it('holds his rest for its ticks: the rest ends that much later', () => {
    const plain = lordFixture();
    enter(plain);
    untilStep(plain, 'rest');
    const start = plain.state.clock.tick;
    until(plain, () => own(plain).step !== 'rest', 'the rest ends');
    const restTicks = plain.state.clock.tick - start;

    const f = lordFixture();
    const body = enter(f);
    untilStep(f, 'rest');
    const from = f.state.clock.tick;
    body.stunUntil = from + HOLD;
    until(f, () => own(f).step !== 'rest', 'the held rest ends');
    expect(f.state.clock.tick - from).toBe(restTicks + HOLD - 1);
  });

  it('moves no tell and no strike off its clock, then or after', () => {
    const plain = lordFixture();
    enter(plain);
    untilStep(plain, 'tell');
    const start = plain.state.clock.tick;
    untilStep(plain, 'recovery');
    const told = plain.state.clock.tick - start;
    until(plain, () => own(plain).step === 'tell', 'the next tell');
    const whole = plain.state.clock.tick - start;

    const f = lordFixture();
    const body = enter(f);
    untilStep(f, 'tell');
    const from = f.state.clock.tick;
    // A hold that would reach past the strike, into the recovery and the rest.
    body.stunUntil = from + whole;
    untilStep(f, 'recovery');
    expect(f.state.clock.tick - from).toBe(told);
    until(f, () => own(f).step === 'tell', 'the next tell');
    expect(f.state.clock.tick - from).toBe(whole);
  });
});

describe('Castellan Vane from his warning to his death', () => {
  it('a rider who stays out of every mark and hits him in his openings wins the fight unhurt, through both gates', () => {
    const f = lordFixture({ rider: true });
    warn(f);
    const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
    const seen = new Set<string>();
    const phases: number[] = [];
    let ran = 0;
    while (f.state.boss!.stage !== 'dead') {
      if (ran++ > limit) throw new Error('the fight never ended');
      const fight = f.state.boss!;
      if (fight.stage === 'fight') {
        const o = own(f);
        const body = lordBody(f);
        if (o.card !== '' && o.step === 'strike') seen.add(o.card);
        if (phases[phases.length - 1] !== o.phase) phases.push(o.phase);
        // The rider's answer: behind Vane's locked aim while a card is under way (no mark of his reaches
        // there but the pike rows, whose gap is the gate line he stands on), and at his side otherwise.
        const ring = fight.ring!;
        const behind = { x: body.pos.x - Math.cos(o.aim) * (body.hurtRadius + 1), y: body.pos.y - Math.sin(o.aim) * (body.hurtRadius + 1) };
        const out = Math.hypot(behind.x - ring.x, behind.y - ring.y);
        const most = ring.r - 1;
        const place = out > most ? { x: ring.x + ((behind.x - ring.x) / out) * most, y: ring.y + ((behind.y - ring.y) / out) * most } : behind;
        if (o.card === 'V3') rideTo(f, { x: ring.x, y: ring.y });
        else if (o.step === 'tell' || o.step === 'strike') rideTo(f, place);
        // His weapons: a steady hit, an eightieth of the bar a tick, only while Vane is open.
        if (fight.open) hit(f, body.maxHp / 80);
      }
      tick(f);
    }
    expect(phases).toEqual([1, 2, 3]);
    // Every card of his struck at least once.
    expect([...seen].sort()).toEqual(['V1', 'V2', 'V3', 'V4', 'V5', 'V6']);
    expect(events(f, 'riderHit')).toHaveLength(0);
    expect(f.state.clock.held).toBe('cleared');
    expect(events(f, 'bossKilled')).toHaveLength(1);
    expect(f.calls.xp).toHaveLength(1);
    expect(f.calls.chestsDropped).toBe(0);
    expect(f.state.stats.bossKillTicks).toHaveLength(1);
    expect(f.state.stats.bossStartTicks).toHaveLength(1);
  });
});
