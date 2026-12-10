// The lords' frame on CONTRACT 3 (src/sim/contract/, the asks' rows B1, B2, B3, B4, B6, B7, B11, S1, V3, V9):
// what a lord's fight says of itself outside its bag (phase, phases, role, pose, the gate's side), the events
// of a gate and of a victory with the state's own record of the mount won and the land opened, the end of the
// ring, the moments of the frame and of the cards (bossBeat), and V3's pikes laid with the field as barriers.
// Nothing of the game is typed here: the numbers are the kit's, the plan's lines are read by plan-lords.ts.
import { describe, expect, it, vi } from 'vitest';
import { placeFree, solidsOf } from '../../../../src/sim/contract/index';
import type { Barrier, SimEvent } from '../../../../src/sim/contract/index';
import { lordOf, lordRest } from '../../../../src/sim/boss/lords/frame';
import { gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { LORD_ROLE, LORD_WRITES_BREAK_AND_DYING_STAGES } from '../../../../src/sim/boss/lords/seam';
import type { LordStep } from '../../../../src/sim/boss/lords/frame';
import { enter, events, hazards, hit, kit, lordBody, lordFight, lordFixture, own, tick, toGate, toPhase, until, untilStep, view, warn } from './helpers';
import type { LordFixture } from './helpers';
import { NUM, planCard } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4];

/** The word a lord's step shows as (types.ts, BossFight.pose; seam.ts, POSE and its PICK). */
const POSE_OF: Record<LordStep, string> = {
  warning: 'entry', approach: 'approach', tell: 'tell', strike: 'strike', recovery: 'recovery', rest: 'rest', wait: 'rest', break: 'break', dying: 'dying',
};

/** A moment of a lord as it was said: its tick, and the step and card before and after that tick. */
interface Said {
  tick: number;
  moment: string;
  before: { step: LordStep; card: string };
  after: { step: LordStep; card: string };
  /** The ticks the step after it had run when it was said. */
  into: number;
  /** True when a mark of his hurt on that tick. */
  live: boolean;
}

interface Fought {
  f: LordFixture;
  said: Said[];
  /** Every event of the fight in the order sent. */
  sent: SimEvent[];
  /** A tick at which what the fight shows was not what its bag holds; empty when it always was. */
  wrong: string[];
  poses: Set<string>;
}

/**
 * A whole fight from the warning to the ring's end with the stub rider standing where he started: a steady
 * hit each tick the lord can be hit, so small that each phase holds whole loops (a pace of the test, no
 * number of the game). After every tick the fight's own words are held against its bag.
 */
function fight(land: number, pace = 100): Fought {
  const f = lordFixture({ land });
  warn(f);
  const said: Said[] = [];
  const wrong: string[] = [];
  const poses = new Set<string>();
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  const perTick = (): number => lordBody(f).maxHp / f.ctx.ticks(pace);
  let seen = f.ctx.events.length;
  // The warning's own tick said its moment before the first step.
  for (const e of f.ctx.events) if (e.type === 'bossBeat') said.push({ tick: f.state.clock.tick, moment: e.moment, before: { step: 'warning', card: '' }, after: { step: 'warning', card: '' }, into: 0, live: false });
  for (let n = 0; f.state.boss!.stage !== 'dead'; n++) {
    if (n > limit) throw new Error('the fight never ended');
    const before = { step: own(f).step, card: own(f).card };
    if (f.state.boss!.stage !== 'warning' && lordBody(f).targetable) hit(f, perTick());
    tick(f);
    const boss = f.state.boss!;
    const o = own(f);
    if (boss.stage !== 'dead') {
      if (boss.pose !== POSE_OF[o.step]) wrong.push(`tick ${f.state.clock.tick}: pose ${boss.pose} in step ${o.step}`);
      if (boss.phase !== o.phase) wrong.push(`tick ${f.state.clock.tick}: phase ${boss.phase}, the bag's ${o.phase}`);
      if (boss.phases !== kit(f).phases) wrong.push(`tick ${f.state.clock.tick}: phases ${boss.phases}`);
      if (boss.role !== LORD_ROLE) wrong.push(`tick ${f.state.clock.tick}: role ${boss.role}`);
      poses.add(boss.pose!);
      // The shield, which the contract has no field for, told from the contract alone (seam.ts, its head).
      const told = boss.stage !== 'warning' && !lordBody(f).targetable && boss.pose !== 'dying';
      if (told !== view(f).shield) wrong.push(`tick ${f.state.clock.tick}: the shield told ${told}, the view's ${view(f).shield}`);
    }
    const live = hazards(f).some((h) => h.phase === 'live');
    for (; seen < f.ctx.events.length; seen++) {
      const e = f.ctx.events[seen]!;
      if (e.type === 'bossBeat') said.push({ tick: f.state.clock.tick, moment: e.moment, before, after: { step: o.step, card: o.card }, into: f.state.clock.tick - o.from, live });
    }
  }
  return { f, said, sent: [...f.ctx.events], wrong, poses };
}

const of = (r: Fought, moment: string): Said[] => r.said.filter((s) => s.moment === moment);
const count = (r: Fought, type: SimEvent['type']): number => r.sent.filter((e) => e.type === type).length;
const indexOf = (r: Fought, holds: (e: SimEvent) => boolean): number => r.sent.findIndex(holds);

/** The second reading of a card's line: its numbers by its own words. */
function take(heading: string, field: string, pattern: string): number[] {
  const text = planCard(heading)[field]!.text;
  const m = new RegExp(pattern.replaceAll('NUM', NUM)).exec(text);
  if (!m) throw new Error(`"${heading}", ${field}: no match for ${pattern}`);
  return m.slice(1).map(Number);
}

const fights = new Map<number, Fought>();
const fought = (land: number): Fought => {
  if (!fights.has(land)) fights.set(land, fight(land));
  return fights.get(land)!;
};

describe('what a lord\'s fight says of itself (contract 3: B1 phase and phases, B7 role, B11 pose, B6 the gate\'s side)', () => {
  for (const land of LANDS) {
    it(`land ${land}: from the warning's first tick the fight has its role, its phase of how many, its pose and the gate's side`, () => {
      const f = lordFixture({ land });
      warn(f);
      const boss = f.state.boss!;
      expect(boss).toMatchObject({ stage: 'warning', role: 'lord', phase: 1, phases: kit(f).phases, pose: 'entry' });
      // "the entry side, an angle in radians from the ring's centre ... from the warning's first tick: a
      // lord's gate stands there" (types.ts, BossRing.gate): the side the frame brings him in by.
      expect(boss.ring!.gate).toBe(gateAngle());
      expect(view(f).gate).toBe(boss.ring!.gate);
      expect(events(f, 'bossWarning')).toMatchObject([{ fight: lordFight(f), card: lordOf(f.ctx, land).section.name, role: 'lord' }]);
      expect(events(f, 'bossBeat')).toEqual([expect.objectContaining({ id: lordBody(f).id, body: lordBody(f).body, moment: 'lordEnters' })]);

      until(f, () => boss.stage === 'fight', 'the ring locks');
      expect(events(f, 'ringLocked')).toMatchObject([{ fight: lordFight(f), role: 'lord' }]);
      expect(boss.pose).toBe(POSE_OF[own(f).step]);
      expect(boss.pose).not.toBe('entry');
      expect(boss.ring!.gate).toBe(gateAngle());
    });

    it(`land ${land}: through a whole fight the pose is the step's word and the phase the bag's, at the end of every tick`, () => {
      const r = fought(land);
      expect(r.wrong).toEqual([]);
      // Every word of a lord's loop was shown at least once.
      for (const word of ['entry', 'tell', 'strike', 'recovery', 'rest', 'break', 'dying']) expect(r.poses, word).toContain(word);
    });

    it(`land ${land}: a hit that reaches a gate shows the break at once: the phase, the pose and the events of that tick`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      untilStep(f, 'recovery');
      const boss = f.state.boss!;
      const at = f.state.clock.tick;
      toGate(f);
      // Written by the damage's own call, before the next step of the loop.
      expect(boss).toMatchObject({ phase: 2, pose: 'break', role: 'lord' });
      expect(own(f).step).toBe('break');
      expect(events(f, 'lordPhase')).toEqual([expect.objectContaining({ fight: lordFight(f), card: lordOf(f.ctx, land).section.name, phase: 2 })]);
      expect(events(f, 'bossBeat').filter((e) => e.moment === 'gateReached')).toEqual([expect.objectContaining({ id: body.id, body: body.body })]);
      expect(f.state.clock.tick).toBe(at);
      // The break's end is said on the tick the next phase's first tell begins.
      until(f, () => own(f).step !== 'break', 'the break ends');
      expect(events(f, 'bossBeat').filter((e) => e.moment === 'breakEnds')).toHaveLength(1);
      expect(f.state.clock.tick - at).toBe(f.ctx.ticks(kit(f).breakS));
      expect(boss.pose).toBe(POSE_OF[own(f).step]);
      expect(events(f, 'lordKilled')).toHaveLength(0);
      expect(f.state.stats.lordKilled).toBeUndefined();
    });

    it(`land ${land}: the stage says 'break' through a break and 'dying' through the death, from the hit's own tick; 'fight' between them; the pose tells them too`, () => {
      // seam.ts, LORD_WRITES_BREAK_AND_DYING_STAGES: on since LORD 36 (the readers outside this folder read the
      // three stages of a fight that is on). Turned round from "the stage stays 'fight' while the switch is off".
      expect(LORD_WRITES_BREAK_AND_DYING_STAGES).toBe(true);
      const f = lordFixture({ land });
      enter(f);
      expect(f.state.boss).toMatchObject({ stage: 'fight' });
      toGate(f);
      expect(f.state.boss).toMatchObject({ stage: 'break', pose: 'break' });
      tick(f);
      expect(f.state.boss).toMatchObject({ stage: 'break', pose: 'break' });
      // The break's end gives the stage back on the tick the pose leaves 'break'.
      until(f, () => own(f).step !== 'break', 'the break ends');
      expect(f.state.boss!.stage).toBe('fight');
      toPhase(f, kit(f).phases);
      expect(f.state.boss!.stage).toBe('fight');
      toGate(f);
      expect(f.state.boss).toMatchObject({ stage: 'dying', pose: 'dying' });
      tick(f);
      expect(f.state.boss).toMatchObject({ stage: 'dying', pose: 'dying' });
    });
  }
});

describe('the frame is one for the eight: the lords of lands 5 to 8 say the same of themselves', () => {
  for (const land of [5, 6, 7, 8]) {
    it(`land ${land}: role, phase, pose and the shield hold on every tick of a whole fight; the frame's moments and events come once each, in order`, () => {
      const r = fought(land);
      expect(r.wrong).toEqual([]);
      const gates = kit(r.f).phases - 1;
      const frame = r.said.filter((s) => ['lordEnters', 'gateReached', 'breakEnds', 'victoryLocked', 'ringBreaks'].includes(s.moment)).map((s) => s.moment);
      expect(frame).toEqual(['lordEnters', ...Array.from({ length: gates }, () => ['gateReached', 'breakEnds']).flat(), 'victoryLocked', 'ringBreaks']);
      expect(count(r, 'lordPhase')).toBe(gates);
      expect(count(r, 'lordKilled')).toBe(1);
      expect(count(r, 'ringFell')).toBe(1);
      const section = lordOf(r.f.ctx, land).section;
      expect(r.f.state.stats.lordKilled).toEqual({ card: section.name, mount: section.mount, opensLand: section.opensLand });
      expect(r.sent.find((e) => e.type === 'bossWarning')).toMatchObject({ role: 'lord' });
      expect(r.sent.find((e) => e.type === 'ringLocked')).toMatchObject({ role: 'lord' });
    });
  }
});

describe('a lord\'s victory (contract 3: B3 lordKilled, B4 the state\'s record, V9 the ring\'s end)', () => {
  for (const land of LANDS) {
    it(`land ${land}: the lock sends lordKilled once and keeps the mount won and the land opened in the state; the ring falls once, before bossKilled`, () => {
      const f = lordFixture({ land });
      const body = enter(f);
      const section = lordOf(f.ctx, land).section;
      toPhase(f, kit(f).phases);
      expect(f.state.stats.lordKilled).toBeUndefined();
      expect(toGate(f).killed).toBe(true);

      const won = { card: section.name, mount: section.mount, opensLand: section.opensLand };
      expect(events(f, 'lordKilled')).toEqual([expect.objectContaining({ fight: lordFight(f), land, ...won })]);
      // "so that Results, the mount won and the save's receipt read the state and not a past event".
      expect(f.state.stats.lordKilled).toEqual(won);
      expect(section.mount).not.toBeNull();
      expect(view(f).won).toEqual({ mount: section.mount, opensLand: section.opensLand });
      expect(events(f, 'bossBeat').filter((e) => e.moment === 'victoryLocked')).toEqual([expect.objectContaining({ id: body.id })]);
      expect(events(f, 'ringFell')).toHaveLength(0);
      expect(events(f, 'bossKilled')).toHaveLength(0);

      const at = f.state.clock.tick;
      until(f, () => f.state.boss!.stage === 'dead', 'the ring breaks');
      expect(f.state.clock.tick - at).toBe(f.ctx.ticks(kit(f).deathS));
      const order = f.ctx.events.filter((e) => e.type === 'ringFell' || e.type === 'bossKilled' || e.type === 'lordKilled' || (e.type === 'bossBeat' && (e.moment === 'ringBreaks' || e.moment === 'victoryLocked')));
      expect(order.map((e) => (e.type === 'bossBeat' ? e.moment : e.type))).toEqual(['lordKilled', 'victoryLocked', 'ringBreaks', 'ringFell', 'bossKilled']);
      expect(events(f, 'ringFell')).toMatchObject([{ fight: lordFight(f) }]);
      // Nothing is said twice by a tick after the end.
      tick(f);
      tick(f);
      expect(events(f, 'ringFell')).toHaveLength(1);
      expect(events(f, 'lordKilled')).toHaveLength(1);
      expect(f.state.stats.lordKilled).toEqual(won);
    });
  }
});

describe('the frame\'s moments through a whole fight (contract 3, V3: bossBeat)', () => {
  for (const land of LANDS) {
    it(`land ${land}: he enters once, each gate and its break's end once, the lock and the ring's end once, in that order`, () => {
      const r = fought(land);
      const gates = kit(r.f).phases - 1;
      expect(of(r, 'lordEnters')).toHaveLength(1);
      expect(of(r, 'gateReached')).toHaveLength(gates);
      expect(of(r, 'breakEnds')).toHaveLength(gates);
      expect(of(r, 'victoryLocked')).toHaveLength(1);
      expect(of(r, 'ringBreaks')).toHaveLength(1);
      expect(count(r, 'lordPhase')).toBe(gates);
      expect(count(r, 'lordKilled')).toBe(1);
      expect(count(r, 'ringFell')).toBe(1);
      expect(count(r, 'bossKilled')).toBe(1);
      const frame = r.said.filter((s) => ['lordEnters', 'gateReached', 'breakEnds', 'victoryLocked', 'ringBreaks'].includes(s.moment)).map((s) => s.moment);
      expect(frame).toEqual(['lordEnters', ...Array.from({ length: gates }, () => ['gateReached', 'breakEnds']).flat(), 'victoryLocked', 'ringBreaks']);
      for (const s of of(r, 'gateReached')) expect(s.after.step).toBe('break');
      for (const s of of(r, 'breakEnds')) expect(s.before.step).toBe('break');
      for (const s of of(r, 'victoryLocked')) expect(s.after.step).toBe('dying');
      // Each gate's event and its moment are of one tick, the event first.
      const phaseAt = r.sent.flatMap((e, i) => (e.type === 'lordPhase' ? [i] : []));
      for (const i of phaseAt) expect(r.sent[i + 1]).toMatchObject({ type: 'bossBeat', moment: 'gateReached' });
      // Every moment carries the lord's own body.
      const body = r.sent.find((e) => e.type === 'bossBeat')!;
      for (const e of r.sent) if (e.type === 'bossBeat') expect(e).toMatchObject({ id: (body as { id: number }).id, body: (body as { body: string }).body });
      expect(indexOf(r, (e) => e.type === 'ringFell')).toBeLessThan(indexOf(r, (e) => e.type === 'bossKilled'));
    });
  }

  it('Vane and the Warden: the helpers\' call is said when a helper steps in, and their release once after each call', () => {
    for (const land of [1, 2]) {
      const r = fought(land);
      const calls = of(r, 'helpersCalled');
      const released = of(r, 'helperReleased');
      expect(calls.length).toBeGreaterThan(0);
      const call = lordOf(r.f.ctx, land);
      for (const s of calls) expect(call.cards[s.after.card]!.call).toBe(true);
      // "Only then can helpers start an attack" (l.41): the release is in the rest after the call card.
      for (const s of released) {
        expect(s.after.step).toBe('rest');
        expect(call.cards[s.after.card]!.call).toBe(true);
      }
      // Never two calls with no release between them unless a gate took the helpers first.
      const line = r.said.filter((s) => ['helpersCalled', 'helperReleased', 'gateReached', 'victoryLocked'].includes(s.moment)).map((s) => s.moment);
      for (let i = 0; i < line.length; i++) {
        if (line[i] === 'helpersCalled') expect(['helperReleased', 'gateReached', 'victoryLocked']).toContain(line[i + 1]);
        if (line[i] === 'helperReleased') expect(line[i - 1]).toBe('helpersCalled');
      }
    }
    // The Baron and the Pharaoh call nobody.
    for (const land of [3, 4]) {
      expect(of(fought(land), 'helpersCalled')).toHaveLength(0);
      expect(of(fought(land), 'helperReleased')).toHaveLength(0);
    }
  });
});

describe('the cards\' own moments (contract 3, V3: bossBeat)', () => {
  it('W5: the living wolves\' move to the flanks is said once, on the tick W5\'s tell begins, and only with a wolf alive', () => {
    const r = fought(2);
    const moved = of(r, 'helpersMoved');
    expect(moved.length).toBeGreaterThan(0);
    for (const s of moved) {
      expect(s.after).toEqual({ step: 'tell', card: 'W5' });
      expect(s.before.step).not.toBe('tell');
      expect(s.into).toBe(0);
    }
    // With no wolf alive W5 says nothing: the fight of a lord whose helpers are taken off as they step in.
    const f = lordFixture({ land: 2 });
    enter(f);
    toPhase(f, 2);
    let tells = 0;
    let was = own(f).step;
    for (let n = 0; tells < 2; n++) {
      if (n > f.ctx.ticks(f.data.number('lord_level_length_s'))) throw new Error('W5 was never told twice');
      for (const h of [...own(f).helpers]) f.modules.enemies.remove(f.state, f.ctx, h.id, 'faded');
      tick(f);
      if (own(f).step === 'tell' && was !== 'tell' && own(f).card === 'W5') tells += 1;
      was = own(f).step;
    }
    expect(events(f, 'bossBeat').filter((e) => e.moment === 'helpersMoved')).toHaveLength(0);
  });

  it('B4: the body sinks on the tick the tell begins and rises on the tick the strike begins, once each a card', () => {
    const r = fought(3);
    const sinks = of(r, 'bodySinks');
    const rises = of(r, 'bodyRises');
    expect(sinks.length).toBeGreaterThan(0);
    for (const s of sinks) {
      expect(s.after).toEqual({ step: 'tell', card: 'B4' });
      expect(s.before.step).not.toBe('tell');
      expect(s.into).toBe(0);
    }
    for (const s of rises) {
      expect(s.before).toEqual({ step: 'tell', card: 'B4' });
      expect(s.after).toEqual({ step: 'strike', card: 'B4' });
    }
    const [tellS] = take('B4. Undertow Mooring, The Drowned Baron', 'Tell', '^Two curved Undertow Stampede lanes, NUM s\\.');
    const line = r.said.filter((s) => s.moment === 'bodySinks' || s.moment === 'bodyRises' || s.moment === 'gateReached' || s.moment === 'victoryLocked');
    for (let i = 0; i < line.length; i++) {
      if (line[i]!.moment !== 'bodySinks') continue;
      // He rises after every sinking unless a gate or the lock cancelled the card first.
      const next = line[i + 1]!;
      expect(['bodyRises', 'gateReached', 'victoryLocked']).toContain(next.moment);
      // A tell after a gate is the card's own length (l.38 "a full tell"; no first-pass hold).
      if (next.moment === 'bodyRises' && line[i]!.before.step === 'break') expect(next.tick - line[i]!.tick).toBe(r.f.ctx.ticks(tellS!));
    }
    expect(rises.length).toBeGreaterThan(0);
  });

  it('D3: the crown sinks on the tick the tell begins and breaks through on the tick the column erupts', () => {
    const r = fought(4);
    const D3 = 'D3. Beneath the Crown, Pharaoh of Dust';
    const [, eruptS] = take(D3, 'Strike', '^NUM s, Heavy\\. At NUM s the sand column erupts inside the final ring only');
    const sinks = of(r, 'bodySinks');
    const rises = of(r, 'bodyRises');
    expect(sinks.length).toBeGreaterThan(0);
    expect(rises.length).toBeGreaterThan(0);
    for (const s of sinks) {
      expect(s.after).toEqual({ step: 'tell', card: 'D3' });
      expect(s.before.step).not.toBe('tell');
      expect(s.into).toBe(0);
    }
    for (const s of rises) {
      expect(s.after).toEqual({ step: 'strike', card: 'D3' });
      // The plan's instant, and the same tick his mark first hurts.
      expect(s.into).toBe(r.f.ctx.ticks(eruptS!));
      expect(s.live).toBe(true);
    }
    const line = r.said.filter((s) => s.moment === 'bodySinks' || s.moment === 'bodyRises' || s.moment === 'gateReached' || s.moment === 'victoryLocked').map((s) => s.moment);
    for (let i = 0; i < line.length; i++) if (line[i] === 'bodySinks') expect(['bodyRises', 'gateReached', 'victoryLocked']).toContain(line[i + 1]);
  });

  it('D7: the stones\' turn is said once a card, at the instant the first beams go out', () => {
    const r = fought(4);
    const D7 = 'D7. Pillars of the Last Door, Pharaoh of Dust';
    const [, , firstToS] = take(D7, 'Strike', '^NUM s, Crushing once\\. S1, NUM to NUM s:');
    const pivots = of(r, 'pivot');
    expect(pivots.length).toBeGreaterThan(0);
    for (const s of pivots) {
      expect(s.before).toEqual({ step: 'strike', card: 'D7' });
      expect(s.after).toEqual({ step: 'strike', card: 'D7' });
      expect(s.into).toBe(r.f.ctx.ticks(firstToS!));
    }
    // One a strike of D7 that ran so far: no two within one strike.
    for (let i = 1; i < pivots.length; i++) expect(pivots[i]!.tick - pivots[i - 1]!.tick).toBeGreaterThan(r.f.ctx.ticks(firstToS!));
  });

  it('no lord of lands 1 to 4 says a moment that is not in the contract\'s list for them', () => {
    const listed = ['lordEnters', 'gateReached', 'breakEnds', 'victoryLocked', 'ringBreaks', 'helpersCalled', 'helperReleased', 'helpersMoved', 'propsRise', 'propsSink', 'bodySinks', 'bodyRises', 'pivot', 'step'];
    const own: Record<number, string[]> = { 1: ['propsRise', 'propsSink'], 2: ['helpersMoved'], 3: ['bodySinks', 'bodyRises'], 4: ['bodySinks', 'bodyRises', 'pivot'] };
    const shared = ['lordEnters', 'gateReached', 'breakEnds', 'victoryLocked', 'ringBreaks', 'helpersCalled', 'helperReleased', 'step'];
    for (const land of LANDS) {
      const names = [...new Set(fought(land).said.map((s) => s.moment))];
      for (const name of names) {
        expect(listed, name).toContain(name);
        expect([...shared, ...own[land]!], `land ${land}: ${name}`).toContain(name);
      }
      for (const name of own[land]!) expect(names, `land ${land}: ${name}`).toContain(name);
      // Every lord marches in (ENEMIES-lords.md l.840).
      expect(names, `land ${land}: step`).toContain('step');
    }
  });
});

describe('V3\'s upright pikes are barriers of the field (contract 3, S1: field.raise and field.lower)', () => {
  const V3 = 'V3. Pike Wall, Castellan Vane';
  const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
  const [recoveryS] = take(V3, 'Recovery', '^NUM s\\.');

  const barriers = (f: LordFixture): Barrier[] => f.state.field.barriers ?? [];
  const beats = (f: LordFixture, moment: string): number => events(f, 'bossBeat').filter((e) => e.moment === moment).length;

  /** Vane at the first tick of V3's recovery: the rows have stamped and stand. */
  function standing(): LordFixture {
    const f = lordFixture({ land: 1 });
    enter(f);
    toPhase(f, 2);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'V3' });
    expect(barriers(f)).toHaveLength(0);
    untilStep(f, 'recovery', 'V3');
    return f;
  }

  it('from the stamp to the recovery\'s end the two rows stand as the boss\'s barriers, in solidsOf, passable until clear; then they are lowered', () => {
    const f = standing();
    const body = lordBody(f);
    const ring = f.state.boss!.ring!;
    const laid = barriers(f);
    expect(laid).toHaveLength(2);
    const props = view(f).props;
    expect(props.map((p) => p.barrier)).toEqual(laid.map((b) => b.id));
    for (const [i, b] of laid.entries()) {
      // "do not move or pin the rider: that segment stays non-solid to the rider until [he] leave[s] it".
      expect(b).toMatchObject({ class: 'barrier', owner: 'boss', ownerId: body.id, passUntilClear: true, until: own(f).until });
      expect(b.stopsShots).toBeUndefined();
      // The barrier is the row itself: the same line, the same half width.
      const row = props[i]!.shape;
      if (row.kind !== 'capsule' || b.shape.kind !== 'capsule') throw new Error('a pike row is a capsule');
      expect(b.shape.x - b.shape.hx).toBeCloseTo(row.x0);
      expect(b.shape.x + b.shape.hx).toBeCloseTo(row.x1);
      expect(b.shape.y - b.shape.hy).toBeCloseTo(row.y0);
      expect(b.shape.y + b.shape.hy).toBeCloseTo(row.y1);
      expect(b.shape.r).toBe(row.r);
    }
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(recoveryS!));
    // The rows block; "the clean middle" (l.91) and the gate line stay free.
    const solids = solidsOf(f.state);
    expect(solids).toHaveLength(2);
    const rider = f.data.number('rider_body_radius_L');
    for (const side of [-1, 1]) expect(placeFree(solids, ring.x + side * (gap! / 2 + ring.r) / 2, ring.y, rider)).toBe(false);
    expect(placeFree(solids, ring.x, ring.y, rider)).toBe(true);
    expect(placeFree(solids, ring.x, ring.y - ring.r / 2, rider)).toBe(true);
    expect(placeFree(solids, ring.x, ring.y + ring.r / 2, rider)).toBe(true);
    expect(beats(f, 'propsRise')).toBe(1);
    expect(beats(f, 'propsSink')).toBe(0);

    // "the pikes sink before the next tell" (l.89): at the recovery's end, by the frame's own lower.
    until(f, () => own(f).step !== 'recovery', 'the recovery ends');
    expect(own(f).step).toBe('rest');
    expect(barriers(f)).toHaveLength(0);
    expect(solidsOf(f.state)).toHaveLength(0);
    expect(view(f).props).toHaveLength(0);
    expect(beats(f, 'propsSink')).toBe(1);
    untilStep(f, 'tell');
    expect(beats(f, 'propsSink')).toBe(1);
  });

  it('a gate takes them off the field at once and says their end before its own moment', () => {
    const f = standing();
    toGate(f);
    expect(own(f).step).toBe('break');
    expect(barriers(f)).toHaveLength(0);
    expect(view(f).props).toHaveLength(0);
    const said = events(f, 'bossBeat').map((e) => e.moment);
    expect(said.filter((m) => m === 'propsSink')).toHaveLength(1);
    expect(said.lastIndexOf('propsSink')).toBeLessThan(said.lastIndexOf('gateReached'));
    until(f, () => own(f).step !== 'break', 'the break ends');
    expect(beats(f, 'propsSink')).toBe(1);
  });

  it('a Rise again takes them off the field', () => {
    const f = standing();
    expect(f.state.boss!.pose).toBe('recovery');
    lordRest(f.state, f.ctx, kit(f).breakS);
    expect(own(f).step).toBe('rest');
    // Shown by the rest's own call, before the next step of the loop.
    expect(f.state.boss!.pose).toBe('rest');
    expect(barriers(f)).toHaveLength(0);
    expect(view(f).props).toHaveLength(0);
    expect(beats(f, 'propsSink')).toBe(1);
  });

  it('on a field with no raise the rows stand for the picture alone: no barrier, nothing thrown, the same two moments', () => {
    const f = lordFixture({ land: 1 });
    (f.ctx.modules.field as { raise?: unknown; lower?: unknown }).raise = undefined;
    (f.ctx.modules.field as { raise?: unknown; lower?: unknown }).lower = undefined;
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'recovery', 'V3');
    expect(view(f).props.map((p) => p.kind)).toEqual(['pikes', 'pikes']);
    expect(view(f).props.every((p) => p.barrier === undefined)).toBe(true);
    expect(barriers(f)).toHaveLength(0);
    until(f, () => own(f).step !== 'recovery', 'the recovery ends');
    expect(view(f).props).toHaveLength(0);
    expect(beats(f, 'propsRise')).toBe(1);
    expect(beats(f, 'propsSink')).toBe(1);
  });
});
