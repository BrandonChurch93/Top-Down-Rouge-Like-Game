// THE FIRST KEY OF THE STEP A LAND'S RULE BEGINS FOR A GIANT (the cue B611 of game-plan/sound/cues.tsv, a
// should: "Giant Gloam Hound (LA7): land rule Fae Glamour: the first key of the 0.22 s step to the copy's
// place", "One thin dry thread pulled taut and snapped"; ENEMIES-behaviours.md l.595, l.596: the step's
// first key, P1, "plants the real leading foot and turns its full body toward the copy"; the row of
// tests/sound/owed.json; the lead's bb109 (2) of Dec 12, 2026: the next open row of my own field).
//
// WHO BEGINS THE STEP: the enemies' rule, asked by the boss at the giant's inherited attack
// (EnemiesModule.landRuleStart, R89: its answer 'step'). WHO SAYS THE KEY: nobody did; the data pairs the
// cue as a `bossBeat` of this body, and a bossBeat of a middle boss has one sender, the boss (beats.ts). So
// the boss says it on the tick the rule answers 'step', where it turns the body to the copy (index.ts,
// stepBegan): once a step, for the body the data pairs the cue with and for no other.
//
// The door is a double on the fixture's own module of the enemies (the way of land-rule-ask.test.ts). The
// body and the moment are read off the data's own line of the cue. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import { addHazard } from '../../../src/sim/contract/index';
import type { Ctx, DataId, Enemy, LandRuleStart, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The cue, by its id of the plan's sound list. */
const CUE = 'B611';
/** The data's line of the cue: the body and the moment. */
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];

/** A share of a card's far end at which the rider stands in its range, and how many far ends is out of every range: the test's own. */
const IN_RANGE = 9 / 10;
const OUT_OF_RANGE = 3;
/** The ticks a double carries the body for, and its stride in L a tick: the test's own. */
const CARRIED = 4;
const STRIDE = 1 / 64;
/** The name the double's rule gives its mark: the test's own word, no rule of the game. */
const RULE = 'the test\'s rule';

type Moment = Extract<SimEvent, { type: 'bossBeat' }>;

/** The fights of the data that are a giant's, in the data's order. */
const GIANT_FIGHTS: { level: LevelId; fight: number }[] = levels.flatMap((land) => land.levels.flatMap((lv) =>
  lv.fights.map((x, fight) => ({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind: giantOf(x) }))
    .filter((x) => x.kind !== null && x.kind !== undefined).map(({ level, fight }) => ({ level, fight }))));

/** A giant in its ring, on the first tick of its fight: the cue's own body, or the first that is another. */
function giant(theCues: boolean): BossFixture {
  for (const where of GIANT_FIGHTS) {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    if (own(f).kind === 'giant' && (bossBody(f).body === BODY) === theCues) return f;
  }
  throw new Error(theCues ? `no fight of the data is the body ${BODY}` : `every giant is the body ${BODY}`);
}

interface Door {
  /** The answers, as a test sets them. */
  start: LandRuleStart;
  carry: number;
  /** The ticks the start was asked on, and the ticks it answered 'step' on. */
  asked: number[];
  steps: number[];
}

/** The double of the rule's door: it answers the start as set, lays a copy for the body with a step, and carries it. */
function door(f: BossFixture): Door {
  const d: Door = { start: 'none', carry: 0, asked: [], steps: [] };
  Object.assign(f.ctx.modules.enemies, {
    landRuleCarry(_s: State, _c: Ctx, body: Enemy): boolean {
      if (d.carry <= 0) return false;
      d.carry -= 1;
      body.pos = { x: body.pos.x + STRIDE, y: body.pos.y };
      return true;
    },
    landRuleStart(s: State, _c: Ctx, body: Enemy): LandRuleStart {
      d.asked.push(s.clock.tick);
      if (d.start !== 'step') return d.start;
      d.steps.push(s.clock.tick);
      // A mark of the enemies' for this body, as the rule lays its copy: it hurts nobody, no time of it is due.
      addHazard(s, {
        ownerId: body.id, owner: 'enemies', attack: RULE, class: 'Graze', phase: 'tell',
        shape: { kind: 'circle', x: body.pos.x, y: body.pos.y + body.radius + body.radius, r: body.radius },
        liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, effect: 'none', tellAt: s.clock.tick, own: {},
      });
      return d.start;
    },
  });
  return d;
}

/** The far end of the inherited card's range, by the kit's reading of the data (land-rule-ask.test.ts, farEnd). */
function farEnd(f: BossFixture): number {
  const g = kitOf(f.data, f.state.meta.level.land).giant;
  const kind = own(f).giant as GiantOf;
  return kind === 'Pack Flanker' ? g.cutin.toL : kind === 'Charger' ? g.ram.toL : kind === 'Heavy' ? g.shove.rangeL : g.hook.rangeL;
}

/** The rider at a distance from the giant on the ring's middle side (land-rule-ask.test.ts, keep). */
function keep(f: BossFixture, away: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const inward = Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
  rideTo(f, at(b, inward, away));
}

/** Run to a tick of the first inherited slot with no card begun (the rider out of every range), then bring him into the card's range. */
function toSlot(f: BossFixture): void {
  until(f, () => {
    keep(f, OUT_OF_RANGE * farEnd(f));
    return own(f).phase === 'approach';
  }, 'the first inherited slot');
  keep(f, IN_RANGE * farEnd(f));
}

/** The moments said under the cue's word, in order, and those said on the newest tick. */
const said = (f: BossFixture): Moment[] => f.ctx.events.filter((e): e is Moment => e.type === 'bossBeat' && e.moment === MOMENT);

describe(`the cue ${CUE}: the first key of the step a land's rule begins for a giant`, () => {
  it('the ground: the data pairs the cue as a moment of one body, and a fight of the data is that giant', () => {
    expect(LINE.trigger).toBe('bossBeat');
    expect(MOMENT).toBe(CUE);
    const f = giant(true);
    expect(own(f).kind).toBe('giant');
    expect(bossBody(f).body).toBe(BODY);
  });

  it('the rule begins a step: the moment is said once on that tick, for the giant; no tick of the carry says it, and the card tried after it says none', () => {
    const f = giant(true);
    const d = door(f);
    toSlot(f);
    expect(said(f)).toHaveLength(0);
    d.start = 'step';
    tick(f);
    expect(d.steps).toEqual([f.state.clock.tick]);
    expect(own(f).phase).toBe('approach');
    const b = bossBody(f);
    // The fixture's events carry the tick they were sent on (helpers.ts).
    expect(said(f)).toEqual([{ type: 'bossBeat', id: b.id, body: BODY, moment: MOMENT, tick: f.state.clock.tick }]);
    // The carry: the body is the rule's; the key was said at its first tick and at no other.
    d.start = 'none';
    d.carry = CARRIED;
    for (let i = 0; i < CARRIED; i++) tick(f);
    expect(d.carry).toBe(0);
    expect(said(f)).toHaveLength(1);
    // The first tick the carry is over: the card is tried from where the body stands.
    tick(f);
    expect(own(f).phase).toBe('tell');
    until(f, () => own(f).phase === 'recovery', 'the recovery');
    expect(said(f)).toHaveLength(1);
  });

  it('a second step begun when the first is over: a second word, on its own first tick', () => {
    const f = giant(true);
    const d = door(f);
    toSlot(f);
    d.start = 'step';
    tick(f);
    const first = f.state.clock.tick;
    // The rule carries the body and begins a step again on the tick its carry is over.
    d.carry = CARRIED;
    for (let i = 0; i < CARRIED; i++) tick(f);
    expect(said(f)).toHaveLength(1);
    tick(f);
    expect(d.steps).toEqual([first, f.state.clock.tick]);
    expect(said(f).map((e) => e.tick)).toEqual(d.steps);
    expect(f.ctx.events.filter((e) => e.type === 'bossBeat' && e.moment === MOMENT && e.id === bossBody(f).id)).toHaveLength(d.steps.length);
  });

  it.each(['none', 'wait'] as const)('the rule answers \'%s\': no step is begun and the moment is not said', (word) => {
    const f = giant(true);
    const d = door(f);
    toSlot(f);
    d.start = word;
    tick(f);
    expect(d.asked).toContain(f.state.clock.tick);
    until(f, () => own(f).phase === 'recovery' || own(f).phase === 'rest', 'the slot\'s end');
    expect(d.steps).toEqual([]);
    expect(said(f)).toHaveLength(0);
  });

  it('a giant the data does not pair the cue with: a step begun for it says no such moment', () => {
    const f = giant(false);
    const d = door(f);
    expect(bossBody(f).body).not.toBe(BODY);
    toSlot(f);
    d.start = 'step';
    tick(f);
    expect(d.steps).toEqual([f.state.clock.tick]);
    d.start = 'none';
    d.carry = CARRIED;
    for (let i = 0; i <= CARRIED; i++) tick(f);
    expect(said(f)).toHaveLength(0);
  });
});
