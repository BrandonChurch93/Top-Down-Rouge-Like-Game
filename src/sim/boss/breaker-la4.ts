// Venom Spray: the signature of the Giant Dune Scorpion, the Breaker of Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.40 to l.44.
//
//   Sees    (l.41) "On the impact frame of B2 (Stinger Drop), the hooked stinger stays pinned in the floor ...
//                   while eight evenly spaced Bolt lines (FX6-1, 0.25 L wide, 45 degrees apart, 5 L long)
//                   radiate outward from the stinger tip, turned so that the Scorpion's body lies in the middle
//                   of one wedge, the two nearest lines 22.5 degrees to each side of the line from the tip to
//                   the body's centre (LR471 (8) point 1), and fill over `scorpion.spray_tell_s` = 0.9 s."
//   Happens (l.42) "All eight Bolt lines fire together for 0.25 s (Hit each; shared hit grace prevents double
//                   hits). From 3.1 L out from the stinger tip, each 45-degree wedge between lines is at least
//                   2.12 L clear ...; nearer the tip the wedges are tighter and do not count as the way out."
//   Can do  (l.43) "Stay outside B2's 2 L impact ring, then immediately ride inward into one of the eight safe
//                   wedges, at least 3.1 L from the stinger tip and within 2.5 L of the Scorpion's flank, while
//                   Venom Spray fills and fires. Threatened at close range while pinned, the Scorpion over-pulls
//                   its tail ... into a Stinger-Wrench opening for `scorpion.spray_open_s` = 2.0 s, open
//                   (`open_bonus_boss`). Staying farther than 2.5 L from its flank lets the Scorpion unpin
//                   cleanly in B2's plain 1.2 s recovery with no extended opening."
//   Never   (l.44) "Never fires venom bolts before the full 0.9 s Bolt line fill completes; never rotates the
//                   eight lines after lock; never places a bolt through the body's flank without a 2.1 L
//                   reachable wedge (LR29, LR471 (8) point 1)."
//
// What it gives the frame (breaker.ts, BreakerSeams): the eight lines, laid as the Smash's strike is over and
// kept to their own time, and the longer open recovery the rider earns by threatening the pinned Scorpion.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { atan2, cos, hypot, sin } from '../../core/math';
import { addHazard } from '../contract/index';
import type { BossFight, Ctx, DamageClass, Enemy, Shape, State, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { rad } from './kit';
import { laySignOwn, signOwn } from './role';

const NAME = 'Venom Spray';
const SMASH = 'smash';

/** The key of fight.own this signature keeps its state under. */
export const VENOM_SPRAY_KEY = 'breaker.la4';

export type SprayOwn = {
  /** The stinger's tip: the middle of the Smash's ring now told or struck; `pinned` false with none. */
  x: number;
  y: number;
  pinned: boolean;
  /** The hazards of the lines now filling or firing, in the order laid; empty with none. */
  lines: number[];
  /** The tick the fill began, the tick the lines fire and the tick they end. */
  from: Tick;
  liveAt: Tick;
  endAt: Tick;
  /** True from the tick the rider threatened the pinned Scorpion to the end of that recovery. */
  wrench: boolean;
};

/** The signature's state in a fight; it throws where the fight holds none. */
export function sprayOwn(fight: BossFight): SprayOwn {
  return signOwn<SprayOwn>(fight, VENOM_SPRAY_KEY);
}

type Capsule = Shape & { kind: 'capsule' };

/**
 * The eight lines from a stinger's tip, for a Scorpion whose middle is at `body`: "turned so that the
 * Scorpion's body lies in the middle of one wedge" (l.41), the first half a step round from the line from
 * the tip to the body's middle and the others a step on each. With the tip on the body's middle there is no
 * such line: the first is then half a step round from the east.
 */
export function sprayLines(ctx: Ctx, tip: Vec, body: Vec): Capsule[] {
  const n = ctx.data.number;
  const step = rad(n('scorpion.spray_line_apart_deg'));
  const long = n('scorpion.spray_line_len_L');
  const r = n('scorpion.spray_line_wide_L') / 2;
  const dx = body.x - tip.x;
  const dy = body.y - tip.y;
  const first = (dx === 0 && dy === 0 ? 0 : atan2(dy, dx)) + step / 2;
  const lines: Capsule[] = [];
  for (let i = 0; i < n('scorpion.spray_lines'); i++) {
    const a = first + i * step;
    lines.push({ kind: 'capsule', x0: tip.x, y0: tip.y, x1: tip.x + cos(a) * long, y1: tip.y + sin(a) * long, r });
  }
  return lines;
}

/** The distance from a place to a line's middle line. */
function awayOf(line: Capsule, p: Vec): number {
  const dx = line.x1 - line.x0;
  const dy = line.y1 - line.y0;
  const long = dx * dx + dy * dy;
  const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - line.x0) * dx + (p.y - line.y0) * dy) / long));
  return hypot(line.x0 + dx * t - p.x, line.y0 + dy * t - p.y);
}

/**
 * Whether a rider at `place` threatens the pinned Scorpion (l.43).
 * PICK (LA4-scorched-wastes.md l.43 "into one of the eight safe wedges, at least 3.1 L from the stinger tip
 * and within 2.5 L of the Scorpion's flank" names no measure of the three): his middle is no nearer the tip
 * than `scorpion.spray_clear_from_L`; it is no farther from the body's edge, whichever side, than
 * `scorpion.spray_flank_within_L`; and his body touches no line, so that he stands in a wedge. To undo: count
 * the flank from the body's middle, or only its two sides.
 */
export function threatens(ctx: Ctx, tip: Vec, boss: Enemy, lines: readonly Capsule[], place: Vec): boolean {
  const n = ctx.data.number;
  if (hypot(place.x - tip.x, place.y - tip.y) < n('scorpion.spray_clear_from_L')) return false;
  if (hypot(place.x - boss.pos.x, place.y - boss.pos.y) - boss.radius > n('scorpion.spray_flank_within_L')) return false;
  const body = n('rider_body_radius_L');
  return lines.every((l) => awayOf(l, place) > l.r + body);
}

/** The damage class the card's word names; it throws on a word that is none. */
function classOf(word: string): DamageClass {
  if (word === 'Graze' || word === 'Hit' || word === 'Heavy' || word === 'Crushing') return word;
  throw new Error(`scorpion.spray_class names no damage class: ${word}`);
}

/** The lines' hazards that are on the field, in the order laid. */
function linesOf(state: State, own: SprayOwn): Capsule[] {
  const shapes: Capsule[] = [];
  for (const id of own.lines) {
    const h = state.hazards.find((x) => x.id === id);
    if (h && h.shape.kind === 'capsule') shapes.push(h.shape);
  }
  return shapes;
}

/** Venom Spray, for the frame of the Breaker. */
export function venomSpray(): BreakerSignature {
  const clear = (fight: BossFight): void => {
    const own = sprayOwn(fight);
    own.pinned = false;
    own.lines = [];
    own.wrench = false;
  };
  return {
    land: 4,
    role: 'Breaker',
    name: NAME,
    key: VENOM_SPRAY_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: SprayOwn = { x: 0, y: 0, pinned: false, lines: [], from: 0, liveAt: 0, endAt: 0, wrench: false };
        laySignOwn(fight, VENOM_SPRAY_KEY, own);
      },
      // The Smash's ring is told: its middle is where the stinger will pin.
      locked(_state, _ctx, fight, _boss, now, mark) {
        const own = sprayOwn(fight);
        own.wrench = false;
        own.pinned = false;
        if (now.attack !== SMASH || mark.shape.kind !== 'circle') return;
        own.x = mark.shape.x;
        own.y = mark.shape.y;
        own.pinned = true;
      },
      // PICK (l.41 "On the impact frame of B2 ... eight evenly spaced Bolt lines ... fill over 0.9 s" names
      // the impact, and card B2's strike is the time its ring hurts): the lines are told on the tick the
      // Smash's strike is over, when its ring is spent and its open recovery begins. They are locked there
      // and then (l.44 "never rotates the eight lines after lock").
      struck(state, ctx, fight, boss, now) {
        const own = sprayOwn(fight);
        if (now.attack !== SMASH || !own.pinned) return;
        const n = ctx.data.number;
        const tick = state.clock.tick;
        const cls = classOf(ctx.data.word('scorpion.spray_class'));
        const fillS = n('scorpion.spray_tell_s') + now.extraTellS;
        const shapes = sprayLines(ctx, { x: own.x, y: own.y }, boss.pos);
        own.lines = [];
        // PICK (ENEMIES-bosses.md l.144 "Every tell leaves a way out the player can see ... The way-out
        // check (lead ruling LR29), run once at the moment the tell locks", whose swap "for its role's plain
        // attack" names nothing for lines told in a recovery; LA4-scorched-wastes.md l.44 "never places a
        // bolt through the body's flank without a 2.1 L reachable wedge (LR29, LR471 (8) point 1)"): the
        // eight lines are checked as one mark on the tick they lock, from the knight's place, over their
        // fill less boss_reach_margin_s. Where no place that counts is in his reach no line is told, and
        // the Scorpion unpins in card B2's own recovery (l.43). To undo: drop the check, and the lines are
        // told wherever he stands.
        if (!now.wayOut(state.rider.pos, fillS, shapes)) return;
        // The first loop's longer tell is every tell's of that loop (ENEMIES-bosses.md l.160); the fill is
        // never shorter than the card's (l.44).
        own.from = tick;
        own.liveAt = tick + ctx.ticks(fillS);
        const fire = Math.max(1, ctx.ticks(n('scorpion.spray_strike_s')));
        own.endAt = own.liveAt + fire;
        let group = -1;
        for (const shape of shapes) {
          const h = addHazard(state, {
            ownerId: boss.id, owner: 'boss', attack: NAME, class: cls, phase: 'tell', shape,
            liveAt: own.liveAt, endAt: own.endAt, once: false, raw: now.raw(cls), own: {},
            tellAt: tick, mark: { kind: 'boltLine', shape: { ...shape }, from: tick },
          });
          // "Hit each; shared hit grace prevents double hits" (l.42): the lines of the cast share one hit
          // (the contract's H2) and land at most once in the time they fire (H3).
          if (group < 0) group = h.id;
          h.group = group;
          h.again = { every: fire };
          own.lines.push(h.id);
        }
      },
      // The lines keep their own time, a Freeze or none: they fire when the fill is whole and end after
      // `scorpion.spray_strike_s`.
      tick(state, ctx, fight, boss) {
        const own = sprayOwn(fight);
        if (own.lines.length === 0) return;
        const tick = state.clock.tick;
        // "release or travel of Venom Spray" (the cue B166, game-plan/sound/cues.tsv): the tick the fill is
        // whole and the lines fire.
        if (tick === own.liveAt) sayMoment(ctx, boss, 'B166');
        for (const id of own.lines) {
          const h = state.hazards.find((x) => x.id === id);
          if (!h || h.phase === 'spent') continue;
          if (tick >= own.endAt) h.phase = 'spent';
          else if (tick >= own.liveAt) h.phase = 'live';
        }
        if (tick >= own.endAt) own.lines = [];
      },
      // PICK (l.43 "ride inward into one of the eight safe wedges ... while Venom Spray fills and fires.
      // Threatened at close range while pinned, the Scorpion ... [tumbles] into a Stinger-Wrench opening for
      // `scorpion.spray_open_s` = 2.0 s" names no length of the threat): the Scorpion is threatened on the
      // first tick of the fill or the fire on which the rider stands so, and from then the Smash's open
      // recovery is `scorpion.spray_open_s` long in all, counted from its first tick as the 1.2 s of card B2
      // that it stands in place of (as the Colossus's, breaker-la3.ts). To undo: ask that he stand so on
      // every tick, or on the tick the lines end.
      recovering(state, ctx, fight, boss, now) {
        const own = sprayOwn(fight);
        if (now.attack !== SMASH || !own.pinned || own.wrench || own.lines.length === 0) return null;
        if (!threatens(ctx, { x: own.x, y: own.y }, boss, linesOf(state, own), state.rider.pos)) return null;
        own.wrench = true;
        // "the earned opening of Venom Spray (the rider threaded a wedge): the tail tears free and the body
        // drops, start of the 2.0 s open hold" (the cue B650).
        sayMoment(ctx, boss, 'B650');
        return { totalS: ctx.data.number('scorpion.spray_open_s') };
      },
      // The Smash's recovery is over: the stinger is free.
      after(_state, _ctx, fight, _boss, now) {
        if (now.attack === SMASH) {
          const own = sprayOwn(fight);
          own.pinned = false;
          own.wrench = false;
        }
        return null;
      },
      // The frame spends every tell and strike of the boss as the boss dies (ENEMIES-bosses.md l.161, "When a
      // boss dies, everything it made is cleared at once"): the lines go with them.
      // At a rise again (LR34; ENEMIES-bosses.md l.196, "every enemy attack in flight (bolts, kegs, dives,
      // charges, travelling bands) is removed, and every mark is cleared") the frame's rest keeps a mark that
      // lands again by a clock, as lingering ground does (index.ts, `lingers`; the keeper's row O3173), and
      // the lines carry such a clock for their shared hit (l.42). Left to the frame the lines in their fire
      // stayed live, and nothing ended them: this list is emptied here and the tick ends only its lines
      // (MEASURED, tests/sim/boss/rise-again-every-frame-body.test.ts, the keeper's row O3182). So the
      // Scorpion spends its own lines here, in their fill or in their fire.
      // PICK (l.196 keeps "Lingering pools, clouds and caltrop patches" and names bolts among the attacks in
      // flight; the card's l.42 gives the lines a time of fire, "fire together for 0.25 s", and no patch that
      // lies): the lines are no lingering ground. To undo: the loop of this `rose`, and the lines in their
      // fire stay at a rise as the frame keeps them.
      rose: (state, _ctx, fight) => {
        for (const id of sprayOwn(fight).lines) {
          const h = state.hazards.find((x) => x.id === id);
          if (h) h.phase = 'spent';
        }
        clear(fight);
      },
      over: (_state, _ctx, fight) => clear(fight),
    },
  };
}
