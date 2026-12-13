// Wall-Shatter Ricochet: the signature of the Frostbow Draugr, the Marksman of the Frostpeak Pass (land 5).
// Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.53 to l.59.
//
//   Sees    (l.54) "When any arrow of Frost Fan (M1) or Rime Bead (M2) strikes the jagged ice arena wall, two
//                   narrow reflected Bolt lines (`frostbow.shard_tell_s` = 0.90 s tell, 2.30 L length, 0.18 L
//                   width, angled 35 degrees off the incoming line back into the ring) immediately light up
//                   from the wall impact point."
//   Happens (l.55) "After the 0.90 s tell, two ice shards streak back along those Bolt lines (0.50 s travel,
//                   Graze once for the pair). If either reflected shard hits the Frostbow Draugr itself
//                   (within 2.30 L of the wall impact), the shard snaps its frozen bowstring and forces a
//                   1.6 s open string-mend stagger (`frostbow.rebound_stun_s` = 1.6, `open_bonus_boss`)."
//   Can do  (l.56) "Herd the retreating Draugr close to the jagged ice wall, then sidestep an angled M1 or M2
//                   shot so the arrow hits the wall right beside it and its own reflected shard strikes its
//                   bow-arm for an early open punish window."
//   Never   (l.57) "Never fires a reflected shard with less than its full 0.90 s Bolt line; never triggers
//                   regular Shatter Shards on death or from Hoarfrost Vault (M3) patches; never bounces
//                   shards a second time."
//   The stronger form (l.58): "adds Glacier Volley (M4) to the loop": the kit's own slot; its arrows are
//                   none of "Frost Fan (M1) or Rime Bead (M2)" (l.54) and leave no shards.
//
// What it gives the role (marksman.ts, MarksmanSeams): when an arrow of the fan or of the burst has flown
// its line and missed, the two shard lines from its far end as ground beside the loop (`flown`: the role
// lengthens the tell in a first loop and checks the lines for a way out); on every tick the shards' own
// clocks: the release said, and whether the part of its line a shard flies through on the tick reaches him
// (`tick`); and the string-mend stagger (`staggers`).
// Its state: the shards that stand, and the tick to which a shard that reached him still staggers him.
//
// The wall impact's crack (game-plan/sound/cues.tsv l.535, B223) is the tell of that ground, said by the
// senders under the signature's name; the twin chime (l.536, B224) and the string's snap (l.537, B225) are
// said here.
//
// The pair is one ground of two lines that share one hit (beat.ts, Ground.shared: "Graze once for the pair",
// l.55), each flying its own line as a shot (Ground.travels, one way for each mark: the role makes a live
// shard hurt only where it is on the tick, ENEMIES-bosses.md l.156 "a shot covers its whole line in the
// card's strike time"), and the role's word on it (`groundLaid`) gives each shard its hazard and its clock.
// This file writes nothing on a hazard.
// WAITS (the same list, A3's kind): the role asks `staggers` on no tick of an opening, a beat or a Fall
// Back's leap, so a shard that reaches him then staggers him only if it is still in flight when he is asked.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { atan2, hypot } from '../../core/math';
import type { BossFight, Json, Shape, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import { rad } from './kit';
import type { MarksmanSeams } from './marksman';
import { boltTold, laySignOwn, signOwn, toFirstWall, unitOf } from './role';
import type { LaneLine, Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const WALL_SHATTER_RICOCHET_KEY = 'marksman.la5';

/** The name on the land card (l.53). */
export const WALL_SHATTER_RICOCHET = 'Wall-Shatter Ricochet';

/** The Frostpeak Pass. */
const LAND = 5;

/** No measure of the game: the rounding of the float a length to the wall may come back as, where it is none (as role.ts's own EDGE). */
const EDGE = 1 / (1 << 30);

/** A reflected shard: its line from the wall impact, and its hazard once the role has laid it. */
export type Shard = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  length: number;
  /** The tick its pair was handed to the role, and the pair's number among the pairs of the fight. */
  asked: Tick;
  pair: number;
  /** The hazard of its line (-1 until it is found), the tick it flies from and the tick its flight is over. */
  hazard: number;
  liveAt: Tick;
  endAt: Tick;
  /** True once it has reached him. */
  struck: boolean;
};

export type RicochetOwn = {
  shards: Shard[];
  /** The pairs handed to the role so far. */
  pairs: number;
  /** A shard reached him: he staggers on the role's asking before this tick; 0 with none. */
  snapBy: Tick;
};

export function ricochetOwn(fight: BossFight): RicochetOwn {
  return signOwn<RicochetOwn>(fight, WALL_SHATTER_RICOCHET_KEY);
}

/** A shard's line as a lane. */
function laneOf(s: Shard): LaneLine {
  return { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, length: s.length };
}

/** A shard's whole line as it is told and as the way-out check asks it (role.ts, boltTold: a Bolt line, no box). */
function toldOf(s: Shard, wide: number): Shape {
  return boltTold(laneOf(s), wide);
}

/** How far a place lies from the part of a line between two lengths along it. */
function awayFromPart(s: Shard, from: number, to: number, p: Vec): number {
  const ux = (s.x1 - s.x0) / s.length;
  const uy = (s.y1 - s.y0) / s.length;
  const along = (p.x - s.x0) * ux + (p.y - s.y0) * uy;
  const at = Math.min(Math.max(along, from), to);
  return hypot(p.x - (s.x0 + ux * at), p.y - (s.y0 + uy * at));
}

/** Wall-Shatter Ricochet, for the Marksman's role: `marksman(frame, [wallShatterRicochet()])`. */
export function wallShatterRicochet(): Signature<MarksmanSeams> {
  return {
    land: LAND,
    role: 'Marksman',
    name: WALL_SHATTER_RICOCHET,
    key: WALL_SHATTER_RICOCHET_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: RicochetOwn & Record<string, Json> = { shards: [], pairs: 0, snapBy: 0 };
        laySignOwn(fight, WALL_SHATTER_RICOCHET_KEY, own);
      },

      /**
       * Sees (l.54): "When any arrow of Frost Fan (M1) or Rime Bead (M2) strikes the jagged ice arena wall,
       * two narrow reflected Bolt lines (`frostbow.shard_tell_s` ... tell, 2.30 L length, 0.18 L width,
       * angled 35 degrees off the incoming line back into the ring) immediately light up from the wall
       * impact point": told of an arrow of the fan or the burst whose strike is over, the two lines from
       * its far end, one to each side of the way it came (`frostbow.shard_angle_deg`), as ground beside the
       * loop: `frostbow.shard_length_L` long, `frostbow.shard_width_L` wide, Graze, once, flying
       * `frostbow.shard_travel_s` after the tell. The role's lines end at the first wall (role.ts,
       * toFirstWall), so the far end of an arrow that flew its whole line is the wall impact.
       * "a mark that would pass the ring wall ... is drawn only up to it" (ENEMIES-bosses.md l.154): a
       * shard's line ends at the first wall it meets, and a line of no length is no line.
       * Never (l.57): no shards of the Vault's patches (they are no arrows; `flown` is told of lines only),
       * none of the Glacier Volley (the file's head), and "never bounces shards a second time": a shard is
       * ground, no arrow, and `flown` is never told of it.
       * PICK (l.54 "strikes the ... wall"; the card names no case of an arrow that hit the knight): an arrow
       * that hit him is spent on him and strikes no wall: no shards.
       */
      flown(state, ctx, fight, _body, bolt) {
        if (bolt.attack === 'wall' || bolt.hit) return null;
        const flew = hypot(bolt.x1 - bolt.x0, bolt.y1 - bolt.y0);
        if (flew <= 0 || !fight.ring) return null;
        const own = ricochetOwn(fight);
        const back = atan2(bolt.y0 - bolt.y1, bolt.x0 - bolt.x1);
        const off = rad(ctx.data.number('frostbow.shard_angle_deg'));
        const wide = ctx.data.number('frostbow.shard_width_L');
        const from = { x: bolt.x1, y: bolt.y1 };
        const made: Shard[] = [];
        for (const aim of [back - off, back + off]) {
          const length = Math.min(ctx.data.number('frostbow.shard_length_L'), toFirstWall(state.field.bounds ?? null, fight.ring, from, aim));
          // PICK (l.54 "back into the ring"; ENEMIES-bosses.md l.154 "drawn only up to it" names no least
          // length): a length that is the float's rounding and no more is no length. An arrow that meets the
          // wall far aslant ends a rounding inside it, and the shard that leads out of the ring came back so
          // long: a line of nothing, told and flown (seen on the real loop, the steered ride of LA5.7,
          // tests/lands/la5/frostbow-rebound.test.ts; red first in tests/sim/boss/marksman-la5.test.ts).
          // A line the wall cuts short of its own width, yet longer than the rounding, stands as before.
          if (length <= EDGE) continue;
          const u = unitOf(aim);
          made.push({ x0: from.x, y0: from.y, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0, length, asked: state.clock.tick, pair: own.pairs, hazard: -1, liveAt: 0, endAt: 0, struck: false });
        }
        own.pairs += 1;
        own.shards.push(...made);
        const lines: Ground = {
          name: WALL_SHATTER_RICOCHET,
          class: 'Graze',
          tellS: ctx.data.number('frostbow.shard_tell_s'),
          lifeS: ctx.data.number('frostbow.shard_travel_s'),
          once: true,
          shared: true,
          marks: made.map((s) => toldOf(s, wide)),
          travels: made.map((s) => ({ from: { x: s.x0, y: s.y0 }, to: { x: s.x1, y: s.y1 }, wideL: wide, as: 'shot' as const })),
        };
        return lines;
      },

      /**
       * The role's word on the pair just handed to it (beat.ts, `groundLaid`, told on the tick `flown`
       * answered): each shard its hazard, in the order of the pair's marks, and the pair's clock. A pair
       * the role did not lay (the knight would have no way out of its lines) is forgotten: no shard
       * without its full line (l.57).
       */
      groundLaid(_state, _ctx, fight, _body, _ground, laid) {
        const own = ricochetOwn(fight);
        const pair = own.shards.filter((s) => s.pair === own.pairs - 1);
        if (!laid) {
          own.shards = own.shards.filter((s) => !pair.includes(s));
          return;
        }
        pair.forEach((s, k) => {
          s.hazard = laid.ids[k]!;
          s.liveAt = laid.liveAt;
          s.endAt = laid.endAt;
        });
      },

      /**
       * Each tick, the shards' own clocks.
       * Happens (l.55): "After the 0.90 s tell, two ice shards streak back along those Bolt lines (0.50 s
       * travel ...)": from the tick its line goes live a shard hurts where it is, the part of its line it
       * flies through on the tick (the role's, by `travels`); the pair's release is said once on that tick ("release or travel
       * of Wall-Shatter Ricochet", game-plan/sound/cues.tsv l.536, B224). "If either reflected shard hits
       * the Frostbow Draugr itself": the part it flies through on a tick reaches his hurt circle, its own
       * half width counted; he staggers on the role's asking while that shard flies.
       * PICK (the card names no case of a line taken off before its flight is over: a Rise again spends his
       * marks, a shard that grazed the knight is spent with its pair): a shard whose hazard is spent or
       * gone flies no more and reaches nobody.
       * PICK (l.55 names no end of a shard that hit him): it flies its line to the end as it was told (the
       * kit's bolts stop at walls alone, ENEMIES-bosses.md l.156), and staggers him once.
       */
      tick(state, ctx, fight, body) {
        const own = ricochetOwn(fight);
        const tick = state.clock.tick;
        const wide = ctx.data.number('frostbow.shard_width_L');
        for (const s of [...own.shards]) {
          const hazard = state.hazards.find((h) => h.id === s.hazard) ?? null;
          if (!hazard || hazard.phase === 'spent' || tick >= s.endAt) {
            own.shards = own.shards.filter((x) => x !== s);
            continue;
          }
          if (tick < s.liveAt) continue;
          if (tick === s.liveAt && own.shards.find((x) => x.pair === s.pair) === s) sayMoment(ctx, body, 'B224');
          const span = s.endAt - s.liveAt;
          const was = (s.length * (tick - s.liveAt)) / span;
          const is = (s.length * (tick - s.liveAt + 1)) / span;
          if (!s.struck && !body.gone && awayFromPart(s, was, is, body.pos) <= wide / 2 + body.hurtRadius) {
            s.struck = true;
            own.snapBy = Math.max(own.snapBy, s.endAt);
          }
        }
      },

      /**
       * Happens (l.55): "the shard snaps its frozen bowstring and forces a 1.6 s open string-mend stagger
       * (`frostbow.rebound_stun_s` ...)": he stands open; the snap is said ("the moment a reflected shard
       * hits the Draugr itself and starts the 1.6 s string-mend stagger", game-plan/sound/cues.tsv l.537,
       * B225).
       */
      staggers(state, ctx, fight, body) {
        const own = ricochetOwn(fight);
        if (state.clock.tick >= own.snapBy) return null;
        own.snapBy = 0;
        sayMoment(ctx, body, 'B225');
        return { openS: ctx.data.number('frostbow.rebound_stun_s') };
      },
    },
  };
}
