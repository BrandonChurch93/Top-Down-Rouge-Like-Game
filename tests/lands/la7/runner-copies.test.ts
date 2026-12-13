// The Hob Horse-Thief's hounds' copies cannot be pinned, on the real loop (the last word of the "Never" of Pin
// the Shadow, game-plan/boss-cards/LA7-gloaming-glade.md l.196: "The Horse-Thief's own shadow is never a Fae
// Glamour copy, and its hounds' copies cannot be pinned"; l.193: "the body with the shadow is real, and this
// shadow belongs to the boss itself, not to any copy"; l.194: "if the knight's footprint covers the centre of
// the shadow's head while the shadow is stretched, the shadow is pinned ... It is open").
//
// The land's file's own test left it as a todo until this one (tests/sim/boss/runner-la7.test.ts, "its hounds' copies
// cannot be pinned (l.196): a Fae Glamour copy is the hounds' land rule; only the Horse-Thief's own body
// carries this shadow"): its made fight holds no hound and no copy. On the real loop both stand: at
// `runner.helpers_at_s` he lets loose his hounds (l.199), each forms its copy (src/sim/enemies/glamour.ts,
// GLAMOUR_FIGHT_HOUNDS), and a copy stands while his shadow is stretched.
//
// THE RIDE is ./runner-loop.test.ts's (./elite-ride.ts's hand: the real loop with every real module, the
// wave's clock put before the fight, the knight's health filled, the Horse-Thief's too), the knight kept at
// its tail, off the shadow's head. THE TEST'S OWN HAND, twice, on the first tick a hound's copy stands beside
// the stretched shadow, off its head:
//   (1) the knight is PUT on the middle of the copy and stands there. What the plan says of a copy a knight
//       touches is the land rule's (ENEMIES-behaviours.md l.594, "a rider or weapon touch pops it"): the
//       copy pops. Nothing is pinned by it and nothing is open; the shadow stays stretched.
//   (2) then, in the same stretch, the knight is PUT on the middle of the head of the Horse-Thief's own
//       shadow and kept on it as the horse runs: it is pinned and the fight is open. So the stretch of (1)
//       was one a knight could pin, and it is the boss's own body that carries the shadow.
// PICK (l.196 says the copies "cannot be pinned" and names no way a knight would try): the one way l.194
// names, his footprint over a middle: here the middle of the copy. To undo: another place of the copy in (1).
// PICK (the knight is put, not ridden: his weapons pop a copy before he reaches it in every ride measured,
// LAND-7 33; the keeper's row O2381): a stage of the test. To undo: a ride of a knight who reaches a copy,
// when the bed holds such a rider.
// WHAT THIS DOES NOT HOLD (MEASURED, LAND-7 33): a line of the land's file that would pin under a knight over
// a STANDING copy is not caught here, for no copy stands under his footprint when a pin is asked: its pop
// comes first on the tick. The test holds what the loop does to a knight on a copy, by the plan's two rules.
//
// HELD on the Runner's plain fight of the land, each of the bed's seeds. NOT HELD: the stronger form (on one
// seed of the two no copy stood beside a stretched shadow at the knight's tail: MEASURED, LAND-7 33).
//
// No number of the game is typed here: each length is the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { shadowOwn } from '../../../src/sim/boss/runner-la7';
import { levelId } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Hazard, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { COPY, GLAMOUR_FIGHT_HOUNDS, GLAMOUR_RULE } from '../../../src/sim/enemies/glamour';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo, steer } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: how near a place is near enough (./runner-loop.test.ts's). */
const SLACK_L = HURT / 4;

const SHADOW_L = data.number('horsethief.shadow_length_L');
const HEAD_L = data.number('horsethief.shadow_head_L');
/** The knight's footprint (src/sim/boss/runner-la7.ts, its PICK at l.194: his body's circle). */
const BODY_L = data.number('rider_body_radius_L');

/** The land's first level whose list of fights holds the Runner in its plain form, and that fight's place in it. */
function where(): { level: LevelId; fight: number; atS: number } | undefined {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => {
      const r = f.row as { role?: string; strongerForm?: boolean; giantOf?: readonly string[]; lord?: boolean };
      return r.giantOf === undefined && r.lord !== true && r.role === 'Runner' && r.strongerForm !== true;
    });
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS };
  }
  return undefined;
}

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: Number.NaN, y: Number.NaN });
/** The middle of the head of the stretched shadow, straight behind the way the horse heads (./runner-loop.test.ts's). */
function headOf(fight: BossFight, body: Enemy): Vec {
  const back = runnerOwn(fight).head + Math.PI;
  const long = SHADOW_L - HEAD_L / 2;
  return { x: body.pos.x + Math.cos(back) * long, y: body.pos.y + Math.sin(back) * long };
}

interface Tick {
  tick: number;
  /** Whether the copy still stood, the shadow was stretched and pinned, and the fight open, after the tick. */
  copy: boolean;
  stretched: boolean;
  pinned: boolean;
  open: boolean;
  /** How far the knight stood from the middle of the shadow's head after the tick, in L. */
  fromHead: number;
  /** Whether the pop of a copy was said on the tick (the rule's word for the sound, glamour.ts `pop`). */
  popped: boolean;
}
interface Ride {
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  /** The tick before which the knight was first put on the copy; -1: no copy stood beside a stretched shadow. */
  met: number;
  /** How far the copy's middle lay from the middle of the shadow's head when he was put on it, in L. */
  apart: number;
  /** Whether the copy's carrier was a helper of the fight, a Gloam Hound by the land's file. */
  hound: boolean;
  /** The ticks he stood on the copy, and the ticks he stood on the shadow's head after them. */
  onCopy: Tick[];
  onHead: Tick[];
}

function ride(seed: number): Ride {
  const at = where();
  if (at === undefined) throw new Error('the data names no plain fight of the Runner in the land');
  const { sim, bed, cap } = begin({ level: at.level, atS: at.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { seed, level: at.level, steps: 0, fought: -1, met: -1, apart: -1, hound: false, onCopy: [], onHead: [] };
  let id = -1;
  let copy = -1;
  let stage: 'tail' | 'copy' | 'head' | 'over' = 'tail';
  const bodyOf = (): Enemy | undefined => state.enemies.find((e) => e.id === id && !e.gone);
  const put = (to: Vec): InputBody[] => {
    state.rider.pos.x = to.x;
    state.rider.pos.y = to.y;
    return steer(0, 0);
  };
  while (state.run.end === null && out.steps < cap && stage !== 'over') {
    hands(state, id);
    const was = id < 0 ? undefined : bodyOf();
    let inputs: InputBody[] = bed.inputs(state);
    const fightWas = state.boss;
    if (was !== undefined && fightWas !== null && state.run.overlay === null) {
      const knight = state.rider.pos;
      const d = far(was.pos, knight);
      // On his own side of the Horse-Thief, at its tail: off the shadow's head.
      inputs = rideTo(state, { x: was.pos.x + (d > 0 ? (knight.x - was.pos.x) / d : 1) * SHADOW_L, y: was.pos.y + (d > 0 ? (knight.y - was.pos.y) / d : 0) * SHADOW_L }, SLACK_L);
      const shadow = shadowOwn(fightWas);
      if (stage === 'tail' && shadow.stretch !== null && !shadow.pinned) {
        const head = headOf(fightWas, was);
        // A copy off the shadow's head by more than the knight's footprint and its own: on it, he is not on the head.
        const stands = state.hazards.find((h) => h.own['hand'] === COPY && h.phase !== 'spent' && h.shape.kind === 'circle' && far(middle(h), head) > BODY_L + h.shape.r);
        if (stands !== undefined) {
          const carrier = state.enemies.find((e) => e.id === stands.ownerId);
          out.hound = carrier !== undefined && carrier.form === 'helper' && fightWas.card === GLAMOUR_FIGHT_HOUNDS.fight;
          out.met = state.clock.tick;
          out.apart = far(middle(stands), head);
          copy = stands.id;
          stage = 'copy';
        }
      }
      const standing = state.hazards.find((h) => h.id === copy && h.phase !== 'spent');
      if (stage === 'copy' && standing !== undefined) inputs = put(middle(standing));
      if (stage === 'head') inputs = put(headOf(fightWas, was));
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === at.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    const body = id < 0 ? undefined : bodyOf();
    if (id >= 0 && (fight === null || body === undefined)) break;
    if (fight === null || body === undefined || (stage !== 'copy' && stage !== 'head')) continue;
    const shadow = shadowOwn(fight);
    const read: Tick = {
      tick,
      copy: state.hazards.some((h) => h.id === copy && h.phase !== 'spent'),
      stretched: shadow.stretch !== null,
      pinned: shadow.pinned,
      open: fight.open === true,
      fromHead: far(state.rider.pos, headOf(fight, body)),
      popped: events.some((e) => e.type === 'attackBeat' && e.attack === GLAMOUR_RULE && e.beat === 'strike'),
    };
    if (stage === 'copy') {
      out.onCopy.push(read);
      if (!read.copy) stage = read.stretched ? 'head' : 'over';
    } else {
      out.onHead.push(read);
      if (read.pinned || !read.stretched) stage = 'over';
    }
  }
  if (SAY) console.log(JSON.stringify({ seen: out }));
  return out;
}

const RIDES = new Map<number, Ride>();
const of = (seed: number): Ride => RIDES.get(seed)!;

describe('the Hob Horse-Thief\'s hounds\' copies cannot be pinned, on the real loop (boss-cards/LA7-gloaming-glade.md l.193, l.194, l.196)', () => {
  beforeAll(() => {
    for (const { seed } of SEEDS) RIDES.set(seed, ride(seed));
  });

  it.each(SEEDS)('$name: the ride comes to his fight, and a copy of a hound of his stands beside his stretched shadow, off its head', ({ seed }) => {
    const r = of(seed);
    expect(r.fought, 'the tick the fight\'s ring was locked').toBeGreaterThan(0);
    expect(r.met, 'the tick a copy stood beside the stretched shadow').toBeGreaterThan(r.fought);
    expect(r.hound, 'the copy\'s carrier is a helper of his fight').toBe(true);
    expect(r.apart, 'the copy\'s middle from the middle of the shadow\'s head, in L').toBeGreaterThan(BODY_L);
  });

  it.each(SEEDS)('$name, l.196: the knight on the middle of the copy pins nothing: the copy pops, the fight is not open, and the shadow stays stretched', ({ seed }) => {
    const r = of(seed);
    expect(r.onCopy.length, 'the ticks he stood on the copy').toBeGreaterThan(0);
    for (const t of r.onCopy) {
      const what = `tick ${t.tick}, the knight on the copy`;
      expect(t.fromHead, `${what}: he is off the shadow's head`).toBeGreaterThan(BODY_L);
      expect(t.stretched, `${what}: the shadow is stretched`).toBe(true);
      expect(t.pinned, `${what}: the shadow is pinned`).toBe(false);
      expect(t.open, `${what}: the fight is open`).toBe(false);
    }
    // "a rider or weapon touch pops it" (ENEMIES-behaviours.md l.594): on the first tick he stands on it.
    expect(r.onCopy.map((t) => t.copy), 'whether the copy stood after each tick he stood on it').toEqual([false]);
    expect(r.onCopy[0]!.popped, 'the pop of the copy is said on that tick').toBe(true);
  });

  it.each(SEEDS)('$name, l.193 and l.194: in the same stretch the knight on the middle of the head of the Horse-Thief\'s own shadow pins it, and the fight is open', ({ seed }) => {
    const r = of(seed);
    expect(r.onHead.length, 'the ticks he stood on the shadow\'s head').toBeGreaterThan(0);
    const last = r.onHead[r.onHead.length - 1]!;
    expect(last.stretched, `tick ${last.tick}: the shadow is stretched`).toBe(true);
    expect(last.pinned, `tick ${last.tick}: the shadow is pinned`).toBe(true);
    expect(last.open, `tick ${last.tick}: the fight is open`).toBe(true);
    // The first tick he stands on it: the tick after the copy popped, in the stretch the copy stood beside.
    expect(r.onHead[0]!.tick, 'the first tick on the head').toBe(r.onCopy[r.onCopy.length - 1]!.tick + 1);
  });
});
