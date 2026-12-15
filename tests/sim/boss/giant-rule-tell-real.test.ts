// THE CUE B114 ON THE REAL LOOP, WITH THE ENEMIES' OWN RULE (game-plan/sound/cues.tsv: "tell of a Briar Snag
// (0.60 s): after a completed Giant Hook, a root patch uncurls on the floor at the tip of the fan"; the
// lead's word of Dec 12, 2026, 6:45 PM MT: "B114: the boss builder (J)").
//
// tests/sim/boss/giant-rule-tell.test.ts holds the boss's half against a door of the test's own, on a
// fixture with stub enemies. This one holds the two halves together, the way of land-rule-real.test.ts:
// every real module, the enemies' own `landRuleEnded` wrapped to be read and answering as it answers, and
// the data's first fight of the rule's giant (the enemies' own name of it, src/sim/enemies/lands/la2.ts)
// played from one tick before its mark, for a rider who stands.
//
// HELD, with no count typed:
// - the door is the module's own: the call is there before the test wraps it;
// - the rule lays a mark for the body in the played time (else the test holds nothing, and says so);
// - every mark the rule lays for the body is first seen on a tick the door was told of an end, in its tell;
// - on that tick one `attackBeat` 'tell' is sent for it: the body's id and name, the rule's name, the mark's
//   id, its middle, the tick it goes live; and no such beat is sent for anything else, on any tick.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, levels, soundTriggers } from '../../../src/data/index';
import { SNAG_GIANT } from '../../../src/sim/enemies/lands/la2';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId, State } from '../../../src/sim/index';
import type { Ctx, DataId, Enemy, LandRuleEnd, SimEvent } from '../../../src/sim/contract/index';

/**
 * The test's own choices, no numbers of the game: the seconds of the fight that are played, the seed, and
 * the time limit in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's
 * own; the real loop).
 */
const FIGHT_S = 90;
const SEED = 1;
const PLAY_MS = 600_000;

/** The cue, by its id of the plan's sound list, and the data's line of it: the body, the rule's name, the beat. */
const CUE = 'B114';
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, RULE, BEAT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string, string];

const data = buildData();

type Ended = (s: State, c: Ctx, b: Enemy, end: LandRuleEnd) => void;
type Tell = Extract<SimEvent, { type: 'attackBeat' }>;

interface Mark { id: number; tick: number; phase: string; told: boolean; x: number; y: number; liveAt: number }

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

/** The data's first fight of the rule's giant, FIGHT_S of it on the real loop, the rider standing where he is. */
function play(): { own: boolean; bodies: DataId[]; body: number; marks: Mark[]; tells: { tick: number; e: Tell }[] } {
  const row = fightOf(SNAG_GIANT);
  const modules = buildModules();
  const mod = modules.enemies as unknown as { landRuleEnded?: Ended };
  const was = mod.landRuleEnded;
  const own = typeof was === 'function';
  const marks: Mark[] = [];
  const tells: { tick: number; e: Tell }[] = [];
  const bodies: DataId[] = [];
  let bodyId = -1;
  let told = false;
  try {
    if (own) Object.assign(mod, { landRuleEnded(s: State, c: Ctx, b: Enemy, end: LandRuleEnd): void { told = true; was!(s, c, b, end); } });
    const level = data.level(row.id);
    const sim = createSim({ ...firstRideStart(data), level: row.id, firstRun: false }, SEED, 'computer', modules);
    const state = sim.state;
    state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
    state.clock.wave = sim.ctx.ticks(level.fights[row.fight]!.atS) - 1;
    const bodyOf = (): Enemy | undefined => {
      const f = state.boss;
      return f !== null && f.stage === 'fight' ? state.enemies.find((e) => e.id === f.enemyId && !e.gone) : undefined;
    };
    const stand: InputBody[] = [{ type: 'steer', x: 0, y: 0 }];
    const cap = sim.ctx.ticks(FIGHT_S);
    const seen = new Set<number>();
    let fought = 0;
    for (let i = 0; i < 2 * cap + sim.ctx.ticks(level.fights[row.fight]!.atS) && fought < cap; i += 1) {
      state.rider.hp = state.rider.maxHp;
      told = false;
      const events = sim.step(stand).events;
      for (const e of events) if (e.type === 'attackBeat' && e.attack === RULE) tells.push({ tick: state.clock.tick, e });
      const body = bodyOf();
      if (!body) continue;
      if (!bodies.includes(body.body)) bodies.push(body.body);
      bodyId = body.id;
      fought += 1;
      for (const h of state.hazards) {
        if (seen.has(h.id)) continue;
        seen.add(h.id);
        if (h.owner !== 'enemies' || h.ownerId !== body.id || h.attack !== RULE || h.shape.kind !== 'circle') continue;
        marks.push({ id: h.id, tick: state.clock.tick, phase: h.phase, told, x: h.shape.x, y: h.shape.y, liveAt: h.liveAt });
      }
    }
  } finally {
    if (was === undefined) delete mod.landRuleEnded;
    else Object.assign(mod, { landRuleEnded: was });
  }
  return { own, bodies, body: bodyId, marks, tells };
}

describe('the cue B114 on the real loop: the tell of the mark the land\'s own rule lays for its giant', () => {
  it(`in the data's first fight of ${SNAG_GIANT}, for a rider who stands: every mark of ${RULE} laid for the giant is told once, on the tick it is laid, and nothing else is`, () => {
    expect(BEAT).toBe('tell');
    const t = play();
    expect(t.own, 'the enemies\' module holds the door').toBe(true);
    expect(t.bodies, `the fight of ${SNAG_GIANT} is the cue's body's, and no other's`).toEqual([BODY]);
    expect(t.marks.length, 'the rule laid a mark for the giant in the played time').toBeGreaterThan(0);
    for (const m of t.marks) {
      expect(m.told, `the mark ${m.id} is laid on a tick the door was told of an end`).toBe(true);
      expect(m.phase, `the mark ${m.id} is first seen in its tell`).toBe('tell');
    }
    expect(t.tells.map((x) => ({
      tick: x.tick, id: x.e.id, body: x.e.body, hazard: x.e.hazard, beat: x.e.beat, pos: x.e.pos, liveAt: x.e.liveAt,
    }))).toEqual(t.marks.map((m) => ({
      tick: m.tick, id: t.body, body: BODY, hazard: m.id, beat: BEAT, pos: { x: m.x, y: m.y }, liveAt: m.liveAt,
    })));
    console.log(`B114 on the real loop: ${t.marks.length} marks of ${RULE} laid for ${BODY} in ${FIGHT_S} s, ${t.tells.length} tells`);
  }, PLAY_MS);
});
