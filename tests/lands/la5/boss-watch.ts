// The Land 5 team's watch of the boss fights of a level (tests/lands/la5/; the lead's word ld5h of Dec 9,
// 2026, 7:35 PM MT: "the test of the elite cards, then the six boss cards").
//
// A level is ridden ONCE on the real loop (./ride.ts) and the watch writes down, fight by fight, what the
// state and the step's events show of the boss: its acts, its marks, its openings, its beats, the hits the
// rider took, the bodies born and fallen, the solids raised, the gold spilled, the state its land's signature
// keeps (fight.own under the key that ends in the land's own word) and, tick by tick, where it and the rider
// stand. It writes nothing in the run. The tests of the cards read what it wrote: boss-cards.ts.
//
// A step under a chest or a hand is no tick of the world (the clock stands): what is read off the state is
// written once a tick, what is read off the events on every step.
//
// No number of the game is typed here.
import type { Barrier, BossFight, DamageClass, Enemy, HazardShape, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { BOMBARDIER_KEY } from '../../../src/sim/boss/bombardier';
import { MARKSMAN_KEY } from '../../../src/sim/boss/marksman';
import { RUNNER_KEY } from '../../../src/sim/boss/runner';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { rideLevel } from './ride';
import type { Steer } from './ride';

/**
 * One act of the boss's body, as Enemy.act said it. `moved`: its clock moved while it ran (a freeze held it,
 * "`since` ... and `until` ..., both moved on by a freeze that holds it", src/sim/boss/index.ts; or its end
 * alone was set anew). `since` and `until` are the last it said; `at` is the tick it was first seen.
 */
export interface Act {
  at: number;
  state: 'move' | 'tell' | 'strike' | 'recover';
  card: string;
  since: number;
  until: number;
  /** The `since` it said on the tick it was first seen: where it began, before a freeze moved its clock on. */
  began: number;
  moved: boolean;
  dir: Vec;
  pos: Vec;
  rider: Vec;
  open: boolean;
  targetable: boolean;
  loop: number;
}

/** One hazard, as it stood on the tick it was first seen. */
export interface Mark {
  id: number;
  at: number;
  owner: 'boss' | 'helper' | 'other';
  attack: string;
  cls: DamageClass;
  liveAt: number;
  endAt: number;
  group: number | null;
  effect: string | null;
  tellAt: number | null;
  card: string | null;
  once: boolean;
  kind: string | null;
  box: { x: number; y: number; hx: number; hy: number; w: number } | null;
  preview: boolean;
  shape: HazardShape;
  boss: Vec;
  rider: Vec;
  loop: number;
}

export interface Opening { at: number; until: number; shut: number | null }
export interface Born { at: number; id: number; body: string; form: string; pos: Vec }
export interface Raised { id: number; at: number; until: number; what: string | null; ownerId: number | null; shape: unknown; boss: Vec; ended: number | null; how: string | null }
export interface Spilled { at: number; gold: number; line: string }

/** One tick of a fight: where the boss and the rider stand and how the fight stands. */
export interface Tock {
  tick: number;
  boss: Vec;
  rider: Vec;
  open: boolean;
  hp: number;
  loop: number;
  aim: number;
  helpers: number;
  stunned: boolean;
  /** The share of its speed a slow of a weapon leaves it (Enemy.slowMult). */
  slow: number;
  hid: boolean;
  act: string;
  pose: string;
}

export interface Fight {
  level: LevelId;
  fight: number;
  card: string;
  role: string | null;
  dread: boolean;
  warnedAt: number;
  lockedAt: number | null;
  endAt: number | null;
  how: 'bossKilled' | 'bossEscaped' | null;
  bossId: number;
  body: string;
  radius: number;
  /** The radius of the circle a blow or a shard must reach to hit it (Enemy.hurtRadius). */
  hurt: number;
  hpMost: number;
  ring: { x: number; y: number; r: number } | null;
  acts: Act[];
  marks: Mark[];
  opens: Opening[];
  beats: { at: number; moment: string }[];
  hits: { at: number; attack: string; cls: DamageClass; from: number }[];
  struck: number[];
  born: Born[];
  fell: { at: number; id: number; body: string }[];
  raised: Raised[];
  spilled: Spilled[];
  /** The signature's state, written each time it changed: the tick and the state as JSON read back. */
  sign: { at: number; own: Record<string, unknown> }[];
  ticks: Tock[];
}

const ROLE_KEYS = [MARKSMAN_KEY, BOMBARDIER_KEY, SKYLORD_KEY, WARLORD_KEY, RUNNER_KEY];

/** The bag the fight's loop is counted in: its role's, or the frame's own where no role keeps one. */
function loopBag(fight: BossFight): { loop?: unknown; aim?: unknown } {
  const own = fight.own as Record<string, unknown>;
  for (const key of ROLE_KEYS) {
    const bag = own[key];
    if (bag !== undefined && bag !== null && typeof bag === 'object') return bag as { loop?: unknown; aim?: unknown };
  }
  return own as { loop?: unknown; aim?: unknown };
}

const numberOr = (v: unknown, or: number): number => (typeof v === 'number' ? v : or);

/**
 * Ride a level and write its boss fights down. `last`: the ride ends with the end of this fight of the
 * level (its place in the level's list); null rides the level to its end. `steer`: a steer that may take the
 * reins from the test rider (./ride.ts); none when not given.
 */
export function watchBosses(level: LevelId, land: number, last: number | null, steer?: Steer): Fight[] {
  const fights: Fight[] = [];
  const signEnd = `.la${land}`;
  let cur: Fight | null = null;
  let seenMarks = new Set<number>();
  let seenRaised = new Map<number, Raised>();
  let seenCoins = new Set<number>();
  let actKey = '';
  let actSince = 0;
  let actUntil = 0;
  let signKey = '';
  let lastTick = -1;
  let done = false;

  rideLevel(level, (state: State, events: readonly SimEvent[]) => {
    const tick = state.clock.tick;
    for (const v of events) {
      if (v.type !== 'bossWarning') continue;
      cur = {
        level, fight: v.fight, card: v.card, role: v.role ?? null, dread: v.dread ?? false, warnedAt: tick, lockedAt: null, endAt: null,
        how: null, bossId: -1, body: '', radius: 0, hurt: 0, hpMost: 0, ring: null, acts: [], marks: [], opens: [], beats: [], hits: [], struck: [],
        born: [], fell: [], raised: [], spilled: [], sign: [], ticks: [],
      };
      fights.push(cur);
      seenMarks = new Set(state.hazards.map((h) => h.id));
      seenRaised = new Map();
      seenCoins = new Set(state.field.coins.map((c) => c.id));
      actKey = '';
      signKey = '';
      lastTick = -1;
    }
    const c = cur as Fight | null;
    if (c === null || c.endAt !== null) return done;
    const f = state.boss;

    for (const v of events) {
      if (v.type === 'ringLocked') {
        c.lockedAt = tick;
        if (f?.ring) c.ring = { x: f.ring.x, y: f.ring.y, r: f.ring.r };
      } else if (v.type === 'bossKilled' || v.type === 'bossEscaped') {
        c.endAt = tick;
        c.how = v.type;
        if (last !== null && c.fight >= last) done = true;
      } else if (v.type === 'bossBeat') {
        if (v.id === c.bossId) c.beats.push({ at: tick, moment: v.moment });
      } else if (v.type === 'bossOpen') {
        if (v.open) c.opens.push({ at: tick, until: f?.openUntil ?? tick, shut: null });
        else { const o = c.opens.at(-1); if (o && o.shut === null) o.shut = tick; }
      } else if (v.type === 'riderHit') {
        c.hits.push({ at: tick, attack: v.attack, cls: v.class, from: v.from });
      } else if (v.type === 'enemyHit') {
        if (v.id === c.bossId) c.struck.push(tick);
      } else if (v.type === 'enemySpawned') {
        if (v.form === 'helper' || v.form === 'boss' || v.form === 'giant') c.born.push({ at: tick, id: v.id, body: v.body, form: v.form, pos: { ...v.pos } });
      } else if (v.type === 'enemyKilled') {
        if (v.form === 'helper') c.fell.push({ at: tick, id: v.id, body: v.body });
      } else if (v.type === 'barrierEnded') {
        const r = seenRaised.get(v.id);
        if (r) { r.ended = tick; r.how = v.how; }
      }
    }
    if (!f) return done;
    c.bossId = f.enemyId;
    const e: Enemy | undefined = state.enemies.find((b) => b.id === f.enemyId);
    if (tick === lastTick) return done;
    const seenTick = lastTick;
    lastTick = tick;

    const bag = loopBag(f);
    const loop = numberOr(bag.loop, 0);
    const bossAt: Vec = e ? { x: e.pos.x, y: e.pos.y } : { x: Number.NaN, y: Number.NaN };
    const riderAt: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };

    if (e) {
      c.body = e.body;
      c.radius = e.radius;
      c.hurt = e.hurtRadius;
      if (e.hp > c.hpMost) c.hpMost = e.hp;
      const a = e.act;
      const key = a ? `${a.state}|${a.card ?? ''}` : '';
      // The same act as the tick before: the same state and card, begun on the same tick, or with both its
      // ends moved on alike by the ticks gone since (a freeze). Anything else is a new act.
      const shift = a ? a.since - actSince : 0;
      const same = a !== undefined && key === actKey && (shift === 0 || (shift === tick - seenTick && a.until - actUntil === shift));
      if (a && !same) {
        c.acts.push({
          at: tick, state: a.state, card: a.card ?? '', since: a.since, until: a.until, began: a.since, moved: false, dir: { ...a.dir }, pos: bossAt, rider: riderAt,
          open: f.open, targetable: e.targetable, loop,
        });
      } else if (a) {
        const p = c.acts.at(-1);
        if (p && (p.until !== a.until || p.since !== a.since)) { p.until = a.until; p.since = a.since; p.moved = true; }
      }
      actKey = key;
      if (a) { actSince = a.since; actUntil = a.until; }
      c.ticks.push({
        tick, boss: bossAt, rider: riderAt, open: f.open, hp: e.hp, loop, aim: numberOr(bag.aim, Number.NaN),
        helpers: state.enemies.filter((b) => b.form === 'helper' && !b.gone).length, stunned: e.stunUntil > tick, slow: e.slowMult,
        hid: !e.targetable, act: a?.state ?? '', pose: f.pose ?? '',
      });
    }

    for (const h of state.hazards) {
      if (seenMarks.has(h.id)) continue;
      seenMarks.add(h.id);
      const o = h.ownerId === f.enemyId ? undefined : state.enemies.find((b) => b.id === h.ownerId);
      const drawn = h.mark?.shape;
      c.marks.push({
        id: h.id, at: tick, owner: h.ownerId === f.enemyId ? 'boss' : o?.form === 'helper' ? 'helper' : 'other', attack: h.attack, cls: h.class,
        liveAt: h.liveAt, endAt: h.endAt, group: h.group ?? null, effect: h.effect ?? null, tellAt: h.tellAt ?? null, card: h.card ?? null, once: h.once === true,
        kind: h.mark?.kind ?? null,
        box: drawn && drawn.kind === 'box' ? { x: drawn.x, y: drawn.y, hx: drawn.hx, hy: drawn.hy, w: drawn.w } : null,
        preview: h.mark?.preview === true, shape: structuredClone(h.shape), boss: bossAt, rider: riderAt, loop,
      });
    }

    for (const b of (state.field.barriers ?? []) as Barrier[]) {
      if (seenRaised.has(b.id)) continue;
      const r: Raised = { id: b.id, at: tick, until: b.until, what: b.what ?? null, ownerId: b.ownerId ?? null, shape: structuredClone(b.shape), boss: bossAt, ended: null, how: null };
      seenRaised.set(b.id, r);
      c.raised.push(r);
    }

    for (const coin of state.field.coins) {
      if (seenCoins.has(coin.id)) continue;
      seenCoins.add(coin.id);
      c.spilled.push({ at: tick, gold: coin.gold, line: coin.line });
    }

    const own = f.own as Record<string, unknown>;
    const name = Object.keys(own).find((k) => k.endsWith(signEnd));
    if (name !== undefined) {
      const text = JSON.stringify(own[name]);
      if (text !== signKey) {
        signKey = text;
        c.sign.push({ at: tick, own: JSON.parse(text) as Record<string, unknown> });
      }
    }
    return done;
  }, undefined, steer);
  return fights;
}
