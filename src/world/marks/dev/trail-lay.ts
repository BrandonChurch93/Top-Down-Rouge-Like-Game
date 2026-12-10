// The Fox's flight and its dust trail, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'trail'`):
// the sheet of the trail (the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours red
// first on a dev lay that hands the word by hand, a sheet each ... the Fox's dust trail (level 3)", and
// 5:37 AM MT: "NEXT, YES: the Fox's dust trail, red first, a sheet to me").
//
// The trail is the rules' own (game-plan/boss-cards/LA1-borderland-keep.md l.175; src/sim/boss/runner-la1.ts,
// stride and grow): the places the Runner will stand on for the next `fox.path_preview_s`, one a tick at its
// Run, each reckoned from the one before by the role's own rule of flight (src/sim/boss/role.ts, fleeStep)
// against where the rider is; ridden, the Runner stands on the place it reached, the places behind it are
// gone and the trail is grown on at its far end. Reckoned here as the signature reckons it on a bare ring
// (no footing: this page stands no prop), with the rider standing: so a place once on the trail stays.
//
// It is laid into the state as the fight keeps it (fight.own['runner.la1'].trail), with the fight's locked
// ring, so that the scene lists the arena. THE RUNNER'S BODY IS A STAND-IN: land 1's pack holds no picture
// of the Fox Plunder-Rider, so a body of the pack stands in its place with the boss's radii (the sheet says
// so on every still). It does not attack and the page hurts nobody.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { settingNumber } from '../../../data/index';
import { addEnemy } from '../../../sim/contract/index';
import type { BossFight, Enemy, Json, State, Vec } from '../../../sim/contract/index';
import { fleeStep } from '../../../sim/boss/role';
import type { Flight } from '../../../sim/boss/role';
import { HEAD_OFF_KEY } from '../../../sim/boss/runner-la1';

/** The card's name in the data (src/data/levels.json, `cardName`) and the body that stands in for its picture. */
const FOX = { card: 'Fox Plunder-Rider', standIn: 'enemy_la1_giant_boar_raider' } as const;

/**
 * The lay's own, no number of the game: how far from the rider the Runner stands at first, in the reach of
 * the Head Off (`fox.headoff_range_L`), where its flight leads to the right and where it leads down the screen
 * (there the stand-in's picture, taller than broad, would else stand on the rider's); how far beyond it its way meets the wall, in its body's radius; how
 * far the wall there is turned from square to its way, in turns (so that the flight leans to a side and
 * curves); and how far along the trail the rider stands when he is planted on it, as a share of its places.
 */
const LAY = { away: 1.6, awayDown: 2.4, toWall: 3, lean: 1 / 14, on: 2 / 3 } as const;

export interface TrailLaid { runner: Enemy; ring: { x: number; y: number; r: number }; trail: Flight[] }

/**
 * Lay the fight into a state: the ring, the Runner's stand-in and the trail after `ridden` strides of its
 * Run. `wide`: the flight leads to the right of the rider (a wide window), else down the screen (an upright
 * one: the stand-in's picture is taller than broad, and a Runner that rides UP the screen hides the near two
 * L of its own trail behind it, as the first upright stills showed; so the sheet looks at the other way).
 * `on`: the rider is then planted on the trail (l.177) and the view is his. `body` false: the stand-in is
 * gone (the scene draws no body that is gone): the floor alone, against which the sheet reads the body's
 * picture from the other stills.
 */
export function layTrail(state: State, wide: boolean, ridden: number, on: boolean, body = true): TrailLaid {
  const hz = settingNumber('sim_step_hz');
  const stride = (settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s')) / hz;
  const places = Math.round(settingNumber('fox.path_preview_s') * hz);
  const bodyR = settingNumber('enemy_boss_body_radius_L');
  const r = settingNumber('boss_arena_radius_runner_L');
  const rider: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };
  const way = wide ? 0 : Math.PI / 2;
  const from0 = settingNumber('fox.headoff_range_L') * (wide ? LAY.away : LAY.awayDown);
  const out = way + LAY.lean * Math.PI * 2;
  const ring = {
    x: rider.x + Math.cos(way) * (from0 + bodyR * LAY.toWall) - Math.cos(out) * (r - bodyR),
    y: rider.y + Math.sin(way) * (from0 + bodyR * LAY.toWall) - Math.sin(out) * (r - bodyR),
    r,
  };
  let at: Flight = { x: rider.x + Math.cos(way) * from0, y: rider.y + Math.sin(way) * from0, head: way, turn: 1, wall: false };
  const trail: Flight[] = [];
  const grow = (): void => {
    let end = trail.length > 0 ? trail[trail.length - 1]! : at;
    while (trail.length < places) {
      end = fleeStep(ring, bodyR, rider, end, stride);
      trail.push(end);
    }
  };
  grow();
  for (let k = 0; k < ridden; k++) {
    at = trail.shift()!;
    grow();
  }
  const hp = settingNumber('hp_light');
  const runner = addEnemy(state, {
    body: FOX.standIn, role: 'Runner', hpClass: 'Boss', form: 'giant', owner: 'boss',
    pos: { x: at.x, y: at.y }, prev: { x: at.x, y: at.y }, vel: { x: 0, y: 0 },
    radius: bodyR, hurtRadius: settingNumber('enemy_boss_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: !body, status: {}, ai: {},
  });
  const fight: BossFight = {
    fight: 0, last: false, card: FOX.card, enemyId: runner.id, stage: 'fight', warningUntil: 0,
    ring: { ...ring, locked: true }, open: false, openUntil: 0,
    own: { [HEAD_OFF_KEY]: { trail: trail as unknown as Json } },
  };
  state.boss = fight;
  if (on) {
    const p = trail[Math.round((trail.length - 1) * LAY.on)]!;
    state.rider.pos = { x: p.x, y: p.y };
    state.rider.prev = { x: p.x, y: p.y };
    state.view.x = p.x;
    state.view.y = p.y;
  }
  return { runner, ring, trail };
}

/** The trail of a state as the fight keeps it, nearest first; none where no fight keeps one. */
export function trailOf(state: State): { x: number; y: number }[] {
  const own = state.boss?.own[HEAD_OFF_KEY] as { trail?: unknown } | undefined;
  const trail = own?.trail;
  if (!Array.isArray(trail)) return [];
  return (trail as unknown as Flight[]).map((p) => ({ x: p.x, y: p.y }));
}
