// THE TELL OF A MARK THE LAND'S RULE LAYS FOR A GIANT AT THE END OF ITS INHERITED ATTACK (the cue B114 of
// game-plan/sound/cues.tsv, a must: "Giant Briar Thrall (LA2): light snag creak ... tell of a Briar Snag
// (0.60 s): after a completed Giant Hook, a root patch uncurls on the floor at the tip of the fan"; the
// lead's word of Dec 12, 2026, 6:45 PM MT, carried by floor reader 5: "B114: the boss builder (J); my wait
// of Dec 4 is lifted for it"; the row of tests/sound/owed.json).
//
// WHO LAYS THE MARK: the enemies' rule, at the boss's telling (EnemiesModule.landRuleEnded, R89;
// src/sim/enemies/lands/la2.ts, laySnag: a hazard of owner 'enemies' whose ownerId is the giant's, in its
// tell, named by the rule). WHO SAYS ITS TELL: nobody did. The boss's look says the marks of owner 'boss'
// alone (beats.ts, sayMarks), and the enemies say a card's stage, not a rule's mark. So the boss says it,
// where it tells the rule of the end: one `attackBeat` 'tell' for each mark the rule laid for the fight's
// body in that telling, under the mark's own name, where the data keys a line to THIS body, that name and
// the beat.
//
// The door is a double on the fixture's own module of the enemies (the way of land-rule-ask.test.ts): it
// lays a mark as the rule's file lays it, or none. The body, the rule's name and the beat are read off the
// data's own line of the cue. No number of the game is typed here.
//
// ROW O3755 (the keeper's; a find of the sweep of the teeth, lot 14, Dec 13, 2026): no case here held the
// words "in its tell". The cue is the tell's: a mark the rule lays past its tell, already live, has no
// tell to say. The case of the live mark holds it; the door lays the body's marks in the phase a case names.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import { addHazard } from '../../../src/sim/contract/index';
import type { Ctx, DataId, Enemy, Hazard, LandRuleEnd, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { at, body as put, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The cue, by its id of the plan's sound list. */
const CUE = 'B114';
/** The data's line of the cue: the body, the rule's name as the mark carries it, the beat. */
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, RULE, BEAT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string, string];

/** The bag's word of the inherited attack of a giant made of the Swarmer (land-rule-ask.test.ts). */
const HOOK = 'hook';
/** A share of the Hook's far end at which the rider stands in its range, and how many far ends is out of every range: the test's own. */
const IN_RANGE = 9 / 10;
const OUT_OF_RANGE = 3;
/** The ticks a double's mark is in its tell and live, and the share of a patch that slows: the test's own. */
const TELL_TICKS = 30;
const LIVE_TICKS = 60;
const SHARE = 1 / 2;

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;

/** The fights of the data whose giant is made of the Swarmer, in the data's order. */
const HOOKERS: { level: LevelId; fight: number }[] = levels.flatMap((land) => land.levels.flatMap((lv) =>
  lv.fights.map((x, fight) => ({ level: `LA${land.number}.${lv.level}` as LevelId, fight, kind: giantOf(x) }))
    .filter((x) => x.kind === 'Swarmer').map(({ level, fight }) => ({ level, fight }))));

/** A giant made of the Swarmer in its ring, on the first tick of its fight: the cue's own body, or the first that is another. */
function giant(theCues: boolean): BossFixture {
  for (const where of HOOKERS) {
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    if ((bossBody(f).body === BODY) === theCues) return f;
  }
  throw new Error(theCues ? `no fight of the data is the body ${BODY}` : `every giant made of the Swarmer is the body ${BODY}`);
}

interface Door {
  /** How many marks the rule lays for the body at an end, and whether it lays one for another body beside. */
  lays: number;
  beside: Enemy | null;
  /** The phase the rule lays the body's marks in: the tell, as the rule's file lays one, unless a case names another. */
  phase: Hazard['phase'];
  ends: { tick: number; end: LandRuleEnd }[];
  laid: Hazard[];
}

/** The double of the rule's door: at an end it lays its marks as the rule's file lays one, in its tell. */
function door(f: BossFixture): Door {
  const d: Door = { lays: 1, beside: null, phase: 'tell', ends: [], laid: [] };
  // A mark laid in its tell goes live when the tell is over; one laid past it is live from the tick it is laid.
  const mark = (s: State, by: Enemy, end: LandRuleEnd, phase: Hazard['phase']): Hazard => addHazard(s, {
    ownerId: by.id, owner: 'enemies', attack: RULE, class: 'Graze', phase,
    shape: { kind: 'circle', x: end.at.x, y: end.at.y, r: by.radius }, liveAt: s.clock.tick + (phase === 'tell' ? TELL_TICKS : 0), endAt: s.clock.tick + (phase === 'tell' ? TELL_TICKS : 0) + LIVE_TICKS,
    once: false, raw: 0, effect: 'slow', share: SHARE, own: {},
  });
  Object.assign(f.ctx.modules.enemies, {
    landRuleEnded(s: State, _c: Ctx, body: Enemy, end: LandRuleEnd): void {
      d.ends.push({ tick: s.clock.tick, end });
      if (d.beside) mark(s, d.beside, end, 'tell');
      for (let n = 0; n < d.lays; n++) d.laid.push(mark(s, body, end, d.phase));
    },
  });
  return d;
}

const farEnd = (f: BossFixture): number => kitOf(f.data, f.state.meta.level.land).giant.hook.rangeL;

/** The rider at a distance from the giant on the ring's middle side (land-rule-ask.test.ts, keep). */
function keep(f: BossFixture, away: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const inward = Math.hypot(ring.x - b.x, ring.y - b.y) > 0 ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
  rideTo(f, at(b, inward, away));
}

/** The giant's first Hook played to the tick its strike ends and its recovery begins. */
function hookEnds(f: BossFixture): void {
  until(f, () => {
    keep(f, OUT_OF_RANGE * farEnd(f));
    return own(f).phase === 'approach';
  }, 'the first inherited slot');
  expect(own(f).attack).toBe(HOOK);
  keep(f, IN_RANGE * farEnd(f));
  tick(f);
  expect(own(f).phase).toBe('tell');
  until(f, () => own(f).phase === 'recovery', 'the recovery');
}

/** The beats said under the rule's name, in order. */
const said = (f: BossFixture): Beat[] => f.ctx.events.filter((e): e is Beat => e.type === 'attackBeat' && e.attack === RULE);

describe(`the cue ${CUE}: the tell of the mark the land's rule lays at the end of a giant's inherited attack`, () => {
  it('the ground: the data keys the cue to a giant made of the Swarmer, a rule\'s name and the tell', () => {
    expect(LINE.trigger).toBe('attackBeat');
    expect(BEAT).toBe('tell');
    expect(RULE.length).toBeGreaterThan(0);
    const f = giant(true);
    expect(own(f).kind).toBe('giant');
    expect(bossBody(f).body).toBe(BODY);
  });

  it('a completed Hook after which the rule lays its mark: one tell is said on that tick, for the giant, under the mark\'s name, with the mark, its place and the tick it goes live', () => {
    const f = giant(true);
    const d = door(f);
    hookEnds(f);
    expect(d.ends).toHaveLength(1);
    expect(d.ends[0]!.tick).toBe(f.state.clock.tick);
    expect(d.laid).toHaveLength(1);
    const mark = d.laid[0]!;
    const heard = said(f);
    expect(heard).toHaveLength(1);
    const beat = heard[0]!;
    expect(beat.tick).toBe(f.state.clock.tick);
    expect(beat.id).toBe(bossBody(f).id);
    expect(beat.body).toBe(BODY);
    expect(beat.hazard).toBe(mark.id);
    expect(beat.beat).toBe(BEAT);
    // A patch that slows hurts nothing: the class an event says of it is 'none' (events.ts, attackBeat).
    expect(beat.class).toBe('none');
    expect(mark.shape.kind).toBe('circle');
    if (mark.shape.kind === 'circle') expect(beat.pos).toEqual({ x: mark.shape.x, y: mark.shape.y });
    expect(beat.liveAt).toBe(mark.liveAt);
  });

  it('a completed Hook after which the rule lays nothing (its cap is full, its place fails): no tell is said', () => {
    const f = giant(true);
    const d = door(f);
    d.lays = 0;
    hookEnds(f);
    expect(d.ends).toHaveLength(1);
    expect(said(f)).toHaveLength(0);
  });

  it('a mark the rule lays in the same telling for another body is not the giant\'s: its tell is not said by the boss', () => {
    const f = giant(true);
    const d = door(f);
    const ring = f.state.boss!.ring!;
    d.beside = put(f, { x: ring.x, y: ring.y });
    hookEnds(f);
    expect(f.state.hazards.filter((h) => h.owner === 'enemies' && h.attack === RULE)).toHaveLength(d.laid.length + 1);
    const heard = said(f);
    expect(heard).toHaveLength(1);
    expect(heard[0]!.hazard).toBe(d.laid[0]!.id);
  });

  it('a mark the rule lays for the giant past its tell, already live, has no tell: none is said (row O3755)', () => {
    const f = giant(true);
    const d = door(f);
    d.phase = 'live';
    hookEnds(f);
    expect(d.laid.map((h) => h.phase)).toEqual(['live']);
    expect(said(f)).toHaveLength(0);
  });

  it('each completed Hook says the tell of its own mark: to the opening, as many tells as marks laid, each once', () => {
    const f = giant(true);
    const d = door(f);
    hookEnds(f);
    until(f, () => {
      const o = own(f);
      if (o.phase === 'approach' || o.phase === 'recovery') keep(f, IN_RANGE * farEnd(f));
      return o.phase === 'opening';
    }, 'the opening');
    expect(d.laid.length).toBeGreaterThan(1);
    expect(d.laid).toHaveLength(d.ends.length);
    expect(said(f).map((e) => e.hazard)).toEqual(d.laid.map((h) => h.id));
  });

  it('a giant the data keys no line of its own to says none, though a rule lay such a mark for it', () => {
    const f = giant(false);
    const d = door(f);
    hookEnds(f);
    expect(d.laid).toHaveLength(1);
    expect(said(f)).toHaveLength(0);
  });
});
