// What the tests of the roles of the bosses' second hand share (src/sim/boss/role.ts: the Skylord, the
// Warlord, the Runner): a fixture in which a role stands in a locked ring with its body, on a frame of the
// test's own, and the steps that drive it.
//
// The frame of the boss module (src/sim/boss/index.ts) does not call a role yet: it throws for these fights
// until the boss agent wires them. So a test lays the fight the way the frame will have laid it at the tick
// the body stands in the ring, and calls the role's begin and move itself.
//
// The test's frame is a second reading of what the real one does, written apart from it: the way-out check
// by trying places round the rider (the ring wall its only solid, as main's), the damage of a class from the
// settings, a helper as the stub of the enemies puts it. No number of the game is typed here.
import { expect } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, levels, rosters, soundCues, soundTriggers } from '../../../src/data/index';
import { addEnemy, isHoled, makeFixture, shapeBox, stubModules, touchesHoled, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, DamageClass, Enemy, Fixture, Hazard, HazardShape, LevelId, Modules, SimEvent, SolidShape, SpawnRequest, Vec } from '../../../src/sim/contract/index';
import { ownOf } from '../../../src/sim/boss/role';
import { mayLand, wordsBegin, wordsLanded } from '../../../src/sim/rider/words';
import type { WordsOwn } from '../../../src/sim/rider/words';
import type { Frame, LoopOwn, Role, RoleKit, RoleName } from '../../../src/sim/boss/role';
import { bodyOfBehaviour, catalogueId } from './helpers';

export interface RoleCalls {
  spawned: SpawnRequest[];
  /** Every helper the role asked the frame for: its behaviour and its entry mark. */
  helpers: { behaviour: string; mark: Vec }[];
  /**
   * Every way-out check the role asked for, with the answer given. `raised`: a copy of the solids handed as
   * to be raised; the roles' test frame always writes it (none handed: an empty list), another frame of a
   * test that hands none may leave it out.
   */
  wayOut: { marks: AnyShape[]; tellS: number; rider: Vec; answer: boolean; raised?: SolidShape[] }[];
  removed: number[];
  placed: unknown[];
  xp: { amount: number; source: string }[];
  chests: { pos: Vec; source: string }[];
  resumes: number;
}

export interface RoleFixture<K extends RoleKit = RoleKit> extends Fixture {
  role: Role<K>;
  kit: K;
  fight: BossFight;
  body: Enemy;
  calls: RoleCalls;
  /**
   * A test may answer a way-out check itself: undefined leaves it to the test frame's own reading. `raised`:
   * the solids the check was handed as to be raised (none handed: an empty list); the test frame always
   * hands it, and a caller of another file may leave it out.
   */
  answer: (marks: AnyShape[], raised?: readonly SolidShape[]) => boolean | undefined;
}

/** The first fight of the data of a role, in its plain or its stronger form: the level's id and the fight's place. */
export function fightOf(role: RoleName, strong: boolean, inLand?: number): { level: LevelId; fight: number; land: number } {
  for (const land of levels) {
    if (inLand !== undefined && land.number !== inLand) continue;
    for (const lv of land.levels) {
      const at = lv.fights.findIndex((x) => x.role === role && x.strongerForm === strong);
      if (at >= 0) return { level: `LA${land.number}.${lv.level}`, fight: at, land: land.number };
    }
  }
  throw new Error(`the data holds no fight of the ${role}${strong ? ', stronger form' : ''}${inLand === undefined ? '' : ` in land ${inLand}`}`);
}

// ---------------------------------------------------------------------------------------------------
// The test's frame

/**
 * How far a place is from a shape's edge: nothing or less inside it. It reads how far the shape reaches:
 * a holed shape is read whole, its hole filled (wholeOf); `inside` is the one that tests the hole.
 */
export function awayFrom(shape: HazardShape, p: Vec): number {
  const s = wholeOf(shape);
  switch (s.kind) {
    case 'box': {
      // Its middle, its half length along (hx, hy) and its half width across (types.ts, BoxShape).
      const half = Math.hypot(s.hx, s.hy);
      // A box of no length is its middle point alone, with no width: its width has no side to lie along. So
      // every reader of the rules reads it (src/sim/rider/geometry.ts, boxTouchesRider's pick and shapeAway;
      // src/sim/boss/lords/geometry.ts, inShape), and a test's reader reads a shape as the rules do
      // (tests/sim/boss/role-helpers-box.test.ts).
      if (half === 0) return Math.hypot(p.x - s.x, p.y - s.y);
      const along = Math.abs(((p.x - s.x) * s.hx + (p.y - s.y) * s.hy) / half) - half;
      const across = Math.abs(((p.x - s.x) * -s.hy + (p.y - s.y) * s.hx) / half) - s.w;
      return along <= 0 && across <= 0 ? Math.max(along, across) : Math.hypot(Math.max(along, 0), Math.max(across, 0));
    }
    case 'circle':
      return Math.hypot(p.x - s.x, p.y - s.y) - s.r;
    case 'ring': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      return Math.max(s.rInner - d, d - s.rOuter);
    }
    case 'capsule': {
      const ax = s.x1 - s.x0;
      const ay = s.y1 - s.y0;
      const len2 = ax * ax + ay * ay;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2));
      return Math.hypot(p.x - (s.x0 + ax * t), p.y - (s.y0 + ay * t)) - s.r;
    }
    case 'sector': {
      if (inside(s, p)) return 0;
      // The nearest of its rim's points, tried along its two sides and its arc: fine enough for a test.
      let least = Infinity;
      for (let k = 0; k <= TRIES; k++) {
        const share = k / TRIES;
        const a = s.dir - s.halfAngle + share * 2 * s.halfAngle;
        const r = s.rInner + share * (s.rOuter - s.rInner);
        const rim: Vec[] = [
          { x: s.x + Math.cos(a) * s.rOuter, y: s.y + Math.sin(a) * s.rOuter },
          { x: s.x + Math.cos(a) * s.rInner, y: s.y + Math.sin(a) * s.rInner },
          { x: s.x + Math.cos(s.dir - s.halfAngle) * r, y: s.y + Math.sin(s.dir - s.halfAngle) * r },
          { x: s.x + Math.cos(s.dir + s.halfAngle) * r, y: s.y + Math.sin(s.dir + s.halfAngle) * r },
        ];
        for (const q of rim) least = Math.min(least, Math.hypot(p.x - q.x, p.y - q.y));
      }
      return least;
    }
  }
}

/** How finely the test's frame tries places: a fineness of the test, no number of the game. */
const TRIES = 96;

/**
 * The way-out check as the plan words it (ENEMIES-bosses.md l.144; LR29), by trying places: a place counts
 * when a clear disk way_out_clear_L across fits there, its centre boss_safe_gap_L / 2 or more from every shape of the mark
 * and way_out_clear_L / 2 or more from the ring wall; it is in reach when the rider can ride to any point of
 * that disk in the tell less boss_reach_margin_s at knight_ride_speed_L_s. It is as fine as its tries: the
 * real frame's check is exact, and a test that turns on a hair's breadth answers the check itself (f.answer).
 */
export function wayOutByTrying(f: Fixture, fight: BossFight, rider: Vec, tellS: number, marks: AnyShape[]): boolean {
  const n = f.data.number;
  const reach = Math.max(0, tellS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  const clear = n('way_out_clear_L') / 2;
  const gap = n('boss_safe_gap_L') / 2;
  const ring = fight.ring!;
  // A way out exactly as wide as the plan asks (the Muster Line's aisle is boss_safe_gap_L wide) has its
  // centres on one line, which no finite set of tries meets: a place counts when it is within the tries'
  // own fineness of counting.
  const fine = (reach + clear) / TRIES;
  for (let i = 0; i <= TRIES; i++) {
    const away = ((reach + clear) * i) / TRIES;
    for (let k = 0; k < TRIES; k++) {
      const a = (k * 2 * Math.PI) / TRIES;
      const p = { x: rider.x + Math.cos(a) * away, y: rider.y + Math.sin(a) * away };
      if (Math.hypot(p.x - ring.x, p.y - ring.y) > ring.r - clear) continue;
      if (marks.every((mark) => awayFrom(mark, p) >= gap - fine)) return true;
    }
  }
  return false;
}

/** The damage of a class on the fixture's level before armour: the class's setting times the level's and the land's steps (BALANCE.md l.83 to l.93). */
export function rawOfClass(f: Fixture, cls: DamageClass): number {
  const n = f.data.number;
  const { land, level } = f.state.meta.level;
  const base = { Graze: n('graze'), Hit: n('hit'), Heavy: n('heavy'), Crushing: n('crushing') }[cls as 'Graze' | 'Hit' | 'Heavy' | 'Crushing'];
  return base * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1));
}

// ---------------------------------------------------------------------------------------------------
// The fixture

/**
 * A role in its fight, at the tick its body stands in the ring: the ring locked on the rider, the body just
 * inside the wall on the rider's right (as the frame lays a boss), the role's begin called. The fight is the
 * data's first of that role and form; with `inLand`, the first in that land.
 */
export function roleFixture<K extends RoleKit>(make: (frame: Frame) => Role<K>, name: RoleName, strong = false, inLand?: number): RoleFixture<K> {
  const calls: RoleCalls = { spawned: [], helpers: [], wayOut: [], removed: [], placed: [], xp: [], chests: [], resumes: 0 };
  const stubs = stubModules();
  const modules: Partial<Modules> = {
    enemies: {
      ...stubs.enemies,
      spawn(state, ctx, request) {
        calls.spawned.push(request);
        return stubs.enemies.spawn(state, ctx, request);
      },
      remove(state, ctx, id, how) {
        calls.removed.push(id);
        stubs.enemies.remove(state, ctx, id, how);
      },
    },
    field: {
      ...stubs.field,
      place(_state, _ctx, thing) {
        calls.placed.push(thing);
      },
    },
    cards: {
      ...stubs.cards,
      gainXp(_state, _ctx, amount, source) {
        calls.xp.push({ amount, source });
      },
    },
    chests: {
      ...stubs.chests,
      drop(state, ctx, pos, source) {
        calls.chests.push({ pos: { ...pos }, source });
        return stubs.chests.drop(state, ctx, pos, source);
      },
    },
    director: {
      ...stubs.director,
      resume() {
        calls.resumes += 1;
      },
    },
  };
  const where = fightOf(name, strong, inLand);
  const base = makeFixture({ modules, start: { level: where.level } });
  const out = { ...base, calls, answer: () => undefined } as unknown as RoleFixture<K>;
  const frame: Frame = {
    wayOut(state, _ctx, fight, rider, tellS, marks, raised) {
      // The test frame counts no solid, standing or to be raised (wayOutByTrying): it tells what it was handed.
      const answer = out.answer(marks, raised ?? []) ?? wayOutByTrying(base, fight, rider, tellS, marks);
      calls.wayOut.push({ marks: structuredClone(marks), tellS, rider: { ...rider }, answer, raised: structuredClone([...(raised ?? [])]) });
      void state;
      return answer;
    },
    raw: (_state, _ctx, cls) => rawOfClass(base, cls),
    helper(state, ctx, _fight, behaviour, mark) {
      calls.helpers.push({ behaviour, mark: { ...mark } });
      const land = state.meta.level.land;
      if (!rosters.find((l) => l.number === land)!.bodies.some((b) => b.fields['Behaviour']?.raw === behaviour)) return null;
      return ctx.modules.enemies.spawn(state, ctx, { body: bodyOfBehaviour(land, behaviour), form: 'helper', pos: { ...mark }, hpMult: 1, hp: null, slot: -1 });
    },
  };
  const role = make(frame);
  const { state, ctx, data } = base;
  const row = data.level(where.level).fights[where.fight]!;
  const land = state.meta.level.land;
  const size = role.bodySize(data, land);
  const ring = { x: state.rider.pos.x, y: state.rider.pos.y, r: role.ringR(data), locked: true };
  const pos = { x: ring.x + (ring.r - size.bodyR), y: ring.y };
  const body = addEnemy(state, {
    body: catalogueId(land, row.card), role: row.row.role!, hpClass: 'Boss', form: 'boss', owner: 'boss',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: size.bodyR, hurtRadius: size.hurtR,
    // The health of a test's boss: any amount; a role reads it as a share of the whole.
    hp: HEALTH, maxHp: HEALTH,
    spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss = {
    fight: where.fight, last: row.last, card: row.card, enemyId: body.id, stage: 'fight', warningUntil: state.clock.tick,
    ring, open: false, openUntil: 0, own: {},
  };
  state.clock.held = 'fight';
  out.role = role;
  out.kit = role.kitOf(data, land);
  out.fight = state.boss;
  out.body = body;
  role.begin(state, ctx, state.boss, body);
  return out;
}

/** The health of a test's boss: a stand-in of the fixture, no number of the game. */
export const HEALTH = 1000;

// ---------------------------------------------------------------------------------------------------
// Driving a role

/** The role's bag, as every role shapes its loop. */
export function loopOf(f: RoleFixture): LoopOwn {
  return ownOf<LoopOwn>(f.fight, f.role.key);
}

/**
 * The card's lane of a hazard, as a line with its half width: its two ends are the card's two ends. From the
 * box in its mark where it carries one (a lane's card: the card's rectangle for the paint, BUILD-36 1 (e));
 * else from the capsule that is told of a Bolt line (role.ts, boltOn: drawn in at both ends by its radius,
 * so its two rims are the line's two ends; a Bolt's track carries no box, rulings/LR490.md l.45).
 * A test that asks where a card's lane starts and ends reads it here, not off the told shape's middles.
 */
export function cardLane(h: Hazard): { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number } {
  const m = h.mark?.shape;
  if (m && m.kind === 'box') return { kind: 'capsule', x0: m.x - m.hx, y0: m.y - m.hy, x1: m.x + m.hx, y1: m.y + m.hy, r: m.w };
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error(`cardLane: the hazard ${h.id} is told as a ${s.kind}`);
  const length = Math.sqrt((s.x1 - s.x0) * (s.x1 - s.x0) + (s.y1 - s.y0) * (s.y1 - s.y0));
  if (!(length > 0)) throw new Error(`cardLane: the hazard ${h.id} is told as a point, no line to read`);
  const ux = (s.x1 - s.x0) / length;
  const uy = (s.y1 - s.y0) / length;
  return { kind: 'capsule', x0: s.x0 - ux * s.r, y0: s.y0 - uy * s.r, x1: s.x1 + ux * s.r, y1: s.y1 + uy * s.r, r: s.r };
}

type LaneOf = ReturnType<typeof cardLane>;
/** The box a lane's hazard carries in its mark for the paint: the card's rectangle, corners square (BUILD-36 1 (e)). */
export function boxOfLane(lane: LaneOf) {
  const box = shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, lane.r);
  // To nine places: the lane is read back from a box, so its sums are made twice.
  const near = (v: number) => expect.closeTo(v, 9) as unknown as number;
  return { kind: 'box' as const, x: near(box.x), y: near(box.y), hx: near(box.hx), hy: near(box.hy), w: near(box.w) };
}
/**
 * Whether a shape is the box a whole lane is told as: the card's rectangle, corners square, the box the mark
 * carries (role.ts, laneTold; the keeper's row O783), to nine places.
 */
export function sameLaneBox(shape: HazardShape, lane: LaneOf): boolean {
  const a = wholeOf(shape);
  if (a.kind !== 'box') return false;
  const b = shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, lane.r);
  const near = (x: number, y: number) => Math.abs(x - y) < 1e-9;
  return near(a.x, b.x) && near(a.y, b.y) && near(a.hx, b.hx) && near(a.hy, b.hy) && near(a.w, b.w);
}
/**
 * What is told of a whole Bolt line (role.ts, boltTold; the lead's ruling of the box readers' table): a
 * capsule as wide as the line, drawn in at both ends by its radius so it reaches past neither end of the
 * card. A lane is told as its box (`sameLaneBox`).
 */
export function toldOfLane(lane: LaneOf): LaneOf {
  const length = Math.sqrt((lane.x1 - lane.x0) * (lane.x1 - lane.x0) + (lane.y1 - lane.y0) * (lane.y1 - lane.y0));
  const ux = (lane.x1 - lane.x0) / length;
  const uy = (lane.y1 - lane.y0) / length;
  return { kind: 'capsule', x0: lane.x0 + ux * lane.r, y0: lane.y0 + uy * lane.r, x1: lane.x1 - ux * lane.r, y1: lane.y1 - uy * lane.r, r: lane.r };
}
/** Whether two capsules are the same to nine places (a shape built twice by different sums). */
export function sameCapsule(shape: HazardShape, b: LaneOf): boolean {
  // What the shape is: a holed one is read whole (wholeOf).
  const a = wholeOf(shape);
  if (a.kind !== 'capsule') return false;
  const near = (x: number, y: number) => Math.abs(x - y) < 1e-9;
  return near(a.x0, b.x0) && near(a.y0, b.y0) && near(a.x1, b.x1) && near(a.y1, b.y1) && near(a.r, b.r);
}
/** How far along a lane's way, from its start, a shape reaches: its back and its front (a lane's box; a Bolt line's capsule, either way it lies). */
export function reachAlong(lane: LaneOf, shape: HazardShape): { back: number; front: number; aside: number } {
  // A reach: a holed shape is read whole (wholeOf).
  const s = wholeOf(shape);
  const length = Math.sqrt((lane.x1 - lane.x0) * (lane.x1 - lane.x0) + (lane.y1 - lane.y0) * (lane.y1 - lane.y0));
  const ux = (lane.x1 - lane.x0) / length;
  const uy = (lane.y1 - lane.y0) / length;
  if (s.kind === 'box') {
    // A box: its four corners along the lane's way and aside of it (BoxShape: the half-length vector and the half width).
    const long = Math.sqrt(s.hx * s.hx + s.hy * s.hy);
    const nx = long > 0 ? -s.hy / long : 0;
    const ny = long > 0 ? s.hx / long : 0;
    const along: number[] = [];
    const aside: number[] = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const x = s.x + i * s.hx + j * nx * s.w - lane.x0;
      const y = s.y + i * s.hy + j * ny * s.w - lane.y0;
      along.push(x * ux + y * uy);
      aside.push(Math.abs(-x * uy + y * ux));
    }
    return { back: Math.min(...along), front: Math.max(...along), aside: Math.max(...aside) };
  }
  if (s.kind !== 'capsule') throw new Error(`reachAlong: a ${s.kind}`);
  const a0 = (s.x0 - lane.x0) * ux + (s.y0 - lane.y0) * uy;
  const a1 = (s.x1 - lane.x0) * ux + (s.y1 - lane.y0) * uy;
  const b0 = -(s.x0 - lane.x0) * uy + (s.y0 - lane.y0) * ux;
  const b1 = -(s.x1 - lane.x0) * uy + (s.y1 - lane.y0) * ux;
  return { back: Math.min(a0, a1) - s.r, front: Math.max(a0, a1) + s.r, aside: Math.max(Math.abs(b0), Math.abs(b1)) + s.r };
}

/** One world tick as the role sees it: the clock moves on and the frame calls its move. */
export function tick(f: RoleFixture): void {
  f.state.clock.tick += 1;
  f.role.move(f.state, f.ctx, f.fight, f.body);
}

export function ticks(f: RoleFixture, n: number): void {
  for (let i = 0; i < n; i++) tick(f);
}

/** Run ticks until a thing holds; throws if it never does. Gives the ticks run. */
export function until(f: RoleFixture, holds: () => boolean, what: string): number {
  // Long enough for many loops: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return i;
    tick(f);
  }
  throw new Error(`never reached: ${what}`);
}

export function untilPhase(f: RoleFixture, phase: string, attack?: string): number {
  return until(f, () => loopOf(f).phase === phase && (attack === undefined || loopOf(f).attack === attack), `${attack ?? ''} ${phase}`);
}

/** The phases the role went through, each with its attack and how many ticks it lasted, until a thing holds. */
export function phaseLog(f: RoleFixture, stop: () => boolean): { phase: string; attack: string; loop: number; ticks: number }[] {
  const log: { phase: string; attack: string; loop: number; ticks: number; key: string }[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = loopOf(f);
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    const last = log[log.length - 1];
    if (last && last.key === key) last.ticks += 1;
    else log.push({ phase: o.phase, attack: o.attack, loop: o.loop, ticks: 1, key });
    tick(f);
  }
  return log.map(({ phase, attack, loop, ticks: n }) => ({ phase, attack, loop, ticks: n }));
}

export function hazardById(f: RoleFixture, id: number): Hazard {
  const h = f.state.hazards.find((x) => x.id === id);
  if (!h) throw new Error(`no hazard ${id}`);
  return h;
}

/** The hazards of the boss that are not spent. */
export function standing(f: RoleFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent');
}

/** Put the rider at a place (the stub of the rider moves nobody). */
export function rideTo(f: RoleFixture, pos: Vec): void {
  f.state.rider.prev = { ...f.state.rider.pos };
  f.state.rider.pos = { ...pos };
}

export function events(f: RoleFixture, type: SimEvent['type']): SimEvent[] {
  return f.ctx.events.filter((e) => e.type === type);
}

// ---------------------------------------------------------------------------------------------------
// The moments of a boss (the contract's `bossBeat`; src/sim/boss/beats.ts, sayMoment)

/** A row of the plan's sound list as the data holds it (game-plan/sound/cues.tsv). */
const cueRow = (cue: string): Record<string, string | number | null> =>
  (soundCues as Record<string, Record<string, string | number | null>>)[cue] ?? {};

/**
 * The cues of the plan's sound list whose own name or whose words of when it plays hold a phrase
 * (game-plan/sound/cues.tsv, the columns `name` and `plays_when`), with the moment the data's sound triggers
 * key each by to a body, or to every body, under `bossBeat`. A test names a moment by the plan's words, and
 * types no cue's id.
 */
export function cuesNamed(body: string, words: RegExp): { cue: string; moment: string; row: Record<string, string | number | null> }[] {
  const out: { cue: string; moment: string; row: Record<string, string | number | null> }[] = [];
  for (const [cue, lines] of Object.entries(soundTriggers.cues)) {
    const row = cueRow(cue);
    if (!words.test(`${String(row['name'] ?? '')} | ${String(row['plays_when'] ?? '')}`)) continue;
    for (const l of lines) {
      const [who, moment] = l.key.split(SOUND_KEY_JOIN);
      if (l.trigger === 'bossBeat' && (who === body || who === SOUND_KEY_ANY)) out.push({ cue, moment: moment!, row });
    }
  }
  return out;
}

/** The moments of a phrase that the data keys to a body, or to every body: each word once. */
export function momentsNamed(body: string, words: RegExp): string[] {
  return [...new Set(cuesNamed(body, words).map((c) => c.moment))];
}

/** The one moment of a phrase that the data keys to a body: the test fails where it keys none, or more than one. */
export function momentNamed(body: string, words: RegExp): string {
  const found = momentsNamed(body, words);
  expect(found, `the moments of ${body} named ${String(words)}`).toHaveLength([words].length);
  return found[0]!;
}

/** The ticks the one cue of a phrase plays that the data keys to a body, by the length the plan's sound list gives it. */
export function cueTicksNamed(f: RoleFixture, body: string, words: RegExp): number {
  const cues = cuesNamed(body, words);
  expect(cues, `the cues of ${body} named ${String(words)}`).toHaveLength([words].length);
  const s = Number(cues[0]!.row['length_s']);
  expect(s).toBeGreaterThan(0);
  return f.ctx.ticks(s);
}

/** The moments of the boss said since a count of events, in the order said. */
export function momentsSince(f: RoleFixture, from: number): string[] {
  return (f.ctx.events.slice(from).filter((e) => e.type === 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[])
    .filter((e) => e.id === f.body.id && e.body === f.body.body)
    .map((e) => e.moment);
}

/** One tick, and the moments of the boss said in it. */
export function tickSaid(f: RoleFixture): string[] {
  const from = f.ctx.events.length;
  tick(f);
  return momentsSince(f, from);
}

/** How often a moment was said in a list of moments. */
export const timesSaid = (said: readonly string[], moment: string): number => said.filter((m) => m === moment).length;

/**
 * True when a point lies in a shape, read the way step 10 reads it (as helpers.ts). "Does this place
 * hurt" tests the hole: a place in a holed shape's hole is not inside it (touchesHoled, a body of no size).
 */
export function inside(s: HazardShape, p: Vec): boolean {
  if (isHoled(s)) return touchesHoled(s, p.x, p.y, 0, (whole) => inside(whole, p));
  switch (s.kind) {
    case 'box':
    case 'circle':
    case 'ring':
    case 'capsule':
      return awayFrom(s, p) <= 0;
    case 'sector': {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < s.rInner || d > s.rOuter) return false;
      const turn = Math.atan2(p.y - s.y, p.x - s.x) - s.dir;
      return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= s.halfAngle;
    }
  }
}

/** A point at a distance from a place, at an angle. */
export function at(from: Vec, angle: number, away: number): Vec {
  return { x: from.x + Math.cos(angle) * away, y: from.y + Math.sin(angle) * away };
}

/** A small length for a test that stands just inside or just outside an edge: no number of the game. */
export const NEAR = 1 / 1000;

/**
 * The rider's own reading of hazards that stay, played over the ticks they are live (src/sim/rider/words.ts:
 * wordsBegin, mayLand and wordsLanded, the three it calls in its step 10): on each tick `touched` names the
 * hazards he touches, and each that may land by its words lands. Gives the ticks at which a hit landed, a
 * tick once for each hit. His safety after a hit is not played: only the hazards' own words space the hits.
 */
export function landings(hazards: Hazard[], from: number, upTo: number, touched: (tick: number) => Hazard[]): number[] {
  const words: WordsOwn = {};
  const landed: number[] = [];
  for (let now = from; now < upTo; now++) {
    wordsBegin(words, hazards, now);
    for (const h of touched(now)) {
      if (!mayLand(words, h)) continue;
      wordsLanded(words, hazards, h, now);
      landed.push(now);
    }
  }
  return landed;
}

/**
 * Lingering ground's one shared clock (ENEMIES-bosses.md l.158: "touching any number of patches of the same
 * attack is one Graze at most once a second, on one shared clock"), asked of the patches of one cast as the
 * rider reads them: they stay, they are one group, and whichever of them he touches, all at once or one
 * after another, a hit lands at most once in lingering_ground_every_s. Gives the count of hits of a rider
 * who touches all of them through their whole life.
 */
export function sharedClock(f: RoleFixture, patches: Hazard[]): number {
  if (patches.length < 2) throw new Error('a shared clock is asked of two patches or more');
  const every = f.ctx.ticks(f.data.number('lingering_ground_every_s'));
  if (every < 2) throw new Error('the clock is shorter than two ticks: this test cannot tell it from none');
  const first = patches[0]!;
  const live = patches.map((h): Hazard => ({ ...h, phase: 'live' }));
  for (const h of patches) {
    if (h.once) throw new Error(`patch ${h.id} does not stay`);
    if (h.group !== first.id) throw new Error(`patch ${h.id} is of group ${String(h.group)}, the first of ${first.id}`);
    if (h.again === undefined || h.again === 'overlap' || h.again.every !== every) throw new Error(`patch ${h.id} lands again by ${JSON.stringify(h.again)}, the data's clock is ${every} ticks`);
  }
  const { liveAt, endAt } = first;
  const expected: number[] = [];
  for (let t = liveAt; t < endAt; t += every) expected.push(t);
  // He stands on all of them; he stands on one; he steps from one to the next every tick.
  const ways: ((tick: number) => Hazard[])[] = [() => live, () => [live[live.length - 1]!], (tick) => [live[(tick - liveAt) % live.length]!]];
  for (const way of ways) {
    const got = landings(live, liveAt, endAt, way);
    if (JSON.stringify(got) !== JSON.stringify(expected)) throw new Error(`hits landed at ${JSON.stringify(got)}, one clock of ${every} ticks lands at ${JSON.stringify(expected)}`);
  }
  return expected.length;
}

