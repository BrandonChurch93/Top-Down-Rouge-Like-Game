// THE CUE B247 ON THE REAL LOOP (game-plan/sound/cues.tsv, a should: "Giant Glacial Ram (LA5): iron fetlock
// clank", "every step of the trot (a step sound); softer in rest pose 2"; boss-cards/LA5-frostpeak-pass.md
// l.201, l.204, l.210).
//
// tests/sim/boss/giant-trot-clank.test.ts holds the sender on the boss's fixture, with stub enemies and a
// rider put by hand. This one holds it with every real module, the way of giant-copy-fades-real.test.ts: the
// data's first fight of the cue's body, played from one tick before its mark for the bed's rider who keeps
// away (tests/sim/integration/bed.ts, AwayRider 'far'). Read off the state alone: the fight's pose, the
// body's place and its act.
//
// HELD, with no number of the game typed (the pose rate is read off the plan's own cell, the gait off the kit):
// - the fight is the cue's body's and no other's, and the giant steps in the played time (else the test
//   holds nothing, and says so);
// - every moment is sent for that body, one a tick at most, on a tick that began and ended in a pose the
//   giant walks in ('approach', 'rest');
// - a STEP is a moment of a tick the body moved in: two steps with nothing but walked ticks between them
//   are a pose or two poses apart, and every unbroken walk holds two steps for each whole loop it is long;
// - a CLINK is a moment of a tick the body stood in: in a rest, at or past its half, once a rest.
// TOLD: how many steps and how many clinks.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, catalogue, levels, regularMovePoseRatePerS, soundTriggers } from '../../../src/data/index';
import type { MoveGait } from '../../../src/data/index';
import { giantOf, kitOf } from '../../../src/sim/boss/kit';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { AwayRider } from '../integration/bed';

/**
 * The test's own choices, no numbers of the game: the seconds of the fight that are played, the seed, a tick
 * of slack for a time that is no whole count of ticks, and the time limit in milliseconds (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: a named number of the test's own; the real loop).
 */
const FIGHT_S = 90;
const SEED = 1;
const SLACK = 1;
const PLAY_MS = 600_000;

/** The cue, by its id of the plan's sound list, and the data's line of it: the body and the moment. */
const CUE = 'B247';
const LINE = (soundTriggers.cues as Record<string, readonly { key: string; trigger: string }[]>)[CUE]![0]!;
const [BODY, MOMENT] = LINE.key.split(SOUND_KEY_JOIN) as [DataId, string];

/** The keys of the trot's loop and the ones the hooves strike on, and the poses of the rest: the giants' painter's word (giant-trot-clank.test.ts). */
const LOOP_KEYS = ['move-1', 'move-2', 'move-3'];
const STRIKE_KEYS = ['move-1', 'move-3'];
const REST_POSE_2_FROM = 1 / ['rest-1', 'rest-2'].length;
/** The poses the frame walks a giant in. */
const WALKS = ['approach', 'rest'];

const data = buildData();

/** The name the plan shows for the cue's body: its row of the catalogue. */
function shownName(): string {
  for (const group of Object.values(catalogue)) {
    const name = (group.items as Record<string, Record<string, { raw: string } | undefined> | undefined>)[BODY]?.['Shown name']?.raw;
    if (name !== undefined) return name;
  }
  throw new Error(`the catalogue holds no body ${BODY}`);
}

/** The data's first fight of a giant by its shown name (land-rule-real.test.ts), with its land and the ticks of a pose of its trot. */
function fightOf(name: string): { id: LevelId; fight: number; pose: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((f) => (f.cardName ?? f.who) === name);
      if (fight < 0) continue;
      const kind = giantOf(lv.fights[fight]!);
      if (kind === null) throw new Error(`the fight of ${name} is no giant's`);
      const gait = kitOf(data, land.number).giantGait[kind];
      return { id: `LA${land.number}.${lv.level}` as LevelId, fight, pose: data.stepHz / regularMovePoseRatePerS((gait.charAt(0).toUpperCase() + gait.slice(1)) as MoveGait) };
    }
  }
  throw new Error(`the data holds no fight of ${name}`);
}

/** What a fought tick did: whether it began and ended in a pose the giant walks in, whether the body moved, how many moments were sent, and the rest's share run. */
interface Did { tick: number; walks: boolean; pose: string; moved: boolean; said: number; share: number }

/** The data's first fight of the cue's body, FIGHT_S of it on the real loop, the bed's rider keeping away. */
function play(): { bodies: DataId[]; did: Did[]; strays: number; pose: number } {
  const row = fightOf(shownName());
  const modules = buildModules();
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
  const bodies: DataId[] = [];
  const did: Did[] = [];
  /** The moments sent on a tick with no body of the fight standing before and after it, or for another body. */
  let strays = 0;
  for (let i = 0; i < 2 * cap + sim.ctx.ticks(level.fights[row.fight]!.atS) && did.length < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = bodyOf();
    const was = before ? { id: before.id, x: before.pos.x, y: before.pos.y, pose: state.boss?.pose ?? '' } : null;
    const events = sim.step(rider.inputs(state)).events;
    const body = bodyOf();
    const said = events.filter((e) => e.type === 'bossBeat' && e.moment === MOMENT);
    if (!body || was === null || was.id !== body.id) {
      strays += said.length;
      continue;
    }
    strays += said.filter((e) => e.type === 'bossBeat' && (e.id !== body.id || e.body !== body.body)).length;
    if (!bodies.includes(body.body)) bodies.push(body.body);
    const pose = state.boss?.pose ?? '';
    const act = body.act;
    did.push({
      tick: state.clock.tick, pose, walks: WALKS.includes(pose) && WALKS.includes(was.pose),
      moved: body.pos.x !== was.x || body.pos.y !== was.y, said: said.length,
      share: act && act.until > act.since ? (state.clock.tick - act.since) / (act.until - act.since) : 0,
    });
  }
  return { bodies, did, strays, pose: row.pose };
}

describe('the cue B247 on the real loop: the iron cuffs of the giant clank on the steps of its trot', () => {
  it(`in the data's first fight of ${shownName()}, for a rider who keeps away: the steps fall a pose and two poses apart while it walks, a clink falls once a rest in which it stands, and nothing else says the moment`, () => {
    const t = play();
    expect(t.bodies, `the fight is the cue's body's, and no other's`).toEqual([BODY]);
    expect(t.strays, 'no moment is sent for another body, or with no body of the fight on both sides of the tick').toBe(0);
    for (const d of t.did) {
      expect(d.said, `the moment is said twice on tick ${d.tick}`).toBeLessThanOrEqual(1);
      if (d.said > 0) expect(d.walks, `said on tick ${d.tick}, in the pose ${d.pose}`).toBe(true);
    }
    const steps = t.did.filter((d) => d.said > 0 && d.moved);
    const clinks = t.did.filter((d) => d.said > 0 && !d.moved);
    expect(steps.length, 'the giant steps in the played time').toBeGreaterThan(0);
    // The unbroken walks: runs of ticks that began and ended in a pose it walks in, and in which it moved.
    const walks: Did[][] = [];
    let run: Did[] = [];
    for (const d of t.did) {
      if (d.walks && d.moved) run.push(d);
      else if (run.length > 0) { walks.push(run); run = []; }
    }
    if (run.length > 0) walks.push(run);
    const short = t.pose * (LOOP_KEYS.length - LOOP_KEYS.indexOf(STRIKE_KEYS[1]!));
    const long = t.pose * LOOP_KEYS.indexOf(STRIKE_KEYS[1]!);
    const loop = Math.ceil(t.pose * LOOP_KEYS.length);
    for (const w of walks) {
      const at = w.filter((d) => d.said > 0).map((d) => d.tick);
      expect(at.length, `the walk from tick ${w[0]!.tick}, ${w.length} ticks long, holds its steps`).toBeGreaterThanOrEqual(Math.floor(w.length / loop) * STRIKE_KEYS.length);
      at.slice(1).forEach((tick, i) => {
        const gap = tick - at[i]!;
        expect(Math.min(Math.abs(gap - short), Math.abs(gap - long)), `the steps of ticks ${at[i]!} and ${tick} are ${short} or ${long} ticks apart`).toBeLessThanOrEqual(SLACK);
      });
    }
    // A clink: in a rest, at or past the half; once between two ticks that are not the rest's.
    let clinked = false;
    for (const d of t.did) {
      if (d.pose !== 'rest') clinked = false;
      if (d.said === 0 || d.moved) continue;
      expect(d.pose, `the clink of tick ${d.tick}`).toBe('rest');
      expect(d.share, `the clink of tick ${d.tick} is at or past the half of its rest`).toBeGreaterThanOrEqual(REST_POSE_2_FROM);
      expect(clinked, `a second clink in the rest, tick ${d.tick}`).toBe(false);
      clinked = true;
    }
    console.log(`B247 on the real loop: ${t.did.length} ticks of ${BODY} in ${FIGHT_S} s, ${walks.length} walks, ${steps.length} steps, ${clinks.length} clinks`);
  }, PLAY_MS);
});
