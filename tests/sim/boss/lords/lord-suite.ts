// The tests every lord's fight is put to, whoever he is (game-plan/ENEMIES-lords.md l.38 to l.43 and his own
// section): the loop of each phase in the plan's order and the table's time, his health and its two notches,
// his death with the mount won and the land opened, and one fight from his warning to his death. A lord's own
// test file names his land, his section and how a rider answers his cards, and calls `lordSuite`.
// No number of the game is typed here: what a test expects is the plan's own line (plan-lords.ts) or a setting.
import { describe, expect, it } from 'vitest';
import type { Enemy, Vec } from '../../../../src/sim/contract/index';
import { owedSince } from '../../../../src/sim/boss/lords/index';
import type { LordOwn } from '../../../../src/sim/boss/lords/index';
import { TEST_WEAPON, enter, events, hazards, hit, lordBody, lordFixture, own, rideTo, stepLog, tick, ticks, toPhase, until, untilStep, view, warn } from './helpers';
import type { LordFixture, StepLine } from './helpers';
import { SHARED_PHASES, loopSeconds, take, takeWords } from './plan-lords';
import { planLordHitMult } from './plan-balance';

/** The shares of the plan's words: words of English, no numbers of the game. */
const SHARES: Record<string, number> = { 'two thirds': 2 / 3, 'one third': 1 / 3 };

export interface LordCase {
  land: number;
  /** The heading of his section, and his name on his cards. */
  section: string;
  name: string;
  /**
   * Where the rider goes to stay out of the card under way (the rider's answer of the card); null to stay.
   * Without one he rides behind the lord's locked aim.
   */
  answer?: (f: LordFixture, o: LordOwn, body: Enemy) => Vec | null;
  /**
   * Where the rider is put on every tick of the loop tests, in place of `inRange` (asked by the second lords'
   * agent, Dec 3, 2026, 2:47 AM MT, for a lord whose table row assumes a reference line: l.765 "except G2 uses
   * an 8 L reference line"). Without one: `inRange`.
   */
  stand?: (f: LordFixture) => void;
}

/** The ticks a step lasts: run until the step or the card changes. */
export function lasts(f: LordFixture): number {
  const o = own(f);
  const step = o.step;
  const card = o.card;
  const from = o.from;
  until(f, () => own(f).step !== step || own(f).card !== card, `${card} ${step} ends`);
  return f.state.clock.tick - from;
}

/** The damage of a class of a lord's strike on this level, by the settings. */
export function rawOf(f: LordFixture, cls: 'Hit' | 'Heavy' | 'Crushing'): number {
  const n = f.data.number;
  const level = f.state.meta.level;
  // The land's factor off the plan's own lines (BALANCE.md l.254, l.263), not off the data.
  return n(cls.toLowerCase() as 'hit') * (1 + n('level_dmg_step') * (level.level - 1)) * (1 + n('land_dmg_step') * (level.land - 1)) * planLordHitMult(level.land);
}

/** Run to the tell of a card, the rider put where `place` puts him on every tick before it. */
export function toTell(f: LordFixture, card: string, place: () => void): void {
  until(f, () => { place(); return own(f).step === 'tell' && own(f).card === card; }, `${card}'s tell`);
}

/** A point held inside the ring's wall by a step. */
export function held(f: LordFixture, p: Vec): Vec {
  const ring = f.state.boss!.ring!;
  const out = Math.hypot(p.x - ring.x, p.y - ring.y);
  const most = ring.r - 1;
  return out > most ? { x: ring.x + ((p.x - ring.x) / out) * most, y: ring.y + ((p.y - ring.y) / out) * most } : p;
}

/**
 * A step behind the lord's locked aim; where he stands with his back to the wall and there is no such place,
 * a step to his side.
 */
export function behind(f: LordFixture, o: LordOwn, body: Enemy): Vec {
  const ring = f.state.boss!.ring!;
  const away = body.hurtRadius + 1;
  const out = (p: Vec): number => Math.hypot(p.x - ring.x, p.y - ring.y);
  const back = { x: body.pos.x - Math.cos(o.aim) * away, y: body.pos.y - Math.sin(o.aim) * away };
  if (out(back) <= ring.r - 1) return back;
  // The side of him the ring's middle is on.
  const sides = [1, -1].map((s) => ({ x: body.pos.x - s * Math.sin(o.aim) * away, y: body.pos.y + s * Math.cos(o.aim) * away }));
  return held(f, out(sides[0]!) <= out(sides[1]!) ? sides[0]! : sides[1]!);
}

/**
 * The rider keeps within the reach of every card and leaves every lane its whole length: a step from the
 * lord's edge, on the side of him the ring's middle is (below him on the screen when he stands on it).
 */
export function inRange(f: LordFixture): void {
  const ring = f.state.boss!.ring!;
  const body = lordBody(f);
  const d = Math.hypot(ring.x - body.pos.x, ring.y - body.pos.y);
  const u = d > 1e-6 ? { x: (ring.x - body.pos.x) / d, y: (ring.y - body.pos.y) / d } : { x: 0, y: 1 };
  rideTo(f, { x: body.pos.x + u.x * (body.hurtRadius + 1), y: body.pos.y + u.y * (body.hurtRadius + 1) });
}

/** One whole loop of the phase the fight is in, from the first tell of a loop to the first tell of the next. */
export function oneLoop(f: LordFixture, place: (f: LordFixture) => void = inRange): StepLine[] {
  const loop = own(f).loop + 1;
  until(f, () => { place(f); return own(f).loop === loop && own(f).slot === 0 && own(f).step === 'tell'; }, 'a loop begins');
  return stepLog(f, () => { place(f); return own(f).loop === loop + 1; });
}

export function lordSuite(k: LordCase): void {
  const lists = takeWords(k.section, 'Fight order', '^I: ([^.]+)\\. II: ([^.]+)\\. III: ([^.]+)\\.');
  // "F3 once to set the rim, then F4, F2, F6": a one-time entry card is no slot of the loop (l.40).
  const order = lists.map((p) => p.replace(/^.*, then /, '').split(', '));
  const entries = lists.map((p) => (/ once\b.*, then /.test(p) ? p.split(' ')[0]! : null));
  const [, signature] = takeWords(k.section, 'Fight order', 'Plain fallback: (\\w+)\\. Signature: (\\w+)\\.');
  const printed = loopSeconds(k.land);
  const codes = [...new Set([...order.flat(), ...entries.filter((e): e is string => e !== null)])].sort();

  describe(`the loops of the three phases of ${k.name}`, () => {
    for (const phase of [1, 2, 3]) {
      it(`phase ${phase}: its cards in the plan's order, the loop's time the table's, one opening in the last slot`, () => {
        const f = lordFixture({ land: k.land });
        enter(f);
        toPhase(f, phase);
        const log = oneLoop(f, k.stand ?? inRange);
        expect(log.filter((l) => l.step === 'tell').map((l) => l.card)).toEqual(order[phase - 1]);
        expect(log.every((l) => l.phase === phase)).toBe(true);
        // No walk was needed and no fallback stood in.
        expect(log.some((l) => l.step === 'approach')).toBe(false);
        // The loop's time: the table prints it to a hundredth of a second; each step is a whole number of ticks.
        const total = log.reduce((sum, l) => sum + l.ticks, 0);
        expect(Math.abs(total / f.data.stepHz - printed[phase - 1]!)).toBeLessThanOrEqual(log.length / (2 * f.data.stepHz) + 1 / 100);
        // The opening: the last slot's recovery, and no other (the signature of III is in its last slot).
        const recoveries = log.filter((l) => l.step === 'recovery');
        expect(recoveries.map((l) => l.open)).toEqual(recoveries.map((_, i) => i === recoveries.length - 1));
        if (phase === 3) expect(recoveries[recoveries.length - 1]!.card).toBe(signature);
      });
    }
  });

  describe(`the health and the death of ${k.name}`, () => {
    const shares = takeWords(SHARED_PHASES, 'Phases', '`lord_three_phase_gate_first_share` = ([a-z ]+) and `lord_three_phase_gate_second_share` = ([a-z ]+) of maximum health').map((w) => SHARES[w]!);
    const [deathS] = take(SHARED_PHASES, 'End states', '`lord_death_s` = NUM s');
    const [mount, picture, land] = takeWords(k.section, 'Death and reward', 'First clear: ([^(]+?) \\((MO\\d+-\\d+)[^)]*\\),? and ([^.]+)\\.');

    it("his health is the plan's: hp_lord by the shared scaling and the land's factor, a notch at each gate", () => {
      const f = lordFixture({ land: k.land });
      const body = enter(f);
      const n = f.data.number;
      const level = f.state.meta.level;
      expect(level.land).toBe(k.land);
      const growth = (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
      const expected = n('hp_lord') * (1 + n('boss_scaling_share') * (growth - 1)) * f.data.numbers('lord_hp_land_mult')[level.land - 1]! * (1 + n('lord_land_step') * (level.land - 1));
      expect(body.maxHp).toBeCloseTo(expected);
      expect(body.hp).toBe(body.maxHp);
      expect(view(f).notches.map((h) => h / body.maxHp)).toEqual([expect.closeTo(shares[0]!), expect.closeTo(shares[1]!)]);
    });

    it('locks victory at zero in the last phase, plays his death, then breaks the ring: the mount won, the land opened, the payment once, no chest', () => {
      const f = lordFixture({ land: k.land });
      const body = enter(f);
      toPhase(f, 3);
      inRange(f);
      untilStep(f, 'strike');
      const at = f.state.clock.tick;
      expect(hit(f, body.maxHp).killed).toBe(true);
      expect(hazards(f)).toHaveLength(0);
      expect(own(f).step).toBe('dying');
      expect(view(f)).toMatchObject({ dying: true, shield: false, phase: 3 });
      expect(hit(f, 1)).toEqual({ dealt: 0, killed: false });
      expect(f.calls.xp).toHaveLength(0);

      const stable = f.data.tables.catalogue['Stable']!;
      const owed = owedSince(f.state.boss, at);
      expect(owed).toHaveLength(1);
      expect(owed[0]).toMatchObject({ type: 'lordKilled', tick: at, card: k.name, land: k.land });
      const won = view(f).won!;
      // The plan's line may write a coat after the name ("War Bear, ivory white").
      expect(mount!.startsWith(stable.items[won.mount!]!['Shown name']!.raw)).toBe(true);
      expect(stable.items[won.mount!]!['Picture']!.raw.split(' ')[0]).toBe(picture);
      // "The Archon unlocks completion, not a ninth land" (l.43): the last lord's line names no land.
      const opened = f.data.tables.levels.find((l) => l.name === land);
      expect(won.opensLand).toBe(opened ? opened.number : null);

      const death = f.ctx.ticks(deathS!);
      ticks(f, death - 1);
      // seam.ts, LORD_WRITES_BREAK_AND_DYING_STAGES (on since LORD 36): his death is its own stage to its last tick.
      expect(f.state.boss!.stage).toBe('dying');
      tick(f);
      expect(f.state.boss!.stage).toBe('dead');
      expect(f.state.clock.held).toBe('cleared');
      expect(f.calls.xp).toEqual([{ amount: f.data.number('lord_payout_levels') * f.xpNeed, source: 'boss' }]);
      expect(f.calls.chestsDropped).toBe(0);
      expect(events(f, 'bossKilled')).toMatchObject([{ fight: f.state.boss!.fight, card: k.name, last: true }]);
      expect(events(f, 'enemyKilled')).toMatchObject([{ id: body.id, weapon: TEST_WEAPON, credit: true }]);
    });
  });

  describe(`${k.name} from his warning to his death`, () => {
    it('a rider who answers every card and hits him in his openings wins the fight unhurt, through both gates', () => {
      const f = lordFixture({ land: k.land, rider: true });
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
          if (o.step === 'tell' || o.step === 'strike') {
            const to = k.answer ? k.answer(f, o, body) : behind(f, o, body);
            if (to) rideTo(f, to);
          }
          // His weapons: a steady hit, an eightieth of the bar a tick, only while the lord is open.
          if (fight.open) hit(f, body.maxHp / 80);
        }
        tick(f);
      }
      expect(phases).toEqual([1, 2, 3]);
      // Every card of his struck at least once.
      expect([...seen].sort()).toEqual(codes);
      expect(events(f, 'riderHit').map((e) => `${e.attack} at tick ${e.tick}`)).toEqual([]);
      expect(f.state.clock.held).toBe('cleared');
      expect(events(f, 'bossKilled')).toHaveLength(1);
      expect(f.calls.xp).toHaveLength(1);
      expect(f.calls.chestsDropped).toBe(0);
    });
  });
}
