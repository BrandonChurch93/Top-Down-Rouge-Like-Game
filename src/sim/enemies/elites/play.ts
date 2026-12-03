// The machine that plays a named elite's cards (./cards.ts) on the enemies' frame (../frame.ts): the second
// hand of the enemies' module. The module keeps the body (its place and motion between attacks, the push, the
// guard, the freeze, the leaving) and calls this hand once a tick for a body it plays; the hand chooses a card
// by its "When", runs its acts (tell, strike, pause), lays its marks as hazards and moves the shapes that move.
// Between cards the body is the module's, but where the hand keeps its distance to the rider (keepBand below).
//
// Its own state is one bag under `enemy.ai.elite` (PICK, agreed with the module's owner on Dec 3, 2026: the
// module's keys of ../frame.ts CardKeys are written beside it, so its guard, push share and crowd read the body
// as any other). The bag is plain JSON: a save carries it.
import { hypot } from '../../../core/math';
import { catalogue } from '../../../data/index';
import { addHazard, enemyById, firstHit, sharedStatus, solidsOf } from '../../contract/index';
import type { Barrier, Ctx, DataId, Enemy, Hazard, JsonObject, Shape, Solid, State, Vec } from '../../contract/index';
import type { CardKeys, Gait, GuardPose, Hand, HandSays, Host } from '../frame';
import { bearing, dist, faceRider, linked } from '../hand';
import { births, cardsOfElite } from './cards';
import type { Act, Card, Lock, Look, Mark, Motion, Whom } from './cards';
import { eliteBand, eliteGait, eliteHas, eliteNumber, rosterGait } from './reads';
import type { EliteBand } from './reads';

/** A hazard of this hand that still runs: its id, its group, its cast and the tick it ends. */
interface Rec { id: number; g: number; cast: number; end: number }
/** A mark that is laid later: the tick, and where it stands in the cards. */
interface Later { at: number; card: number; act: number; mark: number; cast: number; lock: Lock }

/** The hand's bag of one body. */
export interface EliteBag {
  /** The tick each card is free again. */
  cds: number[];
  /** The card under way, or -1. */
  card: number;
  act: number;
  st: 'idle' | 'tell' | 'strike' | 'pivot' | 'chain' | 'recover';
  until: number;
  /** The first tick of the strike under way. */
  start: number;
  lock: Lock | null;
  /** The card a chain began with, or -1: its cooldown starts with the last card's (l.372). */
  first: number;
  cast: number;
  /** The rush was cut at a solid. */
  halt: number;
  hz: Rec[];
  /** The groups that landed, as 'cast:group'. */
  landed: string[];
  later: Later[];
  /** The sites of the summon under way. */
  spots: Vec[];
  /** The ids of the children this body raised. */
  adds: number[];
  /** The guard's pose this tick; the module reads it in enemies.damage. */
  guard: GuardPose;
  /** What was left of each cooldown when the body left (ENEMIES-bosses.md l.71). */
  left: number[];
  /** The bodies the last rally linked, the tick their links end, and the tick of its one refresh (-1: none waits). */
  rallied: number[];
  rallyUntil: number;
  refreshAt: number;
  /** The zone a rally planted (Solar Standard, l.275): its place, its reach, its end, its count; null when none stands. */
  zone: Zone | null;
  /** Between cards: he is backing off from the rider (keepBand), until he is clear again. */
  back: boolean;
  /** The body holds a place of the land's shared count (`takePlace`, `givePlace`). */
  place: boolean;
}

/** `tether`: how far from the zone's place its caster may stand while it lasts, in L; null when the card names none. */
interface Zone { x: number; y: number; r: number; until: number; targets: number; speedOnly: boolean; tether: number | null; gaits: string[] | null; ownLand: boolean }

const names = new Map<DataId, { name: string; land: string } | null>();
/** The shown name and the land of a body of the catalogue. */
function bodyOf(id: DataId): { name: string; land: string } | null {
  let found = names.get(id);
  if (found !== undefined) return found;
  found = null;
  for (const group of Object.values(catalogue)) {
    const item = group.items[id];
    const name = item?.['Shown name']?.raw;
    const land = item?.['Land']?.raw;
    if (name && land) found = { name, land };
  }
  names.set(id, found);
  return found;
}

/** The id of a body by its shown name in a land. */
function idOf(name: string, land: string): DataId {
  for (const group of Object.values(catalogue)) {
    for (const [id, item] of Object.entries(group.items)) {
      if (item['Shown name']?.raw === name && item['Land']?.raw === land) return id;
    }
  }
  throw new Error(`The catalogue holds no body "${name}" in ${land}`);
}

function cardsFor(ctx: Ctx, e: Enemy): Card[] {
  const body = bodyOf(e.body);
  return body ? cardsOfElite((s) => ctx.ticks(s), ctx.data.stepHz, body.name) : [];
}

/** The elites this hand holds: the names after the comma of its 32 headings. Read with any step rate. */
const held = new Map<DataId, boolean>();

export function bagOf(e: Enemy, cards: number): EliteBag {
  let bag = e.ai['elite'] as unknown as EliteBag | undefined;
  if (!bag) {
    bag = {
      cds: Array.from({ length: cards }, () => 0), card: -1, act: 0, st: 'idle', until: 0, start: 0, lock: null, first: -1,
      cast: 0, halt: 0, hz: [], landed: [], later: [], spots: [], adds: [], guard: 'up', left: [],
      rallied: [], rallyUntil: 0, refreshAt: -1, zone: null, back: false, place: false,
    };
    e.ai['elite'] = bag as unknown as JsonObject;
  }
  return bag;
}

function keys(e: Enemy): CardKeys {
  return e.ai as unknown as CardKeys;
}

function lockOn(state: State, e: Enemy): Lock {
  const r = state.rider;
  const k = keys(e);
  const dx = r.pos.x - e.pos.x;
  const dy = r.pos.y - e.pos.y;
  const d = hypot(dx, dy);
  // PICK (ENEMIES-elites.md l.218 "falls back to the rider's last facing bearing"): the rider's facing is left
  // or right, so the fallback is the ground's x that way.
  const speed = hypot(r.vel.x, r.vel.y);
  return {
    ox: e.pos.x, oy: e.pos.y,
    ux: d > 0 ? dx / d : k.fx, uy: d > 0 ? dy / d : k.fy,
    ax: r.pos.x, ay: r.pos.y,
    vx: speed > 0 ? r.vel.x / speed : r.facing, vy: speed > 0 ? r.vel.y / speed : 0,
  };
}

/** The roles no rally links (ENEMIES-elites.md l.42 "Banners, Sappers, Plunderers, Fliers, Burrowers"): the plan's role words. */
const NO_RALLY: readonly string[] = ['War Banner', 'Sapper', 'Plunderer', 'Flier', 'Burrower'];

/** The word of a body's gait: the roster's (./reads.ts, rosterGait), kept once read. */
const gaits = new Map<DataId, string | null>();
function gaitOf(id: DataId): string | null {
  let found = gaits.get(id);
  if (found !== undefined) return found;
  const body = bodyOf(id);
  found = body ? rosterGait(body.land, body.name) : null;
  gaits.set(id, found);
  return found;
}

/**
 * The bodies a rally of `who` may link inside `r` L of a place: the nearest first, ties by arrival (the rules
 * are at `regulars` below). `land` is the caster's own.
 */
function eligibleNear(state: State, at: Vec, r: number, who: Whom, land: string | null): Enemy[] {
  return state.enemies
    .filter((o) => o.owner === 'enemies' && o.form === 'regular' && !o.gone && !NO_RALLY.includes(o.role) && !linked(state, o)
      && (who.gaits === null || who.gaits.includes(gaitOf(o.body) ?? '')) && (!who.ownLand || (land !== null && bodyOf(o.body)?.land === land))
      && hypot(o.pos.x - at.x, o.pos.y - at.y) <= r)
    .sort((a, b) => hypot(a.pos.x - at.x, a.pos.y - at.y) - hypot(b.pos.x - at.x, b.pos.y - at.y) || a.spawnTick - b.spawnTick || a.id - b.id);
}

function lookAt(state: State, e: Enemy, bag: EliteBag, fresh: number): Look {
  const tick = state.clock.tick;
  const d = hypot(state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y);
  return {
    state, e, d, fresh,
    cool: (card) => tick < (bag.cds[card] ?? 0),
    // The When of the five rallies: l.42 "eligible unlinked walking regular", l.119 "eligible walking or running
    // Weald regular", l.206 "unlinked mire regular", l.272 "eligible unlinked walking desert regular", l.551
    // "eligible unlinked walking LA8 statue regular"; the pick of l.42: "nearest walking regulars (ties by
    // arrival; excludes bosses, lords, elites, Banners, Sappers, Plunderers, Fliers, Burrowers underground,
    // children)". "Unlinked" is the module's read (`linked` of ../hand, D's ruling of Dec 3, 2026).
    // PICK (ENEMIES-behaviours.md l.414 "One link per ally, no stacking or re-roll during its life"; l.119 and
    // l.122 of Pack Snarl do not say "unlinked"): a linked body is not a target of any of the five rallies.
    // The gait and the land each line names are the card's `who` (./cards.ts, Whom), read of the roster: the
    // body's gait word by its land and name, and its land of the catalogue (the manager's BUILD-24, point 2).
    // PICK (the state holds no word for "underground"): a Flier or a Burrower is left out wherever it is, as
    // the War Banner's hand leaves it out.
    // WAITS: "children" need the child form (CONTRACT 3); a child of this hand is of another form already.
    regulars: (r, who) => eligibleNear(state, e.pos, r, who, bodyOf(e.body)?.land ?? null),
    adds: bag.adds.length,
    lock: () => lockOn(state, e),
  };
}

function hazardOf(state: State, id: number): Hazard | undefined {
  return state.hazards.find((h) => h.id === id);
}

/** The count of the shots that fly as one group with a mark of an act: 0 for a mark of no group or no shot. */
function flockOf(marks: Mark[], at: number): number {
  const m = marks[at]!;
  return m.form === 'shot' && m.group > 0 ? marks.filter((o) => o.form === 'shot' && o.group === m.group).length : 0;
}

/** True for a shot that is loosed: it flies on whatever holds its caster (ENEMIES-elites.md l.20). */
function loosed(h: Hazard): boolean {
  return h.own['elite'] === true && h.own['form'] === 'shot' && h.phase === 'live';
}

/**
 * "Wait for both bolts to leave play before next cast" (ENEMIES-elites.md l.144), "Next cast waits until both
 * split rays finish" (l.287), "Wait until all shards leave play before next cast" (l.342): no card begins while
 * a thing its last cast laid is in play.
 * PICK (the three lines say "next cast" on the card's own Recovery): the next cast of that card; the body's
 * other card is not held by it.
 */
function inPlay(state: State, e: Enemy, bag: EliteBag, at: number, card: Card): boolean {
  if (bag.later.some((l) => l.card === at)) return true;
  return state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.own['elite'] === true && h.attack === card.name && h.phase !== 'spent');
}

/**
 * What ends a danger mark and a shot of the elites (l.20): "danger marks and projectiles clip strictly at
 * solid boundary walls (plus LA4 Sand Ridges for floor-level shots), never at field pillars". The walls are
 * the solids of the class 'wall' (CONTRACT 3, S2); a Sand Ridge is a barrier that says it stops shots (S1).
 */
function wallsOf(state: State, shots: boolean): Solid[] {
  return solidsOf(state).filter((s) => s.class === 'wall' || (shots && s.class === 'barrier' && (s as Barrier).stopsShots === true));
}

/**
 * How far a line of `len` L from (x, y) along (ux, uy) is open before the first of `solids`.
 * PICK (l.20 names the clip and no test of it): a lane or a shot ends where its centre line first meets the
 * wall, so a lane that runs beside a wall is not cut by its own width. To undo: hand the half width to firstHit.
 */
function openTo(solids: readonly Solid[], x: number, y: number, ux: number, uy: number, len: number): number {
  if (solids.length === 0 || !(len > 0)) return len;
  const hit = firstHit(solids, x, y, x + ux * len, y + uy * len);
  return hit ? len * hit.t : len;
}

/** The key under which a shot that a wall stopped is kept beside the groups that landed (`EliteBag.landed`). */
function stoppedKey(cast: number, group: number): string {
  return `${cast}:${group}:wall`;
}

/** Lay one mark of a card as a hazard in its tell. */
function lay(state: State, e: Enemy, host: Host, bag: EliteBag, card: Card, m: Mark, lock: Lock, cast: number, toKeys: boolean, flock = 0): void {
  // "Direct rider impact, a solid boundary wall, or an LA4 Sand Ridge stops the orb cleanly as a harmless
  // termination with NO Stage 2 split" (l.286).
  if (m.unless > 0 && (bag.landed.includes(`${cast}:${m.unless}`) || bag.landed.includes(stoppedKey(cast, m.unless)))) return;
  const tick = state.clock.tick;
  const laid = m.make(lock);
  // "Clips at solid masonry" (l.88): a lane that clips is laid no further than its way is clear, so the mark
  // on the ground ends where the strike will. PICK (the frame gives the way of the body, `host.way`, and no
  // way of a thing as wide as the lane; l.88 names no width for the test): the lane is clear as far as the
  // caster's own body could go along it. To undo: `clip` on the card's motion in ./cards.ts.
  const sweep = laid.motion;
  if (sweep.k === 'sweep' && sweep.clip === true && laid.shape.kind === 'capsule') {
    sweep.open = sweep.len * host.way(e, sweep.ux * sweep.len, sweep.uy * sweep.len);
    laid.shape = { ...laid.shape, x1: sweep.x + sweep.ux * sweep.open, y1: sweep.y + sweep.uy * sweep.open };
  }
  // A shot's line is drawn as far as its first wall, and a strip's lane likewise (l.20; l.143, l.341, l.519).
  if (sweep.k === 'sweep' && sweep.walls === true && laid.shape.kind === 'capsule') {
    sweep.open = openTo(wallsOf(state, true), sweep.x, sweep.y, sweep.ux, sweep.uy, sweep.len);
    laid.shape = { ...laid.shape, x1: sweep.x + sweep.ux * sweep.open, y1: sweep.y + sweep.uy * sweep.open };
  }
  if (m.form === 'strip' && sweep.k === 'stand' && laid.shape.kind === 'capsule') {
    const c = laid.shape;
    const len = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
    if (len > 0) {
      const ux = (c.x1 - c.x0) / len;
      const uy = (c.y1 - c.y0) / len;
      const open = openTo(wallsOf(state, false), c.x0, c.y0, ux, uy, len);
      laid.shape = { ...c, x1: c.x0 + ux * open, y1: c.y0 + uy * open };
    }
  }
  const liveAt = tick + m.tell;
  // PICK (the contract holds no mark apart from a hazard; CONTRACT 3 asks one): a neutral mark is a hazard
  // that ends on the tick its tell does, so it is drawn as a tell and never hurts (as the module's Bolt line).
  // PICK (the cards give a strike's time and, for most, no shorter time of harm): a mark with no time of its
  // own hurts for the whole strike; a `once` hazard lands one hit in it.
  const endAt = m.cls ? liveAt + Math.max(1, m.live) : liveAt;
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: m.cls ?? 'Graze', phase: 'tell', shape: laid.shape,
    liveAt, endAt, once: true, raw: m.cls ? host.raw(m.cls) : 0,
    own: { elite: true, form: m.form, harm: m.cls !== null, g: m.group, cast, flock, m: laid.motion as unknown as JsonObject },
    // CONTRACT 3, H6: the tick its tell began.
    tellAt: tick,
    // CONTRACT 3, H4: a mark on the ground that never hurts says so (the class beside it says nothing).
    ...(m.cls ? {} : { effect: 'none' as const }),
  });
  // CONTRACT 3, H2: the marks of one cast that share one hit carry one number, "a hazard id of the cast": the
  // id of the first of them that still stands, and its own id for the first. This hand keeps its own count of
  // what landed (`bag.landed`) beside it, so a mark laid after every other of its group is gone is spent by
  // this hand on the tick it is laid, whatever number it carries.
  if (m.group > 0) {
    const mate = bag.hz.find((r) => r.cast === cast && r.g === m.group);
    h.group = (mate ? hazardOf(state, mate.id)?.group : undefined) ?? h.id;
  }
  bag.hz.push({ id: h.id, g: m.group, cast, end: endAt });
  const k = keys(e);
  if (toKeys && k.hz === -1) k.hz = h.id;
}

/** The live shape of a mark that moves, on the `at`-th of its `n` live ticks. */
function moved(state: State, m: Motion, at: number, n: number, e: Enemy | null, host: Host | null): Shape | null {
  if (m.k === 'body') {
    if (e === null || host === null) return null;
    // The leading box of a rush. PICK (l.111 names the box "leading" and its two sizes, not where it begins):
    // it begins at the body's centre and reaches its depth ahead, a capsule as every lane of this folder (the
    // PICK of ./cards.ts). "Clipped inside lane" (l.111, l.442): no further than the lane's end; and no further
    // than the way is clear, so a solid ahead ("halt that lunge without extra wall damage") shields what is past it.
    const gone = (e.pos.x - m.ox) * m.ux + (e.pos.y - m.oy) * m.uy;
    const lead = Math.max(0, Math.min(m.lead * host.way(e, m.ux * m.lead, m.uy * m.lead), m.len - gone));
    return { kind: 'capsule', x0: e.prev.x, y0: e.prev.y, x1: e.pos.x + m.ux * lead, y1: e.pos.y + m.uy * lead, r: m.r };
  }
  if (m.k === 'sweep') {
    // The head goes out at the card's own speed (its whole length over the strike's time) and stops where the
    // lane ends: at the solid that stood in it at the lock, or at one that rose since (as a rush is halted).
    let open = m.open ?? m.len;
    if (m.clip === true && e !== null && host !== null) open = Math.min(open, m.len * host.way(e, m.ux * m.len, m.uy * m.len));
    // A shot ends at a wall, and at a ridge that rose since it was warned ("an already warned Bolt ... can only
    // become shorter, never change direction", ENEMIES-behaviours.md l.564).
    if (m.walls === true) open = Math.min(open, openTo(wallsOf(state, true), m.x, m.y, m.ux, m.uy, m.len));
    const s1 = Math.min((m.len * (at + 1)) / n, open);
    const s0 = Math.min(Math.max(0, (m.len * at) / n - m.back), s1);
    return { kind: 'capsule', x0: m.x + m.ux * s0, y0: m.y + m.uy * s0, x1: m.x + m.ux * s1, y1: m.y + m.uy * s1, r: m.r };
  }
  if (m.k === 'grow') {
    const r0 = m.r0 + ((m.r1 - m.r0) * at) / n;
    const r1 = m.r0 + ((m.r1 - m.r0) * (at + 1)) / n;
    return { kind: 'ring', x: m.x, y: m.y, rInner: Math.max(0, r0 - m.thick), rOuter: r1 };
  }
  return null;
}

/** The marks that are due, the phases, the shapes that move and the groups that land once. */
function tend(state: State, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): void {
  const tick = state.clock.tick;
  if (bag.later.length > 0) {
    const due = bag.later.filter((l) => l.at <= tick);
    bag.later = bag.later.filter((l) => l.at > tick);
    for (const l of due) {
      const card = cards[l.card]!;
      lay(state, e, host, bag, card, card.acts[l.act]!.marks[l.mark]!, l.lock, l.cast, false, flockOf(card.acts[l.act]!.marks, l.mark));
    }
  }
  // A mark that went before its end has landed (the rider spends a `once` hazard on a landed hit): its group lands once.
  const kept: Rec[] = [];
  for (const rec of bag.hz) {
    const h = hazardOf(state, rec.id);
    if (!h || h.phase === 'spent') {
      if (tick < rec.end && rec.g > 0 && !bag.landed.includes(`${rec.cast}:${rec.g}`)) bag.landed.push(`${rec.cast}:${rec.g}`);
      continue;
    }
    kept.push(rec);
  }
  bag.hz = [];
  for (const rec of kept) {
    const h = hazardOf(state, rec.id)!;
    if (rec.g > 0 && bag.landed.includes(`${rec.cast}:${rec.g}`)) {
      h.phase = 'spent';
      continue;
    }
    if (h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
    if (tick >= h.endAt) {
      h.phase = 'spent';
      continue;
    }
    if (h.phase === 'live') {
      const m = h.own['m'] as unknown as Motion;
      if (m.k === 'body' && bag.halt === 1) {
        h.phase = 'spent';
        continue;
      }
      const shape = moved(state, m, tick - h.liveAt, h.endAt - h.liveAt, e, host);
      if (shape) h.shape = shape;
    }
    bag.hz.push(rec);
  }
  // The groups of casts whose marks are all gone are forgotten.
  if (bag.landed.length > 0) bag.landed = bag.landed.filter((key) => key.startsWith(`${bag.cast}:`) || bag.hz.some((r) => key === `${r.cast}:${r.g}`) || bag.later.some((l) => key.startsWith(`${l.cast}:`)));
  bag.adds = bag.adds.filter((id) => { const c = enemyById(state, id); return c !== undefined && !c.gone; });
}

/** The first tick of an act: the lock, the module's keys, the marks. */
function beginAct(state: State, e: Enemy, host: Host, bag: EliteBag, cards: Card[], at: number, lock: Lock): void {
  const tick = state.clock.tick;
  const card = cards[bag.card]!;
  const act = card.acts[at]!;
  const k = keys(e);
  bag.act = at;
  bag.st = 'tell';
  bag.until = tick + act.tell;
  bag.lock = lock;
  bag.halt = 0;
  bag.guard = 'up';
  k.st = 'tell';
  k.until = bag.until;
  k.dx = lock.ux;
  k.dy = lock.uy;
  k.fx = lock.ux;
  k.fy = lock.uy;
  k.hz = -1;
  e.vel = { x: 0, y: 0 };
  act.marks.forEach((m, i) => {
    const when = tick + (m.from === 'strike' ? act.tell : 0) + m.lay;
    if (when <= tick) lay(state, e, host, bag, card, m, lock, bag.cast, true, flockOf(act.marks, i));
    else bag.later.push({ at: when, card: bag.card, act: at, mark: i, cast: bag.cast, lock });
  });
  // A summon marks its sites with a neutral circle each for the tell (l.75).
  bag.spots = [];
  if (card.summon && at === 0) {
    const s = card.summon;
    bag.spots = births(s, lookAt(state, e, bag, -1), lock);
    for (const p of bag.spots) {
      lay(state, e, host, bag, card, { form: 'mark', cls: null, group: 0, from: 'tell', lay: 0, tell: act.tell, live: 0, unless: 0, make: () => ({ shape: { kind: 'circle', x: p.x, y: p.y, r: s.markR }, motion: { k: 'stand' } }) }, lock, bag.cast, true);
    }
  }
}

function beginCard(state: State, e: Enemy, host: Host, bag: EliteBag, cards: Card[], at: number, lock: Lock): void {
  bag.card = at;
  bag.cast += 1;
  beginAct(state, e, host, bag, cards, 0, lock);
}

/** The strike's first tick: the births and the links. */
function strikeBegins(state: State, e: Enemy, host: Host, bag: EliteBag, card: Card): void {
  const tick = state.clock.tick;
  if (card.summon) {
    const body = bodyOf(e.body);
    if (body) {
      const child = idOf(card.summon.child, body.land);
      for (const p of bag.spots) {
        const born = host.spawnChild(child, p, e);
        if (born) bag.adds.push(born.id);
      }
    }
    bag.spots = [];
  }
  if (card.rally) {
    const targets = lookAt(state, e, bag, -1).regulars(card.rally.reach, card.rally.who).slice(0, card.rally.targets);
    const until = tick + card.rally.ticks;
    if (targets.length > 0) host.link(e, targets, until, card.rally.speedOnly);
    bag.rallied = targets.map((o) => o.id);
    bag.rallyUntil = until;
    bag.refreshAt = targets.length > 0 && card.rally.refresh > 0 ? tick + card.rally.refresh : -1;
    // "drives banner-staff upright into the sand, anchoring a fixed ground aura zone" (l.275): where she stands
    // on the strike's first tick, for the card's duration.
    // "Sun-Priestess steps free within 2.50 L of the staff" (l.275), "inside her 2.50 L tether" (l.276): `tether_L`.
    const tether = eliteHas(card.heading, 'tether_L') ? eliteNumber(card.heading, 'tether_L') : null;
    bag.zone = card.stays > 0 ? { x: e.pos.x, y: e.pos.y, r: card.rally.reach, until, targets: card.rally.targets, speedOnly: card.rally.speedOnly, tether, gaits: card.rally.who.gaits ? [...card.rally.who.gaits] : null, ownLand: card.rally.who.ownLand } : null;
  }
}

/**
 * A planted zone, once a tick: "While the zone is live, up to `SolarStandardTargets` 6 walking desert regulars
 * inside it gain `rally_speed_classes_up` and `rally_strike_class`" (l.275). A regular that comes into the zone
 * while fewer than the count are linked is linked to the zone's end.
 * PICK (l.20 pauses "the elite, all its clocks, and its marks" on a freeze and names no planted zone): the zone
 * is the staff's, not a clock of the body; it runs on while she is held, as the links the module keeps do.
 * WAITS: "links break if a regular leaves 3.20 L" (l.275): the Host ends every link of a body or none.
 */
function tendZone(state: State, e: Enemy, host: Host, bag: EliteBag): void {
  const z = bag.zone;
  if (!z) return;
  if (state.clock.tick >= z.until) {
    bag.zone = null;
    return;
  }
  const held = bag.rallied.map((id) => enemyById(state, id)).filter((o): o is Enemy => o !== undefined && !o.gone && linked(state, o));
  // "Links break if a regular leaves 3.20 L" (l.275): the host lets go of the bodies that stand out of the zone,
  // those alone (Host.unlink with targets, ../frame.ts); a body that comes back in is a body that comes in.
  const out = held.filter((o) => hypot(o.pos.x - z.x, o.pos.y - z.y) > z.r);
  if (out.length > 0) host.unlink(e, out);
  bag.rallied = held.filter((o) => !out.includes(o)).map((o) => o.id);
  const room = z.targets - bag.rallied.length;
  if (room <= 0) return;
  const come = eligibleNear(state, z, z.r, z, bodyOf(e.body)?.land ?? null).slice(0, room);
  if (come.length === 0) return;
  host.link(e, come, z.until, z.speedOnly);
  for (const o of come) bag.rallied.push(o.id);
}

/**
 * "At 1.50 s after S1, one harmless bone chime pulse refreshes the next-Graze boost on each living linked statue
 * that spent it (no new links, no stacking, per `Marching Rally`)" (l.554): the bodies this rally linked that
 * live and are linked still are linked again to the same tick, as the War Banner's hand refreshes its own.
 */
function refresh(state: State, e: Enemy, host: Host, bag: EliteBag): void {
  if (bag.refreshAt < 0 || state.clock.tick < bag.refreshAt) return;
  bag.refreshAt = -1;
  if (state.clock.tick >= bag.rallyUntil) return;
  const live = bag.rallied.map((id) => enemyById(state, id)).filter((o): o is Enemy => o !== undefined && !o.gone && linked(state, o));
  if (live.length > 0) host.link(e, live, bag.rallyUntil, false);
}

/** The links this body laid are ended: none is left to refresh. */
function forget(bag: EliteBag): void {
  bag.rallied = [];
  bag.refreshAt = -1;
  bag.zone = null;
}

/**
 * "With clear straight lane" (l.108, l.174, l.372, l.439; l.240 "with straight clear path", l.507 "with clear
 * path": the When of every card whose body travels): the host is asked the way of the whole travel along the
 * locked bearing, and no solid may stand in it.
 * A solid that comes after the lock still halts the rush (l.111).
 */
/**
 * "With clear line of sight" (the When of Chain-Collar Lash, l.85, and of Sunburst Split-Orb, l.283).
 * PICK (the two lines name the sight and no test of it; the frame's one question of the solids is the way of
 * a body, `host.way`): the rider is in sight while the body's own way straight to him is clear. To undo:
 * `sight` on the two cards in ./cards.ts.
 */
function inSight(state: State, e: Enemy, host: Host, card: Card): boolean {
  if (!card.sight) return true;
  return host.way(e, state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y) >= 1;
}

function clearLane(e: Enemy, host: Host, act: Act, lock: Lock): boolean {
  if (act.rush <= 0) return true;
  // The host's share of a way: 1 when nothing stands in it (../frame.ts).
  return host.way(e, lock.ux * act.rush, lock.uy * act.rush) >= 1;
}

function recover(e: Enemy, host: Host, bag: EliteBag, card: Card, from: number): void {
  const k = keys(e);
  // "Active Shield-Wall Rally links snap immediately" (l.57, Heavy Cleave's Recovery).
  if (card.snaps) {
    host.unlink(e);
    forget(bag);
  }
  bag.st = 'recover';
  bag.until = from + card.recovery;
  bag.guard = card.open ? 'down' : 'up';
  k.st = 'recover';
  k.until = bag.until;
  e.vel = { x: 0, y: 0 };
}

/**
 * THE ONE SWITCH of the rule the plan does not write (the lead's ruling of Dec 3, 2026, 3:32 AM MT; it is the
 * manager's to keep or to strike): an elite whose section names NO band backs off to the least range of
 * the first card of his that is ready and names one (`keepClear` below). On by this hand's pick; off, such a body is the module's
 * between its cards and nothing else moves. A test holds each side (tests/sim/enemies/elites/bands.test.ts).
 */
export const switches = { backOffToLeastRange: true };

/** What an elite does between his cards: his band or none, the gait he backs off at, and whether the band is his cooldown's alone. */
interface Keep { band: EliteBand | null; gait: Gait; idle: boolean }
const keeps = new Map<DataId, Keep | null>();
const GAITS: readonly Gait[] = ['Slow', 'Walk', 'Run', 'Sprint'];
/** "Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on cooldown" (l.67): the one elite whose band is his cooldown's alone. */
const ON_COOLDOWN: readonly string[] = ['Houndmaster'];

function keepOf(e: Enemy): Keep | null {
  let keep = keeps.get(e.body);
  if (keep === undefined) {
    keep = null;
    const name = bodyOf(e.body)?.name;
    if (name !== undefined) {
      const gait = GAITS.find((g) => g === eliteGait(name));
      if (!gait) throw new Error(`The roster names no gait of "${name}"`);
      keep = { band: eliteBand(name), gait, idle: ON_COOLDOWN.includes(name) };
    }
    keeps.set(e.body, keep);
  }
  return keep;
}

/** The least range a card names ("Rider within 1.20 to 3.40 L": `rangeFrom_L`), kept once read; null when it names none. */
const leasts = new Map<string, number | null>();
function leastOf(card: Card): number | null {
  let least = leasts.get(card.heading);
  if (least === undefined) {
    least = eliteHas(card.heading, 'rangeFrom_L') ? eliteNumber(card.heading, 'rangeFrom_L') : null;
    leasts.set(card.heading, least);
  }
  return least;
}

/** True for a card whose cooldown is over and of which nothing is in play: it starts when its "When" holds. */
function ready(state: State, e: Enemy, bag: EliteBag, cards: Card[], at: number): boolean {
  return state.clock.tick >= (bag.cds[at] ?? 0) && !inPlay(state, e, bag, at, cards[at]!);
}

/**
 * Between his cards (none under way, none begun on this tick) the hand keeps an elite's distance to the
 * rider; ruled with the module's owner on Dec 3, 2026, 3:07 AM MT: the hand moves the body by `host.step` at
 * `host.stride` of his own gait and says 'busy', the module's separation and the solids still act on it
 * after, and where the hand says 'free' the module's pursuit takes him.
 *
 * THE BAND (ENEMIES-elites.md l.67, l.133, l.265, l.331, l.465), for the five whose section names one: beyond
 * its far edge 'free'; in it he stands and faces the rider; nearer than where he backs off he steps directly
 * away until he is in the band again.
 * PICK (l.133, l.265, l.465 "Holds" a band and name no distance he backs off at): the band's near edge, as
 * the Summoner's (ENEMIES-behaviours.md l.362). To undo: `retreat` of eliteBand in ./reads.ts.
 * A READING, the lead's ruling of Dec 3, 2026, 3:32 AM MT, gone to the manager (l.331 "Holds `RitualBand`
 * 3.00 to 5.00 L; retreats at Slow if rider closes inside 2.00 L" against l.338, her Crystal Hail Fan's
 * "Rider within 2.20 to 5.00 L"): the Blizzard Caller's retreat begins inside 2.00 L and ends at the band's
 * near edge, 3.00 L; between the two she stands unless she is on her way back. Were the retreat to end at
 * 2.00 L, a rider who stands there would never be in the Fan's range (MEASURED so at rev ef46f02).
 * PICK (l.67 has the Houndmaster keep his band "when both moves are on cooldown" and says nothing of a move
 * that is ready and cannot start, as the Lash of a rider nearer than its least range): nearer than the band
 * he backs off whether a move is ready or not; in the band with a move ready the module's pursuit takes him
 * ('free'), so that he closes to the Lash's range. To undo: the `idle` line below.
 *
 * THE TETHER ("Holds 2.80 to 4.60 L range while staying near her planted standard", l.265; "steps free
 * within 2.50 L of the staff", l.275; "glides sideways inside her 2.50 L tether", l.276): while the zone she
 * planted stands, the Sun-Priestess is never moved farther from its place than the card's `tether_L`.
 * PICK (the three lines name the distance and not what she does at its end): a step of the band that would
 * end beyond it is not taken and she stands; where the module's pursuit would take her beyond it she stands
 * too ('busy'); found beyond it (a shove, the crowd) she steps straight back toward the staff at her own
 * gait (the module's separation acts after her step: a crowd that walks into her may still carry her past it).
 * The tether is over with the zone. "Sideways" (l.276, a pose of the Recovery) is not built: within
 * the tether she moves as the band has her move. To undo: `leash` below, set null.
 *
 * NO BAND, the other eleven: `keepClear`, behind `switches.backOffToLeastRange`.
 */
function keepBand(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): HandSays {
  const keep = keepOf(e);
  if (!keep) return 'free';
  const d = dist(e.pos, state.rider.pos);
  const k = keys(e);
  // The zone he planted, while it names a tether: its place and how far from it he may stand.
  const leash = bag.zone && typeof bag.zone.tether === 'number' ? { x: bag.zone.x, y: bag.zone.y, far: bag.zone.tether } : null;
  /** One step of his own gait along a unit bearing, under the solids' rule; he faces the rider. */
  const walk = (dir: Vec): HandSays => {
    const len = host.stride(e, keep.gait);
    const went = host.step(e, dir.x * len, dir.y * len);
    const hz = ctx.data.stepHz;
    e.vel = { x: dir.x * len * went * hz, y: dir.y * len * went * hz };
    faceRider(state, e);
    return 'busy';
  };
  const stand = (): HandSays => {
    e.vel = { x: 0, y: 0 };
    faceRider(state, e);
    return 'busy';
  };
  /** True when a stride along the bearing would end beyond the tether. */
  const leaves = (dir: Vec): boolean => {
    if (!leash) return false;
    const len = host.stride(e, keep.gait);
    return dist({ x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len }, leash) > leash.far;
  };
  if (leash && dist(e.pos, leash) > leash.far) return walk(bearing(e.pos, leash, { x: k.fx, y: k.fy }));
  // Where the backing off begins, where it ends, and whether the module takes him once he is clear.
  let begin: number;
  let end: number;
  let pursues: boolean;
  if (keep.band) {
    if (d > keep.band.to) {
      bag.back = false;
      return leaves(bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy })) ? stand() : 'free';
    }
    begin = keep.band.retreat;
    end = keep.band.from;
    pursues = keep.idle && cards.some((_, at) => ready(state, e, bag, cards, at));
  } else {
    const least = switches.backOffToLeastRange ? keepClear(state, e, bag, cards) : null;
    if (least === null) {
      bag.back = false;
      return 'free';
    }
    begin = least;
    end = least;
    pursues = true;
  }
  if (d >= end) bag.back = false;
  else if (d < begin) bag.back = true;
  if (bag.back) {
    const away = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
    return leaves(away) ? stand() : walk(away);
  }
  // Clear of the rider. Where the module's pursuit takes him it does so from a stride past the edge on: on
  // the edge itself he stands, or a move that is ready and held (the land's WarningBudget is full) would
  // have him step in and out of it tick by tick.
  if (pursues && d >= begin + host.stride(e, keep.gait) && !leaves(bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy }))) return 'free';
  return stand();
}

/**
 * The rule behind `switches.backOffToLeastRange`, for an elite whose section names no band: the least range
 * of the first of his cards, in the plan's order, that is ready and names one; null when none does (he is
 * the module's). The first, not the nearest: the hand tries the cards in that order, and a second card may
 * wait for the first's cooldown (the Horn-Toss Fissure's 1.00 L behind the Lance-Charge's 1.30 L, l.240, l.251).
 * PICK, A RULE THE PLAN DOES NOT WRITE (the "Class words" of the eleven, l.35, l.101, l.167, l.199, l.233,
 * l.299, l.365, l.397, l.432, l.500, l.533, name no band and no approach distance; the first card of nine of
 * them asks the rider no nearer than a least range, as "Rider within 1.10 to 3.00 L", l.108): MEASURED at
 * rev ef46f02 in the real module, the pursuit brings such a body to 0.00 L of a rider who stands, inside
 * that least range, and he then lays no card. So nearer than the least range of that card he steps
 * directly away at his own gait until he is at it, and from there the card starts by its own "When".
 * With no such card ready he is the module's, body contact and all. To undo: the switch.
 */
function keepClear(state: State, e: Enemy, bag: EliteBag, cards: Card[]): number | null {
  for (let at = 0; at < cards.length; at++) {
    const from = leastOf(cards[at]!);
    if (from !== null && ready(state, e, bag, cards, at)) return from;
  }
  return null;
}

/**
 * The land's shared count of attacks under way (the manager's BUILD-25; ENEMIES-behaviours.md l.38: "Reserve
 * one global place ... from first tell through last possible damage or active spawn cue, including linked
 * attacks", "An elite within range claims the next free place, never steals an active one"; ENEMIES-elites.md
 * l.17: an elite "obeys the shared `WarningBudget`"). The count is the module's; the hand asks it for a place
 * on the tick a card would begin and says when the place is free again, and counts nothing of its own.
 * The two calls are the module's to add to the frame (../frame.ts, Host); until its rev holds them the hand
 * asks them only where the host has them, and begins a card by `host.mayStart` alone as before.
 */
interface Places {
  /** True: one place of the count is the body's from this tick. False: none is free. */
  place?(e: Enemy): boolean;
  /** The body's place is free again. */
  free?(e: Enemy): void;
}

/** Ask a place for the card the body would begin on this tick. One place a body: a linked or chained attack asks none anew. */
function takePlace(e: Enemy, host: Host, bag: EliteBag): boolean {
  const seam = host as Host & Places;
  if (!seam.place || bag.place) return true;
  bag.place = seam.place(e);
  return bag.place;
}

/**
 * What of the body's card can still hurt, or is still announced (l.38): a mark of it that hurts lies in its
 * tell or live; a mark of it that hurts waits to be laid; the act is in its tell (a rally and a summon are
 * announced to the strike's first tick, when the links are on and the births are made: "Non-damaging buffs
 * count while announced, not while their links sit on screen", "active spawn cue"); a further act or a chained
 * card may follow ("including linked attacks"). What a card leaves to the land (`own.stays`) holds no place.
 */
function canHurt(state: State, e: Enemy, bag: EliteBag, cards: Card[]): boolean {
  if (state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase !== 'spent' && h.own['elite'] === true && h.own['harm'] === true && h.own['stays'] !== true)) return true;
  if (bag.later.some((l) => cards[l.card]?.acts[l.act]?.marks[l.mark]?.cls != null)) return true;
  const card = bag.card >= 0 ? cards[bag.card] : undefined;
  if (!card) return false;
  if (bag.st === 'tell' || bag.st === 'pivot' || bag.st === 'chain') return true;
  return bag.st === 'strike' && (bag.act + 1 < card.acts.length || card.chain !== undefined && card.chain !== null);
}

/** Give the body's place back on the first tick nothing of its card can hurt. */
function givePlace(state: State, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): void {
  if (!bag.place || canHurt(state, e, bag, cards)) return;
  bag.place = false;
  (host as Host & Places).free?.(e);
}

function playOn(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays {
  const cards = cardsFor(ctx, e);
  if (cards.length === 0) return 'free';
  const bag = bagOf(e, cards.length);
  const k = keys(e);
  const tick = state.clock.tick;
  const dt = 1 / ctx.data.stepHz;
  // A body that returns takes up what was left of each cooldown when it left ("Health and attack cooldown
  // remainder are preserved ... resuming cooldown after grace", ENEMIES-elites.md l.19; ENEMIES-bosses.md
  // l.71): the remainders count from the first tick the host lets the body start a card again.
  if (bag.left.length > 0) {
    if (!host.mayStart(e)) return 'free';
    bag.cds = bag.left.map((left) => tick + left);
    bag.left = [];
  }
  refresh(state, e, host, bag);
  let fresh = -1;
  if (bag.card >= 0) {
    const card = cards[bag.card]!;
    const act = card.acts[bag.act]!;
    if (bag.st === 'tell' && tick >= bag.until) {
      bag.st = 'strike';
      bag.start = tick;
      bag.until = tick + act.strike;
      k.st = 'strike';
      k.until = bag.until;
      strikeBegins(state, e, host, bag, card);
    }
    if (bag.st === 'strike' && tick >= bag.until) {
      const from = card.from === 'start' ? bag.start : tick;
      const look = lookAt(state, e, bag, -1);
      e.vel = { x: 0, y: 0 };
      if (bag.act + 1 < card.acts.length && card.again(look)) {
        // A pivot before the next act of the card (l.112: "brief pivot settle between lunges").
        bag.st = 'pivot';
        bag.until = from + card.rest;
        k.st = 'recover';
        k.until = bag.until;
      } else if (card.chain && look.d <= card.chain.within) {
        bag.st = 'chain';
        bag.until = from + card.chain.rest;
        k.st = 'recover';
        k.until = bag.until;
      } else recover(e, host, bag, card, from);
    }
    if (bag.st === 'pivot' && tick >= bag.until) {
      // "Before lunge 2 and lunge 3, re-check range ..., clear lane ...; abort chain early if any check fails" (l.108).
      const lock = card.again(lookAt(state, e, bag, -1));
      if (lock && clearLane(e, host, card.acts[bag.act + 1]!, lock)) beginAct(state, e, host, bag, cards, bag.act + 1, lock);
      else recover(e, host, bag, card, tick);
    } else if (bag.st === 'chain' && tick >= bag.until) {
      bag.first = bag.card;
      beginCard(state, e, host, bag, cards, card.chain!.to, lockOn(state, e));
    } else if (bag.st === 'recover' && tick >= bag.until) {
      // "`Cooldown` 7.50 s after zone expires" (l.272): a card whose effect stays counts its cooldown from the
      // later of its recovery's end and the effect's end.
      const free = Math.max(tick, bag.start + card.stays) + card.cooldown;
      bag.cds[bag.card] = free;
      if (bag.first >= 0) bag.cds[bag.first] = tick + cards[bag.first]!.cooldown;
      fresh = bag.card;
      bag.card = -1;
      bag.first = -1;
      bag.st = 'idle';
      bag.lock = null;
      bag.guard = 'up';
      k.st = 'move';
      k.hz = -1;
    }
    if (bag.st === 'strike') {
      const now = cards[bag.card]!.acts[bag.act]!;
      if (now.rush > 0 && tick < (sharedStatus(e).rootUntil ?? 0)) {
        // "Rooting a travelling strike halts the body in place, clears the unreached mark immediately, and ends
        // into Recovery" (l.20): the card's whole recovery from this tick, and no linked act after it.
        for (const rec of bag.hz) {
          const h = hazardOf(state, rec.id);
          if (h && h.own['form'] === 'rush') h.phase = 'spent';
        }
        k.hz = -1;
        recover(e, host, bag, cards[bag.card]!, tick);
      } else if (now.rush > 0 && bag.halt === 0 && bag.lock) {
        // A rush carries the body the lane's length in the strike's ticks (l.177 "fixed strike travel, not a gait").
        const step = now.rush / now.strike;
        const went = host.step(e, bag.lock.ux * step, bag.lock.uy * step);
        e.vel = { x: (bag.lock.ux * step * went) / dt, y: (bag.lock.uy * step * went) / dt };
        // "Solid tree trunks or walls halt that lunge without extra wall damage" (l.111): the sweep of the cut tick is the last.
        // PICK (l.111 names the halt, not what the strike's time does after it): the body stands out the rest
        // of the strike and then recovers, so a cut rush is no shorter card.
        if (went < 1) bag.halt = 2;
      }
      e.contact = false;
    }
  }
  if (bag.card < 0 && host.mayStart(e)) {
    const look = lookAt(state, e, bag, fresh);
    for (let at = 0; at < cards.length; at++) {
      if (tick < (bag.cds[at] ?? 0) || inPlay(state, e, bag, at, cards[at]!)) continue;
      const lock = cards[at]!.when(look);
      if (!lock || !clearLane(e, host, cards[at]!.acts[0]!, lock) || !inSight(state, e, host, cards[at]!)) continue;
      // The land's shared count (ENEMIES-behaviours.md l.38): no place free, no card begins; the body waits
      // and asks again, whichever of its cards is ready then.
      if (!takePlace(e, host, bag)) break;
      beginCard(state, e, host, bag, cards, at, lock);
      break;
    }
  }
  tend(state, e, host, bag, cards);
  if (bag.halt === 2) bag.halt = 1;
  givePlace(state, e, host, bag, cards);
  return bag.card >= 0 ? 'busy' : keepBand(state, ctx, e, host, bag, cards);
}

/**
 * CONTRACT 3, E15 (../../contract/types.ts, EnemyAct): what the body's card does now, written by the hand that
 * plays the body, from the tell's first tick: 'tell', then 'strike', then 'recover' (a pivot between two acts
 * of a card and the rest before a chained card are 'recover'; the next act reads 'tell' again with the same
 * card). `since`: the first tick of that state; `until`: the tick it ends, shifted with the body's clocks while
 * it is held; `dir`: the act's locked bearing. Between cards the body holds no `act` ("absent = 'move'").
 * PICK (types.ts: "`card` is the code Hazard.card holds", "The form of the code is the data's to name"; the
 * data names no code for an elite's card, src/data/attack-cards.ts `code?`, held by the kit's cards alone):
 * the code is the card's heading, the key the data's tables of the elites' cards are read by, and the hazards
 * of the card hold it as `card`. To undo: one name here and in `lay`.
 */
function show(state: State, ctx: Ctx, e: Enemy): void {
  const cards = cardsFor(ctx, e);
  const bag = cards.length > 0 ? bagOf(e, cards.length) : null;
  const card = bag && bag.card >= 0 ? cards[bag.card] : undefined;
  if (!bag || !card || !bag.lock || bag.st === 'idle') {
    delete e.act;
    return;
  }
  const now = bag.st === 'tell' ? 'tell' : bag.st === 'strike' ? 'strike' : 'recover';
  const was = e.act;
  const since = was && was.state === now && was.card === card.heading ? was.since : state.clock.tick;
  e.act = { state: now, since, until: bag.until, card: card.heading, dir: { x: bag.lock.ux, y: bag.lock.uy } };
}

export const elites: Hand = {
  plays(e: Enemy): boolean {
    if (e.owner !== 'enemies' || e.form !== 'namedElite') return false;
    let yes = held.get(e.body);
    if (yes === undefined) {
      const body = bodyOf(e.body);
      // The step rate does not change which elites hold cards: any rate serves the question.
      yes = body !== null && cardsOfElite((s) => s, 0, body.name).length > 0;
      held.set(e.body, yes);
    }
    return yes;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays {
    const says = playOn(state, ctx, e, host);
    show(state, ctx, e);
    return says;
  },

  hold(state: State, ctx: Ctx, e: Enemy): void {
    const cards = cardsFor(ctx, e);
    if (cards.length === 0) return;
    const bag = bagOf(e, cards.length);
    const tick = state.clock.tick;
    const first = keys(e).hz;
    if (bag.card >= 0) {
      bag.until += 1;
      if (bag.st === 'strike') bag.start += 1;
    }
    bag.cds = bag.cds.map((c) => (c > tick ? c + 1 : c));
    for (const l of bag.later) l.at += 1;
    if (bag.refreshAt >= 0) bag.refreshAt += 1;
    // "Freeze ... pauses the elite, all its clocks, and its marks in place until thaw while shots already
    // loosed fly on" (ENEMIES-elites.md l.20): a loosed shot keeps its ticks; `tick` flies it.
    for (const rec of bag.hz) {
      const h = hazardOf(state, rec.id);
      if (h && loosed(h)) continue;
      rec.end += 1;
      // The module shifts the hazard of its key `hz` itself (../frame.ts, CardKeys).
      if (rec.id === first) continue;
      if (h && h.phase !== 'spent') {
        h.liveAt += 1;
        h.endAt += 1;
      }
    }
    show(state, ctx, e);
  },

  /**
   * The shots in flight, once a tick before any body thinks: each is the capsule from where it was to where
   * it is, whether its caster thinks on this tick or is held. A group of shots lands one hit between them
   * (l.143 "capped at one Hit total", l.341 "Hit once maximum", l.486 "capped at one Hit maximum"): when one of a flock is gone before its end, the rest go.
   */
  tick(state: State, ctx: Ctx, host: Host): void {
    // The planted zones, whether their bodies think on this tick or are held.
    for (const e of state.enemies) {
      const bag = e.ai['elite'] as unknown as EliteBag | undefined;
      if (bag && bag.zone && !e.gone) tendZone(state, e, host, bag);
      // A held body does not think: its place is given back here when its last shot in flight is gone.
      if (bag && bag.place && !e.gone && state.clock.tick < e.stunUntil) givePlace(state, e, host, bag, cardsFor(ctx, e));
    }
    const flying = new Map<string, number>();
    const key = (h: Hazard): string => `${h.ownerId}:${String(h.own['cast'])}:${String(h.own['g'])}`;
    for (const h of state.hazards) if (loosed(h)) flying.set(key(h), (flying.get(key(h)) ?? 0) + 1);
    const tick = state.clock.tick;
    for (const h of state.hazards) {
      if (!loosed(h)) continue;
      const flock = h.own['flock'] as number;
      if (flock > 0 && (flying.get(key(h)) ?? 0) < flock) {
        h.phase = 'spent';
        continue;
      }
      // The module moves the hazard of a held body's key `hz` by a tick: a loosed shot is no longer that hazard.
      const by = enemyById(state, h.ownerId);
      if (by && keys(by).hz === h.id) keys(by).hz = -1;
      if (tick >= h.endAt) continue;
      // A shot whose head stood at its wall when this tick began is over. "Clipped individually" (l.143,
      // l.341): it lands nothing for its group and its flock flies on, one fewer; a mark that waits on its
      // clean travel is not laid (l.286).
      const m = h.own['m'] as unknown as Motion;
      if (m.k === 'sweep' && m.walls === true) {
        const open = Math.min(m.open ?? m.len, openTo(wallsOf(state, true), m.x, m.y, m.ux, m.uy, m.len));
        if (open < m.len && (m.len * (tick - h.liveAt)) / (h.endAt - h.liveAt) >= open) {
          h.phase = 'spent';
          for (const o of state.hazards) if (o !== h && o.phase !== 'spent' && o.own['elite'] === true && o.own['form'] === 'shot' && key(o) === key(h) && (o.own['flock'] as number) > 0) o.own['flock'] = (o.own['flock'] as number) - 1;
          const bag = by?.ai['elite'] as unknown as EliteBag | undefined;
          const g = h.own['g'] as number;
          if (bag) {
            bag.hz = bag.hz.filter((r) => r.id !== h.id);
            if (g > 0 && !bag.landed.includes(stoppedKey(h.own['cast'] as number, g))) bag.landed.push(stoppedKey(h.own['cast'] as number, g));
          }
          continue;
        }
      }
      const shape = moved(state, h.own['m'] as unknown as Motion, tick - h.liveAt, h.endAt - h.liveAt, by ?? null, null);
      if (shape) h.shape = shape;
    }
  },

  leave(state: State, ctx: Ctx, e: Enemy): void {
    const cards = cardsFor(ctx, e);
    if (cards.length === 0) return;
    const bag = bagOf(e, cards.length);
    const tick = state.clock.tick;
    for (const rec of bag.hz) {
      const h = hazardOf(state, rec.id);
      if (h) h.phase = 'spent';
    }
    // "Killing Houndmaster during Wind-up cancels all pending births" (l.77): the sites go with the attack.
    bag.left = bag.cds.map((c) => Math.max(0, c - tick));
    bag.hz = [];
    bag.later = [];
    bag.landed = [];
    bag.spots = [];
    // "Killing Chime Caller ... snaps all links immediately and cancels the 1.50 s refresh" (l.554); the zone
    // ends "immediately when Sun-Priestess dies" (l.275). The links themselves are the module's to end.
    forget(bag);
    bag.card = -1;
    bag.first = -1;
    bag.st = 'idle';
    bag.lock = null;
    bag.guard = 'up';
    const k = keys(e);
    k.st = 'move';
    k.hz = -1;
    delete e.act;
    // The module frees the place of a body that leaves; the bag forgets it.
    bag.place = false;
  },
};
