// THE THREADS OF A GIANT'S COPY FADE (the cue B347 of game-plan/sound/cues.tsv, a must: "Giant Gloam Hound
// (LA7): glamour_thread_fade", "land rule Fae Glamour (a giant has no signature): the copy pops, is used or
// ends, and its threads fade", "Thin threads of light break and fade off an empty outline";
// ENEMIES-behaviours.md l.598: "At pop, use, source death or exit, drop the outline ... R1 threads break
// outward, R2 loose wisps curl down, R3 wisps fade"; boss-cards/LA7-gloaming-glade.md l.229, the card's
// "Sounds needed"; the row of tests/sound/owed.json; the keeper's word of Dec 12, 2026, 7:34 PM MT).
//
// WHOSE THE COPY IS: the enemies' rule lays it for the giant (src/sim/enemies/glamour.ts: a hazard of owner
// 'enemies' whose ownerId is the giant's, a round one that hurts nobody) and ends it (its phase 'spent',
// taken off the list at the tick's clean-up). WHO SAYS THE FADING: nobody did; the data pairs the cue as a
// `bossBeat` of this body, and a bossBeat of a middle boss has one sender, the boss (beats.ts). So the
// boss's look keeps the copy that stands for the fight's body and says the moment once at the look that
// finds it spent or gone: for the body the data pairs the cue with and for no other.
//
// The copy is laid here as the rule lays it and ended as the rule ends it, by the test's own hand; what the
// rule does is the enemies' to test. The body and the moment are read off the data's own line of the cue.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { giantOf } from '../../../src/sim/boss/kit';
import { addHazard } from '../../../src/sim/contract/index';
import type { DataId, Hazard, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, own, tick } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The cue, by its id of the plan's sound list. */
const CUE = 'B347';
/** The data's line of the cue: the body and the moment. */
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];

/** The ticks a copy stands before the test ends it, and the ticks played after: the test's own. */
const STANDS = 5;
const AFTER = 30;
/** The name the test gives the copy: the test's own word, no rule of the game. */
const RULE = 'the test\'s rule';

type Moment = Extract<SimEvent, { type: 'bossBeat' }>;

/** The fights of the data that are a giant's, in the data's order. */
const GIANT_FIGHTS: { level: LevelId; fight: number }[] = levels.flatMap((land) => land.levels.flatMap((lv) =>
  lv.fights.map((x, fight) => ({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind: giantOf(x) }))
    .filter((x) => x.kind !== null).map(({ level, fight }) => ({ level, fight }))));

/** A giant in its ring, on the first tick of its fight: the cue's own body, or the first that is another. */
function giant(theCues: boolean): BossFixture {
  for (const where of GIANT_FIGHTS) {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    if (own(f).kind === 'giant' && (bossBody(f).body === BODY) === theCues) return f;
  }
  throw new Error(theCues ? `no fight of the data is the body ${BODY}` : `every giant is the body ${BODY}`);
}

/** A copy for the fight's body, as the rule lays it: the enemies', the body's, round, beside it, hurting nobody; no time of it is due. */
function layCopy(f: BossFixture): Hazard {
  const b = bossBody(f);
  return addHazard(f.state, {
    ownerId: b.id, owner: 'enemies', attack: RULE, class: 'Graze', phase: 'tell',
    shape: { kind: 'circle', x: b.pos.x, y: b.pos.y + b.radius + b.radius, r: b.radius },
    liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, effect: 'none', tellAt: f.state.clock.tick, own: {},
  });
}

/** The copy ends as the rule ends it: spent where it lies (the tick's clean-up is the enemies'). */
const spend = (h: Hazard): void => { h.phase = 'spent'; };
/** The copy is off the list, as after the clean-up. */
const takeOff = (f: BossFixture, h: Hazard): void => { f.state.hazards = f.state.hazards.filter((x) => x.id !== h.id); };

const ticks = (f: BossFixture, n: number): void => { for (let i = 0; i < n; i++) tick(f); };

/** The moments said under the cue's word, in order. */
const said = (f: BossFixture): Moment[] => f.ctx.events.filter((e): e is Moment => e.type === 'bossBeat' && e.moment === MOMENT);

describe(`the cue ${CUE}: the threads of the copy a land's rule laid for a giant fade`, () => {
  it('the ground: the data pairs the cue as a moment of one body, and a fight of the data is that giant', () => {
    expect(LINE.trigger).toBe('bossBeat');
    expect(MOMENT).toBe(CUE);
    const f = giant(true);
    expect(own(f).kind).toBe('giant');
    expect(bossBody(f).body).toBe(BODY);
  });

  it('a copy that stands says nothing; the tick after it is spent the moment is said once, for the giant, and never again', () => {
    const f = giant(true);
    tick(f);
    const copy = layCopy(f);
    ticks(f, STANDS);
    expect(said(f)).toHaveLength(0);
    spend(copy);
    tick(f);
    const b = bossBody(f);
    expect(said(f)).toEqual([{ type: 'bossBeat', id: b.id, body: BODY, moment: MOMENT, tick: f.state.clock.tick }]);
    ticks(f, AFTER);
    expect(said(f)).toHaveLength(1);
    // The bag keeps no copy once it has ended: a save after it is as one before it.
    expect(Object.hasOwn(own(f).beats ?? {}, 'copy')).toBe(false);
  });

  it('a copy that is off the list at the next look (the clean-up took it): the moment is said once all the same', () => {
    const f = giant(true);
    tick(f);
    const copy = layCopy(f);
    ticks(f, STANDS);
    takeOff(f, copy);
    tick(f);
    expect(said(f).map((e) => e.tick)).toEqual([f.state.clock.tick]);
    ticks(f, AFTER);
    expect(said(f)).toHaveLength(1);
  });

  it('spent and taken off within a tick of each other: one word, not two', () => {
    const f = giant(true);
    tick(f);
    const copy = layCopy(f);
    ticks(f, STANDS);
    spend(copy);
    tick(f);
    takeOff(f, copy);
    ticks(f, AFTER);
    expect(said(f)).toHaveLength(1);
  });

  it('each copy that ends says its own word: a second copy laid after the first ended, a second word on its own tick', () => {
    const f = giant(true);
    tick(f);
    const first = layCopy(f);
    ticks(f, STANDS);
    spend(first);
    tick(f);
    const at = [f.state.clock.tick];
    takeOff(f, first);
    const second = layCopy(f);
    ticks(f, STANDS);
    expect(said(f)).toHaveLength(1);
    spend(second);
    tick(f);
    at.push(f.state.clock.tick);
    expect(said(f).map((e) => e.tick)).toEqual(at);
  });

  it('no copy is ever laid: the moment is not said', () => {
    const f = giant(true);
    ticks(f, STANDS + AFTER);
    expect(said(f)).toHaveLength(0);
  });

  it('a mark of the enemies\' that is another body\'s, or no round one: its end says nothing', () => {
    const f = giant(true);
    tick(f);
    const b = bossBody(f);
    const others = addHazard(f.state, {
      ownerId: b.id + 1, owner: 'enemies', attack: RULE, class: 'Graze', phase: 'tell',
      shape: { kind: 'circle', x: b.pos.x, y: b.pos.y - b.radius - b.radius, r: b.radius },
      liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, effect: 'none', tellAt: f.state.clock.tick, own: {},
    });
    const box = addHazard(f.state, {
      ownerId: b.id, owner: 'enemies', attack: RULE, class: 'Graze', phase: 'tell',
      shape: { kind: 'box', x: b.pos.x, y: b.pos.y, hx: b.radius, hy: 0, w: b.radius },
      liveAt: Number.MAX_SAFE_INTEGER, endAt: Number.MAX_SAFE_INTEGER, once: false, raw: 0, effect: 'none', tellAt: f.state.clock.tick, own: {},
    });
    ticks(f, STANDS);
    spend(others);
    spend(box);
    ticks(f, AFTER);
    expect(said(f)).toHaveLength(0);
  });

  it('a giant the data does not pair the cue with: its copy\'s end says no such moment, and its bag keeps no copy', () => {
    const f = giant(false);
    expect(bossBody(f).body).not.toBe(BODY);
    tick(f);
    const copy = layCopy(f);
    ticks(f, STANDS);
    expect(Object.hasOwn(own(f).beats ?? {}, 'copy')).toBe(false);
    spend(copy);
    ticks(f, AFTER);
    expect(said(f)).toHaveLength(0);
    expect(Object.hasOwn(own(f).beats ?? {}, 'copy')).toBe(false);
  });
});
