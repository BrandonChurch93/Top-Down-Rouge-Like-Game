// THE CUE B611 ON THE REAL LOOP, WITH THE ENEMIES' OWN RULE (game-plan/sound/cues.tsv: "Giant Gloam Hound
// (LA7): land rule Fae Glamour: the first key of the 0.22 s step to the copy's place"; ENEMIES-behaviours.md
// l.596, P1).
//
// tests/sim/boss/giant-step-key.test.ts holds the boss's half against a door of the test's own, on a
// fixture with stub enemies. This one holds the two halves together, the way of land-rule-real.test.ts and
// giant-rule-tell-real.test.ts: every real module, the enemies' own `landRuleStart` wrapped to be read and
// answering as it answers, and the data's first fight of the rule's giant (the enemies' own name of it,
// src/sim/enemies/glamour.ts) played from one tick before its mark, for the bed's rider who keeps away
// (tests/sim/integration/bed.ts, AwayRider 'far': the rider of land-rule-real.test.ts, with whom the rule
// begins its steps; for a rider who stands it begins none in the played time, ridden Dec 12, 2026).
//
// HELD, with no count typed:
// - the door is the module's own: the call is there before the test wraps it;
// - the rule begins a step for the body in the played time (else the test holds nothing, and says so);
// - on every tick the rule answers 'step', and on no other, one `bossBeat` of the cue's moment is sent, for
//   the fight's body by its id and name;
// - the enemies' own word of the step (`enemyBeat` 'copyStep', their cue) is sent on the same ticks for the
//   same body: the two rows sound on one key.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { GLAMOUR_GIANTS } from '../../../src/sim/enemies/glamour';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State } from '../../../src/sim/index';
import type { Ctx, DataId, Enemy, LaidShape, LandRuleStart } from '../../../src/sim/contract/index';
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
const CUE = 'B611';
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];
/** The enemies' word of the copy's step (src/sim/contract/events.ts, ENEMY_BEATS). */
const COPY_STEP = 'copyStep';
/** The first of the rule's giants, by the enemies' own list. */
const GIANT = GLAMOUR_GIANTS[0]!;

const data = buildData();

type Start = (s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null) => LandRuleStart;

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
function play(): { own: boolean; bodies: DataId[]; steps: Said[]; moments: Said[]; copySteps: Said[] } {
  const row = fightOf(GIANT);
  const modules = buildModules();
  const mod = modules.enemies as unknown as { landRuleStart?: Start };
  const was = mod.landRuleStart;
  const own = typeof was === 'function';
  const steps: Said[] = [];
  const moments: Said[] = [];
  const copySteps: Said[] = [];
  const bodies: DataId[] = [];
  try {
    if (own) {
      Object.assign(mod, {
        landRuleStart(s: State, c: Ctx, b: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart {
          const word = was!(s, c, b, ready);
          if (word === 'step') steps.push({ tick: s.clock.tick, id: b.id, body: b.body });
          return word;
        },
      });
    }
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
    let fought = 0;
    for (let i = 0; i < 2 * cap + sim.ctx.ticks(level.fights[row.fight]!.atS) && fought < cap; i += 1) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      const body = bodyOf();
      for (const e of events) {
        if (e.type === 'bossBeat' && e.moment === MOMENT) moments.push({ tick: state.clock.tick, id: e.id, body: e.body });
        if (e.type === 'enemyBeat' && e.beat === COPY_STEP && body && e.id === body.id) copySteps.push({ tick: state.clock.tick, id: e.id, body: e.body });
      }
      if (!body) continue;
      if (!bodies.includes(body.body)) bodies.push(body.body);
      fought += 1;
    }
  } finally {
    if (was === undefined) delete mod.landRuleStart;
    else Object.assign(mod, { landRuleStart: was });
  }
  return { own, bodies, steps, moments, copySteps };
}

describe('the cue B611 on the real loop: the first key of the step the land\'s own rule begins for its giant', () => {
  it(`in the data's first fight of ${GIANT}, for a rider who keeps away: every step the rule begins for the giant says the moment once, on its first tick, beside the enemies' own word, and nothing else says it`, () => {
    const t = play();
    expect(t.own, 'the enemies\' module holds the door').toBe(true);
    expect(t.bodies, `the fight of ${GIANT} is the cue's body's, and no other's`).toEqual([BODY]);
    expect(t.steps.length, 'the rule began a step for the giant in the played time').toBeGreaterThan(0);
    for (const s of t.steps) expect(s.body, `the step of tick ${s.tick} is the giant's`).toBe(BODY);
    expect(t.moments).toEqual(t.steps);
    expect(t.copySteps).toEqual(t.steps);
    console.log(`B611 on the real loop: ${t.steps.length} steps of the rule begun for ${BODY} in ${FIGHT_S} s, ${t.moments.length} moments, ${t.copySteps.length} copy steps of the enemies'`);
  }, PLAY_MS);
});
