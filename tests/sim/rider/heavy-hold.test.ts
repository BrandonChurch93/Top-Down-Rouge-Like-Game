// The knight's own ride out of a Heavy whose body circle holds his place, on the real step (the lead's
// order of Dec 5, 2026, 8:16 AM MT: "does the KNIGHT HIMSELF ride out when a Heavy's body circle holds his
// place? ... a Heavy laid on the knight's place, and a second case in which he walks there through a
// crowd; the stick held in each of eight ways; asked: the knight is outside the Heavy's circle within a
// named count of steps, and his speed is never 0 while the stick is held").
//
// THE PLAN: game-plan/BALANCE-feel.md l.250 ("pushing directly against one slides the knight smoothly
// around its circular flank at `rider_heavy_block_mult` ..., never `0.0x` and never trapping the mount");
// game-plan/ENEMIES-behaviours.md l.26 ("heavies block the direct path ..., and always allow sliding around
// the body").
//
// THE SCENE: the real loop (src/sim/loop/) with every real module of the registry, the first level of the
// Sand Ridges' land, whose Heavy is the Sandstone Golem (the body of the case: with "Heavy weight pushes
// light weight", l.26, built into the crowd's walk it comes to stand on the standing knight; the enemies'
// builder's mail of Dec 5, 2026, 6:49 AM MT). The Golem is put by the enemies' own spawn:
//   LAID    on the knight's very place, and the stick is held from the next tick;
//   WALKED  three halves of an EscapeGap off, with a crowd of the land's small carriers in a ring between;
//           the knight stands until the Golem's walk has brought it onto him and brings it no nearer, and
//           the stick is held from then (a Golem his own weapons knock off him again is waited for until
//           it walks back: the stick is never held with its circle clear of him).
// WHERE A WALK ENDS (the keeper's row O969; the lead's ruling of Dec 10, 2026, 8:47 AM MT, "the chase ends at
// touch ... the touch itself stays as ENEMIES-behaviours.md l.27 has it"; the enemies' builder's mail to me of
// 3:35 PM MT that day): a chasing body takes no stride while its circle is on the knight's hurt circle, so
// the Golem that walks no longer comes to stand on his very place: it stands at the touch, its circle over
// the rim of his body circle (`rider_hurt_radius_L` is the smaller of his two, l.27). The WALKED case waits
// for that touch, by the measure the enemies' own `touching` makes (the centres no farther apart than the
// Golem's radius and `rider_hurt_radius_L` together, compared by their squares), and the LAID case keeps
// the Golem's circle over his very place. On the rules before that ruling the Golem walks on through the
// touch to his place, and the wait goes on till its walk brings it no nearer: the test reads either.
// PICK (the lead's order of Dec 5 says "he walks there through a crowd" and names no distance at which the
// walk is over; rule 24, my file): the touch of l.27, since the walk of the rules ends there. To undo: `hold`
// below is the Golem's radius in both cases.
// His health is filled before each tick (no ride ends in his death); an overlay is answered as the bed's
// rider answers it and is no tick of the ride. The stick: eight ways, an eighth of a turn apart.
//
// WHAT IS ASKED of each of the eight ways, on each seed:
//   - his body circle is clear of the Golem's within OUT_TICKS ticks of the stick: twice the ticks the
//     slide's speed (his mount's, times rider_heavy_block_mult) takes over the reach of the two circles;
//   - on every tick until then he moved: his speed is never 0 while the stick is held.
// No number of the game is typed here: every size is a setting or a field of the state.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, levelId } from '../../../src/sim/contract/index';
import type { Enemy, InputBody } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { RIDGE_CARRIERS } from '../../../src/sim/enemies/ridges';
import { buildModules, createSim } from '../../../src/sim/index';
import { standOf } from '../../../src/sim/rider/stand';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const BODY = data.number('rider_body_radius_L');
const HELD = data.number('rider_heavy_block_mult');
const HURT = data.number('rider_hurt_radius_L');
const FROM_DAMAGE = data.number('EscapeGap') / TWO;
/** The ways of the stick: an eighth of a turn apart. */
const EIGHT = TWO * TWO * TWO;
const WAYS: readonly number[] = Array.from({ length: EIGHT }, (_, i) => (i * TWO * Math.PI) / EIGHT);
/** The Heavy of the case, and the land's small carriers that are the crowd. */
const HEAVY = RIDGE_CARRIERS[1]!;
const SMALL: readonly string[] = RIDGE_CARRIERS.filter((name) => name !== HEAVY);
/** How long the knight waits for the Golem to walk onto him: run_checkpoint_s, as the bed's rider waits (tests/sim/integration/bed.ts, PATIENCE). */
const PATIENCE_S = data.number('run_checkpoint_s');

function whereOf(): { code: string; level: ReturnType<typeof levelId> } {
  const land = data.tables.rosters.find((l) => RIDGE_CARRIERS.every((name) => l.bodies.some((b) => b.name === name)));
  if (!land) throw new Error('the rosters hold no land of the three carriers');
  const rows = data.tables.levels.find((l) => `LA${l.number}` === land.code);
  if (!rows) throw new Error(`the levels hold no land ${land.code}`);
  return { code: land.code, level: levelId({ land: rows.number, level: rows.levels[0]!.level }) };
}

interface Rode {
  /** How the Golem stands against the mount (stand.ts). */
  stand: string;
  /** The tick the stick was first held, the Golem's circle holding his place (LAID) or standing at his touch (WALKED), or -1; how far its centre lay from his place then. */
  heldAt: number;
  heldOff: number;
  /** The ticks of the stick until his circle was clear of the Golem's, or -1 where it never was. */
  outTicks: number;
  /** Of them, the ticks he did not move; the least he moved in one tick, in parts of his whole stride. */
  stillTicks: number;
  leastShare: number;
  /** The most ticks the ride out may take. */
  limit: number;
}

function ride(seed: number, way: number, walked: boolean): Rode {
  const where = whereOf();
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const { state, ctx } = sim;
  const bed = new EveryTickRider(seed);
  const stride = state.build.derived.mountSpeed / data.stepHz;
  const spawn = (name: string, x: number, y: number): Enemy =>
    sim.modules.enemies.spawn(state, ctx, { body: bodyId(data, where.code, name), form: 'regular', pos: { x, y }, hpMult: 1, hp: null, slot: -1 });
  const o = { x: state.rider.pos.x, y: state.rider.pos.y };
  let golem: Enemy;
  if (walked) {
    // The Golem comes from behind the way the stick will be held; the crowd stands in a ring between.
    const far = FROM_DAMAGE + FROM_DAMAGE + FROM_DAMAGE;
    golem = spawn(HEAVY, o.x - Math.cos(way) * far, o.y - Math.sin(way) * far);
    for (let i = 0; i < EIGHT; i++) {
      const turn = WAYS[i]! + Math.PI / EIGHT;
      spawn(SMALL[i % SMALL.length]!, o.x + Math.cos(turn) * FROM_DAMAGE, o.y + Math.sin(turn) * FROM_DAMAGE);
    }
  } else golem = spawn(HEAVY, o.x, o.y);
  const reach = BODY + golem.radius;
  const off = (): number => Math.hypot(state.rider.pos.x - golem.pos.x, state.rider.pos.y - golem.pos.y);
  /** How near the Golem's centre must lie for the stick to be held: over his very place (LAID), at his touch (WALKED). */
  const hold = walked ? golem.radius + HURT : golem.radius;
  /** The Golem's centre within `hold` of his place, by the squares, as the enemies' `touching` compares them. */
  const holds = (): boolean => {
    const dx = golem.pos.x - state.rider.pos.x;
    const dy = golem.pos.y - state.rider.pos.y;
    return dx * dx + dy * dy <= hold * hold;
  };
  const rode: Rode = {
    stand: standOf(state, golem), heldAt: -1, heldOff: Infinity, outTicks: -1, stillTicks: 0, leastShare: Infinity,
    limit: TWO * Math.ceil(reach / (stride * HELD)),
  };
  const step = (inputs: InputBody[]): boolean => {
    const tick = state.clock.tick;
    state.rider.hp = state.rider.maxHp;
    sim.step(state.run.overlay !== null ? bed.inputs(state) : inputs);
    return state.clock.tick > tick && state.run.overlay === null;
  };
  // The wait: he stands until the Golem's circle holds his place (LAID) or stands at his touch (WALKED).
  const patience = ctx.ticks(PATIENCE_S);
  for (let i = 0; i < patience && state.run.end === null && !golem.gone; i++) {
    const was = off();
    if (holds()) {
      rode.heldAt = state.clock.tick;
      rode.heldOff = was;
    }
    // Held, and the Golem as near his place as its walk brings it (LAID: at once).
    if (rode.heldAt >= 0 && !walked) break;
    if (!step([{ type: 'steer', x: 0, y: 0 }])) continue;
    if (rode.heldAt >= 0 && !(off() < was)) {
      // A hit of his own weapons may knock the Golem off his place again: the wait goes on until it walks back.
      if (!holds()) {
        rode.heldAt = -1;
        continue;
      }
      rode.heldAt = state.clock.tick;
      rode.heldOff = off();
      break;
    }
  }
  if (!holds()) rode.heldAt = -1;
  if (rode.heldAt < 0) return rode;
  // The stick, held one way.
  const stick: InputBody[] = [{ type: 'steer', x: Math.round(Math.cos(way) * STEER_GRID) + 0, y: Math.round(Math.sin(way) * STEER_GRID) + 0 }];
  let ticks = 0;
  for (let i = 0; i < patience && state.run.end === null && rode.outTicks < 0; i++) {
    const from = { x: state.rider.pos.x, y: state.rider.pos.y };
    if (!step(stick)) continue;
    ticks += 1;
    const moved = Math.hypot(state.rider.pos.x - from.x, state.rider.pos.y - from.y);
    if (!(moved > 0)) rode.stillTicks += 1;
    rode.leastShare = Math.min(rode.leastShare, moved / stride);
    if (golem.gone || off() > reach) rode.outTicks = ticks;
  }
  return rode;
}

for (const walked of [false, true]) {
  describe(`a Heavy whose body circle ${walked ? 'stands on the knight, WALKED there through a crowd' : 'holds the knight\'s place, LAID there'}: the knight rides out, on the real step`, () => {
    for (const seed of BED_SEEDS) {
      it(`seed ${seed}: by each of the eight ways of the stick he is clear of its circle within the named ticks, and moves on every tick of them`, () => {
        const say: string[] = [];
        for (const way of WAYS) {
          const r = ride(seed, way, walked);
          const name = `the stick ${WAYS.indexOf(way)} eighths of a turn round`;
          say.push(`${walked ? 'WALKED' : 'LAID'} seed ${seed}, ${name}: held at tick ${r.heldAt} (${r.heldOff.toFixed(3)} L off his place); out in ${r.outTicks} ticks of ${r.limit}; still ${r.stillTicks}; least ${r.leastShare.toFixed(3)} of a stride`);
          // The body is one the mount slides round, and its circle held his place.
          expect(r.stand, name).toBe('heavy');
          expect(r.heldAt, name).toBeGreaterThanOrEqual(0);
          // He is out, in time, and never stood.
          expect(r.outTicks, name).toBeGreaterThan(0);
          expect(r.outTicks, name).toBeLessThanOrEqual(r.limit);
          expect(r.stillTicks, name).toBe(0);
          expect(r.leastShare, name).toBeGreaterThan(0);
        }
        if (process.env['HEAVY_HOLD_SAY']) console.log(say.join('\n'));
      });
    }
  });
}
