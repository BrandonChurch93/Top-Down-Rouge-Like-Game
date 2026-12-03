// The Warlord (game-plan/ENEMIES-bosses.md, section 2.5, l.473 to l.528): a boss that hangs back by its
// planted banner and fights through its guards. Its kit cards: W1 Call to Arms, W2 Rallying Roar, W3 Scimitar
// Reave and, on the stronger form, W4 Muster Line.
//
// The loop (l.481): Call to Arms, rest, Rallying Roar, rest, Scimitar Reave (if the rider is within its
// range; otherwise a second Call to Arms up to the cap), opening. The stronger form slots the Muster Line
// after the Rallying Roar (l.519).
//
// Every number is read by its name from src/data/ (the settings `warlord.*`, the kit cards W1 to W4). Lengths
// and counts the data holds in a card's words and does not name yet are read off that card (cardMeasure,
// cardCount, cardWords): WAITS for a name of the data agent.
//
// WAITS FOR THE DATA AGENT (asked Dec 3, 2026; the plan's words of the role, in no card, so no card's words
// to read them off; no stand-in is typed):
// - `warlord.keep_L` (l.477 "hangs back at Slow, keeping 5 L away"): until it is named the Warlord stands
//   where it is between its attacks.
// - `warlord.banner_radius_L` (l.477 "Guards inside 3 L of the planted banner") and `warlord.guard_keep_L`
//   (l.485 "guards keep their distance (2 L)"): both are read, when named, into the kit for the frame.
// - The guards of each land (l.477 "Keep: two Ogre-Knights, two Boar Raiders, two Gargoyle Hounds"; l.495
//   "later lands use their own guards"): see GUARDS below.
//
// WAITS FOR CONTRACT 3 (asked of the mapper Dec 3, 2026; its answers of 12:47 AM MT in brackets):
// - A mark that is no danger (W1's entry marks, W2's gust): no hazard is laid for them; the marks and the
//   gust's radius stand in this role's bag for the scene.
// - The haste of a guard the gust passed (l.502) [the rally's link, speed only]: the guards hasted and the
//   tick each haste ends stand in the bag (`hasted`); nothing moves faster yet.
// - The guards' smaller damage near the banner (l.477) [`Enemy.takenMult`]: the banner's place stands in the
//   bag (`banner`); nothing is written on a guard yet. It does not hold while the Warlord is open (l.483).
// - The guards' hold in the Warlord's own tells (l.485) [`Enemy.holdAttackUntil`]: the tick the hold ends
//   stands in the bag (`guardsHeldUntil`); nothing is written on a guard yet.
import { TAU } from '../../core/math';
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, proseNumber } from '../../data/index';
import { addHazard } from '../contract/index';
import type { BossFight, Ctx, DamageClass, Enemy, Shape, SimData, State, Tick, Vec } from '../contract/index';
import { beats, beatsOwn } from './beat';
import type { BeatSeams, BeatsOwn, Ground } from './beat';
import { rad } from './kit';
import { angleTo, cardCount, cardMeasure, cardWords, dist, held, holdInRing, layOwn, namedOrNull, ownOf, setOpen, stepBody, stepToward, strongerForm, tellSeconds, unitOf } from './role';
import { seamsOf } from './role';
import type { Frame, LoopOwn, Role, RoleKit, Signature } from './role';

/** The key of fight.own this role keeps its state under. */
export const WARLORD_KEY = 'warlord';

/**
 * The guards, by the roster's word for the behaviour of each (l.477 "Keep: two Ogre-Knights, two Boar
 * Raiders, two Gargoyle Hounds": the Keep's Heavy Shieldbearer, Swarmer and Pack Flanker), in the order of
 * the helpers' rule: "Warlord, two each of its Swarmer, Pack Flanker and Heavy. When fewer than the cap are
 * called, one of each kind comes before a second of any, in the order Swarmer, Pack Flanker, Heavy" (l.105).
 * As many of each as the cap shared evenly among them gives. Every land's guards are its own regulars of
 * these three behaviours "where a land card does not name a boss's helpers" (l.105): WAITS for the data to
 * name a land card's own helpers, where one does.
 */
const GUARDS = ['Swarmer', 'Pack Flanker', 'Heavy Shieldbearer'];

export type WarlordAttack = 'call' | 'roar' | 'reave' | 'muster';

/** A place of the loop: an attack, or the place where the Reave or a second Call to Arms is chosen (l.481). */
type Place = WarlordAttack | 'reaveOrCall';

export type WarlordPhase =
  /** The tick before its first attack: the entry has ended. */
  | 'start'
  | 'tell'
  | 'strike'
  | 'recovery'
  /** After the Reave's recovery: the step back toward the banner (l.513). */
  | 'back'
  | 'rest'
  | 'opening'
  /** The standard has toppled (a land's signature): it runs to the standard. */
  | 'toBanner'
  /** It heaves the standard upright, its back to the rider, open. */
  | 'raise'
  /** A beat or a stand of the land's signature (beat.ts). */
  | 'beat';

/**
 * The moments of the Warlord a land's signature may take (role.ts, Signature). Each is optional; without it
 * the kit is played plain.
 */
export interface WarlordSeams extends BeatSeams {
  /**
   * Asked on every tick but in the walk in, a strike, an opening, a stand and the raising of a toppled
   * standard: an answer staggers it. Its marks that are not yet live are cleared (a call's, a roar's), it
   * comes to `at` (where it is, when left out), stands open `openS`, and takes the loop up after what was
   * broken off. With `toppled` the standard lies through the stand (the bag's `toppled`): no guard glows.
   */
  staggers?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): { openS: number; at?: Vec; toppled?: boolean } | null;
  /**
   * The tick the guards of a Call to Arms step out at its entry marks: ground the role lays beside its loop,
   * a tell and then live, if there is a way out of it.
   */
  called?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, marks: Vec[]): Ground | null;
  /**
   * A hit landed on the planted, standing standard: the damage it dealt. The answer, when this hit topples
   * the standard, is how long the Warlord stands open while it raises it; null when the standard stands.
   * The role breaks off what it was doing, runs to the standard and raises it (the phases `toBanner`, `raise`).
   */
  struck?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number): { openS: number } | null;
  /** The standard stands again: raised by the Warlord, or stood up by a Rise again. */
  raised?(state: State, ctx: Ctx, fight: BossFight): void;
}

interface Card {
  /** The attack's name on its card. */
  name: string;
  tellS: number;
  recoveryS: number;
}

export interface WarlordKit extends RoleKit {
  ringR: number;
  /** The land's rest between two attacks and the opening at the loop's end. */
  restS: number;
  openingS: number;
  /** Its walk, in L a second (Slow, l.477), and its run (Run), for a land's signature that makes it run. */
  walkLs: number;
  runLs: number;
  /** How far it keeps from the rider; null while the data does not name it. */
  keepL: number | null;
  /** How near the banner a guard takes less damage, and that share; the radius null while unnamed. */
  bannerL: number | null;
  bannerGuardShare: number;
  /** How far the guards keep off in the Warlord's own tells; null while the data does not name it. */
  guardKeepL: number | null;
  helperCap: number;
  /** The guards' behaviours, and how many of each the cap leaves room for. */
  guards: string[];
  perGuard: number;
  call: Card & { marks: number; guards: number; clearL: number };
  roar: Card & { strikeS: number; fromL: number; toL: number; deepL: number; hasteS: number };
  reave: Card & { class: DamageClass; withinL: number; reachL: number; halfAngle: number; strikeS: number; backL: number };
  muster: Card & { class: DamageClass; deepL: number; gapL: number; offsetL: number; stepL: number; paceLs: number };
}

const cache = new WeakMap<SimData, Map<number, WarlordKit>>();

/** The Warlord's kit in a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function warlordKit(data: SimData, land: number): WarlordKit {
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
  const helperCap = bossHelperCap('Warlord');
  const kit: WarlordKit = {
    entryS: proseNumber('boss_entry_s'),
    bodyR: data.number('enemy_boss_body_radius_L'),
    hurtR: data.number('enemy_boss_hurt_radius_L'),
    openBonus: data.number('open_bonus_boss'),
    ringR: data.number('boss_arena_radius_L'),
    restS: rest,
    openingS: data.number('boss_opening_s'),
    walkLs: data.number('speed_slow') * ride,
    runLs: data.number('speed_run') * ride,
    keepL: namedOrNull(data, 'warlord.keep_L'),
    bannerL: namedOrNull(data, 'warlord.banner_radius_L'),
    bannerGuardShare: data.number('warlord.banner_guard_share'),
    guardKeepL: namedOrNull(data, 'warlord.guard_keep_L'),
    helperCap,
    guards: [...GUARDS],
    perGuard: Math.floor(helperCap / GUARDS.length),
    call: {
      name: kitCard('W1').name,
      tellS: kitCardNumber('W1', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('W1', 'Recovery'),
      // WAITS for names: "entry marks ... at four points of the ring, at least 2 L from the rider" (l.490) and
      // "up to four guards step in" (l.492): two counts the card writes as words, and the one length of its Tell.
      marks: cardCount('W1', 'Tell', /at (\w+) points/),
      guards: cardCount('W1', 'Strike', /[Uu]p to (\w+) guards/),
      clearL: cardMeasure('W1', 'Tell', 'L'),
    },
    roar: {
      name: kitCard('W2').name,
      tellS: kitCardNumber('W2', 'Tell', 'time_s'),
      recoveryS: kitCardDurationS('W2', 'Recovery'),
      strikeS: kitCardDurationS('W2', 'Strike'),
      fromL: kitCardNumber('W2', 'Tell', 'from_L'),
      toL: kitCardNumber('W2', 'Tell', 'to_L'),
      deepL: kitCardNumber('W2', 'Strike', 'deep_L'),
      hasteS: data.number('warlord.roar_haste_s'),
    },
    reave: {
      name: kitCard('W3').name,
      // Card W3, Strike (l.512): "the blade sweeps across the cone. Heavy."
      class: 'Heavy',
      withinL: kitCardNumber('W3', 'When', 'within_L'),
      tellS: data.number('warlord.reave.tell_s'),
      reachL: kitCardNumber('W3', 'Tell', 'reach_L'),
      // WAITS for names: "Cone ... of 130 degrees" (l.510), the one angle of the field, and "steps back 1.5 L
      // toward the banner" (l.513), the one length of the field.
      halfAngle: rad(cardMeasure('W3', 'Tell', 'degree')) / 2,
      strikeS: kitCardDurationS('W3', 'Strike'),
      recoveryS: kitCardDurationS('W3', 'Recovery'),
      backL: cardMeasure('W3', 'Recovery', 'L'),
    },
    muster: {
      name: kitCard('W4').name,
      // Card W4, Strike (l.524): "The row hurts (Hit) along its whole length".
      class: 'Hit',
      tellS: data.number('warlord.muster.tell_s'),
      recoveryS: kitCardDurationS('W4', 'Recovery'),
      deepL: kitCardNumber('W4', 'Tell', 'deep_L'),
      gapL: kitCardNumber('W4', 'Tell', 'wide_L'),
      offsetL: data.number('warlord.muster.gap_offset_L'),
      // WAITS for a name: "brought toward the rider in steps of 0.5 L" (l.522), read off the card's words.
      stepL: cardWords('W4', 'Tell', /in steps of ([\d.]+) L/),
      // "marches broadside across the whole ring at Run" (l.524).
      paceLs: data.number('speed_run') * ride,
    },
  };
  byLand.set(land, kit);
  return kit;
}

export type WarlordOwn = LoopOwn & BeatsOwn & {
  phase: WarlordPhase;
  /** A WarlordAttack, the name of a signature's beat under way, or ''. */
  attack: string;
  /** True while the standard lies by a stagger of the signature (WarlordSeams.staggers), not by a hit on it. */
  staggered: boolean;
  /** True in a fight of the stronger form: the loop has the Muster Line. */
  strong: boolean;
  /** The ids of the hazards of the attack under way. */
  hazards: number[];
  /** Where the banner stands: where the Warlord last planted it. */
  banner: { x: number; y: number };
  /**
   * True while the banner is planted in the ground: from the first Call to Arms, but for the Roar and the
   * Muster Line, in whose wind-up and strike the Warlord holds it up (l.501, l.523).
   */
  planted: boolean;
  /**
   * True from the tick the standard topples (a land's signature) to the tick it stands again: no guard
   * glows by it (the smaller damage of l.477 does not hold), and no hit on it counts.
   */
  toppled: boolean;
  /** How long it stands open raising the standard, in seconds; nothing while the standard stands. */
  raiseS: number;
  /** True when what the topple broke off was the loop's opening: the next loop follows the raising. */
  brokeOpening: boolean;
  /** Call to Arms: the entry marks on the ring wall, locked with the tell. */
  marks: { x: number; y: number }[];
  /** The guards this Warlord called that still live: the id of each and its behaviour. */
  guards: { id: number; kind: string }[];
  /** Rallying Roar: how far the gust's front is from the banner; nothing when no gust blows. */
  gust: number;
  /** Rallying Roar: the guards this gust has passed. */
  passed: number[];
  /** The guards the gust hasted, and the tick each haste ends (l.502). */
  hasted: { id: number; until: Tick }[];
  /** The guards hold their attacks and keep their distance before this tick (l.485). */
  guardsHeldUntil: Tick;
  /** Muster Line: where along the row the gap's middle is, from the ring's middle, to the left of the march. */
  gap: number;
  /** Where it walks in this phase. */
  goal: { x: number; y: number };
};

export function warlordOwn(fight: BossFight): WarlordOwn {
  return ownOf<WarlordOwn>(fight, WARLORD_KEY);
}

/**
 * The places of a loop, in order (l.481; the stronger form's Muster Line "slotted after Rallying Roar", l.519).
 * PICK (l.481 writes a rest between every two attacks and l.519 names none for the slotted card): the land's
 * rest follows the Muster Line as it follows the Roar.
 */
function orderOf(own: WarlordOwn): Place[] {
  return own.strong ? ['call', 'roar', 'muster', 'reaveOrCall'] : ['call', 'roar', 'reaveOrCall'];
}

/** The step to the left of a march (y grows down the screen): the aim turned a quarter against the clock. */
function leftOf(aim: number): Vec {
  const u = unitOf(aim);
  return { x: u.y, y: -u.x };
}

/** The Warlord, on the frame's hand. */
export function warlord(frame: Frame, signs: readonly Signature<WarlordSeams>[] = []): Role<WarlordKit> {
  function kitFor(state: State, ctx: Ctx): WarlordKit {
    return warlordKit(ctx.data, state.meta.level.land);
  }

  /** The seams of the land's signature; null in a land whose signature was not handed in. */
  function seamsFor(state: State): WarlordSeams | null {
    return seamsOf(signs, 'Warlord', state.meta.level.land);
  }

  /** The helpers alive in the ring: the cap counts them all (l.107). */
  function liveHelpers(state: State): number {
    let live = 0;
    for (const e of state.enemies) if (e.form === 'helper' && !e.gone) live += 1;
    return live;
  }

  /** The bag forgets the guards that fell and the hastes that ran out. */
  function tidy(state: State, own: WarlordOwn): void {
    const tick = state.clock.tick;
    const alive = (id: number): boolean => state.enemies.some((e) => e.id === id && !e.gone);
    if (own.guards.some((g) => !alive(g.id))) own.guards = own.guards.filter((g) => alive(g.id));
    if (own.hasted.some((h) => tick >= h.until || !alive(h.id))) own.hasted = own.hasted.filter((h) => tick < h.until && alive(h.id));
  }

  function spendAll(state: State, own: WarlordOwn): void {
    for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'spent';
    own.hazards = [];
  }

  function phase(state: State, ctx: Ctx, own: WarlordOwn, name: WarlordPhase, seconds: number): void {
    own.phase = name;
    own.from = state.clock.tick;
    own.until = state.clock.tick + ctx.ticks(seconds);
  }

  /** A tell begins: its clock, and the guards' hold for as long as it lasts (l.485). */
  function tell(state: State, ctx: Ctx, own: WarlordOwn, attack: WarlordAttack, tellS: number): Tick {
    own.attack = attack;
    own.played[attack] = (own.played[attack] ?? 0) + 1;
    own.last = attack;
    // The banner is planted in the Call to Arms (l.491) and held up through the Roar and the Muster Line,
    // until each plants it again (l.503, l.525).
    if (attack === 'call') own.planted = true;
    else if (attack === 'roar' || attack === 'muster') own.planted = false;
    phase(state, ctx, own, 'tell', tellS);
    own.guardsHeldUntil = own.until;
    return own.until;
  }

  // -------------------------------------------------------------------------------------------------
  // The tells

  /**
   * Card W1, Call to Arms (l.487 to l.495), the Warlord's plain attack: it plants the standard, and entry
   * marks stand at the card's count of points of the ring wall. Skipped if the guard cap is full (l.489):
   * `skipped` says what then, the rest in the place of a plain attack (l.145) or what follows the card.
   * PICK (l.490 "at four points of the ring, at least 2 L from the rider" names no places; the frame's pick
   * for card G1 on l.628): evenly round the ring wall, the first half a step round from the line from the
   * ring's middle to the rider, so that he stands as far from the two nearest as he can; a mark nearer him
   * than the card's length is left out.
   */
  function startCall(state: State, ctx: Ctx, fight: BossFight, body: Enemy, skipped: () => void): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    if (liveHelpers(state) >= kit.helperCap) return skipped();
    const rider = state.rider.pos;
    const c = kit.call;
    own.aim = angleTo(body.pos, rider, own.aim);
    // "it plants the standard's foot in the ground" (l.491): the banner stands where the Warlord stands.
    own.banner = { x: body.pos.x, y: body.pos.y };
    own.marks = entryMarks(state, fight, kit, own.aim);
    tell(state, ctx, own, 'call', tellSeconds(ctx.data, own, c.tellS));
  }

  /** The entry marks of a Call to Arms, as its pick lays them. */
  function entryMarks(state: State, fight: BossFight, kit: WarlordKit, aim: number): { x: number; y: number }[] {
    const rider = state.rider.pos;
    const ring = fight.ring!;
    const from = angleTo(ring, rider, aim);
    const marks: { x: number; y: number }[] = [];
    for (let k = 0; k < kit.call.marks; k++) {
      const u = unitOf(from + ((k + 1 / 2) * TAU) / kit.call.marks);
      const mark = { x: ring.x + u.x * ring.r, y: ring.y + u.y * ring.r };
      if (dist(mark, rider) >= kit.call.clearL) marks.push(mark);
    }
    return marks;
  }

  /** The land's rest (l.481). The joint `rest` is asked first. */
  function restNow(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    own.attack = '';
    if (bt.joint(state, ctx, fight, body, 'rest')) return;
    phase(state, ctx, own, 'rest', kitFor(state, ctx).restS);
  }

  // -------------------------------------------------------------------------------------------------
  // The signature's beats and stands (beat.ts)

  /**
   * The Warlord's words of its loop, as a joint names them: an attack by its name (`call`, `roar`, `reave`,
   * `muster`), `rest`, `opening`.
   */
  const bt = beats({
    frame,
    bag: warlordOwn,
    seams: seamsFor,
    go(state, ctx, fight, body, next, instead) {
      const own = warlordOwn(fight);
      if (own.staggered) {
        // The standard a stagger laid down stands again.
        own.staggered = false;
        own.toppled = false;
      }
      switch (next) {
        case 'rest':
          if (!instead) return restNow(state, ctx, fight, body);
          return beginStep(state, ctx, fight, body, own.step + 1);
        case 'opening':
          if (!instead) return beginStep(state, ctx, fight, body, orderOf(own).length);
          own.loop += 1;
          bt.fresh(fight);
          return beginStep(state, ctx, fight, body, 0);
        default:
          // An attack, by its name.
          if (!instead) return beginStep(state, ctx, fight, body, Math.max(0, own.step));
          return after(state, ctx, fight, body);
      }
    },
    cut(state, ctx, fight, body) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      const word = own.phase === 'opening' ? 'opening' : own.phase === 'rest' || own.attack === '' ? 'rest' : own.attack;
      // "A call or roar whose mark is not yet live is cleared" (LA7 l.166).
      spendAll(state, own);
      if (own.phase === 'tell') own.marks = [];
      own.gust = 0;
      own.passed = [];
      own.guardsHeldUntil = tick;
      // A banner held up (the Roar, the Muster Line) stands planted where the Warlord stands.
      if (!own.planted && own.phase !== 'start') {
        own.banner = { x: body.pos.x, y: body.pos.y };
        own.planted = true;
      }
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      return word;
    },
    busy(_state, fight) {
      const own = warlordOwn(fight);
      return own.phase === 'start' || own.phase === 'tell' || own.phase === 'strike' || own.phase === 'toBanner' || own.phase === 'raise';
    },
    // To a stand's place it runs, as it runs to its standard.
    stride: (state, ctx, _fight, body) => (kitFor(state, ctx).runLs * body.slowMult) / ctx.data.stepHz,
    helpers(state, ctx, fight, _body, behaviour, count) {
      const kit = kitFor(state, ctx);
      const own = warlordOwn(fight);
      let room = Math.min(count, kit.helperCap - liveHelpers(state));
      // The role's own marks: those of its last Call to Arms, or, before the first, as that card lays them.
      const marks = own.marks.length > 0 ? own.marks : entryMarks(state, fight, kit, own.aim);
      for (const mark of marks) {
        if (room <= 0) break;
        const guard = frame.helper(state, ctx, fight, behaviour, mark);
        if (!guard) continue;
        own.guards.push({ id: guard.id, kind: behaviour });
        room -= 1;
      }
    },
  });

  /** The plain attack in the place of an attack with no way out (l.144), or the rest if the cap is full (l.145). */
  function plainInstead(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    startCall(state, ctx, fight, body, () => restNow(state, ctx, fight, body));
  }

  /**
   * Up to the card's count of guards step in at the marks, no more than the cap leaves room for (l.492,
   * l.107).
   * "One of each kind comes before a second of any, in the order Swarmer, Pack Flanker, Heavy" (l.105): each
   * mark in turn takes the guard this Warlord has the fewest of, the first of that order among equals, and
   * none of a kind beyond its share of the cap.
   */
  function callGuards(state: State, ctx: Ctx, fight: BossFight): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    let room = Math.min(kit.call.guards, kit.helperCap - liveHelpers(state));
    const none = new Set<string>();
    for (const mark of own.marks) {
      while (room > 0) {
        let kind: string | null = null;
        let fewest = kit.perGuard;
        for (const g of kit.guards) {
          const have = own.guards.filter((x) => x.kind === g).length;
          if (!none.has(g) && have < fewest) {
            kind = g;
            fewest = have;
          }
        }
        if (kind === null) return;
        const guard = frame.helper(state, ctx, fight, kind, mark);
        if (guard) {
          own.guards.push({ id: guard.id, kind });
          room -= 1;
          break;
        }
        // The land has no body of this behaviour, or no place was free: the next kind is tried at this mark.
        none.add(kind);
      }
    }
  }

  /**
   * Card W2, Rallying Roar (l.497 to l.505): nothing is drawn on the floor in its wind-up; on release a gust
   * that never hurts the knight spreads from the banner. No way-out check: it lays no danger.
   */
  function startRoar(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    own.aim = angleTo(body.pos, state.rider.pos, own.aim);
    own.gust = 0;
    own.passed = [];
    tell(state, ctx, own, 'roar', tellSeconds(ctx.data, own, kit.roar.tellS));
  }

  /**
   * Card W3, Scimitar Reave (l.507 to l.515): a cone in front of the Warlord, from the front edge of its body
   * (l.153), locked on the rider at the first moment of the tell.
   */
  function startReave(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const rider = state.rider.pos;
    const r = kit.reave;
    const aim = angleTo(body.pos, rider, own.aim);
    const u = unitOf(aim);
    const tellS = tellSeconds(ctx.data, own, r.tellS);
    const mark: Shape = {
      kind: 'sector', x: body.pos.x + u.x * body.hurtRadius, y: body.pos.y + u.y * body.hurtRadius,
      rInner: 0, rOuter: r.reachL, dir: aim, halfAngle: r.halfAngle,
    };
    // The way-out check (LR29; l.144): no place clear of the cone in reach, and the plain attack is played.
    if (!frame.wayOut(state, ctx, fight, rider, tellS, [mark])) return plainInstead(state, ctx, fight, body);
    own.aim = aim;
    const liveAt = tell(state, ctx, own, 'reave', tellS);
    const hazard = addHazard(state, {
      ownerId: body.id, owner: 'boss', attack: r.name, class: r.class, phase: 'tell', shape: mark,
      liveAt, endAt: liveAt + Math.max(1, ctx.ticks(r.strikeS)), once: false, raw: frame.raw(state, ctx, r.class), own: {},
    });
    own.hazards = [hazard.id];
  }

  /** A point of the ring by its place along the march and along the row (to the left of the march). */
  function ringPoint(fight: BossFight, aim: number, along: number, across: number): Vec {
    const ring = fight.ring!;
    const u = unitOf(aim);
    const l = leftOf(aim);
    return { x: ring.x + u.x * along + l.x * across, y: ring.y + u.y * along + l.y * across };
  }

  /**
   * The Muster Line's mark for a gap (l.522): the ring's floor from the start wall to the far wall on both
   * sides of one clear aisle, the gap's path. Each side is a lane along the march whose near edge is the
   * aisle's edge and whose far edge lies beyond the ring wall, where the mark is drawn only up to the wall
   * (l.154).
   */
  function sidesOf(fight: BossFight, kit: WarlordKit, aim: number, gap: number): Shape[] {
    const ring = fight.ring!;
    // Wide enough to reach the wall from any aisle a rider inside the ring can be given.
    const half = ring.r + kit.muster.offsetL + kit.muster.gapL;
    return [1, -1].map((side) => {
      const across = gap + side * (kit.muster.gapL / 2 + half);
      const a = ringPoint(fight, aim, -ring.r, across);
      const b = ringPoint(fight, aim, ring.r, across);
      return { kind: 'capsule' as const, x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: half };
    });
  }

  /**
   * The row on one side of the gap, its front that far along the march: a band the card's depth deep from
   * the aisle's edge to beyond the ring wall.
   * PICK (l.524 "The row hurts ... along its whole length ...; the gap does not" names no shape of the row's
   * end at the gap): the band's end at the aisle is round and touches the aisle's edge, so that no part of
   * the row reaches into the gap.
   */
  function rowOf(fight: BossFight, kit: WarlordKit, aim: number, gap: number, side: number, front: number): Shape {
    const ring = fight.ring!;
    const r = kit.muster.deepL / 2;
    const near = gap + side * (kit.muster.gapL / 2 + r);
    const far = side * Math.max(side * near, ring.r);
    const a = ringPoint(fight, aim, front - r, near);
    const b = ringPoint(fight, aim, front - r, far);
    return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
  }

  /**
   * Card W4, Muster Line (l.519 to l.528): a row from wall to wall behind the Warlord, at right angles to the
   * march, with one gap. The gap's middle lies warlord.muster.gap_offset_L along the row from the rider's
   * place, to the left of the march in odd loops and to the right in even ones (LR29). If the way-out check
   * finds no part of the aisle in reach, the aisle is tried on the other side, then brought toward the rider
   * in the card's steps, at the last through his own place (LR471 (5)).
   * PICK (l.522 "tried on the other side, then brought toward the rider in steps" names no side for a step):
   * each step nearer is tried on the loop's side first, then on the other.
   * PICK (l.522 "along the wall behind the Warlord ... the direction of the march"): the march runs along the
   * line from the Warlord to the rider at the first moment of the tell, across the whole ring.
   */
  function startMuster(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const rider = state.rider.pos;
    const ring = fight.ring!;
    const m = kit.muster;
    const aim = angleTo(body.pos, rider, own.aim);
    const l = leftOf(aim);
    const riderAcross = (rider.x - ring.x) * l.x + (rider.y - ring.y) * l.y;
    // Loops count from one on the card: the first is odd, the gap to the left.
    const side = own.loop % 2 === 0 ? 1 : -1;
    const tellS = tellSeconds(ctx.data, own, m.tellS);
    const tries: number[] = [];
    for (let off = m.offsetL; off > 0; off -= m.stepL) tries.push(riderAcross + side * off, riderAcross - side * off);
    tries.push(riderAcross);
    let gap: number | null = null;
    for (const at of tries) {
      if (frame.wayOut(state, ctx, fight, rider, tellS, sidesOf(fight, kit, aim, at))) {
        gap = at;
        break;
      }
    }
    // No aisle in reach, not even through his own place (l.144): the plain attack is played.
    if (gap === null) return plainInstead(state, ctx, fight, body);
    own.aim = aim;
    own.gap = gap + 0;
    const liveAt = tell(state, ctx, own, 'muster', tellS);
    // The row crosses the whole ring at its pace and fades at the far wall (l.524).
    const endAt = liveAt + Math.max(1, ctx.ticks((ring.r + ring.r) / m.paceLs));
    const raw = frame.raw(state, ctx, m.class);
    own.hazards = sidesOf(fight, kit, aim, gap).map((shape) =>
      addHazard(state, { ownerId: body.id, owner: 'boss', attack: m.name, class: m.class, phase: 'tell', shape, liveAt, endAt, once: false, raw, own: {} }).id,
    );
  }

  // -------------------------------------------------------------------------------------------------
  // The loop

  function beginStep(state: State, ctx: Ctx, fight: BossFight, body: Enemy, step: number): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const order = orderOf(own);
    own.step = step;
    if (step >= order.length) {
      // The loop's end: it leans on its banner pole, open (l.483).
      own.attack = '';
      if (bt.joint(state, ctx, fight, body, 'opening')) return;
      phase(state, ctx, own, 'opening', kit.openingS);
      setOpen(state, ctx, fight, true, own.until);
      return;
    }
    // A Call to Arms with the cap full is skipped (l.489): what follows the card follows at once.
    const skipped = (): void => after(state, ctx, fight, body);
    // "Scimitar Reave (if the rider is within 2.5 L; otherwise a second Call to Arms up to the cap)" (l.481).
    const place = order[step]!;
    const attack: WarlordAttack = place !== 'reaveOrCall' ? place : dist(body.pos, state.rider.pos) <= kit.reave.withinL ? 'reave' : 'call';
    if (bt.joint(state, ctx, fight, body, attack)) return;
    switch (attack) {
      case 'call': return startCall(state, ctx, fight, body, skipped);
      case 'roar': return startRoar(state, ctx, fight, body);
      case 'muster': return startMuster(state, ctx, fight, body);
      case 'reave': return startReave(state, ctx, fight, body);
    }
  }

  /** What follows an attack: the land's rest, or after the loop's last attack the opening (l.481). */
  function after(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const own = warlordOwn(fight);
    own.attack = '';
    if (own.step + 1 >= orderOf(own).length) return beginStep(state, ctx, fight, body, own.step + 1);
    restNow(state, ctx, fight, body);
  }

  /** The phase ends: what follows it. */
  function next(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    switch (own.phase) {
      case 'start':
        return beginStep(state, ctx, fight, body, 0);
      case 'tell': {
        for (const h of state.hazards) if (own.hazards.includes(h.id)) h.phase = 'live';
        switch (own.attack) {
          case 'call':
            // The strike has no time of its own (l.492): the guards step in and the recovery starts.
            callGuards(state, ctx, fight);
            {
              // The land's signature may lay ground at the entry marks as the guards step out.
              const ground = seamsFor(state)?.called?.(state, ctx, fight, body, own.marks) ?? null;
              if (ground) bt.ground(state, ctx, fight, body, ground);
            }
            return phase(state, ctx, own, 'recovery', kit.call.recoveryS);
          case 'roar':
            return phase(state, ctx, own, 'strike', kit.roar.strikeS);
          case 'reave':
            return phase(state, ctx, own, 'strike', kit.reave.strikeS);
          case 'muster': {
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
        if (own.attack === 'roar') {
          own.gust = 0;
          own.passed = [];
          // "it slams the banner down again" (l.503): the banner stands where the Warlord stands now.
          own.banner = { x: body.pos.x, y: body.pos.y };
          own.planted = true;
          return phase(state, ctx, own, 'recovery', kit.roar.recoveryS);
        }
        if (own.attack === 'reave') return phase(state, ctx, own, 'recovery', kit.reave.recoveryS);
        // "the standard is lowered and planted" (l.525).
        own.banner = { x: body.pos.x, y: body.pos.y };
        own.planted = true;
        return phase(state, ctx, own, 'recovery', kit.muster.recoveryS);
      case 'recovery':
        if (own.attack === 'reave') {
          // "It then steps back 1.5 L toward the banner" (l.513): no farther than the banner.
          // PICK (the same line names no pace): at its own walk, Slow (l.477), before what follows.
          const away = dist(body.pos, own.banner);
          const back = Math.min(kit.reave.backL, away);
          own.goal = away > 0
            ? { x: body.pos.x + ((own.banner.x - body.pos.x) / away) * back, y: body.pos.y + ((own.banner.y - body.pos.y) / away) * back }
            : { x: body.pos.x, y: body.pos.y };
          own.phase = 'back';
          own.from = tick;
          own.until = tick;
          return;
        }
        return after(state, ctx, fight, body);
      case 'back':
        return;
      case 'rest':
        return beginStep(state, ctx, fight, body, own.step + 1);
      case 'opening':
        setOpen(state, ctx, fight, false, tick);
        own.loop += 1;
        bt.fresh(fight);
        return beginStep(state, ctx, fight, body, 0);
      case 'toBanner':
        return;
      case 'raise':
        // The standard stands again; the guards may glow by it again.
        setOpen(state, ctx, fight, false, tick);
        own.toppled = false;
        own.raiseS = 0;
        seamsFor(state)?.raised?.(state, ctx, fight);
        // PICK (the land cards' "breaks off what it was doing to run and raise it", LA1 l.149, name no place
        // the loop is taken up at): what was broken off is over. What follows an attack follows the raising:
        // the land's rest and the loop's next place, or the opening after the loop's last attack; where the
        // opening itself was broken off, the land's rest and the next loop.
        if (own.brokeOpening) {
          own.brokeOpening = false;
          own.loop += 1;
          bt.fresh(fight);
          own.step = -1;
          return restNow(state, ctx, fight, body);
        }
        return after(state, ctx, fight, body);
    }
  }

  /**
   * The standard topples (a land's signature): the Warlord breaks off what it was doing, its marks are
   * spent, an opening closes, and it runs for the standard.
   * PICK (LA1 l.149 "to run and raise it" names no pace): at Run, the plan's word for that pace.
   */
  function topple(state: State, ctx: Ctx, fight: BossFight, openS: number): void {
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    spendAll(state, own);
    own.marks = [];
    own.gust = 0;
    own.passed = [];
    own.guardsHeldUntil = tick;
    own.brokeOpening = own.phase === 'opening';
    if (fight.open) setOpen(state, ctx, fight, false, tick);
    own.toppled = true;
    own.raiseS = openS;
    own.attack = '';
    own.phase = 'toBanner';
    own.from = tick;
    own.until = tick;
    own.goal = { x: own.banner.x, y: own.banner.y };
  }

  /** What the body does in its phase on this tick. */
  function act(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void {
    const kit = kitFor(state, ctx);
    const own = warlordOwn(fight);
    const tick = state.clock.tick;
    // Its walk at Slow (l.477); a slow of the weapons slows it (LR67).
    const stride = ((own.pace ?? kit.walkLs) * body.slowMult) / ctx.data.stepHz;
    switch (own.phase) {
      case 'strike': {
        const share = (tick - own.from + 1) / Math.max(1, own.until - own.from);
        if (own.attack === 'roar') {
          // The gust grows from the banner over the strike (l.502). A guard its front passes is hasted for
          // warlord.roar_haste_s; a guard already hasted has its time started again; it does not stack.
          own.gust = kit.roar.fromL + (kit.roar.toL - kit.roar.fromL) * share;
          const until = tick + ctx.ticks(kit.roar.hasteS);
          for (const e of state.enemies) {
            if (e.form !== 'helper' || e.gone || own.passed.includes(e.id) || dist(e.pos, own.banner) > own.gust) continue;
            own.passed.push(e.id);
            const had = own.hasted.find((h) => h.id === e.id);
            if (had) had.until = until;
            else own.hasted.push({ id: e.id, until });
          }
        } else if (own.attack === 'muster') {
          // The row marches from the wall behind the Warlord to the far wall (l.524).
          const ring = fight.ring!;
          const front = -ring.r + (ring.r + ring.r) * share;
          [1, -1].forEach((side, k) => {
            const hazard = state.hazards.find((h) => h.id === own.hazards[k]);
            if (hazard) hazard.shape = rowOf(fight, kit, own.aim, own.gap, side, front);
          });
        }
        break;
      }
      case 'back':
        if (stepToward(body, own.goal, stride)) after(state, ctx, fight, body);
        break;
      case 'toBanner':
        if (stepToward(body, own.goal, (kit.runLs * body.slowMult) / ctx.data.stepHz)) {
          // At the standard: it heaves the pole upright with its back to the rider, open.
          own.aim = angleTo(state.rider.pos, body.pos, own.aim);
          phase(state, ctx, own, 'raise', own.raiseS);
          setOpen(state, ctx, fight, true, own.until);
        }
        break;
      case 'rest':
        // "hangs back at Slow, keeping 5 L away" (l.477). WAITS for the data's name of that length: while it
        // has none the Warlord stands where it is.
        if (kit.keepL !== null) {
          const rider = state.rider.pos;
          const away = dist(body.pos, rider);
          if (away < kit.keepL && away > 0) {
            const step = Math.min(stride, kit.keepL - away);
            body.pos.x += ((body.pos.x - rider.x) / away) * step;
            body.pos.y += ((body.pos.y - rider.y) / away) * step;
          }
        }
        break;
      default:
        break;
    }
    holdInRing(fight.ring!, body);
  }

  return {
    role: 'Warlord',
    key: WARLORD_KEY,
    kitOf: warlordKit,
    ringR: (data) => data.number('boss_arena_radius_L'),
    bodySize: (data, land) => {
      const kit = warlordKit(data, land);
      return { bodyR: kit.bodyR, hurtR: kit.hurtR };
    },

    begin(state, ctx, fight, body) {
      layOwn<WarlordOwn>(fight, WARLORD_KEY, {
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
        banner: { x: body.pos.x, y: body.pos.y },
        planted: false,
        toppled: false,
        raiseS: 0,
        brokeOpening: false,
        marks: [],
        guards: [],
        gust: 0,
        passed: [],
        hasted: [],
        guardsHeldUntil: 0,
        gap: 0,
        goal: { x: body.pos.x, y: body.pos.y },
        staggered: false,
        ...beatsOwn(),
      });
      seamsFor(state)?.begin?.(state, ctx, fight, body);
    },

    move(state, ctx, fight, body) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      stepBody(ctx, body, () => {
        bt.pre(state, ctx, fight, body);
        tidy(state, own);
        // A Freeze holds its walk, its rest, its recovery and its opening, and no tell and no strike (LR67).
        const part = own.inter?.part;
        if (own.phase !== 'start' && held(state, fight, body, own, own.phase === 'tell' || own.phase === 'strike' || part === 'tell' || part === 'strike')) return;
        // The land's signature may stagger it; a strike under way is never broken.
        if (own.phase !== 'start' && own.phase !== 'strike' && own.phase !== 'opening' && own.phase !== 'beat' && own.phase !== 'toBanner' && own.phase !== 'raise') {
          const stagger = seamsFor(state)?.staggers?.(state, ctx, fight, body) ?? null;
          if (stagger) {
            bt.stand(state, ctx, fight, body, stagger.openS, stagger.at ?? null, bt.cut(state, ctx, fight, body), true);
            if (stagger.toppled) {
              own.toppled = true;
              own.staggered = true;
            }
          }
        }
        if (own.phase === 'beat') bt.step(state, ctx, fight, body);
        else if (own.phase !== 'back' && own.phase !== 'toBanner' && tick >= own.until) next(state, ctx, fight, body);
        act(state, ctx, fight, body);
      });
    },

    /**
     * A Rise again (LR34; l.196): its marks are spent, an opening closes, it rests for the seconds given and
     * starts its loop again from the first attack, with plain tells. Its guards and its banner stay.
     */
    rest(state, ctx, fight, body, seconds) {
      const own = warlordOwn(fight);
      const tick = state.clock.tick;
      if (own.phase === 'start') return;
      for (const h of state.hazards) if (h.owner === 'boss' && h.ownerId === body.id) h.phase = 'spent';
      own.hazards = [];
      own.gust = 0;
      own.passed = [];
      own.guardsHeldUntil = tick;
      if (fight.open) setOpen(state, ctx, fight, false, tick);
      // A banner held up, or toppled, when the knight rose stands planted again: held up, where the Warlord
      // stands; toppled, where it stood.
      if (!own.planted) {
        own.banner = { x: body.pos.x, y: body.pos.y };
        own.planted = true;
      }
      if (own.toppled) {
        own.toppled = false;
        own.raiseS = 0;
        seamsFor(state)?.raised?.(state, ctx, fight);
      }
      own.brokeOpening = false;
      own.staggered = false;
      bt.clear(state, fight);
      own.attack = '';
      phase(state, ctx, own, 'rest', seconds);
      // The place before the loop's first: the rest's end begins the place after it.
      own.step = -1;
      own.rose = true;
      body.vel.x = 0;
      body.vel.y = 0;
    },

    /**
     * A hit on a body of the fight that is not the Warlord's own is a hit on its standard (a land's
     * signature). It counts while the standard is planted and stands; a standard held up or toppled is no
     * target.
     * WAITS for the frame and the data: the standard has no body of its own yet (no catalogue id, no named
     * size), so no weapon reaches it. The frame is to add it and hand its hits here.
     */
    hit(state, ctx, fight, body, dealt) {
      const own = warlordOwn(fight);
      if (own.phase === 'start') return;
      // A hit on the Warlord's own body goes to its signature's `hit` (beat.ts).
      if (body.id === fight.enemyId) return bt.hit(state, ctx, fight, body, dealt);
      if (!own.planted || own.toppled || own.phase === 'beat') return;
      const mine = state.enemies.find((e) => e.id === fight.enemyId);
      if (!mine) return;
      const fall = seamsFor(state)?.struck?.(state, ctx, fight, mine, dealt) ?? null;
      if (fall) topple(state, ctx, fight, fall.openS);
    },
  };
}
