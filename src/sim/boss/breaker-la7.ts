// Standing Stone: the signature of the Briar Boggart, the Breaker of Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58, and the rows of its attacks, l.47 to l.50.
//
//   Sees    (l.53) "after the Smash, the spiral stone stands upright in the moss, solid, 1.5 L across, with its
//                   double spiral glinting. When the Quake's band is drawn, it is clipped at the stone (the
//                   shared clipping rule) and left unfilled behind it, in a strip `boggart.lee_width_L` =
//                   2.1 L wide ..."
//   Happens (l.54) "the band passes on both sides of the stone and the strip behind it stays safe. If the
//                   knight is inside the strip when the band passes the stone, the Boggart ... flies into a
//                   tantrum ... for `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes
//                   to haul out the stone, which is its normal opening."
//   Never   (l.56) "the stone never falls or moves, it never hurts the rider ..."
//   Smash   (l.48) "the stone driven point down into the moss as the ring's damage starts, standing upright
//                   where it lands ... (if the rider is beyond reach the kit's second Charge runs instead,
//                   and the stone is driven upright at that lane's end in the same impact pose)"
//   Twin    (l.50) "A lane clipped by its own planted stone stops there with no stun, and the second lane is
//                   drawn from that stop"
//   Opening (l.41) "hauling the stone: it stands over its planted stone with both arms round it, heaving"
//
//   Never   (l.56) "whenever the strip is shown it is drawn from the first frame of the Quake's tell. If the
//                   stone stands within 1.2 L of the Boggart when the Quake starts, or the strip would be
//                   narrower than 2.1 L or cut by the ring wall, there is no strip and only the kit's gap is
//                   shown"
//
// BUILT HERE: the stone, the strip and the tantrum.
// The stone stands from the end of the attack of the loop's second place (the Smash, or the second Charge
// that runs in its place) to the end of the loop's opening, a solid of the field that blocks and never hurts;
// a run that its stone clips ends there with no Wall Stun.
// The strip is answered as the Quake's tell begins (breaker.ts, BreakerSeams.shelter): the frame lays the
// band as ONE mark with the strip as its hole, in the tell and through the strike (index.ts, quakeHole: the
// contract's 3C, HoledShape, the band less a straight box). The hole is the card's strip, straight and its
// whole width from the stone's far side to the ring's wall (l.53 "never narrower than", l.56), the same box
// in the tell and on every tick of the strike. The kit's own gap is set and checked before the strip is asked.
// The tantrum is an opening this signature earns the rider as the Quake's recovery ends.
//
// The picture reads the contract's lists alone (the lead's ruling of 9:30 AM MT): the stone is the field's
// barrier, the band is the Quake's hazard, and the strip is that hazard's hole (Hazard.shape.hole), there
// for the scene to draw the strip's thin ivory edge lines from (l.53); this signature's state
// (fight.own['breaker.la7']) is not the scene's to read. Every number is read by its name from src/data/ or off the kit's own mark. No number of the
// game is typed here.
import { atan2, cos, hypot, sin } from '../../core/math';
import { kitCardNumber } from '../../data/index';
import { firstHit, placeFree, solidCircle, solidGap, solidsOf, wholeOf } from '../contract/index';
import type { BarrierLowerHow, BossFight, Ctx, Enemy, State, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { laneOfMark } from './lane';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const STANDING_STONE_KEY = 'breaker.la7';

/** The frame's code names of the Overhead Smash and of the Breaker Charge (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';
const CHARGE = 'charge';
const QUAKE = 'quake';
const NAME = 'Standing Stone';

/** The loop's second place, counted from 0 (breaker.ts, BreakerNow.place): the Smash's. */
const SECOND_PLACE = 1;

export type StandingStoneOwn = {
  /** True from the lock of the second place's attack to its end: the place below is where its stone lands. */
  armed: boolean;
  /** Where the stone lands, and once it stands, where it stands. */
  x: number;
  y: number;
  /**
   * The field's id of the stone while it stands; absent with none (a barrier's id of the real field is
   * under zero, src/sim/field/barriers.ts, nextId; so no number says none: the lead's ruling of Dec 7, 2026,
   * 1:43 PM MT).
   */
  solid?: number;
  /**
   * The strip behind the stone while it is shown, from the first tick of the Quake's tell to the end of its
   * strike; null at every other time and where the Quake has none. It lies along `dir` (radians,
   * atan2(y, x)) from (x, y), the Boggart's middle as the Quake locked, `halfL` wide on each side of that
   * line, from `fromL` (the stone's far side) to `toL` (the ring's wall on that line).
   */
  lee: { x: number; y: number; dir: number; halfL: number; fromL: number; toL: number } | null;
  /** The id of the hazard of the Quake whose strip is shown; -1 with none. */
  mark: number;
  /** True once the band of that Quake passed the stone: the knight was looked for in the strip on that tick. */
  passed: boolean;
  /** True from that tick, where he was inside, till the tantrum it earns begins. */
  tantrum: boolean;
};

export function standingStoneOwn(fight: BossFight): StandingStoneOwn {
  return signOwn<StandingStoneOwn>(fight, STANDING_STONE_KEY);
}

/** Standing Stone, for the frame of the Breaker. */
export function standingStone(): BreakerSignature {
  const none = (): StandingStoneOwn => ({ armed: false, x: 0, y: 0, lee: null, mark: -1, passed: false, tantrum: false });

  /** No strip is shown, and no tantrum is owed. */
  const unsheltered = (own: StandingStoneOwn): void => {
    own.lee = null;
    own.mark = -1;
    own.passed = false;
    own.tantrum = false;
  };

  /**
   * The Boggart takes its stone up: off the field.
   * O3512 (the contract's R181, types.ts, BARRIER_ENDS; the contract builder's word of Dec 12, 2026, 10:38 PM
   * MT: "a thing carried and raised later or not at all stands under the word"): `how` is the end's word.
   * Where the stone GOES ON in the Boggart's hand (the opening over, a Rise again) the caller says 'moved',
   * "NOTHING ENDED", and no ending is shown where it stood. Where the fight ends the caller says the card's
   * own word for that end (the seam `over`, below).
   */
  const hauled = (state: State, ctx: Ctx, fight: BossFight, how?: BarrierLowerHow): void => {
    const own = standingStoneOwn(fight);
    if (own.solid !== undefined) ctx.modules.field.lower?.(state, ctx, own.solid, how);
    delete own.solid;
    own.armed = false;
    unsheltered(own);
  };

  /** How far it is from a place inside the ring along a line of length one to a circle round the ring's middle. */
  const toCircle = (ring: { x: number; y: number }, r: number, from: Vec, ux: number, uy: number): number => {
    const ox = from.x - ring.x;
    const oy = from.y - ring.y;
    const b = ox * ux + oy * uy;
    const disc = b * b - (ox * ox + oy * oy - r * r);
    return disc <= 0 ? 0 : Math.max(0, Math.sqrt(disc) - b);
  };

  /** The stone is driven in where its attack locked it, and stands. */
  const plant = (state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void => {
    const own = standingStoneOwn(fight);
    if (!own.armed || own.solid !== undefined) return;
    own.armed = false;
    // PICK (LA7-gloaming-glade.md l.53 "solid, 1.5 L across" names one measure of the stone on the floor;
    // LR263's slab is 1.50 L long and 0.40 L thick, and the data holds `boggart.stone_across_L` alone): the
    // stone on the floor is round, `boggart.stone_across_L` across, so it is as wide from every side. To
    // undo: the shape below, once the data names the slab's depth.
    const r = ctx.data.number('boggart.stone_across_L') / 2;
    // PICK (l.56 "the stone never falls or moves"; no line names a Smash or a lane's end so near the ring
    // of light that the stone would stand across it): there it stands as near as it can whole inside the
    // ring, on the line to the ring's middle. To undo: the four lines.
    const ring = fight.ring;
    if (ring) {
      const out = hypot(own.x - ring.x, own.y - ring.y);
      const most = Math.max(0, ring.r - r);
      if (out > most) {
        own.x = ring.x + ((own.x - ring.x) / out) * most;
        own.y = ring.y + ((own.y - ring.y) / out) * most;
      }
    }
    // PICK (no line names a stone that lands on a solid prop): where a solid leaves it no room the Boggart
    // keeps its stone in hand and no stone stands in this loop. To undo: the line.
    if (!placeFree(solidsOf(state), own.x, own.y, r)) return;
    // PICK (l.54 "Then it goes to haul out the stone, which is its normal opening"; l.41 "it stands over
    // its planted stone with both arms round it, heaving" names no tick the stone leaves the floor): it
    // stands to the end of the loop's opening. The field is asked to keep it for the longest time a tick
    // can name, and this signature takes it off. A knight or a body that stands where it is driven in
    // passes it until once clear (the contract's S1), the Boggart too. To undo: `looped` below.
    const laid = ctx.modules.field.raise?.(state, ctx, {
      shape: solidCircle(own.x, own.y, r), until: Number.MAX_SAFE_INTEGER, owner: 'boss', ownerId: boss.id, passUntilClear: true, what: 'stone',
    });
    // A field that lays none holds no stone: the id is whatever number the field gave, of either sign.
    if (laid === undefined) delete own.solid;
    else own.solid = laid;
    // The signature's tell (the cue B284, game-plan/sound/cues.tsv: "stone_spiral_glint, warning (tell) of
    // Standing Stone"), a beat of no hazard: the stone hurts nobody.
    // PICK (l.53 "after the Smash, the spiral stone stands upright in the moss ... with its double spiral
    // glinting" names what is seen and no tick of a tell): it is said on the tick the stone is driven in and
    // stands, at the stone's place, with no tick of a strike. To undo: say it as the strip is shown (`shelter`).
    if (own.solid !== undefined) sayBeat(ctx, boss, NAME, 'none', 'tell', { x: own.x, y: own.y });
  };

  return {
    land: 7,
    role: 'Breaker',
    name: NAME,
    key: STANDING_STONE_KEY,
    seams: {
      // The tantrum (l.57): the pose of the opening this signature earns the rider.
      poses: { earned: 'tantrum' },
      begin(_state, _ctx, fight) {
        laySignOwn(fight, STANDING_STONE_KEY, none());
      },
      locked(_state, _ctx, fight, _boss, now, mark) {
        const own = standingStoneOwn(fight);
        // The Quake whose strip is shown: its mark is kept, to see its band pass the stone.
        if (now.attack === QUAKE && own.lee !== null) own.mark = mark.id;
        if (now.place !== SECOND_PLACE) return;
        own.armed = false;
        // "standing upright where it lands" (l.48): the Smash lands on the middle of its Landing ring.
        if (now.attack === SMASH && mark.shape.kind === 'circle') {
          own.armed = true;
          own.x = mark.shape.x;
          own.y = mark.shape.y;
        }
        // "the kit's second Charge runs instead, and the stone is driven upright at that lane's end" (l.48).
        // The lane's end is its card's rectangle's, which the Charge's mark carries (lane.ts).
        const lane = now.attack === CHARGE ? laneOfMark(mark) : null;
        if (lane !== null) {
          own.armed = true;
          own.x = lane.x1;
          own.y = lane.y1;
        }
      },
      // "the stone driven point down into the moss as the ring's damage starts" (l.48).
      live(state, ctx, fight, boss, now) {
        if (now.place === SECOND_PLACE && now.attack === SMASH) plant(state, ctx, fight, boss);
      },
      // "When the Quake's band is drawn, it is ... left unfilled behind it, in a strip" (l.53): asked as the
      // Quake's tell begins, so that "whenever the strip is shown it is drawn from the first frame of the
      // Quake's tell" (l.56).
      shelter(state, ctx, fight, boss, _now, reaches) {
        const own = standingStoneOwn(fight);
        unsheltered(own);
        const ring = fight.ring;
        if (own.solid === undefined || !ring) return null;
        const half = ctx.data.number('boggart.stone_across_L') / 2;
        const dx = own.x - boss.pos.x;
        const dy = own.y - boss.pos.y;
        const away = hypot(dx, dy);
        // "If the stone stands within 1.2 L of the Boggart when the Quake starts ... there is no strip" (l.56).
        // PICK (LA7-gloaming-glade.md l.56 names no ends of the 1.2 L): from the Boggart's middle to the
        // stone's middle, as the manager's addendum 010, rule 6, measures the When of a move. To undo: the
        // line below.
        if (away <= ctx.data.number('boggart.stone_min_from_L')) return null;
        const dir = atan2(dy, dx);
        const ux = cos(dir);
        const uy = sin(dir);
        const halfL = ctx.data.number('boggart.lee_width_L') / 2;
        // "the strip runs from the stone's far side to the toadstool ring, on the line from the Boggart
        // through the stone" (l.53).
        const fromL = away + half;
        // The Quake's band reaches no further than its card's Strike (ENEMIES-bosses.md, card B3 "to_L"): a
        // stone whose far side stands beyond it has nothing behind it to leave unfilled.
        if (fromL >= kitCardNumber('B3', 'Strike', 'to_L')) return null;
        // "or cut by the ring wall, there is no strip" (l.56).
        // PICK (LA7-gloaming-glade.md l.56 names no measure of a strip the wall cuts): the strip is cut
        // where a corner of its near end, at the stone's far side, lies outside the ring. To undo: the loop
        // below.
        for (const side of [-1, 1]) {
          const cx = boss.pos.x + ux * fromL - uy * halfL * side;
          const cy = boss.pos.y + uy * fromL + ux * halfL * side;
          if (hypot(cx - ring.x, cy - ring.y) > ring.r) return null;
        }
        const toL = toCircle(ring, ring.r, boss.pos, ux, uy);
        // "shown only when the stone stands where the full 2.1 L width is clear to the ring wall" (l.53).
        // PICK (LA7-gloaming-glade.md l.53; the contract's helpers sweep a circle and no bar): a circle as
        // wide as the strip is swept along its middle line from the stone's far side to the ring's wall, and no solid but the stone
        // may stand in its way. Its round end reaches half the strip's width back beside the stone, so a
        // prop there denies a strip the bar alone would leave. To undo: a bar's own test in its place.
        // The strip ends at the ring's wall (l.53, "clear to the ring wall"), and the sweep's round end reaches
        // half the strip's width past it, further than the band outside a ring (`boss_arena_band_L`): a solid
        // that stands whole outside the ring, a wall of the map or a prop beyond the ring's wall, is not in the
        // strip's way and is not swept (the keeper's row O1137; tests/sim/boss/breaker-la7-strip-past-wall.test.ts).
        const others = solidsOf(state).filter((x) => !(x.class === 'barrier' && x.id === own.solid) && solidGap(x.shape, ring.x, ring.y, ring.r) < 0);
        if (firstHit(others, boss.pos.x + ux * fromL, boss.pos.y + uy * fromL, boss.pos.x + ux * toL, boss.pos.y + uy * toL, halfL) !== null) return null;
        // "and the knight can reach it by a clear path in the tell less 0.3 s" (l.53).
        // PICK (LA7-gloaming-glade.md l.53 names no place of the strip he is to reach): the place of its
        // middle line nearest him where his body stands clear of the stone and inside the wall, got to within the strip's half
        // width less his hurt radius (`rider_hurt_radius_L`), so that all of him that can be hurt is inside
        // the strip. To undo: the place and the measure below.
        const body = ctx.data.number('rider_body_radius_L');
        const nearest = fromL + body;
        const furthest = toCircle(ring, ring.r - body, boss.pos, ux, uy);
        if (furthest < nearest) return null;
        const rider = state.rider.pos;
        const along = Math.min(furthest, Math.max(nearest, (rider.x - boss.pos.x) * ux + (rider.y - boss.pos.y) * uy));
        const place = { x: boss.pos.x + ux * along, y: boss.pos.y + uy * along };
        if (!reaches(place, halfL - ctx.data.number('rider_hurt_radius_L'))) return null;
        own.lee = { x: boss.pos.x, y: boss.pos.y, dir, halfL, fromL, toL };
        return { dir, halfL, fromL, toL };
      },
      // "If the knight is inside the strip when the band passes the stone, the Boggart sees its quake break
      // round its own club and flies into a tantrum" (l.54).
      // PICK (LA7-gloaming-glade.md l.54 names no tick of "passes the stone" and no part of the knight that is
      // "inside"): the
      // band passes the stone on the first tick of the strike that begins with its outer edge beyond the
      // stone's far side, the first on which it is broken round the strip; the knight is inside where his
      // middle, his ground pivot, is in the strip, as the contract reads a rider inside a patch (H4). To
      // undo: the condition on the edge, and `inside` below.
      tick(state, _ctx, fight) {
        const own = standingStoneOwn(fight);
        const lee = own.lee;
        if (lee === null || own.passed || own.mark < 0) return;
        // The band is the Quake's one hazard, the strip its hole (index.ts, quakeMark): its reach is asked,
        // so the hole is filled by name (the contract's 3C, wholeOf).
        const beyond = state.hazards.some((h) => {
          if (h.id !== own.mark || h.phase !== 'live') return false;
          const band = wholeOf(h.shape);
          return band.kind === 'sector' && band.rOuter > lee.fromL;
        });
        if (!beyond) return;
        own.passed = true;
        const rx = state.rider.pos.x - lee.x;
        const ry = state.rider.pos.y - lee.y;
        const along = rx * cos(lee.dir) + ry * sin(lee.dir);
        const across = ry * cos(lee.dir) - rx * sin(lee.dir);
        const inside = along >= lee.fromL && Math.abs(across) <= lee.halfL;
        own.tantrum = inside;
      },
      // The Quake's strike is over: the strip is shown no longer. A tantrum it earned is kept for the
      // recovery's end.
      struck(state, ctx, fight, boss, now, into) {
        const own = standingStoneOwn(fight);
        if (now.attack === QUAKE) {
          own.lee = null;
          own.mark = -1;
          return;
        }
        if (now.place !== SECOND_PLACE || now.attack !== CHARGE) return;
        // The second Charge: "driven upright at that lane's end in the same impact pose" (l.48), as the
        // run ends there.
        // PICK (l.47, the Charge's row: "A run into the toadstool ring takes the kit's Wall Stun ... poses:
        // stone bounces back off the wall"; l.48 names no second Charge that ends in the ring wall): a second
        // Charge that ends in a Wall Stun plants no stone, which bounced back off the wall, and no stone
        // stands in that loop. To undo: the condition on `into`.
        if (into === 'recovery') plant(state, ctx, fight, boss);
        own.armed = false;
      },
      // "flies into a tantrum: it beats the moss with both fists, not looking at the rider, for
      // `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes to haul out the stone,
      // which is its normal opening" (l.54); "Riding the strip earns 1.5 s of extra open time before the
      // normal opening" (l.55).
      // PICK (l.54 names no tick the tantrum begins on; the Quake's own strike and recovery are the kit's,
      // which this signature does not shorten): it begins as the Quake's recovery ends, a beat of no
      // seconds that resolves to the open time (breaker.ts, `after` and `resolved`). In the plain form the
      // normal opening follows it at once. In the stronger form, whose Twin Charge is "slotted after Quake
      // Stomp" (l.58), the Twin Charge's tell starts as the tantrum ends, the rest between them used up as
      // after every opening a signature earns the rider (breaker.ts, `earned`), and the opening follows the
      // Twin Charge. To undo: the two seams below.
      after(_state, _ctx, fight, _boss, now) {
        const own = standingStoneOwn(fight);
        return now.attack === QUAKE && own.tantrum ? { forS: 0 } : null;
      },
      resolved(_state, ctx, fight, boss) {
        const own = standingStoneOwn(fight);
        if (!own.tantrum) return null;
        own.tantrum = false;
        own.passed = false;
        // "signature counter moment: the tantrum, open for 1.5 s" (the cue B285, game-plan/sound/cues.tsv).
        sayMoment(ctx, boss, 'B285');
        return { openS: ctx.data.number('boggart.tantrum_open_s') };
      },
      // "A lane clipped by its own planted stone stops there with no stun" (l.50).
      soft(fight) {
        const own = standingStoneOwn(fight);
        return own.solid !== undefined ? [own.solid] : [];
      },
      // The opening is over: the stone is hauled out, and the next loop begins with it in hand.
      looped(state, ctx, fight) {
        hauled(state, ctx, fight, 'moved');
      },
      // PICK (LR34 "every tell and strike of its own is spent" names no planted stone): a Rise again begins
      // the loop anew with no opening before it, so the stone is taken up with it, as a loop begins with the
      // stone in the Boggart's hand. To undo: drop the seam, and the stone stands on to the next opening.
      rose(state, ctx, fight) {
        hauled(state, ctx, fight, 'moved');
      },
      // The fight is over: the stone leaves the field with its Boggart. O3512: here the stone ENDS (the
      // contract grounds 'moved' on "NOTHING ENDED"), and the card words that end (l.43, the Boggart's death:
      // "leaving the stone club to sink into the moss and vanish"): a sinking, so by R181 the end is told
      // 'sunk'.
      // THAT a planted stone leaves, and WHEN, is the plan's: ENEMIES-bosses.md l.161, "When a boss dies,
      // everything it made is cleared at once" (l.111 speaks of HELPERS alone). So the end is told at the
      // death itself, not at the card's step 4, where the picture has the club sink.
      // PICK, the WORD alone (l.43 is worded of the stone that slips from its hand; l.161 says "cleared",
      // which is no sinking): the planted stone ends by the card's word for the stone, 'sunk'. To undo the
      // word: none said here, and the end is told 'lowered' (R181's default;
      // tests/sim/boss/breaker-carried-solid-moved.test.ts, clause (D), turns).
      over(state, ctx, fight) {
        hauled(state, ctx, fight, 'sunk');
      },
    },
  };
}
