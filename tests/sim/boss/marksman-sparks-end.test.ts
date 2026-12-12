// THE LOOP OF THE ARBITER'S SPARK PATCHES ENDS WHEN ITS PATCHES END, AND NOT BEFORE (row O296).
//
// THE ROW (the keeper's O296, rev 303): "the ends of the loops B314, B358, B368 (`hazardEnded.owner`, key body
// and attack) stay silent"; left by floor reader 10's reading of Dec 11, 2026, 8:31 AM MT: "B368: begun
// src/sim/boss/marksman.ts l.1046; its end is a line of the data alone (hazardEnded.owner, the Arbiter's Fall
// Back); no test of tests/sim/boss or tests/sound names B368 (grep) / left: a test of B368's end".
//
// THE PLAN'S LINES:
//   game-plan/sound/cues.tsv, the Arbiter's spark_patch_fizz, a loop: "ground effect that stays (M3)".
//   game-plan/boss-cards/LA8-dawnreach-terrace.md l.80: "then the striped patch, drawn as scattered gold sparks".
//   src/sim/contract/events.ts, hazardEnded: "a lasting thing is gone".
//
// WHAT IS HELD, on the real loop of the boss (the whole boss module, the stub rider held within the Fall
// Back's reach so the trigger holds each loop), with no sound engine and no page:
//   1. THE DATA: the loop begins on a moment of the Arbiter's body and has ONE end keyed to a hazard's owner:
//      the same body, and an attack the role lays its patches under.
//   2. ONE FALL BACK: the moment is said on the tick the patches lie live; while a patch of that Fall Back
//      lies live no end of that owner and attack is said; when the last is gone the end is said, as no hit.
//   3. MANY FALL BACKS (the card: at most one a loop, so as many loops or more): on every tick the loop is on
//      (begun, and no end heard since) exactly while a live patch of the attack lies.
// NOT HELD HERE: the sound's engine (src/sound: that a voice stops); the loop's other ends (the body gone, the
// run ended); the picture; a rider the patches hurt (the stub rider is hit by nothing, so every end is no hit).
// No id of a cue and no number of the game is typed: the cue is found by the plan's words, its end by the data.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, SimEvent } from '../../../src/sim/contract/index';
import { SOUND_KEY_JOIN, kitCardNumber, levels, soundCues, soundEndLines, soundTriggers } from '../../../src/data/index';
import { fightOf } from './role-helpers';
import { bossBody, bossFixture, enter, momentOf, rideRound, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT; the roles' builder's word of Dec 11, 2026, 4:58 PM MT: "240,000 ms
 * where it rides the real loop"). No number of the game.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

type Ended = Extract<SimEvent, { type: 'hazardEnded' }>;

/** The plan's words of the loop (src/data/sound.json: the cue's name, then when it plays). */
const SPARKS = /spark_patch_fizz: ground effect that stays/;
/** How many Fall Backs test 3 rides through, each to its end: a count of the test, no number of the game. */
const FALLS = 3;

interface Found { f: BossFixture; moment: string; cue: string; who: string; attack: string }

/** The fight of the Marksman whose body the plan's words give the loop to, entered; with the loop's begin and its end by the data. */
function arbiter(): Found {
  for (const land of levels) {
    for (const strong of [false, true]) {
      let where: ReturnType<typeof fightOf>;
      try { where = fightOf('Marksman', strong, land.number); } catch { continue; }
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      let moment: string;
      try { moment = momentOf(f, SPARKS); } catch { continue; }
      const begun = `${body.body}${SOUND_KEY_JOIN}${moment}`;
      const cues = Object.entries(soundTriggers.cues).filter(([cue, lines]) => {
        const row = (soundCues as Record<string, Record<string, string | number | null>>)[cue];
        return row !== undefined && SPARKS.test(`${row['name']}: ${row['plays_when']}`) && lines.some((l) => l.trigger === 'bossBeat' && l.key === begun);
      });
      expect(cues, 'one cue of the plan is worded so and begun by this moment').toHaveLength(1);
      const cue = cues[0]![0];
      const ends = soundEndLines(cue).filter((l) => l.trigger === 'hazardEnded.owner');
      expect(ends, 'the loop has one end keyed to a hazard\'s owner').toHaveLength(1);
      const [who, attack] = ends[0]!.key.split(SOUND_KEY_JOIN);
      return { f, moment, cue, who: who!, attack: attack! };
    }
  }
  throw new Error(`no fight of a Marksman has a moment worded ${SPARKS}`);
}

/** One tick with the rider held beside the boss, inside the Fall Back's reach; gives what was said on it. */
function step(a: Found): SimEvent[] {
  const heard = a.f.ctx.events.length;
  rideRound(a.f, kitCardNumber('M3', 'When', 'within_L') / 2, 0);
  tick(a.f);
  return a.f.ctx.events.slice(heard);
}
const begins = (a: Found, said: readonly SimEvent[]) => said.filter((e) => e.type === 'bossBeat' && e.moment === a.moment && e.body === a.who);
const ends = (a: Found, said: readonly SimEvent[]) => said.filter((e): e is Ended => e.type === 'hazardEnded' && e.body === a.who && e.attack === a.attack);
/** The patches of the attack that lie live. */
const lying = (a: Found): Hazard[] => a.f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === a.attack && h.phase === 'live');
/** Ticks enough for many loops of a boss: a limit of the test, no number of the game. */
const limit = (a: Found) => a.f.ctx.ticks(a.f.data.number('level_length_s'));

describe('the loop of the Arbiter\'s spark patches (cues.tsv, spark_patch_fizz: "ground effect that stays (M3)") ends with its patches (row O296)', () => {
  it('1. the data: the loop begins on a moment of the Arbiter\'s body, and its one end by a hazard\'s owner names the same body and the attack its patches are laid under', () => {
    const a = arbiter();
    expect(a.who).toBe(bossBody(a.f).body);
    for (let i = 0; i < limit(a) && begins(a, step(a)).length === 0; i++);
    const live = lying(a);
    expect(live.length, 'patches of the end\'s attack lie live on the tick the loop begins').toBeGreaterThan(0);
    for (const h of live) expect(h.ownerId).toBe(bossBody(a.f).id);
  });

  it('2. one Fall Back: begun on the tick its patches lie live; no end of that owner and attack while one of them lies live; the end said, as no hit, when the last is gone', () => {
    const a = arbiter();
    let said: SimEvent[] = [];
    for (let i = 0; i < limit(a) && begins(a, said = step(a)).length === 0; i++);
    expect(begins(a, said)).toHaveLength(1);
    const mine = new Set(lying(a).map((h) => h.id));
    expect(mine.size).toBeGreaterThan(0);
    for (const h of lying(a)) expect(h.liveAt).toBe(a.f.state.clock.tick);
    const still = () => lying(a).filter((h) => mine.has(h.id)).length;
    const early: string[] = [];
    let closing: Ended[] = [];
    for (let i = 0; i < limit(a); i++) {
      const now = ends(a, step(a));
      if (still() > 0) {
        if (now.length > 0) early.push(`tick ${a.f.state.clock.tick}: ${now.length} ends said while ${still()} of ${mine.size} patches lie live`);
        continue;
      }
      closing = now;
      break;
    }
    expect(early, 'no end while a patch of this Fall Back lies live').toEqual([]);
    expect(still()).toBe(0);
    expect(closing.length, 'the end is said on the tick the last patch is found gone').toBeGreaterThan(0);
    for (const e of closing) expect(e).toMatchObject({ type: 'hazardEnded', attack: a.attack, hit: false, id: bossBody(a.f).id, body: a.who, tick: a.f.state.clock.tick });
  });

  it(`3. ${FALLS} Fall Backs, each ridden to its end: on every tick the loop is on (begun, no end heard since) exactly while a live patch of the attack lies`, () => {
    const a = arbiter();
    let on = false;
    let begun = 0;
    const cut: string[] = [];
    const over: string[] = [];
    for (let i = 0; i < limit(a) && (begun < FALLS || on); i++) {
      for (const e of step(a)) {
        if (begins(a, [e]).length > 0) { on = true; begun += 1; }
        else if (ends(a, [e]).length > 0) on = false;
      }
      const live = lying(a).length;
      if (live > 0 && !on) cut.push(`tick ${a.f.state.clock.tick}: ${live} patches lie live and the loop is ended`);
      if (live === 0 && on) over.push(`tick ${a.f.state.clock.tick}: no patch lies live and the loop is on`);
    }
    expect(begun, 'the Fall Backs ridden').toBe(FALLS);
    expect(on, 'the last of them is ended').toBe(false);
    expect(cut.slice(0, 3), `the loop is never ended over live patches (${cut.length} ticks)`).toEqual([]);
    expect(over.slice(0, 3), `the loop never runs on over no patch (${over.length} ticks)`).toEqual([]);
  });
});
