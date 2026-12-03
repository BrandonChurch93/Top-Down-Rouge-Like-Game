// The Runner (game-plan/ENEMIES-bosses.md, section 2.6, l.530 to l.595): a boss that flees the rider round a
// larger ring with two gates, and leaves through one of them when its escape time runs out. Its kit cards:
// R1 Caltrop Spill, R2 Knife Flick, R3 Wheel and Gore and, on the stronger form, R4 Cart Fishtail.
//
// The loop (l.550): Caltrop Spill, rest, Knife Flick, rest, Wheel and Gore, opening. The stronger form plays
// the Cart Fishtail after the Knife Flick (l.587). No opening while it is running for the gate (l.550).
//
// Every number is read by its name from src/data/ (the settings `runner.*`, the land's Runner card's own
// settings, the kit cards R1 to R4). Counts and angles the data holds in a card's words and does not name yet
// are read off that card (cardMeasure, cardCount): WAITS for a name of the data agent.
//
// A land's signature changes this role only through RunnerSeams below (role.ts, Signature): the fight of a
// land with no signature handed in, and every seam a signature leaves out, plays the plain kit.
//
// WAITS FOR THE DATA AGENT (asked Dec 3, 2026; the plan's words of the role, in no card, so no card's words
// to read them off; no stand-in is typed, and what needs them stays off):
// - `runner.burst_s` (l.541 "Every 5.0 s it bursts to Sprint for 1.0 s"): until it is named the Runner never
//   bursts; `runner.burst_every_s` is read and waits with it.
// - `runner.helpers_at_s` (l.546 "let loose at 15 s"): until it is named no helper is let loose.
// - The name of the coins the stronger form's cart spills in a land other than the Keep (CART_COINS below).
//
// WAITS FOR CONTRACT 3 (asked of the mapper Dec 3, 2026; its answers of 12:47 AM MT in brackets):
// - The two gates in the ring wall and the gate that unbars [`ring.gates?: { dir, open }[]`]: the gate the
//   Runner rides for stands in this role's bag (`gate`), and nothing is written on the ring.
// - The Runner that got away [the event `bossEscaped`]: this role sets `escaped` in its bag on the tick it
//   reaches the gate and stands; the frame takes the body out, fades its helpers and pays (l.543).
// - The escape bar's stop while the fight is not live (l.542): the frame calls `move` only on a live tick, so
//   the clock of this role (`lived`) counts the ticks it was called on with its body in reach.
// - A solid block in its way to the gate (l.542 "it steers round it along the wall") [`field.raise`, read
//   through solidsOf]: until blocks stand in the contract it rides straight for the gate.
// - Lingering ground's one shared clock (l.157 "one Graze at most once a second"): the caltrops are hazards
//   that stay (`once` false); the rider's own safety after a hit is all that spaces their touches yet.
import { TAU } from '../../core/math';
import { bossCards, bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, proseNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { addHazard } from '../contract/index';
import type { BossFight, Ctx, DamageClass, Enemy, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { rad } from './kit';
import { angleTo, cardCount, cardMeasure, dist, held, holdInRing, layOwn, leadingBand, namedOrNull, ownOf, seamsOf, setOpen, stepBody, stepToward, strongerForm, tellSeconds, toRingWall, unitOf } from './role';
import type { Frame, LoopOwn, Ring, Role, RoleKit, Signature } from './role';

/** The key of fight.own this role keeps its state under. */
export const RUNNER_KEY = 'runner';

/** The helpers, by the roster's word for their behaviour (l.546 "the land's Pack Flankers"; l.105). */
const HELPER = 'Pack Flanker';

/**
 * The setting that names the coins the stronger form's cart spills as it thumps down (card R4, Recovery,
 * l.593 "spilling extra coins"), by land: the land's own card names it (LA1-borderland-keep.md l.181,
 * `fox.cart_thump.coins`). A name of the data, no number. WAITS: the cards of the other lands name theirs,
 * and the data gives no one way to find it; a land with no name here spills no extra coins.
 */
const CART_COINS: Record<number, SettingName> = { 1: 'fox.cart_thump.coins' };

export type RunnerAttack = 'caltrop' | 'flick' | 'gore' | 'cart';

export type RunnerPhase =
  /** The tick before its first attack: the entry has ended. */
  | 'start'
  /** It flees, and plays the attack of the loop's place once that card's When holds. */
  | 'run'
  | 'tell'
  | 'strike'
  | 'recovery'
  | 'rest'
  | 'opening'
  /** The escape time has run out: it rides for the gate (l.542). */
  | 'gate'
  /** It reached the gate: the frame takes it out. */
  | 'gone';

interface Card {
  /** The attack's name on its card. */
  name: string;
  tellS: number;
  recoveryS: number;
}

interface Line {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  length: number;
}

export interface RunnerKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening after the Wheel and Gore. */
  restS: number;
  openingS: number;
  /** Its gaits, in L a second (Run, and Sprint in a burst, l.541). */
  runLs: number;
  sprintLs: number;
  /** A burst starts every so many seconds and lasts so long; the length null while the data does not name it. */
  burstEveryS: number;
  burstS: number | null;
  /** The live seconds of the fight after which it leaves (l.542). */
  escapeS: number;
  /** The longest it can be out of reach in one go; nothing when it is always hittable (LR63). */
  unreachableMaxS: number;
  helperCap: number;
  helper: string;
  /** The live seconds of the fight at which the helpers are let loose; null while the data does not name it. */
  helpersAtS: number | null;
  /** The gold spill (l.545; LR91): the share of its health between two spills, what one spill holds, the sizes and the cap. */
  spill: { share: number; pouches: number; coins: number; pouchGold: number; coinGold: number; capGold: number };
  caltrop: Card & { class: DamageClass; withinL: number; count: number; radiusL: number; spacingL: number; lifeS: number };
  flick: Card & { class: DamageClass; withinL: number; count: number; fan: number; wideL: number; strikeS: number };
  gore: Card & { class: DamageClass; withinL: number; wideL: number; longL: number; travelS: number; leadingL: number };
  cart: Card & { class: DamageClass; withinL: number; reachL: number; halfAngle: number; strikeS: number; coins: number };
}

const cache = new WeakMap<SimData, Map<number, RunnerKit>>();

/** One of the land's Runner card's own settings, by the end of its name (`<runner>.spill.coins`, LR91). */
function ofLandCard(data: SimData, land: number, ending: string): number {
  const card = (bossCards[`LA${land}`] ?? []).find((c) => c.role === 'Runner');
  const name = card?.settings.find((s) => s.endsWith(ending));
  if (name === undefined) throw new Error(`the Runner's card of land ${land} names no setting that ends in ${ending}`);
  return data.number(name);
}

/** The Runner's kit in a land (the rest between attacks and the spill are the land's). */
export function runnerKit(data: SimData, land: number): RunnerKit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const ride = data.number('knight_ride_speed_L_s');
  const cartCoins = CART_COINS[land];
  const kit: RunnerKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_runner_L'),
    restS: rest,
    openingS: data.number('runner.opening_s'),
    runLs: data.number('speed_run') * ride,
    sprintLs: data.number('speed_sprint') * ride,
    burstEveryS: data.number('runner.burst_every_s'),
    burstS: namedOrNull(data, 'runner.burst_s'),
    escapeS: data.number('runner.escape_s'),
    unreachableMaxS: ofLandCard(data, land, '.unreachable_max_s'),
    helperCap: bossHelperCap('Runner'),
    helper: HELPER,
    helpersAtS: namedOrNull(data, 'runner.helpers_at_s'),
    spill: {
      share: data.number('runner.spill_every_share'),
      pouches: ofLandCard(data, land, '.spill.pouches'),
      coins: ofLandCard(data, land, '.spill.coins'),
      pouchGold: data.number('pouch'),
      coinGold: data.number('coin'),
      capGold: data.number('runner.trail_gold_cap'),
    },
    caltrop: {
      name: kitCard('R1').name,
      // Card R1, Strike (l.558): "Graze each touch".
      class: 'Graze',
      withinL: kitCardNumber('R1', 'When', 'within_L'),
      tellS: kitCardNumber('R1', 'Tell', 'time_s'),
      // "Recovery: none; the run goes on" (l.559).
      recoveryS: 0,
      // WAITS for a name: "five Landing rings" (l.556), a count the card writes as a word.
      count: cardCount('R1', 'Tell', /^(\w+) Landing rings/),
      radiusL: kitCardNumber('R1', 'Tell', 'radius_L'),
      spacingL: data.number('runner.caltrop.spacing_L'),
      lifeS: kitCardNumber('R1', 'Strike', 'for_s'),
    },
    flick: {
      name: kitCard('R2').name,
      // Card R2, Strike (l.570): "the knives fly. Hit each."
      class: 'Hit',
      withinL: kitCardNumber('R2', 'When', 'within_L'),
      tellS: kitCardNumber('R2', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('R2', 'Recovery'),
      // WAITS for names: "three Bolt lines in a fan of 30 degrees" (l.568), a count the card writes as a word
      // and the one angle of its Tell.
      count: cardCount('R2', 'Tell', /^(\w+) Bolt lines/),
      fan: rad(cardMeasure('R2', 'Tell', 'degree')),
      wideL: kitCardNumber('R2', 'Tell', 'wide_L'),
      strikeS: kitCardDurationS('R2', 'Strike'),
    },
    gore: {
      name: kitCard('R3').name,
      // Card R3, Strike (l.580): "Leading edge Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('R3', 'When', 'within_L'),
      tellS: data.number('runner.gore.tell_s'),
      // "Recovery: the opening (1.5 s), then it turns and runs" (l.581): the opening is runner.opening_s.
      recoveryS: 0,
      wideL: kitCardNumber('R3', 'Tell', 'wide_L'),
      longL: kitCardNumber('R3', 'Tell', 'long_L'),
      travelS: data.number('runner.gore.travel_s'),
      leadingL: data.number('boss_leading_edge_L'),
    },
    cart: {
      name: kitCard('R4').name,
      // Card R4, Strike (l.592): "the cart swings through the cone. Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('R4', 'When', 'within_L'),
      tellS: kitCardNumber('R4', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('R4', 'Recovery'),
      reachL: kitCardNumber('R4', 'Tell', 'reach_L'),
      // WAITS for a name: "Cone of 120 degrees" (l.590), the one angle of the field.
      halfAngle: rad(cardMeasure('R4', 'Tell', 'degree')) / 2,
      strikeS: kitCardDurationS('R4', 'Strike'),
      coins: cartCoins === undefined ? 0 : data.number(cartCoins),
    },
  };
  byLand.set(land, kit);
  return kit;
}

export type RunnerOwn = LoopOwn & {
  phase: RunnerPhase;
  attack: RunnerAttack | '';
  /** True in a fight of the stronger form: the loop has the Cart Fishtail. */
  strong: boolean;
  /** The ids of the hazards of the attack under way. */
  hazards: number[];
  /** The caltrops that lie: the id of each patch's hazard and the tick it ends (card R1). */
  patches: { id: number; until: Tick }[];
  /** Knife Flick: the knives' lines, locked with the tell. */
  knives: Line[];
  /** Wheel and Gore: the lane, locked with the tell, and where the body stood at the lock. */
  lane: Line;
  stood: { x: number; y: number };
  /** Where it heads, in radians. */
  head: number;
  /** The way it curves along the ring wall: one with the angle growing, minus one against it; and whether it rode along the wall on its last stride. */
  turn: number;
  wall: boolean;
  /** The ticks the escape clock has run (l.542). */
  lived: number;
  /** True once the escape time ran out: it finishes the attack under way and starts no other. */
  leaving: boolean;
  /** The gate that unbarred, the one it rides for: its place on the ring wall; null while both are barred. */
  gate: { x: number; y: number } | null;
  /** True from the tick it reached the gate: it got away (l.543). */
  escaped: boolean;
  /** The ticks since its last burst began, and the ticks of the burst that are left. */
  sinceBurst: number;
  burstLeft: number;
  /** True once its helpers were let loose (l.546). */
  helped: boolean;
  /** The spills its lost health has paid, and the gold of every coin this fight spilled (land 1 gold, before the field's factors). */
  spills: number;
  spilt: number;
  /** True while it stands open because its signature made it shy; and the place of the loop it takes up after. */
  shied: boolean;
  resume: number;
};

export function runnerOwn(fight: BossFight): RunnerOwn {
  return ownOf<RunnerOwn>(fight, RUNNER_KEY);
}

/**
 * The attacks of a loop, in order (l.550; the stronger form's Cart Fishtail "after Knife Flick", l.587).
 * PICK (l.550 writes a rest between every two attacks and l.587 names none for the slotted card): the land's
 * rest follows the Cart Fishtail as it follows the Knife Flick.
 */
function orderOf(own: RunnerOwn): RunnerAttack[] {
  return own.strong ? ['caltrop', 'flick', 'cart', 'gore'] : ['caltrop', 'flick', 'gore'];
}

const NO_LINE: Line = { x0: 0, y0: 0, x1: 0, y1: 0, length: 0 };

/** Where a fleeing body stands and how it rides: its place, where it heads, the side it keeps along the wall, and whether its last stride was along the wall. */
export interface Flight {
  x: number;
  y: number;
  head: number;
  turn: number;
  wall: boolean;
}

/**
 * The seams a land's signature may fill (role.ts, Signature). Every seam is optional and answers in plain
 * data; the role does the motion, the opening and the gold.
 */
export interface RunnerSeams {
  /** The fight begins: a signature that keeps state lays it here. */
  begin?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /**
   * One stride of its flight, of `stride` L from where it stands (`from`): where it stands after it. Null
   * leaves the stride to the role's own rule (fleeStep).
   */
  stride?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, from: Flight, stride: number): Flight | null;
  /**
   * Asked on every tick it flees with no attack under way and has not left for the gate: an answer makes it
   * shy. It stops, open for `openS` seconds, and spills `coins` coins (counted in runner.trail_gold_cap);
   * after it the loop goes on from its place.
   */
  shies?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; coins: number } | null;
  /** A tick on which it does not flee: it stands in a tell or an opening, charges, or rides for the gate. */
  halt?(state: State, ctx: Ctx, fight: BossFight): void;
}

/**
 * One stride of the Runner's flight (l.541): "always away from the rider, curving along the inside of the
 * ring wall so it never corners itself". The role's own rule, as a plain reckoning from a place: the role
 * rides by it, and a signature that shows the way ahead reckons the way by it.
 * PICK (the same line names no rule of the curve): it rides straight away from the rider; where that
 * stride would carry it into the wall it rides along the wall instead, to the side its way from the rider
 * leans. Along the wall it keeps the side it rides to, and turns back only when the rider is more ahead of
 * it than beside it: when its way from him leans against its ride by more than it leans out to the wall.
 * So a rider who comes straight at it does not pin it where the wall is farthest from him: it breaks along
 * the wall, and it neither stands nor dithers there.
 */
export function fleeStep(ring: Ring, bodyR: number, rider: Vec, from: Flight, stride: number): Flight {
  const away = angleTo(rider, from, from.head);
  let u = unitOf(away);
  let turn = from.turn;
  const out = dist(from, ring);
  let wall = false;
  if (out > 0) {
    const nx = (from.x - ring.x) / out;
    const ny = (from.y - ring.y) / out;
    const outward = u.x * nx + u.y * ny;
    if (out + outward * stride > ring.r - bodyR) {
      // Along the wall: the step at right angles to the line from the ring's middle.
      wall = true;
      const lean = u.y * nx - u.x * ny;
      if (from.wall) {
        if (-lean * turn > outward) turn = -turn;
      } else if (lean !== 0) {
        turn = lean > 0 ? 1 : -1;
      }
      u = { x: -ny * turn, y: nx * turn };
    }
  }
  let x = from.x + u.x * stride;
  let y = from.y + u.y * stride;
  // It stays inside the ring wall (holdInRing).
  const far = dist({ x, y }, ring);
  const most = ring.r - bodyR;
  if (far > most && far > 0) {
    x = ring.x + ((x - ring.x) / far) * most;
    y = ring.y + ((y - ring.y) / far) * most;
  }
  return { x: x + 0, y: y + 0, head: angleTo({ x: 0, y: 0 }, u, from.head) + 0, turn, wall };
}

/** The Runner, on the frame's hand. */
export function runner(frame: Frame, signs: readonly Signature<RunnerSeams>[] = []): Role<RunnerKit> {
  function kitFor(state: State, ctx: Ctx): RunnerKit {
    return runnerKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature, if one was handed in for this land. */
  function seamsFor(state: State): RunnerSeams | null {
    return seamsOf(signs, 'Runner', state.meta.level.land);
  }

  /** The helpers alive in the ring: the cap counts them all (l.107). */
  function liveHelpers(state: State): number {
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    return live;
  }

  function spendAll(state: State, own: RunnerOwn): void {
    for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'spent';
    own.hazards = [];
  }

  function phase(state: State, ctx: Ctx, own: RunnerOwn, name: RunnerPhase, seconds: number): void {
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
  }

  function tell(state: State, ctx: Ctx, own: RunnerOwn, attack: RunnerAttack, tellS: number): Tick {
    own.attack = attack;
    phase(state, ctx, own, 'tell', tellS);
    return own.until;
  }

  /**
   * True when the rider is behind it (cards R1 and R2, When).
   * PICK (l.555 and l.567 "the rider is behind it" name no angle): behind is the half of the floor at its
   * back, across the line through its middle at right angles to where it heads.
   */
  function behind(state: State, body: Enemy, own: RunnerOwn): boolean {
    const u = unitOf(own.head);
    const rider = state.rider.pos;
    return (rider.x - body.pos.x) * u.x + (rider.y - body.pos.y) * u.y < 0;
  }

  /** The back edge of its body: the hurt radius from its middle, against where it heads (as the front edge, l.153). */
  function backEdge(body: Enemy, own: RunnerOwn): Vec {
    const u = unitOf(own.head);
    return { x: body.pos.x - u.x * body.hurtRadius, y: body.pos.y - u.y * body.hurtRadius };
  }

  // -------------------------------------------------------------------------------------------------
  // The gold

  /**
   * One coin event: so many pouches and coins fall behind it (l.545; LR91). All the coins one Runner fight
   * spills are capped by runner.trail_gold_cap; "a coin event past the cap spills nothing" (l.545). The gold
   * is land 1 gold: the field alone multiplies by the land's factor, so the cap holds in the same gold.
   * PICK (l.545 "a coin event past the cap spills nothing" names no part spill): an event that would carry
   * the fight's coins past the cap spills nothing at all.
   * PICK (l.545 "a spray of coins behind it" names no places): evenly along the back half of its body's rim.
   */
  function spill(state: State, ctx: Ctx, fight: BossFight, body: Enemy, pouches: number, coins: number): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const gold = pouches * kit.spill.pouchGold + coins * kit.spill.coinGold;
    const things = pouches + coins;
    if (things <= 0 || own.spilt + gold > kit.spill.capGold) return;
    own.spilt += gold;
    const back = own.head + TAU / 2;
    for (let k = 0; k < things; k++) {
      const u = unitOf(back + ((k + 1 / 2) / things - 1 / 2) * (TAU / 2));
      const pos = { x: body.pos.x + u.x * body.radius + 0, y: body.pos.y + u.y * body.radius + 0 };
      if (k < pouches) ctx.modules.field.place(state, ctx, { kind: 'coin', pos, gold: kit.spill.pouchGold, line: 'pouch' });
      else ctx.modules.field.place(state, ctx, { kind: 'coin', pos, gold: kit.spill.coinGold, line: 'coin' });
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * Card R1, Caltrop Spill (l.553 to l.562): the card's count of Landing rings in a line behind it, rim to
   * rim (runner.caltrop.spacing_L from centre to centre), locked where it stands; the run goes on. A ring
   * whose middle lies beyond the ring wall is not laid (l.154).
   * PICK (l.556 "in a line behind it" names no start): the first ring's rim touches the back edge of its body.
   */
  function startCaltrop(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const c = kit.caltrop;
    const u = unitOf(own.head);
    const from = backEdge(body, own);
    const marks: Shape[] = [];
    for (let k = 0; k < c.count; k++) {
      const away = c.radiusL + k * c.spacingL;
      const at = { x: from.x - u.x * away + 0, y: from.y - u.y * away + 0 };
      if (dist(at, ring) <= ring.r) marks.push({ kind: 'circle', x: at.x, y: at.y, r: c.radiusL });
    }
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    // The way-out check (LR29; l.144): the rings lock together and are checked as one mark.
    if (marks.length === 0 || !frame.wayOut(state, ctx, fight, state.rider.pos, tellS, marks)) return plainInstead(state, ctx, fight, body);
    own.aim = own.head;
    const liveAt = tell(state, ctx, own, 'caltrop', tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(c.lifeS));
    const raw = frame.raw(state, ctx, c.class);
    own.hazards = marks.map((shape) =>
      addHazard(state, { ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape, liveAt, endAt, once: false, raw, own: {} }).id,
    );
  }

  /**
   * Card R2, Knife Flick (l.565 to l.573), the Runner's plain attack: the card's count of Bolt lines in a fan
   * of the card's angle, backward at the rider, from its body's edge to the ring wall (l.153, l.154, l.156).
   * `failed` says what follows when the check finds no way out of it: the rest (l.145).
   * PICK (l.568 "a fan of 30 degrees" names no reading of the angle): the angle is the whole fan, from its
   * first line to its last, and the middle of the fan is on the rider.
   * PICK (l.153 "a shot leaves from the weapon point the body card names (... the hand)"; the body card's
   * point WAITS for the data): the knives leave the edge of its body on the line to the rider.
   */
  function startFlick(state: State, ctx: Ctx, fight: BossFight, body: Enemy, failed: () => void): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const k2 = kit.flick;
    const aim = angleTo(body.pos, rider, own.head + TAU / 2);
    const u = unitOf(aim);
    const from = { x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius };
    const knives: Line[] = [];
    for (let k = 0; k < k2.count; k++) {
      const a = aim + (k2.count > 1 ? k / (k2.count - 1) - 1 / 2 : 0) * k2.fan;
      const d = unitOf(a);
      const length = toRingWall(ring, from, a);
      knives.push({ x0: from.x + 0, y0: from.y + 0, x1: from.x + d.x * length + 0, y1: from.y + d.y * length + 0, length });
    }
    const marks: Shape[] = knives.map((l) => ({ kind: 'capsule', x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, r: k2.wideL / 2 }));
    const tellS = tellSeconds(ctx.data, own, k2.tellS);
    // The knives lock together and are checked as one mark: "the gaps between them are too tight to count as
    // a way out" (l.572; LR471 (3) point 2).
    if (!frame.wayOut(state, ctx, fight, rider, tellS, marks)) return failed();
    own.aim = aim + 0;
    own.knives = knives;
    const liveAt = tell(state, ctx, own, 'flick', tellS);
    const endAt = liveAt + Math.max(1, ctx.ticks(k2.strikeS));
    const raw = frame.raw(state, ctx, k2.class);
    // A shot is spent by its first landed hit (l.156 "A volley is one attack: it can hit the knight once").
    own.hazards = marks.map((shape) =>
      addHazard(state, { ownerId: body.id, owner: 'boss', attack: k2.name, class: k2.class, phase: 'tell', shape, liveAt, endAt, once: true, raw, own: {} }).id,
    );
  }

  /** The plain attack in the place of an attack with no way out (l.144), or the rest if it has none either (l.145). */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    startFlick(state, ctx, fight, body, () => {
      const own = runnerOwn(fight);
      own.attack = '';
      phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
    });
  }

  /**
   * Card R3, Wheel and Gore (l.575 to l.583): it plants its feet and wheels round; a Charge lane of the
   * card's width and length from the front edge of its body toward the rider, drawn only up to the ring wall
   * (l.153, l.154).
   * PICK (l.578 "Charge lane 1.4 L wide and 5 L long" names no shape of its ends): a capsule whose round
   * ends lie inside the lane's length, so that the mark is no longer than the card's lane.
   */
  function startGore(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    const g = kit.gore;
    const aim = angleTo(body.pos, rider, own.head + TAU / 2);
    const u = unitOf(aim);
    const from = { x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius };
    const length = Math.min(g.longL, toRingWall(ring, from, aim));
    const lane: Line = { x0: from.x + 0, y0: from.y + 0, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0, length };
    const half = Math.min(g.wideL, length) / 2;
    const mark: Shape = {
      kind: 'capsule', x0: lane.x0 + u.x * half, y0: lane.y0 + u.y * half, x1: lane.x1 - u.x * half, y1: lane.y1 - u.y * half, r: g.wideL / 2,
    };
    const tellS = tellSeconds(ctx.data, own, g.tellS);
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    own.aim = aim + 0;
    own.head = own.aim;
    own.lane = lane;
    own.stood = { x: body.pos.x, y: body.pos.y };
    const liveAt = tell(state, ctx, own, 'gore', tellS);
    // "Its travel time is the clipped length divided by the card's pace" (l.154): the card's lane in
    // runner.gore.travel_s, a shorter lane in its share of that.
    const endAt = liveAt + Math.max(1, ctx.ticks((g.travelS * length) / g.longL));
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: g.name, class: g.class, phase: 'tell', shape: mark, liveAt, endAt, once: false, raw: frame.raw(state, ctx, g.class), own: {},
    });
    own.hazards = [hazard.id];
  }

  /**
   * Card R4, Cart Fishtail (the stronger form; l.587 to l.595): a cone of the card's angle and reach behind
   * the cart, locked where it stands; the run goes on.
   * PICK (l.589 "within 3 L of the cart" and l.590 "behind the cart" name no place of the cart; the body
   * card's WAITS for the data): the cart is hitched at the back edge of its body, and the range and the cone
   * are measured from there.
   */
  function startCart(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const c = kit.cart;
    const from = backEdge(body, own);
    const dir = angleTo(body.pos, from, own.head + TAU / 2);
    const mark: Shape = { kind: 'sector', x: from.x + 0, y: from.y + 0, rInner: 0, rOuter: c.reachL, dir: dir + 0, halfAngle: c.halfAngle };
    const tellS = tellSeconds(ctx.data, own, c.tellS);
    if (!frame.wayOut(state, ctx, fight, state.rider.pos, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    own.aim = dir + 0;
    const liveAt = tell(state, ctx, own, 'cart', tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: c.name, class: c.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + Math.max(1, ctx.ticks(c.strikeS)), once: false, raw: frame.raw(state, ctx, c.class), own: {},
    });
    own.hazards = [hazard.id];
  }

  // -------------------------------------------------------------------------------------------------
  // The loop

  /** The place of the loop is taken: it flees until that card's When holds. */
  function beginStep(state: State, ctx: Ctx, fight: BossFight, step: number): void {
    const own = runnerOwn(fight);
    own.step = step;
    own.attack = '';
    if (step >= orderOf(own).length) return open(state, ctx, fight);
    own.phase = 'run';
    own.from = state.clock.tick;
    own.until = state.clock.tick;
  }

  /**
   * The attack of the loop's place is played once its card's When holds.
   * PICK (l.550 gives the loop's order and each card's When a range, and no line says what the Runner does
   * at a place of the loop while that card's When does not hold; l.136 "a fixed order of attacks ... never a
   * random pick"): it flees on at that place and plays the card on the first tick its When holds. No attack
   * is skipped and none is played out of its range.
   * PICK (the cards' When name no points the ranges are measured between; the frame's pick for the Giant
   * Hook): from middle to middle, but for the Cart Fishtail, measured from the cart.
   */
  function seek(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const away = dist(body.pos, state.rider.pos);
    switch (orderOf(own)[own.step]) {
      case 'caltrop':
        if (away <= kit.caltrop.withinL && behind(state, body, own)) startCaltrop(state, ctx, fight, body);
        return;
      case 'flick':
        if (away <= kit.flick.withinL && behind(state, body, own)) plainInstead(state, ctx, fight, body);
        return;
      case 'cart':
        if (dist(backEdge(body, own), state.rider.pos) <= kit.cart.withinL) startCart(state, ctx, fight, body);
        return;
      case 'gore':
        if (away <= kit.gore.withinL) startGore(state, ctx, fight, body);
        return;
      default:
        return;
    }
  }

  /** The opening (l.552): it skids to a halt, open, for runner.opening_s. */
  function open(state: State, ctx: Ctx, fight: BossFight): void {
    const own = runnerOwn(fight);
    own.attack = '';
    // "No opening while it is running for the gate" (l.550).
    if (own.leaving) return toGate(state, ctx, fight);
    phase(state, ctx, own, 'opening', kitFor(state, ctx).openingS);
    setOpen(state, ctx, fight, true, own.until);
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.550). */
  function after(state: State, ctx: Ctx, fight: BossFight): void {
    const own = runnerOwn(fight);
    own.attack = '';
    if (own.leaving) return toGate(state, ctx, fight);
    if (own.step + 1 >= orderOf(own).length) return open(state, ctx, fight);
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
  }

  /**
   * The escape time has run out and no attack is under way (l.542): "The gate farthest from the knight
   * unbars ... and the Runner rides for it". The gates stand at the top and the bottom of the ring (LR277).
   * PICK (l.550 "No opening while it is running for the gate" names no end of an opening under way when the
   * time runs out): the opening closes at once and it rides.
   */
  function toGate(state: State, ctx: Ctx, fight: BossFight): void {
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const tick = state.clock.tick;
    const rider = state.rider.pos;
    // The top of the screen is where y is least.
    const top = { x: ring.x, y: ring.y - ring.r };
    const bottom = { x: ring.x, y: ring.y + ring.r };
    own.gate = dist(bottom, rider) > dist(top, rider) ? bottom : top;
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    own.attack = '';
    own.phase = 'gate';
    own.from = tick;
    own.until = tick;
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return beginStep(state, ctx, fight, 0);
      case 'tell': {
        for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'live';
        switch (own.attack) {
          case 'caltrop': {
            // "the caltrops land in the rings and stay ... Recovery: none; the run goes on" (l.558, l.559): the
            // patches lie on their own clock and what follows the attack follows at once.
            for (const id of own.hazards) {
              const h = state.hazards.find((x) => x.id === id);
              if (h) own.patches.push({ id, until: h.endAt });
            }
            own.hazards = [];
            return after(state, ctx, fight);
          }
          case 'flick':
            return phase(state, ctx, own, 'strike', kit.flick.strikeS);
          case 'cart':
            return phase(state, ctx, own, 'strike', kit.cart.strikeS);
          case 'gore': {
            const hazard = state.hazards.find((h) => h.id === own.hazards[0]);
            own.phase = 'strike';
            own.from = tick;
            own.until = hazard ? hazard.endAt : tick;
            return;
          }
          default:
            return;
        }
      }
      case 'strike':
        spendAll(state, own);
        if (own.attack === 'flick') return phase(state, ctx, own, 'recovery', kit.flick.recoveryS);
        if (own.attack === 'cart') {
          // "then thumps down, spilling extra coins (counted in runner.trail_gold_cap)" (l.593).
          spill(state, ctx, fight, body, 0, kit.cart.coins);
          return phase(state, ctx, own, 'recovery', kit.cart.recoveryS);
        }
        // Wheel and Gore: "Recovery: the opening" (l.581).
        return open(state, ctx, fight);
      case 'recovery':
        return after(state, ctx, fight);
      case 'rest':
        return beginStep(state, ctx, fight, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        if (own.shied) {
          // The opening of a shy is no loop's end: the loop goes on from its place.
          own.shied = false;
          return beginStep(state, ctx, fight, own.resume);
        }
        own.loop += 1;
        return beginStep(state, ctx, fight, 0);
      default:
        return;
    }
  }

  // -------------------------------------------------------------------------------------------------
  // The run

  /**
   * One stride of its flight: by the land's signature where it has a say (RunnerSeams.stride), else by the
   * role's own rule (fleeStep).
   */
  function flee(state: State, ctx: Ctx, fight: BossFight, body: Enemy, own: RunnerOwn, stride: number): void {
    const from: Flight = { x: body.pos.x, y: body.pos.y, head: own.head, turn: own.turn, wall: own.wall };
    const to = seamsFor(state)?.stride?.(state, ctx, fight, body, from, stride) ?? fleeStep(fight.ring!, body.radius, state.rider.pos, from, stride);
    body.pos.x = to.x;
    body.pos.y = to.y;
    own.head = to.head;
    own.turn = to.turn;
    own.wall = to.wall;
  }

  /**
   * Its signature makes it shy (RunnerSeams.shies): it stops in the opening pose, open for the seconds
   * given, and spills the coins given behind it, counted in the fight's gold (l.545).
   * PICK (LA1-borderland-keep.md l.176 "then stops in the opening pose ..., open" names no place of the
   * shy in the loop; l.550 writes the loop's one opening after the Wheel and Gore): a shy is no part of
   * the loop. After it the Runner takes the loop up where it was: the place it fled at, or the place after
   * the rest it was in.
   */
  function shy(state: State, ctx: Ctx, fight: BossFight, body: Enemy, openS: number, coins: number): void {
    const own = runnerOwn(fight);
    own.resume = own.phase === 'rest' ? own.step + 1 : own.step;
    own.shied = true;
    own.attack = '';
    phase(state, ctx, own, 'opening', openS);
    setOpen(state, ctx, fight, true, own.until);
    spill(state, ctx, fight, body, 0, coins);
  }

  /** What the body does in its phase on this tick. */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = runnerOwn(fight);
    const ring = fight.ring!;
    const tick = state.clock.tick;
    const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
    if (own.phase === 'opening' || own.phase === 'gone' || own.phase === 'start' || own.phase === 'gate' || own.attack === 'gore') seamsFor(state)?.halt?.(state, ctx, fight);
    if (own.phase === 'opening' || own.phase === 'gone' || own.phase === 'start') return;
    if (own.attack === 'gore') {
      // It stands through the tell ("the boar plants its forefeet", l.579) and charges its lane in the
      // strike: its front edge leads, and only the leading part hurts (l.155).
      if (own.phase !== 'strike') return;
      const lane = own.lane;
      const u = unitOf(own.aim);
      const front = lane.length * Math.min(1, share);
      body.pos.x = own.stood.x + u.x * front;
      body.pos.y = own.stood.y + u.y * front;
      holdInRing(ring, body);
      const hazard = state.hazards.find((h) => h.id === own.hazards[0]);
      if (hazard) hazard.shape = leadingBand(lane, kit.gore.wideL, Math.min(kit.gore.leadingL, lane.length), front);
      return;
    }
    if (own.attack === 'flick' && own.phase === 'strike') {
      // A knife covers its whole line in the strike's time (l.156) and hurts where it is on this tick: the
      // part of its line it flew through since the last.
      const before = Math.max(0, (tick - own.from) / Math.max(1, own.until - own.from));
      own.knives.forEach((l, k) => {
        const hazard = state.hazards.find((h) => h.id === own.hazards[k]);
        if (!hazard || hazard.phase === 'spent' || l.length <= 0) return;
        const ux = (l.x1 - l.x0) / l.length;
        const uy = (l.y1 - l.y0) / l.length;
        const a = l.length * before;
        const b = l.length * Math.min(1, share);
        hazard.shape = { kind: 'capsule', x0: l.x0 + ux * a, y0: l.y0 + uy * a, x1: l.x0 + ux * b, y1: l.y0 + uy * b, r: kit.flick.wideL / 2 };
      });
    }
    // The burst (l.541): every runner.burst_every_s it rides at Sprint for the burst's time. WAITS for the
    // data's name of that time: while it has none the Runner never bursts.
    if (kit.burstS !== null) {
      own.sinceBurst += 1;
      if (own.burstLeft > 0) own.burstLeft -= 1;
      if (own.sinceBurst >= ctx.ticks(kit.burstEveryS)) {
        own.sinceBurst = 0;
        own.burstLeft = ctx.ticks(kit.burstS);
      }
    }
    // Its gait; a slow of the weapons slows it (LR67).
    const stride = ((own.burstLeft > 0 ? kit.sprintLs : kit.runLs) * body.slowMult) / ctx.data.stepHz;
    if (own.phase === 'gate' && own.gate) {
      // It rides for the gate (l.542) and is through it when its body stands at the wall there.
      const out = ring.r - body.radius;
      const at = { x: ring.x + ((own.gate.x - ring.x) / ring.r) * out, y: ring.y + ((own.gate.y - ring.y) / ring.r) * out };
      own.head = angleTo(body.pos, at, own.head) + 0;
      if (stepToward(body, at, stride)) {
        own.escaped = true;
        own.phase = 'gone';
        own.from = tick;
        own.until = tick;
      }
      return;
    }
    flee(state, ctx, fight, body, own, stride);
    holdInRing(ring, body);
  }

  /** The helpers are let loose (l.546): up to the cap of the land's Pack Flankers, "to run at the rider's flank". */
  function loose(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const ring = fight.ring!;
    const rider = state.rider.pos;
    // PICK (l.546 names no place they enter at; l.107 "through the ring wall or on an entry mark"): through
    // the ring wall at the two ends of the line through the rider at right angles to the line from the Runner
    // to him, one on each of his flanks.
    const u = unitOf(angleTo(body.pos, rider, runnerOwn(fight).head));
    const flanks = [1, -1].map((side) => {
      const a = angleTo({ x: 0, y: 0 }, { x: -u.y * side, y: u.x * side }, 0);
      const reach = toRingWall(ring, rider, a);
      const d = unitOf(a);
      return { x: rider.x + d.x * reach + 0, y: rider.y + d.y * reach + 0 };
    });
    let room = kit.helperCap - liveHelpers(state);
    for (const mark of flanks) {
      if (room <= 0) break;
      if (frame.helper(state, ctx, fight, kit.helper, mark)) room -= 1;
    }
  }

  return {
    role: 'Runner',
    key: RUNNER_KEY,
    kitOf: runnerKit,
    ringR: (data) => data.number('boss_arena_radius_runner_L'),
    bodySize: (data, land) => {
      const kit = runnerKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<RunnerOwn>(fight, RUNNER_KEY, {
        phase: 'start',
        attack: '',
        step: 0,
        loop: 0,
        from: state.clock.tick,
        until: 0,
        aim: 0,
        rose: false,
        unheld: 0,
        strong: strongerForm(state, ctx, fight),
        hazards: [],
        patches: [],
        knives: [],
        lane: { ...NO_LINE },
        stood: { x: body.pos.x, y: body.pos.y },
        // It heads away from the rider from the first.
        head: angleTo(state.rider.pos, body.pos, 0) + 0,
        turn: 1,
        wall: false,
        lived: 0,
        leaving: false,
        gate: null,
        escaped: false,
        sinceBurst: 0,
        burstLeft: 0,
        helped: false,
        spills: 0,
        spilt: 0,
        shied: false,
        resume: 0,
      });
      seamsFor(state)?.begin?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const kit = kitFor(state, ctx);
      const own = runnerOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        // The caltrops that lay their time are taken up.
        if (own.patches.some((p) => tick >= p.until)) {
          for (const h of state.hazards) if (own.patches.some((p) => p.id === h.id && tick >= p.until)) h.phase = 'spent';
          own.patches = own.patches.filter((p) => tick < p.until);
        }
        if (own.phase === 'gone') return;
        // The escape clock (l.542): it runs on every live tick on which the Runner can be hit (LR63).
        if (own.phase !== 'start' && body.targetable) own.lived += 1;
        if (!own.leaving && own.lived >= ctx.ticks(kit.escapeS)) own.leaving = true;
        // The helpers (l.546). WAITS for the data's name of their time: while it has none, none is let loose.
        if (!own.helped && !own.leaving && kit.helpersAtS !== null && own.lived >= ctx.ticks(kit.helpersAtS)) {
          own.helped = true;
          loose(state, ctx, fight, body);
        }
        // A Freeze holds its run, its rest, its recovery and its opening, and no tell and no strike (LR67).
        if (own.phase !== 'start' && held(state, fight, body, own, own.phase === 'tell' || own.phase === 'strike')) return;
        if (own.phase !== 'run' && own.phase !== 'gate' && tick >= own.until) next(state, ctx, fight, body);
        // "When it runs out, the Runner finishes the attack under way and starts no other" (l.542).
        if (own.leaving && (own.phase === 'run' || own.phase === 'rest' || own.phase === 'opening')) toGate(state, ctx, fight);
        // The land's signature may make it shy while it flees with no attack under way. "It never takes
        // away a tell" (l.674): an attack under way is played out first.
        if (!own.leaving && (own.phase === 'run' || own.phase === 'rest')) {
          const shies = seamsFor(state)?.shies?.(state, ctx, fight, body);
          if (shies) shy(state, ctx, fight, body, shies.openS, shies.coins);
        }
        if (own.phase === 'run') seek(state, ctx, fight, body);
        act(state, ctx, fight, body);
      });
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent, an opening closes, it rests for the seconds given and
     * starts its loop again from the first attack, with plain tells. The escape clock keeps its count, and a
     * Runner on its way to the gate rides on.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = runnerOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      for (const h of state.hazards) if (h.owner === 'boss' && h.ownerId === body.id) h.phase = 'spent';
      own.hazards = [];
      own.patches = [];
      own.knives = [];
      own.rose = true;
      if (own.phase === 'gate' || own.phase === 'gone') return;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      own.attack = '';
      own.shied = false;
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      body.vel.x = 0;
      body.vel.y = 0;
    },

    /**
     * The gold spill (l.545): "each time it loses a fifth of its health its chest spills a spray of coins
     * behind it" (runner.spill_every_share), the land's own pouches and coins (LR91). The fifths are counted
     * as whole parts of its health, so that no rounding of the share loses one.
     */
    hit(state, ctx, fight, body) {
      const kit = kitFor(state, ctx);
      const own = runnerOwn(fight);
      const parts = Math.round(1 / kit.spill.share);
      const lost = body.maxHp - body.hp;
      while (own.spills < parts && lost * parts >= (own.spills + 1) * body.maxHp) {
        own.spills += 1;
        spill(state, ctx, fight, body, kit.spill.pouches, kit.spill.coins);
      }
    },
  };
}
