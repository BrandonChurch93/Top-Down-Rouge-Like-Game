// THE CUE B347 ON THE REAL LOOP, WITH THE ENEMIES' OWN RULE (game-plan/sound/cues.tsv: "Giant Gloam Hound
// (LA7): glamour_thread_fade", "land rule Fae Glamour (a giant has no signature): the copy pops, is used or
// ends, and its threads fade"; ENEMIES-behaviours.md l.598).
//
// tests/sim/boss/giant-copy-fades.test.ts holds the boss's half against a copy of the test's own hand, on a
// fixture with stub enemies. This one holds the two halves together, the way of giant-step-key-real.test.ts:
// every real module, and the data's first fight of the rule's giant (the enemies' own name of it,
// src/sim/enemies/glamour.ts) played from one tick before its mark, for the bed's rider who keeps away
// (tests/sim/integration/bed.ts, AwayRider 'far'). What the copy is and whether it stands is read by the
// enemies' own reader (`copyOf`), not by the boss's.
//
// HELD, with no count typed:
// - the rule shows a copy for the body in the played time and ends it (else the test holds nothing, and
//   says so);
// - on every tick a copy that stood at the tick before stands no more, and on no other, one `bossBeat` of
//   the cue's moment is sent, for the fight's body by its id and name.
// TOLD: how many of the ends were a pop (the enemies' own word of it, the attackBeat 'strike' of the rule).
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { GLAMOUR_GIANTS, GLAMOUR_RULE, copyOf } from '../../../src/sim/enemies/glamour';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { AwayRider } from '../integration/bed';

/**
 * The test's own choices, no numbers of the game: the seconds of the fight that are played, the seed, and
 * the time limit in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's
 * own; the real loop).
 */
const FIGHT_S = 90;
const SEED = 1;
const PLAY_MS = 600_000;

/** The cue, by its id of the plan's sound list, and the data's line of it: the body and the moment. */
const CUE = 'B347';
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];
/** The first of the rule's giants, by the enemies' own list. */
const GIANT = GLAMOUR_GIANTS[0]!;

const data = buildData();

/** The data's first fight of a giant by its shown name (land-rule-real.test.ts). */
function fightOf(name: string): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((f) => (f.cardName ?? f.who) === name);
      if (fight >= 0) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`the data holds no fight of ${name}`);
}

interface Said { tick: number; id: number; body: DataId }

/** The data's first fight of the rule's giant, FIGHT_S of it on the real loop, the bed's rider keeping away. */
function play(): { bodies: DataId[]; shown: number; ends: Said[]; moments: Said[]; pops: number } {
  const row = fightOf(GIANT);
  const modules = buildModules();
  const ends: Said[] = [];
  const moments: Said[] = [];
  const bodies: DataId[] = [];
  let shown = 0;
  let pops = 0;
  const level = data.level(row.id);
  const sim = createSim({ ...firstRideStart(data), level: row.id, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
  state.clock.wave = sim.ctx.ticks(level.fights[row.fight]!.atS) - 1;
  const bodyOf = (): Enemy | undefined => {
    const f = state.boss;
    return f !== null && f.stage === 'fight' ? state.enemies.find((e) => e.id === f.enemyId && !e.gone) : undefined;
  };
  const rider = new AwayRider(SEED, 'far');
  const cap = sim.ctx.ticks(FIGHT_S);
  /** The fight's body once it is seen, and the id of its copy that stood after the last step. */
  let who: { id: number; body: DataId } | null = null;
  let stood: number | null = null;
  let fought = 0;
  for (let i = 0; i < 2 * cap + sim.ctx.ticks(level.fights[row.fight]!.atS) && fought < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    const body = bodyOf();
    if (body && who === null) who = { id: body.id, body: body.body };
    for (const e of events) {
      if (e.type === 'bossBeat' && e.moment === MOMENT) moments.push({ tick: state.clock.tick, id: e.id, body: e.body });
      if (e.type === 'attackBeat' && e.attack === GLAMOUR_RULE && e.beat === 'strike' && who !== null && e.id === who.id) pops += 1;
    }
    // The copy as the enemies read it: it stands, or the body has none (the body gone: none).
    const now = body ? copyOf(state, body)?.id ?? null : null;
    if (stood !== null && now !== stood && who !== null) ends.push({ tick: state.clock.tick, id: who.id, body: who.body });
    if (now !== null && now !== stood) shown += 1;
    stood = now;
    if (!body) continue;
    if (!bodies.includes(body.body)) bodies.push(body.body);
    fought += 1;
  }
  return { bodies, shown, ends, moments, pops };
}

describe('the cue B347 on the real loop: the threads of the copy the land\'s own rule laid for its giant fade', () => {
  it(`in the data's first fight of ${GIANT}, for a rider who keeps away: every copy of the giant that ends says the moment once, on the tick it ends, and nothing else says it`, () => {
    const t = play();
    expect(t.bodies, `the fight of ${GIANT} is the cue's body's, and no other's`).toEqual([BODY]);
    expect(t.shown, 'the rule showed a copy for the giant in the played time').toBeGreaterThan(0);
    expect(t.ends.length, 'a copy of the giant ended in the played time').toBeGreaterThan(0);
    expect(t.moments).toEqual(t.ends);
    console.log(`B347 on the real loop: ${t.shown} copies shown for ${BODY} in ${FIGHT_S} s, ${t.ends.length} ended (${t.pops} of them a pop), ${t.moments.length} moments`);
  }, PLAY_MS);
});
