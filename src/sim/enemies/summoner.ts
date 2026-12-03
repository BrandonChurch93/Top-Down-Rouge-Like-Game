// The Summoner (game-plan/ENEMIES-behaviours.md l.360 to l.407): a body that keeps the RitualBand and adds
// bodies of the land's swarm. Its cards: Raise (the regular), Rank Raise (the elite), and the LA7
// Ring-Weaver's two, Fairy-ring Raise and Fairy-ring Rank Raise, whose ring is a danger mark.
// NOT BUILT: "Walk along the inner screen edge" (l.362: the camera is not the rules'); "Respect ... safe route
// before starting" (l.397: the way out rule, l.39, is not built); a summon gives "no independent experience
// or loot" (l.367): the module's kill reads `isSummon` once the hands are wired.
import { summonerRaiseCount } from '../../data/index';
import { addHazard } from '../contract/index';
import type { Ctx, DataId, Enemy, JsonObject, State, Vec } from '../contract/index';
import { bodyDef, bodyId, rosterBody } from './bodies';
import type { Hand, Host } from './frame';
import { bagOf, bearing, clearAt, dist, enter, faceRider, holdHazard, inProgress, keysOf, lock, over, spendOwn, tierOf } from './hand';
import { at, classOf, COUNT_WORDS, like, LOW, NEUTRAL_CLASS, num, standIns, tierNum, words } from './reads';

const ROLE = 'Summoner';
/** The behaviour of "local Fodder swarm bodies" (l.364). */
const SWARM_ROLE = 'Swarmer';
const RAISE = 'Raise, Summoner';
const RANK = 'Rank Raise, elite Summoner';
const FAIRY = 'Fairy-ring Raise, LA7 Ring-Weaver';
const FAIRY_RANK = 'Fairy-ring Rank Raise, LA7 elite Summoner';

// STAND-INS until DATA2 names them (EB = ENEMIES-behaviours.md).
const SPOTS = { sideSpot_L: like(RAISE, 'sideSpot_L'), sideSpotAhead_L: like(RAISE, 'sideSpotAhead_L'), fileSpot1_L: like(RAISE, 'fileSpot1_L'), fileSpot2_L: like(RAISE, 'fileSpot2_L'), fileSpot3_L: like(RAISE, 'fileSpot3_L'), circleRadius_L: like(RAISE, 'circleRadius_L') };
standIns({
  // EB l.364 to l.371. The band is the role's (l.362), which the data holds on the Rank Raise alone (l.375).
  [RAISE]: {
    rangeFrom_L: like(RANK, 'rangeFrom_L'), range_L: like(RANK, 'range_L'), cooldown_s: at('When', 's', 0), tougher_cooldown_s: at('Changes', 's', 0),
    sideSpot_L: at('When', 'L', 0), sideSpotAhead_L: at('When', 'L', 1), thirdSpotAhead_L: at('When', 'L', 2), spotFromRider_L: at('When', 'L', 3),
    fileSpot1_L: words('When', 'use ([\\d.]+), [\\d.]+ and'), fileSpot2_L: words('When', 'use [\\d.]+, ([\\d.]+) and'), fileSpot3_L: words('When', 'and ([\\d.]+) L along'),
    circleRadius_L: at('Tell', 'L', 0), tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), childGrace_s: at('Strike', 's', 1), recovery_s: at('Recovery', 's', 0),
    cap: words('When', '(\\w+) Summoner casting'), capLater: words('When', 'casting, (\\w+) from LA\\d'), capLaterFromLand: words('When', 'casting, \\w+ from LA(\\d)'),
  },
  // EB l.375 to l.382.
  [RANK]: {
    ...SPOTS, rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), thirdSpotAhead_L: at('When', 'L', 1),
    spotFromRider_L: like(RAISE, 'spotFromRider_L'), count: words('When', 'Up to (\\w+) Fodder'), liveAdds: words('When', '`LiveAdds` (\\w+)'),
    tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), childGrace_s: at('Strike', 's', 1), recovery_s: at('Recovery', 's', 0),
  },
  // EB l.386 to l.393.
  [FAIRY]: {
    ...SPOTS, rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), tougher_cooldown_s: like(RAISE, 'tougher_cooldown_s'),
    liveAdds: words('When', 'at most (\\w+) live children'), diskRadius_L: at('When', 'L', 1), diskAhead_L: at('When', 'L', 2), spotFromRider_L: at('When', 'L', 3),
    count: words('When', 'up to (\\w+) of Raise'), thirdSpotAhead_L: like(RAISE, 'thirdSpotAhead_L'),
    tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), childGrace_s: at('Strike', 's', 1), recovery_s: at('Recovery', 's', 0),
  },
  // EB l.397 to l.404.
  [FAIRY_RANK]: {
    ...SPOTS, rangeFrom_L: like(RANK, 'rangeFrom_L'), range_L: like(RANK, 'range_L'), cooldown_s: at('When', 's', 0),
    liveAdds: words('When', 'up to (\\w+) live'), diskAhead_L: at('When', 'L', 0), spotFromRider_L: at('When', 'L', 1),
    count: words('When', 'and up to (\\w+) Rank Raise spots'), thirdSpotAhead_L: like(RANK, 'thirdSpotAhead_L'),
    tell_s: at('Tell', 's', 0), diskRadius_L: at('Tell', 'L', 0), strike_s: at('Strike', 's', 0), childGrace_s: at('Strike', 's', 1), recovery_s: at('Recovery', 's', 0),
  },
});

/** The word a child's cue of this hand carries in Hazard.own.hand. */
const CUE = 'summoner.cue';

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

/** True for a body a Summoner added (l.367: it gives no experience and no loot of its own). */
export function isSummon(e: Enemy): boolean {
  return summonOf(e) !== null;
}

/** True while a summon's grace runs (l.367: "use touch and Hook only after 0.60 s grace on appearance"). */
export function inSummonGrace(state: State, e: Enemy): boolean {
  const s = summonOf(e);
  return s !== null && state.clock.tick < s.graceUntil;
}

/** The card a body plays: the ring's cards for the body the ring's card names, by its form. */
export function summonerCard(ctx: Ctx, e: Enemy): string {
  const fairy = FAIRY.includes(rosterBody(ctx.data, e.body).name);
  if (tierOf(e) === 'elite') return fairy ? FAIRY_RANK : RANK;
  return fairy ? FAIRY : RAISE;
}

const ringed = (heading: string): boolean => heading === FAIRY || heading === FAIRY_RANK;

/** The body a land's Summoner adds (l.364, "local Fodder swarm bodies"): the swarm body of the caster's land. */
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
 * The bodies of one cast (l.364, "up to two ... unless the roster names three"; l.375, l.386, l.397: the
 * count the card names).
 * A stand-in until the data names the count on the body: the roster's line is read for the other count's
 * word before the swarm body's name (ENEMIES-rosters.md: "conjure three Sand Skitterers").
 */
export function castCount(ctx: Ctx, e: Enemy, heading: string): number {
  if (heading !== RAISE) return num(heading, 'count');
  const swarm = rosterBody(ctx.data, swarmBody(ctx, e.body)).name;
  const word = COUNT_WORDS[summonerRaiseCount(true)];
  return summonerRaiseCount(new RegExp(`\\b${word}\\b[^.;]*${swarm}`).test(rosterWords(ctx, e.body)));
}

/** The most summons a caster owns (l.364, `LiveAdds`; l.375, l.386, l.397: the card's own). */
export function liveAddsCap(ctx: Ctx, heading: string): number {
  return heading === RAISE ? ctx.data.number('summoner_live_adds') : num(heading, 'liveAdds');
}

/** The summons of a caster that live. */
export function liveAdds(state: State, e: Enemy): number {
  return state.enemies.filter((o) => !o.gone && summonOf(o)?.by === e.id).length;
}

/** How many Summoners may cast at once (l.364, "One Summoner casting, two from LA7"). */
export function castCap(state: State): number {
  return state.meta.level.land >= num(RAISE, 'capLaterFromLand') ? num(RAISE, 'capLater') : num(RAISE, 'cap');
}

/** The centre of a ring's disk ahead of the caster (l.386, l.397). */
function diskAt(e: Enemy, heading: string, dir: Vec): Vec {
  const ahead = num(heading, 'diskAhead_L');
  return { x: e.pos.x + dir.x * ahead, y: e.pos.y + dir.y * ahead };
}

/**
 * The spots of a cast at its lock (l.364): the two sides and the third ahead, or the file along the bearing
 * where the roster calls for a "straight file"; the first `count` of them, each valid one kept ("use fewer
 * valid positions"), no more than the caster's room under its `LiveAdds`.
 * A spot is valid on clear ground, no nearer the rider than the card's clearance, off the cues of another
 * cast ("if in distinct spaces", l.364) and, for a ring, with its centre in the ring's disk (l.386, "side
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
  play.xs = spots.map((p) => p.x);
  play.ys = spots.map((p) => p.y);
  play.swarm = swarmBody(ctx, e.body);
  // The cues (l.365): "Neutral broken spawn circles at child spots". They hurt nothing: spent on the tick
  // their tell ends.
  play.marks = spots.map((p) => addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: p.x, y: p.y, r: num(heading, 'circleRadius_L') }, liveAt: k.until, endAt: k.until, once: true, raw: 0,
    own: { hand: CUE, effect: 'none' },
  }).id);
  k.hz = -1;
  if (!ringed(heading)) return;
  // The ring (l.387, l.398): a Landing ring, whose disk "deals Graze once on that beat" (l.389).
  // PICK (ENEMIES-behaviours.md l.389, "on that beat ... the danger ring disappears after S1": the card
  // gives the beat no length): the disk is live for the one tick the tell ends on.
  const cls = classOf(heading);
  const c = diskAt(e, heading, dir);
  k.hz = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'circle', x: c.x, y: c.y, r: num(heading, 'diskRadius_L') }, liveAt: k.until, endAt: k.until + ctx.ticks(1 / ctx.data.stepHz), once: true, raw: host.raw(cls), own: {},
  }).id;
}

/** The births (l.367): a body of the land's swarm at each spot the host's cap lets through, each with its grace. */
function bear(state: State, ctx: Ctx, e: Enemy, host: Host, heading: string): void {
  const play = playOf(e);
  const graceUntil = state.clock.tick + ctx.ticks(num(heading, 'childGrace_s'));
  for (const [i, x] of play.xs.entries()) {
    const child = host.spawnChild(play.swarm as DataId, { x, y: play.ys[i]! }, e);
    if (!child) continue;
    child.ai['summon'] = { by: e.id, graceUntil };
    child.contact = false;
    // Its Hook waits out the grace too: the cooldowns of its cards start no sooner.
    const cds = keysOf(child).cds;
    if (Array.isArray(cds)) for (const [at, until] of cds.entries()) cds[at] = Math.max(until, graceUntil);
  }
  play.xs = [];
  play.ys = [];
  play.marks = [];
}

export const summoner: Hand = {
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
      // PICK (ENEMIES-behaviours.md l.367, "S2 summons' shoulders break ground": the card gives S2 no
      // time): the adds appear on the tick the tell ends, the strike's first.
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      bear(state, ctx, e, host, heading);
      k.hz = -1;
    } else if (k.st === 'strike' && over(state, e)) {
      enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
    } else if (k.st === 'recover' && over(state, e)) {
      k.st = 'move';
      // PICK (ENEMIES-behaviours.md l.364, l.375 give the cooldown no start): from the recovery's end, as
      // the Skirmisher's (l.254). The tougher tier's is the regular's (l.371, l.393).
      k.cds[0] = tick + ctx.ticks(tierOf(e) === 'regular' ? tierNum(state, ctx, heading, 'cooldown_s') : num(heading, 'cooldown_s'));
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
        // "Skip if no valid spot is available" (l.375); "Do not cast if all spots fail" (l.386).
        const spots = castSpots(state, ctx, e, heading, aim);
        if (spots.length > 0) {
          startCast(state, ctx, e, host, heading, aim, spots);
          return 'busy';
        }
      }
      // PICK (ENEMIES-behaviours.md l.362, "Walk along the inner screen edge ... preferring `RitualBand`":
      // the rules hold no screen): in the band it walks round the rider by its side, as a Skirmisher strafes.
      dir = { x: -away.y * k.side, y: away.x * k.side };
    }
    // PICK (ENEMIES-behaviours.md l.362, "retreat at Walk inside 2.40 L": the data holds the band and not
    // this distance): nearer than the band it walks directly away, which holds the retreat too.
    const stepLen = host.stride(e, 'Walk');
    const went = host.step(e, dir.x * stepLen, dir.y * stepLen);
    const dt = 1 / ctx.data.stepHz;
    e.vel = { x: dir.x * stepLen * went / dt, y: dir.y * stepLen * went / dt };
    faceRider(state, e);
    return 'busy';
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // The module shifts the ring (ai.hz); the cues are shifted here.
    for (const id of playOf(e).marks) holdHazard(state, id);
  },

  /** "Existing adds remain when caster dies; the pending cast does not" (l.367): its cues and ring go with it. */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
    const play = playOf(e);
    play.xs = [];
    play.ys = [];
    play.marks = [];
  },
};
