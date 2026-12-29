// The Summoner (game-plan/ENEMIES-behaviours.md l.360 to l.406): a body that keeps the RitualBand and adds
// bodies of the land's swarm. Its cards: Raise (the regular), Rank Raise (the elite), and the LA7
// Ring-Weaver's two, Fairy-ring Raise and Fairy-ring Rank Raise, whose ring is a danger mark.
// "Respect ... safe route before starting" (l.399) asks Keep a way out (l.39) with the land's place
// (takePlace below: a ring's disk; a cast with no ring lays no damage shape and asks nothing); a summon gives
// "no independent experience or loot" (l.369): the module's kill reads `isSummon` (index.ts, paysNothing).
// "Walk along the inner screen edge" (l.362) is stepInView below: the hand's walk keeps the body's box inside
// state.view, along the edge where the band lies past it.
import { hypot } from '../../core/math';
import { rosterRaise, summonerRaiseCount } from '../../data/index';
import { addHazard } from '../contract/index';
import type { Ctx, DataId, Enemy, JsonObject, State, Vec } from '../contract/index';
import { bodyDef, bodyId, rosterBody } from './bodies';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bearing, clearAt, dist, enter, faceRider, holdHazard, inProgress, keysOf, lock, over, spendOwn, strikeClass, takePlace, tierOf } from './hand';
import { classOf, NEUTRAL_CLASS, num, tierNum } from './reads';

const ROLE = 'Summoner';
/** The behaviour of "local Fodder swarm bodies" (l.366). */
const SWARM_ROLE = 'Swarmer';
const RAISE = 'Raise, Summoner';
const RANK = 'Rank Raise, elite Summoner';
const FAIRY = 'Fairy-ring Raise, LA7 Ring-Weaver';
const FAIRY_RANK = 'Fairy-ring Rank Raise, LA7 elite Summoner';
// S1 is a single simulation tick. Converting 1/60 s via rounded milliseconds
// makes it 17 ms and incorrectly keeps the disk live for a second tick.
const SNAP_TICKS = 1;

/** The word a child's cue of this hand carries in Hazard.own.hand. */
const CUE = 'summoner.cue';
/** What the rounding of a sum may leave: a closeness of the float, no number of the game. */
const ROUNDING = 1e-9;

/** The hand's bag on a caster: the spots of the cast under way, their cues, and the body the cast adds. */
interface Play extends JsonObject { xs: number[]; ys: number[]; marks: number[]; swarm: string }
/** The bag of a body a Summoner added: its caster, and the tick its grace ends. */
interface Summon extends JsonObject { by: number; graceUntil: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'summoner', () => ({ xs: [], ys: [], marks: [], swarm: '' }));
}

/** The bag of a body a Summoner added; null for any other body. */
export function summonOf(e: Enemy): Summon | null {
  return (e.ai['summon'] as Summon | undefined) ?? null;
}

/** True for a body a Summoner added (l.369: it gives no experience and no loot of its own). */
export function isSummon(e: Enemy): boolean {
  return summonOf(e) !== null;
}

/** True while a summon's grace runs (l.369: "use touch and Hook only after 0.60 s grace on appearance"). */
export function inSummonGrace(state: State, e: Enemy): boolean {
  const s = summonOf(e);
  return s !== null && state.clock.tick < s.graceUntil;
}

/**
 * A tick the body is held on (a Freeze or a stun; the module's standStill): a summon's grace is a clock of
 * the body ("use touch and Hook only after 0.60 s grace on appearance", l.369) and stands with it, as the
 * arrival's does (BALANCE-build.md l.94, LR80: "its body and all its clocks stop ... At the thaw the body,
 * clocks and marks resume from the same point"; the lead's yes, Dec 4, 2026, 1:19 PM MT). A grace that has
 * ended takes nothing; a body no Summoner added has none.
 */
export function holdSummon(state: State, e: Enemy): void {
  const s = summonOf(e);
  if (s !== null && state.clock.tick < s.graceUntil) s.graceUntil += 1;
}

/** The card a body plays: the ring's cards for the body the ring's card names, by its form. */
export function summonerCard(ctx: Ctx, e: Enemy): string {
  const fairy = FAIRY.includes(rosterBody(ctx.data, e.body).name);
  if (tierOf(e) === 'elite') return fairy ? FAIRY_RANK : RANK;
  return fairy ? FAIRY : RAISE;
}

const ringed = (heading: string): boolean => heading === FAIRY || heading === FAIRY_RANK;

/** The body a land's Summoner adds (l.366, "local Fodder swarm bodies"): the swarm body of the caster's land. */
export function swarmBody(ctx: Ctx, caster: DataId): DataId {
  for (const group of Object.values(ctx.data.tables.catalogue)) {
    const item = group.items[caster];
    if (!item) continue;
    const land = ctx.data.tables.rosters.find((l) => l.code === item['Land']?.raw);
    const swarm = land?.bodies.find((b) => b.fields['Behaviour']?.raw === SWARM_ROLE);
    if (land && swarm) return bodyId(ctx.data, land.code, swarm.name);
  }
  throw new Error(`The data holds no swarm body of the land of "${caster}"`);
}

/** The roster's own words of a body, as one text. */
function rosterWords(ctx: Ctx, body: DataId): string {
  return Object.values(rosterBody(ctx.data, body).lines).map((l) => l.raw).join(' ');
}

/**
 * The bodies of one cast (l.366, "up to two ... unless the roster names three"; l.377, l.388, l.399: the
 * count the card names). For the card Raise the count is the data's view of the caster's roster line
 * (views.rosterRaises, `rosterRaise` by the body's name as the rosters write it); for a body the view names
 * no raise for, the plan's own lesser count (l.366, "up to two").
 */
export function castCount(ctx: Ctx, e: Enemy, heading: string): number {
  if (heading !== RAISE) return num(heading, 'count');
  return rosterRaise(rosterBody(ctx.data, e.body).name)?.count ?? summonerRaiseCount(false);
}

/** The most summons a caster owns (l.366, `LiveAdds`; l.377, l.388, l.399: the card's own). */
export function liveAddsCap(ctx: Ctx, heading: string): number {
  return heading === RAISE ? ctx.data.number('summoner_live_adds') : num(heading, 'liveAdds');
}

/** The summons of a caster that live. */
export function liveAdds(state: State, e: Enemy): number {
  return state.enemies.filter((o) => !o.gone && summonOf(o)?.by === e.id).length;
}

/** How many Summoners may cast at once (l.366, "One Summoner casting, two from LA7"). */
export function castCap(state: State): number {
  return state.meta.level.land >= num(RAISE, 'capLaterFromLand') ? num(RAISE, 'capLater') : num(RAISE, 'cap');
}

/** The centre of a ring's disk ahead of the caster (l.388, l.399). */
function diskAt(e: Enemy, heading: string, dir: Vec): Vec {
  const ahead = num(heading, 'diskAhead_L');
  return { x: e.pos.x + dir.x * ahead, y: e.pos.y + dir.y * ahead };
}

/**
 * The spots of a cast at its lock (l.366): the two sides and the third ahead, or the file along the bearing
 * where the roster calls for a "straight file"; the first `count` of them, each valid one kept ("use fewer
 * valid positions"), no more than the caster's room under its `LiveAdds`.
 * A spot is valid on clear ground, no nearer the rider than the card's clearance, off the cues of another
 * cast ("if in distinct spaces", l.366) and, for a ring, with its centre in the ring's disk (l.388, "side
 * spots inside it").
 * The disk's test drops no spot with the plan's measures (each default spot lies in either disk): no test
 * can tell it from none, and it stands as the card's words alone.
 */
export function castSpots(state: State, ctx: Ctx, e: Enemy, heading: string, dir: Vec): Vec[] {
  const to = (ahead: number, side: number): Vec => ({ x: e.pos.x + dir.x * ahead - dir.y * side, y: e.pos.y + dir.y * ahead + dir.x * side });
  const sideL = num(heading, 'sideSpot_L');
  const file = /straight file/.test(rosterWords(ctx, e.body));
  const all = file
    ? [to(num(heading, 'fileSpot1_L'), 0), to(num(heading, 'fileSpot2_L'), 0), to(num(heading, 'fileSpot3_L'), 0)]
    : [to(num(heading, 'sideSpotAhead_L'), sideL), to(num(heading, 'sideSpotAhead_L'), 0 - sideL), to(num(heading, 'thirdSpotAhead_L'), 0)];
  const r = bodyDef(ctx.data, swarmBody(ctx, e.body), 'regular').radius;
  const cues = state.hazards.filter((h) => h.own['hand'] === CUE && h.phase !== 'spent' && h.shape.kind === 'circle');
  const valid = all.slice(0, castCount(ctx, e, heading)).filter((p) => {
    if (dist(p, state.rider.pos) < num(heading, 'spotFromRider_L') || !clearAt(state, ctx, p, r)) return false;
    if (ringed(heading) && dist(p, diskAt(e, heading, dir)) > num(heading, 'diskRadius_L')) return false;
    return !cues.some((h) => h.shape.kind === 'circle' && dist(p, { x: h.shape.x, y: h.shape.y }) < h.shape.r + num(heading, 'circleRadius_L'));
  });
  return valid.slice(0, Math.max(liveAddsCap(ctx, heading) - liveAdds(state, e), 0));
}

function startCast(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string, dir: Vec, spots: Vec[]): void {
  const k = keysOf(e);
  const play = playOf(e);
  lock(e, dir);
  e.vel = { x: 0, y: 0 };
  enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
  play.swarm = swarmBody(ctx, e.body);
  // BUILD-53, point 10 (b), "THE PROMISE IS OF THE BIRTH: the count told is the count born (told places count
  // as taken from the tell on)": the cap holds a place for each circle from here to the births (Host.promise).
  if (host.promise) spots = host.promise(e, play.swarm as DataId, spots);
  play.xs = spots.map((p) => p.x);
  play.ys = spots.map((p) => p.y);
  // The cues (l.367): "Neutral broken spawn circles at child spots". They hurt nothing: spent on the tick
  // their tell ends.
  play.marks = spots.map((p) => {
    const shape = { kind: 'circle' as const, x: p.x, y: p.y, r: num(heading, 'circleRadius_L') };
    return addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: NEUTRAL_CLASS, phase: 'tell',
      shape, liveAt: k.until, endAt: k.until, once: true, raw: 0,
      mark: { kind: 'spot', shape: { ...shape }, from: state.clock.tick },
      effect: 'none',
      own: { hand: CUE, effect: 'none' },
    }).id;
  });
  k.hz = -1;
  if (!ringed(heading)) return;
  // The ring (l.389, l.400): a Landing ring, whose disk "deals Graze once on that beat" (l.391).
  // PICK (ENEMIES-behaviours.md l.391, "on that beat ... the danger ring disappears after S1": the card
  // gives the beat no length): the disk is live for the one tick the tell ends on.
  // A rally's raise is spent where the disk is laid, as for a card of the module's own (./hand.ts).
  const cls = strikeClass(state, ctx, e, classOf(heading));
  const c = diskAt(e, heading, dir);
  k.hz = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'circle', x: c.x, y: c.y, r: num(heading, 'diskRadius_L') }, liveAt: k.until, endAt: k.until + SNAP_TICKS, once: true, raw: host.raw(cls), own: {},
  }).id;
}

/** The births (l.369): a body of the land's swarm at each spot the host's cap lets through, each with its grace. */
function bear(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  const play = playOf(e);
  const graceUntil = state.clock.tick + ctx.ticks(num(heading, 'childGrace_s'));
  let born = 0;
  for (const [i, x] of play.xs.entries()) {
    const child = host.spawnChild(play.swarm as DataId, { x, y: play.ys[i]! }, e);
    if (!child) continue;
    born += 1;
    child.ai['summon'] = { by: e.id, graceUntil };
    child.contact = false;
    // Its Hook waits out the grace too: the cooldowns of its cards start no sooner.
    const cds = keysOf(child).cds;
    if (Array.isArray(cds)) for (const [at, until] of cds.entries()) cds[at] = Math.max(until, graceUntil);
  }
  // The cast is over: what is left of its promise ends with it.
  host.promise?.(e, play.swarm as DataId, []);
  // Contract 3, V2: the bodies it called arrive, once a cast.
  if (born > 0) ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'summon' });
  play.xs = [];
  play.ys = [];
  play.marks = [];
}

/**
 * "Walk along the inner screen edge on free ground, preferring `RitualBand`" (l.362; "with no off-screen
 * conjuring"): the step of the hand's walk as it is taken, so that the body's whole box stays inside the
 * rectangle shown (state.view). A step that ends inside comes back as it was given, the same two numbers.
 * One that would end past an edge ends on the edge's inner line, so the body goes along the edge; a body
 * that stands past it (it came into its band from off the screen) walks in to it, `reach` a tick at most.
 * MEASURED (tests/sim/enemies/summoner-edge.test.ts): at the start value 0.75 the lesser half of the view is
 * 4.584 L on the two judged phones against the band's far edge of 5.000 L, so there the band lies past the
 * edge; at a view of 1 it lies inside on every judged window and this moves no step.
 * Row O1957 (the lead's ruling en44 of Dec 10, 2026: "the inner screen edge of a Summoner is the view less
 * the top strip (ENEMIES-behaviours.md l.362 and l.37: the cast is to be seen, and an attack obscured by the
 * interface does not begin)"): the upper edge is the top HUD strip's lower line (state.view.base.hudTop
 * times the zoom under the view's top, as the module's underHud reads it), so the body's box is never under
 * the strip by its own walk and its cast is never held there. A window with no strip is as before.
 * PICK (ENEMIES-behaviours.md l.362 names the screen's inner edge and no measure of it): the edge is the
 * rectangle of state.view less the strip, the body's whole box inside it (the box `onScreen` reads), with
 * nothing taken off for a part of the HUD over the field (the ruling names the strip alone); the walk round
 * the band and the retreat are both held by it. Where the strip leaves less room than the body's box is
 * high, the body keeps the lower edge. To undo: give the step to `host.step` as it stands, in `think` below.
 */
export function stepInView(state: State, e: Enemy, dx: number, dy: number, reach: number): Vec {
  const v = state.view;
  const hx = Math.max(v.w / 2 - e.radius, 0);
  const hy = Math.max(v.h / 2 - e.radius, 0);
  const wx = e.pos.x + dx;
  const wy = e.pos.y + dy;
  const tx = Math.min(Math.max(wx, v.x - hx), v.x + hx);
  // The upper line of the middle: the strip's lower line and the body's radius under it, and the hair the
  // rounding of the step's sums may leave (underHud asks `pos.y - radius < line`, and a step to a line is
  // the line less the place, laid on the place again).
  const strip = v.base.hudTop * v.zoom;
  const low = v.y + hy;
  const top = strip > 0 ? Math.min(v.y - v.h / 2 + strip + e.radius + ROUNDING, low) : v.y - hy;
  const ty = Math.min(Math.max(wy, top), low);
  if (tx === wx && ty === wy) return { x: dx, y: dy };
  const sx = tx - e.pos.x;
  const sy = ty - e.pos.y;
  const len = hypot(sx, sy);
  if (len <= reach) return { x: sx, y: sy };
  return { x: (sx / len) * reach, y: (sy / len) * reach };
}

export const summoner: Hand = {
  // O297 (Hand.walks): the retreat and the walk round the band (l.362) are the body's walk between two casts;
  // its boss's pause and sending take them.
  walks: true,

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (ctx: Ctx, e: Enemy): string => summonerCard(ctx, e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  /** A summon in its grace throws no touch hit. */
  tick(state: State): void {
    for (const o of state.enemies) if (!o.gone && inSummonGrace(state, o)) o.contact = false;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const heading = summonerCard(ctx, e);
    const tick = state.clock.tick;
    if (k.st === 'tell' && over(state, e)) {
      // PICK (ENEMIES-behaviours.md l.369, "S2 summons' shoulders break ground": the card gives S2 no
      // time): the adds appear on the tick the tell ends, the strike's first.
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      bear(state, ctx, e, host, heading);
      k.hz = -1;
    } else if (k.st === 'strike' && over(state, e)) {
      enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
    } else if (k.st === 'recover' && over(state, e)) {
      k.st = 'move';
      // PICK (ENEMIES-behaviours.md l.366, l.377 give the cooldown no start): from the recovery's end, as
      // the Skirmisher's (l.254). The tougher tier's is the regular's (l.373, l.395).
      k.cds[0] = tick + ctx.ticks(tierOf(e) === 'regular' ? tierNum(e, heading, 'cooldown_s') : num(heading, 'cooldown_s'));
    }
    if (k.st !== 'move') {
      e.vel = { x: 0, y: 0 };
      return 'busy';
    }

    const d = dist(e.pos, state.rider.pos);
    // Farther than the band: the module's pursuit at the body's gait brings it in.
    if (d > num(heading, 'range_L')) return 'free';
    const away = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
    let dir = away;
    if (d >= num(heading, 'rangeFrom_L')) {
      const aim = bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy });
      if (tick >= (k.cds[0] ?? 0) && inProgress(state, ROLE) < castCap(state) && host.mayStart(e)) {
        // "Skip if no valid spot is available" (l.377); "Do not cast if all spots fail" (l.388).
        // BUILD-53, point 10 (a): "The clamp takes the cap's room as one more term; where there is no room
        // the cast is skipped" (Host.births: the first of the spots the cap has room for).
        const valid = castSpots(state, ctx, e, heading, aim);
        const spots = host.births ? host.births(e, swarmBody(ctx, e.body), valid) : valid;
        // The land's place, asked last (Host.place; l.38, "or active spawn cue").
        // Keep a way out (l.39): the ring's disk alone can hurt, for the one tick the tell ends on; a cast
        // with no ring lays no damage shape and asks nothing.
        const laid = (): Laid[] => {
          if (!ringed(heading)) return [];
          const c = diskAt(e, heading, aim);
          const from = tick + ctx.ticks(num(heading, 'tell_s'));
          return [{ shape: { kind: 'circle', x: c.x, y: c.y, r: num(heading, 'diskRadius_L') }, from, to: from + SNAP_TICKS }];
        };
        if (spots.length > 0 && takePlace(host, e, laid)) {
          startCast(state, ctx, e, host, heading, aim, spots);
          return 'busy';
        }
      }
      // PICK (ENEMIES-behaviours.md l.362, "Walk along the inner screen edge ... preferring `RitualBand`",
      // names no way of the walk inside the band): in the band it walks round the rider by its side, as a
      // Skirmisher strafes; the screen's edge is stepInView's, below.
      dir = { x: -away.y * k.side, y: away.x * k.side };
    }
    // "retreat at Walk inside 2.40 L" (l.362, `summoner_retreat_inside_L`): nearer than that it walks
    // directly away from the rider.
    // PICK (ENEMIES-behaviours.md l.362, "preferring `RitualBand`", says nothing of the ground between the
    // retreat's distance and the band): there it walks out to the band it prefers, directly away as well.
    if (d < ctx.data.number('summoner_retreat_inside_L')) dir = away;
    const stepLen = host.stride(e, 'Walk');
    // "Walk along the inner screen edge" (l.362): the step as the view lets it be taken.
    const step = stepInView(state, e, dir.x * stepLen, dir.y * stepLen, stepLen);
    const went = host.step(e, step.x, step.y);
    const dt = 1 / ctx.data.stepHz;
    e.vel = { x: step.x * went / dt, y: step.y * went / dt };
    faceRider(state, e);
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // The module shifts the ring (ai.hz); the cues are shifted here.
    for (const id of playOf(e).marks) holdHazard(state, id);
  },

  /** "Existing adds remain when caster dies; the pending cast does not" (l.369): its cues and ring go with it. */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
    const play = playOf(e);
    play.xs = [];
    play.ys = [];
    play.marks = [];
  },
};
