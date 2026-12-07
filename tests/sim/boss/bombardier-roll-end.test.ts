// The Fuse Roll's 'end' (the contract, src/sim/contract/events.ts l.10 to l.16: "'end' when the attack's
// travelling or standing thing is over. 'lock' and 'end' are sent only by a card whose cue needs them").
// The data keys the end of a loop to it for some Bombardiers (src/data/sound-ends.json: the loop of the keg's
// travel, game-plan/sound/cues.tsv "travel of Bo2 Fuse Roll", started by the card's 'strike' and ended by its
// 'end' under `attackBeat`), and before this file's cure nothing of src/sim/boss said the beat: the loop of
// the rolling keg sounded on until the body was gone or the run was over (O703 of the mapper's list).
//
// Held here, on the REAL boss module (src/sim/boss/index.ts with its look, beats.ts sayMarks) for every
// Bombardier's fight of the data, both forms:
//   - a body the data keys a line to says the 'end' exactly once a roll, on the tick the last thing of the
//     roll is over (its lane and its burst), and after it no loop of the roll sounds;
//   - a body the data keys no line to says none;
//   - a roll that is cut says it once where it is cut (a Rise again; the body's death; a stagger, which cuts
//     the burst and lets the keg roll out), and a roll cut in its tell, which never travelled, says none.
// No body, no card's name and no number of the game is typed: the keyed bodies are read from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test file stands on vitest's own 5,000). No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { SOUND_KEY_JOIN, kitCard, levels, soundEnds, soundTriggers } from '../../../src/data/index';
import type { AttackBeat, Enemy, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { boss } from '../../../src/sim/boss/index';
import { bossFixture, catalogueId, enter, hit, own, tick } from './helpers';
import type { BossFixture } from './helpers';
import { roleFixture, tick as roleTick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** The card's own name, as its hazards carry it. */
const NAME = kitCard('Bo2').name;
const END: AttackBeat = 'end';
const STRIKE: AttackBeat = 'strike';
const TRIGGER = 'attackBeat';
const keyOf = (body: string, beat: AttackBeat): string => body + SOUND_KEY_JOIN + NAME + SOUND_KEY_JOIN + beat;
/** The rolls a ride waits for: more than one, so that "once a roll" is seen twice. A count of the test. */
const ROLLS = [NAME, NAME].length;

/** The cues a line of the data starts, or ends, by a key under `attackBeat`. */
const cuesOf = (lines: Record<string, readonly { trigger: string; key: string }[]>, key: string): string[] =>
  Object.keys(lines).filter((cue) => lines[cue]!.some((l) => l.trigger === TRIGGER && l.key === key));
const endsOf = (body: string): string[] => cuesOf(soundEnds.ends, keyOf(body, END));
/** The LOOPS the card's 'strike' starts for a body: a cue played once sounds out by itself, none of the watch's. */
const startsOf = (body: string): string[] => cuesOf(soundTriggers.cues, keyOf(body, STRIKE)).filter((cue) => Object.hasOwn(soundEnds.ends, cue));
/** True for a body the data keys a line to the Fuse Roll's 'end' for, a start or an end. */
const keyed = (body: string): boolean => endsOf(body).length > 0 || cuesOf(soundTriggers.cues, keyOf(body, END)).length > 0;

interface Where { level: LevelId; fight: number; land: number; strong: boolean; body: string }
/** Every land's first fight of a Bombardier, in each form the data holds, with its card's body of the catalogue. */
const FIGHTS: Where[] = levels.flatMap((land) => [false, true].flatMap((strong) => {
  for (const lv of land.levels) {
    const at = lv.fights.findIndex((x) => x.role === 'Bombardier' && x.strongerForm === strong);
    if (at < 0) continue;
    const level = `LA${land.number}.${lv.level}` as LevelId;
    const card = bossFixture({ level }).data.level(level).fights[at]!.card;
    return [{ level, fight: at, land: land.number, strong, body: catalogueId(land.number, card) }];
  }
  return [];
}));
const titleOf = (w: Where): string => `${w.level}${w.strong ? ', the stronger form' : ''}: ${w.body}`;

interface Said { tick: number; hazard: number; id: number; body: string; cls: string }
const saidOf = (e: Extract<SimEvent, { type: 'attackBeat' }>, tick: number): Said => ({ tick, hazard: e.hazard, id: e.id, body: e.body, cls: e.class });

/** What a ride of the real module saw of the Fuse Roll. */
interface Seen {
  /** The 'end' beats of the card, as said. */
  ends: Said[];
  /** The ticks on which the last thing of a roll that had travelled was gone: no hazard of the card's name stood any more. */
  over: number[];
  /** The loops of the roll that sounded after each of those ticks, by the data's starts and ends, event by event. */
  left: string[][];
  /** The classes the card's lane struck under. */
  classes: Set<string>;
}

/** The fixture, the body and the watch of one ride. */
function watch(w: Where) {
  const f = bossFixture({ level: w.level });
  const body = enter(f, w.fight);
  const seen: Seen = { ends: [], over: [], left: [], classes: new Set() };
  const sounding = new Set<string>();
  let at = f.ctx.events.length;
  let lane = -1;
  let travelled = false;
  /** One tick of the real module, and what it showed. `after` is run between the tick and the reading. */
  const step = (after?: () => void): void => {
    tick(f);
    after?.();
    const now = f.state.clock.tick;
    for (const e of f.ctx.events.slice(at)) {
      if (e.type !== 'attackBeat' || e.attack !== NAME) continue;
      // One event is one moment of the sound (src/sound/count.ts): a start asks for the loop, an end ends it.
      if (e.beat === STRIKE) for (const cue of startsOf(e.body)) sounding.add(cue);
      if (e.beat === END) {
        seen.ends.push(saidOf(e, now));
        for (const cue of endsOf(e.body)) sounding.delete(cue);
      }
    }
    at = f.ctx.events.length;
    const stands = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === NAME && h.phase !== 'spent');
    const bag = f.state.boss && own(f).phase === 'role' ? bombardierOwn(f.state.boss) : null;
    if (bag && bag.roll.id >= 0) lane = bag.roll.id;
    const live = stands.find((h) => h.id === lane && h.phase === 'live');
    if (live) {
      travelled = true;
      seen.classes.add(live.class);
    }
    if (travelled && stands.length === 0) {
      seen.over.push(now);
      seen.left.push([...sounding]);
      travelled = false;
    }
  };
  /** True while the keg travels: its lane is live. */
  const rolling = (): boolean => f.state.hazards.some((h) => h.id === lane && h.phase === 'live' && h.attack === NAME);
  /** True while the lane of a roll tells and has not gone live. */
  const telling = (): boolean => f.state.hazards.some((h) => h.id === lane && h.phase === 'tell' && h.attack === NAME);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const until = (holds: () => boolean, what: string, after?: () => void): void => {
    for (let i = 0; i < limit; i++) {
      if (holds()) return;
      step(after);
    }
    throw new Error(`never reached: ${what}`);
  };
  return { f, body, seen, step, until, rolling, telling };
}

/** The 'end' a keyed body owes at each tick a roll was over: once, under the lane's class, with no hazard. */
const owed = (body: Enemy, seen: Seen): Said[] => {
  expect([...seen.classes]).toHaveLength([NAME].length);
  return seen.over.map((t) => ({ tick: t, hazard: -1, id: body.id, body: body.body, cls: [...seen.classes][0]! }));
};

describe('the Fuse Roll\'s end, as the data keys it', () => {
  it('the data ends a loop at the Fuse Roll\'s end for some Bombardiers, each a body of a fight, and for some it keys none', () => {
    const tail = SOUND_KEY_JOIN + NAME + SOUND_KEY_JOIN + END;
    const lines = Object.values(soundEnds.ends).flat().filter((l) => l.trigger === TRIGGER && l.key.endsWith(tail));
    expect(lines.length).toBeGreaterThan(0);
    const bodies = new Set(FIGHTS.map((w) => w.body));
    // Every keyed line is a Bombardier's of a fight of the data: each has its ride below.
    for (const l of lines) expect([...bodies]).toContain(l.key.slice(0, -tail.length));
    expect(FIGHTS.filter((w) => keyed(w.body)).length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => !keyed(w.body)).length).toBeGreaterThan(0);
    // A loop the roll ends is one the roll starts: the end has something to end.
    for (const w of FIGHTS) for (const cue of endsOf(w.body)) expect(startsOf(w.body)).toContain(cue);
  });

  describe.each(FIGHTS.filter((w) => keyed(w.body)))('a body with a keyed line', (w) => {
    it(`${titleOf(w)}: one 'end' a roll, on the tick the last thing of the roll is over, and no loop of it sounds after`, () => {
      const r = watch(w);
      r.until(() => r.seen.over.length >= ROLLS, 'the rolls');
      expect(r.seen.over).toHaveLength(ROLLS);
      expect(r.seen.ends).toEqual(owed(r.body, r.seen));
      expect(r.seen.left).toEqual(r.seen.over.map(() => []));
    });
  });

  describe.each(FIGHTS.filter((w) => !keyed(w.body)))('a body with no keyed line', (w) => {
    it(`${titleOf(w)}: says no 'end'`, () => {
      const r = watch(w);
      r.until(() => r.seen.over.length >= ROLLS, 'the rolls');
      expect(r.seen.over).toHaveLength(ROLLS);
      expect(r.seen.ends).toEqual([]);
    });
  });
});

describe('a Fuse Roll that is cut', () => {
  const first = (): Where => FIGHTS.find((w) => keyed(w.body))!;
  /** The seconds of a Rise again's rest, by the data. */
  const restS = (f: BossFixture): number => f.data.number('revive_boss_rest_s');

  it('a Rise again while the keg travels: the \'end\' is said once, on that tick, and no loop of the roll sounds after', () => {
    const r = watch(first());
    r.until(r.rolling, 'the keg travels');
    r.step(() => {
      expect(r.rolling()).toBe(true);
      boss.rest!(r.f.state, r.f.ctx, restS(r.f));
    });
    expect(r.seen.over).toEqual([r.f.state.clock.tick]);
    // Nothing more of the roll is said in the rest.
    for (let i = r.f.ctx.ticks(restS(r.f)); i > 0; i--) r.step();
    expect(r.seen.ends).toEqual(owed(r.body, r.seen));
    expect(r.seen.ends).toHaveLength([NAME].length);
    expect(r.seen.left).toEqual([[]]);
  });

  it('a Rise again in the roll\'s tell: the keg never travelled and no \'end\' is said', () => {
    const r = watch(first());
    r.until(r.telling, 'the roll tells');
    r.step(() => {
      expect(r.telling()).toBe(true);
      boss.rest!(r.f.state, r.f.ctx, restS(r.f));
    });
    for (let i = r.f.ctx.ticks(restS(r.f)); i > 0; i--) r.step();
    expect(r.seen.over).toEqual([]);
    expect(r.seen.ends).toEqual([]);
  });

  it('the body dies while the keg travels: the \'end\' is said once, on that tick, before the kill is said', () => {
    const r = watch(first());
    r.until(r.rolling, 'the keg travels');
    const before = r.f.ctx.events.length;
    expect(hit(r.f, r.body.hp + r.body.maxHp).killed).toBe(true);
    const after = r.f.ctx.events.slice(before);
    const said = after.filter((e) => e.type === 'attackBeat' && e.attack === NAME && e.beat === END);
    expect(said).toHaveLength([NAME].length);
    expect(said[0]).toMatchObject({ id: r.body.id, body: r.body.body, hazard: -1 });
    const killed = after.findIndex((e) => e.type === 'bossKilled');
    expect(killed).toBeGreaterThan(after.indexOf(said[0]!));
  });

  /** The role with a signature of the test's own that staggers it when armed, on the first keyed fight's ground. */
  function staggered(): { f: RoleFixture<BombardierKit>; arm: () => void } {
    const w = first();
    let armed = false;
    const seams: BombardierSeams = {
      staggers: () => {
        if (!armed) return null;
        armed = false;
        return { openS: restOf(f) };
      },
    };
    const f: RoleFixture<BombardierKit> = roleFixture((frame) => bombardier(frame, [{ land: w.land, role: 'Bombardier', name: 'a test', key: 'test', seams }]), 'Bombardier', w.strong, w.land);
    expect(f.body.body).toBe(w.body);
    // No ride and no stun of the kit's: it stands where the fixture laid it (the ride is the role's own test's).
    Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
    return { f, arm: () => { armed = true; } };
  }
  const restOf = (f: RoleFixture<BombardierKit>): number => f.data.number('revive_boss_rest_s');
  const endsSaid = (f: RoleFixture<BombardierKit>): SimEvent[] => f.ctx.events.filter((e) => e.type === 'attackBeat' && e.attack === NAME && e.beat === END);
  const rideUntil = (f: RoleFixture<BombardierKit>, holds: () => boolean, what: string): void => {
    for (let i = f.ctx.ticks(f.data.number('level_length_s')); i > 0; i--) {
      if (holds()) return;
      roleTick(f);
    }
    throw new Error(`never reached: ${what}`);
  };

  it('a stagger while the keg travels clears the burst and lets the keg roll out: the \'end\' is said once, on the tick its travel ends', () => {
    const { f, arm } = staggered();
    const bag = () => bombardierOwn(f.fight);
    rideUntil(f, () => bag().roll.id >= 0 && f.state.clock.tick >= bag().roll.liveAt, 'the keg travels');
    const endAt = bag().roll.endAt;
    expect(f.state.clock.tick).toBeLessThan(endAt);
    expect(bag().blasts.some((b) => b.attack === 'roll')).toBe(true);
    arm();
    roleTick(f);
    // "its marks not yet live are cleared; marks already striking finish" (ENEMIES-bosses.md l.161).
    expect(bag().blasts.some((b) => b.attack === 'roll')).toBe(false);
    expect(bag().roll.id).toBeGreaterThanOrEqual(0);
    expect(endsSaid(f)).toEqual([]);
    rideUntil(f, () => f.state.clock.tick >= endAt, 'the travel\'s end');
    expect(f.state.clock.tick).toBe(endAt);
    expect(endsSaid(f)).toHaveLength([NAME].length);
    expect(endsSaid(f)[0]).toMatchObject({ id: f.body.id, body: f.body.body, hazard: -1 });
    // Nothing more is said of it in the stand.
    for (let i = f.ctx.ticks(restOf(f)); i > 0; i--) roleTick(f);
    expect(endsSaid(f)).toHaveLength([NAME].length);
  });

  it('a stagger in the roll\'s tell clears the keg before it rolls: no \'end\' is said', () => {
    const { f, arm } = staggered();
    const bag = () => bombardierOwn(f.fight);
    rideUntil(f, () => bag().roll.id >= 0, 'the roll tells');
    expect(f.state.clock.tick).toBeLessThan(bag().roll.liveAt);
    arm();
    roleTick(f);
    expect(bag().roll.id).toBeLessThan(0);
    for (let i = f.ctx.ticks(restOf(f)); i > 0; i--) roleTick(f);
    expect(endsSaid(f)).toEqual([]);
  });
});
