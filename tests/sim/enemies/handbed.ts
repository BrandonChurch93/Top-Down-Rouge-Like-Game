// The bed of the hands' tests (Phase 2, wave 0): the contract's fixture, a Host that stands in for the
// module's, and one tick as the module and the rider play it: the hazards flip by the clock, the hands'
// own tick, each body thinks, the rider takes what touches it, the spent hazards leave. The bodies are made
// with addEnemy from the roster's row, because the module's spawn does not read these cards before T21.
import { addEnemy, makeFixture } from '../../../src/sim/contract/index';
import type { SettingName } from '../../../src/data/index';
import type { DamageClass, DataId, Enemy, EnemyForm, Fixture, Hazard, Vec } from '../../../src/sim/contract/index';
import { GAITS, bodyId, gaitSpeed, rosterBody } from '../../../src/sim/enemies/bodies';
import type { Gait, Hand, Host } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';

/** The classes, weakest first: the bed's `raw` is a class's place in this list, a tag and no damage of the game. */
export const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

export interface Touch { tick: number; id: number; attack: string; class: DamageClass; ownerId: number }

export interface HandBed extends Fixture {
  host: Host;
  /** What the hands asked of the host. */
  links: { by: number; targets: number[]; until: number; speedOnly: boolean }[];
  unlinks: number[];
  children: Enemy[];
  /** Every hazard that touched the rider while live, in order. */
  touches: Touch[];
  /** Set false to refuse every new tell (the arrival grace, the screen, the budget). */
  allow: { start: boolean };
  /** Every hazard ever seen in the list, by id: its first phase and its first shape. */
  seen: Map<number, { phase: Hazard['phase']; tick: number; hazard: Hazard }>;
  put(land: string, name: string, form: EnemyForm, pos: Vec): Enemy;
  /** n ticks; `each` runs after each. */
  step(n?: number, each?: () => void): void;
  /** Run until the test says stop or the limit of ticks is over; true when it stopped. */
  until(stop: () => boolean, limitS?: number): boolean;
  hazardsOf(e: Enemy): Hazard[];
  rider(pos: Vec): void;
}

export function makeHandBed(hands: readonly Hand[], seed?: number): HandBed {
  const f = makeFixture(seed === undefined ? {} : { seed });
  const { state, ctx, data } = f;
  const dt = 1 / data.stepHz;
  const bed: HandBed = {
    ...f, links: [], unlinks: [], children: [], touches: [], allow: { start: true }, seen: new Map(),
    host: {
      mayStart: () => bed.allow.start,
      raw: (cls) => CLASSES.indexOf(cls) + 1,
      stride: (e: Enemy, gait: Gait) => gaitSpeed(data, GAITS.indexOf(gait)) * e.slowMult * dt,
      step(e, dx, dy) {
        e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
        return 1;
      },
      link: (by, targets, until, speedOnly) => void bed.links.push({ by: by.id, targets: targets.map((t) => t.id), until, speedOnly }),
      unlink: (by) => void bed.unlinks.push(by.id),
      spawnChild(body: DataId, pos: Vec, parent: Enemy) {
        const child = make(body, 'regular', pos);
        child.ai['parent'] = parent.id;
        bed.children.push(child);
        return child;
      },
    },
    put: (land, name, form, pos) => make(bodyId(data, land, name), form, pos),
    step(n = 1, each) {
      for (let i = 0; i < n; i++) {
        state.clock.tick += 1;
        const tick = state.clock.tick;
        for (const h of state.hazards) {
          if (h.owner !== 'enemies') continue;
          if (h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
          if (h.phase !== 'spent' && tick >= h.endAt) h.phase = 'spent';
        }
        for (const hand of hands) hand.tick?.(state, ctx, bed.host);
        for (const e of state.enemies.filter((o) => o.owner === 'enemies' && !o.gone)) {
          e.prev = { x: e.pos.x, y: e.pos.y };
          const hand = hands.find((h) => h.plays(e));
          if (!hand) continue;
          if (tick < e.stunUntil) hand.hold(state, ctx, e);
          else hand.think(state, ctx, e, bed.host);
        }
        const radius = data.number('rider_hurt_radius_L');
        for (const h of state.hazards) {
          if (!bed.seen.has(h.id)) bed.seen.set(h.id, { phase: h.phase, tick, hazard: structuredClone(h) });
          if (h.phase !== 'live' || !shapeTouchesRider(h.shape, state.rider.prev, state.rider.pos, radius)) continue;
          bed.touches.push({ tick, id: h.id, attack: h.attack, class: h.class, ownerId: h.ownerId });
          if (h.once) h.phase = 'spent';
        }
        state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
        state.enemies = state.enemies.filter((e) => !e.gone);
        each?.();
      }
    },
    until(stop, limitS = data.number('gold_runner_escape_s')) {
      for (let i = ctx.ticks(limitS); i > 0; i--) {
        bed.step();
        if (stop()) return true;
      }
      return false;
    },
    hazardsOf: (e) => state.hazards.filter((h) => h.ownerId === e.id),
    rider(pos) {
      state.rider.pos = { x: pos.x, y: pos.y };
      state.rider.prev = { x: pos.x, y: pos.y };
    },
  };

  function make(body: DataId, form: EnemyForm, pos: Vec): Enemy {
    const row = rosterBody(data, body);
    const classes = row.fields['Stats']?.classes;
    const role = row.fields['Behaviour']!.raw;
    const elite = form === 'elite' || form === 'namedElite';
    const hpClass = elite ? 'Elite' : classes!['health']!.class;
    const size = hpClass.toLowerCase();
    const hp = data.number(`hp_${size}` as SettingName);
    const e = addEnemy(state, {
      body, role, hpClass, form, owner: 'enemies', pos: { x: pos.x, y: pos.y }, prev: { x: pos.x, y: pos.y }, vel: { x: 0, y: 0 },
      radius: data.number(`enemy_${size}_body_radius_L` as SettingName), hurtRadius: data.number(`enemy_${size}_hurt_radius_L` as SettingName),
      hp, maxHp: hp, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {},
      ai: { st: 'move', until: 0, cds: [0], dx: 0, dy: 0, fx: 1, fy: 0, side: state.nextId.enemy % 2 === 0 ? 1 : -1, hz: -1 },
    });
    void keysOf(e);
    return e;
  }

  return bed;
}
