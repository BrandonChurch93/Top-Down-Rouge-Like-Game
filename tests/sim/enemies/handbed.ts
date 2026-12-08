// The bed of the hands' tests (Phase 2, wave 0): the contract's fixture, a Host that stands in for the
// module's, and one tick as the module and the rider play it: the hazards flip by the clock, the hands'
// own tick, each body thinks, the rider takes what touches it, the spent hazards leave. The bodies are made
// with addEnemy from the roster's row, because the module's spawn does not read these cards before T21.
import { vi } from 'vitest';
import { addEnemy, makeFixture } from '../../../src/sim/contract/index';
import type { SettingName } from '../../../src/data/index';
import type { DamageClass, DataId, Enemy, EnemyForm, Fixture, Hazard, Vec } from '../../../src/sim/contract/index';
import { GAITS, bodyId, gaitSpeed, rosterBody } from '../../../src/sim/enemies/bodies';
import type { Gait, Hand, Host, SmallChild } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { burstOf, playOf } from '../../../src/sim/enemies/plunderer';
import { markTougher } from '../../../src/sim/enemies/reads';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';

/**
 * The time limit of one test that rides this bed, in milliseconds: a limit of the test's own and no number
 * of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real
 * loop ...; none stands on vitest's own 5,000"). Every test file that imports this bed takes it; a test
 * that names a longer one of its own keeps that.
 */
export const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The classes, weakest first: the bed's `raw` is a class's place in this list, a tag and no damage of the game. */
export const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

export interface Touch { tick: number; id: number; attack: string; class: DamageClass; ownerId: number }

export interface HandBed extends Fixture {
  host: Host;
  /** What the hands asked of the host. */
  links: { by: number; targets: number[]; until: number; speedOnly: boolean }[];
  unlinks: number[];
  children: Enemy[];
  /** Every hazard that landed on the rider, in order: one a tick at most, as the rider's own step lands them. */
  touches: Touch[];
  /** What the hands asked of the host for a body: a strike on it, its own death, its escape. */
  hurts: { tick: number; target: number; cls: DamageClass; by: number; killed: boolean }[];
  perished: number[];
  escaped: number[];
  /** A kill of the rider's on a body, as the module plays it: the hand's `died`, then its `leave`. */
  kill(e: Enemy): void;
  /** The share of a way a body may go: 1 everywhere until a test sets a wall of its own. */
  wall: (e: Enemy, dx: number, dy: number) => number;
  /** Set `start` false to refuse every new tell (the arrival grace, the screen, the budget); `child` says whether a child may be put at a place (the cap). */
  allow: { start: boolean; child: (pos: Vec) => boolean };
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

/** `view`: the zoom the bed's field starts at (the driver's VIEW_OF_ONE, or a row of its closerViews); the data's setting when not given. */
export function makeHandBed(hands: readonly Hand[], seed?: number, view?: number): HandBed {
  const f = makeFixture({ ...(seed === undefined ? {} : { seed }), ...(view === undefined ? {} : { start: { fieldZoomStart: view } }) });
  const { state, ctx, data } = f;
  const dt = 1 / data.stepHz;
  const bed: HandBed = {
    ...f, links: [], unlinks: [], children: [], touches: [], hurts: [], perished: [], escaped: [], allow: { start: true, child: () => true }, seen: new Map(), wall: () => 1,
    host: {
      mayStart: () => bed.allow.start,
      raw: (cls) => CLASSES.indexOf(cls) + 1,
      stride: (e: Enemy, gait: Gait) => gaitSpeed(data, GAITS.indexOf(gait)) * e.slowMult * dt,
      way: (e, dx, dy) => bed.wall(e, dx, dy),
      step(e, dx, dy) {
        const share = bed.wall(e, dx, dy);
        e.pos = { x: e.pos.x + dx * share, y: e.pos.y + dy * share };
        return share;
      },
      link: (by, targets, until, speedOnly) => void bed.links.push({ by: by.id, targets: targets.map((t) => t.id), until, speedOnly }),
      unlink: (by) => void bed.unlinks.push(by.id),
      spawnChild(body: DataId, pos: Vec, parent: Enemy | null, small?: SmallChild) {
        if (!bed.allow.child(pos)) return null;
        const child = make(body, 'regular', pos, small?.hpClass);
        child.ai['parent'] = parent ? parent.id : small ? small.of : -1;
        // The tier of a brood, as the module writes it (src/sim/enemies/index.ts, spawnChild).
        if (small?.tough) markTougher(child);
        bed.children.push(child);
        return child;
      },
      hurt(target, cls, by) {
        target.hp -= bed.host.raw(cls) * hurtShare;
        const killed = target.hp <= 0;
        bed.hurts.push({ tick: state.clock.tick, target: target.id, cls, by: by ? by.id : -1, killed });
        if (killed) bed.kill(target);
        return killed;
      },
      perish(e) {
        bed.perished.push(e.id);
        gone(e);
      },
      escape(e) {
        bed.escaped.push(e.id);
        gone(e);
      },
    },
    kill(e) {
      if (e.gone) return;
      handOf(e)?.died?.(state, ctx, e, bed.host, null);
      gone(e);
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
          const hand = handOf(e);
          if (!hand || e.gone) continue;
          if (tick < e.stunUntil) hand.hold(state, ctx, e);
          else hand.think(state, ctx, e, bed.host);
        }
        const radius = data.number('rider_hurt_radius_L');
        let landed = false;
        for (const h of state.hazards) {
          if (!bed.seen.has(h.id)) bed.seen.set(h.id, { phase: h.phase, tick, hazard: structuredClone(h) });
          if (landed || h.phase !== 'live' || !shapeTouchesRider(h.shape, state.rider.prev, state.rider.pos, radius)) continue;
          landed = true;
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

  // The bed's `raw` is a class's place in a list; a body's health is the data's. A strike of the bed takes a
  // share of the health of the weakest class a place of the list, so that the strongest class kills it.
  const hurtShare = data.number('hp_fodder') / CLASSES.length;
  const handOf = (e: Enemy): Hand | undefined => hands.find((h) => h.plays(e));

  function gone(e: Enemy): void {
    handOf(e)?.leave(state, ctx, e);
    e.gone = true;
    e.targetable = false;
  }

  function make(body: DataId, form: EnemyForm, pos: Vec, small?: string): Enemy {
    const row = rosterBody(data, body);
    const classes = row.fields['Stats']?.classes;
    const role = row.fields['Behaviour']!.raw;
    const elite = form === 'elite' || form === 'namedElite';
    const hpClass = small ?? (elite ? 'Elite' : classes!['health']!.class);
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

/**
 * A Plunderer whose burst is spent on this tick, its rest under way (game-plan/ENEMIES-behaviours.md l.488,
 * "can Sprint for `plunderer_burst_s` ..., then Run for at least `plunderer_burst_rest_s` before bursting
 * again"): the two clocks of its bag as the hand leaves them at a burst's end, the rest the data's own. A
 * test of the Back Kick lays it before the kick, since the kick comes only of a body whose "movement is not
 * already in a Sprint burst" (l.492) and a fresh body with the rider that near bursts first. Where the data
 * names no burst there is none to spend, and nothing is written.
 */
export function spendBurst(bed: HandBed, e: Enemy): void {
  const burst = burstOf(bed.state, bed.ctx, e);
  if (!burst) return;
  const play = playOf(e);
  play.burstUntil = bed.state.clock.tick;
  play.restUntil = play.burstUntil + bed.ctx.ticks(burst.rest_s);
}
