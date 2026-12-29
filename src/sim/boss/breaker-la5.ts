// Two-Head Quarrel: the signature of the Avalanche Ettin, the Breaker of Frostpeak Pass (land 5).
// Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.27 to l.33.
//
//   Sees    (l.28) "The blind side (120 deg, 1.5 to 3.5 L off the bald left head's flank) is marked ...
//                   grey-blue while the rider is outside it, pale blue while he rides inside ... While he
//                   stays inside, the segments turn frost-white one at a time over 1.5 s (`ettin.blind_hold_s`
//                   = 1.5) ... After Snowslide Stomp (B3), three falling ice-chunks also mark Landing rings of
//                   radius 1.2 L (1.0 s tell, Hit). The rings show when the stomp lands, after its wave has
//                   passed, on the floor away from the rider's gap: at 90, 180 and 270 degrees round the Ettin
//                   from the gap's centre line, each centre `ettin.chunk.dist_L` = 3.5 L from the Ettin. A
//                   ring that would touch the ring wall or the gap's sector is not dropped (LR471 (8) point 4)."
//   Happens (l.29) "When the rider holds inside the blind-side arc for 1.5 s straight, the two heads erupt
//                   into a tug-of-war over the pine club ... a 1.8 s open stagger (`ettin.quarrel_open_s` =
//                   1.8, `open_bonus_boss`, at most once per loop)."
//   Can do  (l.30) "Ride into the bald head's marked blind-side sector and hold that flank for 1.5 s between
//                   tells so the two heads fight over the club and give a 1.8 s open punish window."
//   Never   (l.31) "Never hurts the rider with the blind-side arc or the quarrel; never drops a B3 ice chunk
//                   inside the 70 deg gap or without a full 1.0 s Landing ring; never shortens any tell."
//
// What it gives the frame (breaker.ts, BreakerSeams): the count of the rider's hold, tick by tick; the word
// that the heads quarrel, and for how long the Ettin is open; and the three Landing rings after a Quake Stomp,
// which keep their own time.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { atan2, cos, hypot, sin } from '../../core/math';
import { addHazard } from '../contract/index';
import type { BossFight, Ctx, DamageClass, Enemy, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import type { BossOwn } from './index';
import { kitOf, rad } from './kit';
import { laySignOwn, signOwn } from './role';

const NAME = 'Two-Head Quarrel';
const LAND = 5;
const QUAKE = 'quake';

/** The key of fight.own this signature keeps its state under. */
export const TWO_HEAD_QUARREL_KEY = 'breaker.la5';

/** A falling ice-chunk's Landing ring: its hazard and its own times. */
type Chunk = { hazard: number; liveAt: Tick; endAt: Tick };

export type QuarrelOwn = {
  /** The bearing of the blind side's middle from the Ettin, in radians, as of the last tick watched. */
  mid: number;
  /** True while the rider's place is inside the blind side. */
  inside: boolean;
  /** The ticks he has been inside it straight; 0 outside it. */
  held: number;
  /** True from the tick the hold is whole until the heads quarrel. */
  ready: boolean;
  /** True once the heads quarrelled in this loop: at most once a loop. */
  quarrelled: boolean;
  /** The Landing rings of the ice-chunks that are told or live. */
  chunks: Chunk[];
};

/** The signature's state in a fight; it throws where the fight holds none. */
export function quarrelOwn(fight: BossFight): QuarrelOwn {
  return signOwn<QuarrelOwn>(fight, TWO_HEAD_QUARREL_KEY);
}

const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;

/** An angle brought into the half turn each way (the frame's own arithmetic, index.ts `wrap`). */
function wrap(a: number): number {
  let r = a % TURN;
  if (r > Math.PI) r -= TURN;
  if (r <= -Math.PI) r += TURN;
  return r;
}

/** The frame's own part of the bag (index.ts, BossOwn): where the Ettin faces and the Quake's gap. */
function frameOf(fight: BossFight): BossOwn {
  return fight.own as unknown as BossOwn;
}

/**
 * The bearing of the blind side's middle from the Ettin.
 * PICK (LA5-frostpeak-pass.md l.28 "off the bald left head's flank" names the side and no bearing): the blind
 * side's middle is straight to the Ettin's left, a quarter turn back from where it faces; on a ground whose y
 * grows down, left of a bearing is a quarter turn before it, as the Colossus's right is a quarter turn on
 * (breaker-la3.ts). To undo: the sign of the quarter turn.
 */
export function blindMid(face: number): number {
  return wrap(face - QUARTER);
}

/**
 * Whether a place is inside the blind side of an Ettin that stands at `from` and faces `face`.
 * PICK (the same line, "1.5 to 3.5 L off the ... flank", names no point the two distances are counted from):
 * they are counted from the Ettin's middle, as the Shockwave ring's and the chunks' "from the Ettin" of the
 * same line are, and the rider is inside while his middle is. To undo: add the body's radius to both.
 */
export function inBlindSide(ctx: Ctx, from: Vec, face: number, place: Vec): boolean {
  const n = ctx.data.number;
  const dx = place.x - from.x;
  const dy = place.y - from.y;
  const away = hypot(dx, dy);
  if (away < n('ettin.blind_from_L') || away > n('ettin.blind_to_L')) return false;
  return Math.abs(wrap(atan2(dy, dx) - blindMid(face))) <= rad(n('ettin.blind_arc_deg')) / 2;
}

/** The damage class the card's word names; it throws on a word that is none. */
function classOf(word: string): DamageClass {
  if (word === 'Graze' || word === 'Hit' || word === 'Heavy' || word === 'Crushing') return word;
  throw new Error(`ettin.chunk.class names no damage class: ${word}`);
}

/**
 * How far a place is from the gap's sector: 0 inside it. The sector is every place whose bearing from the
 * Ettin is within half the gap of the gap's middle.
 * PICK (l.28 "would touch ... the gap's sector" names no end of the sector): the sector is taken as far as
 * the ring's wall, with no near and no far end, so that a ring is never dropped on the rider's way into the
 * gap or out of it. To undo: end it at the band's inner and outer distances (card B3).
 */
export function fromGap(from: Vec, gapMid: number, half: number, place: Vec): number {
  const dx = place.x - from.x;
  const dy = place.y - from.y;
  const away = hypot(dx, dy);
  if (away === 0) return 0;
  const off = Math.abs(wrap(atan2(dy, dx) - gapMid)) - half;
  if (off <= 0) return 0;
  // Beyond a quarter turn from the sector's edge the nearest place of it is the Ettin's own.
  return off >= QUARTER ? away : away * sin(off);
}

/**
 * The heads quarrel now, if a hold is whole and waits and the loop has had no quarrel: the opening the
 * frame is answered with, once for the hold; null with none.
 */
function quarrels(ctx: Ctx, fight: BossFight, boss: Enemy): { openS: number } | null {
  const own = quarrelOwn(fight);
  if (!own.ready || own.quarrelled) return null;
  own.ready = false;
  own.quarrelled = true;
  // "signature Two-Head Quarrel, the moment it starts (key poses 1 and 2), before the 1.8 s stagger"
  // (the cue B566, game-plan/sound/cues.tsv).
  sayMoment(ctx, boss, 'B566');
  return { openS: ctx.data.number('ettin.quarrel_open_s') };
}

/** Two-Head Quarrel, for the frame of the Breaker. */
export function twoHeadQuarrel(): BreakerSignature {
  const clear = (fight: BossFight): void => {
    const own = quarrelOwn(fight);
    own.inside = false;
    own.held = 0;
    own.ready = false;
    own.chunks = [];
  };
  return {
    land: LAND,
    role: 'Breaker',
    name: NAME,
    key: TWO_HEAD_QUARREL_KEY,
    seams: {
      poses: { earned: 'quarrel' },
      begin(_state, _ctx, fight) {
        const own: QuarrelOwn = { mid: blindMid(frameOf(fight).face), inside: false, held: 0, ready: false, quarrelled: false, chunks: [] };
        laySignOwn(fight, TWO_HEAD_QUARREL_KEY, own);
      },
      tick(state, _ctx, fight) {
        const own = quarrelOwn(fight);
        const tick = state.clock.tick;
        // The chunks keep their own time: a ring hurts from the end of its tell to the end of its strike.
        for (const c of own.chunks) {
          const h = state.hazards.find((x) => x.id === c.hazard);
          if (!h || h.phase === 'spent') continue;
          if (tick >= c.endAt) h.phase = 'spent';
          else if (tick >= c.liveAt) h.phase = 'live';
        }
        own.chunks = own.chunks.filter((c) => tick < c.endAt);
      },
      afterMove(state, ctx, fight, boss) {
        const own = quarrelOwn(fight);
        // The hold (l.29 "holds inside the blind-side arc for 1.5 s straight"): counted on every tick, from
        // where the Ettin faces. While it rests it faces the rider (ENEMIES-bosses.md l.249), so the rider
        // is on its flank only while its facing is locked: through a tell, a strike and while it is open.
        const face = frameOf(fight).face;
        own.mid = blindMid(face);
        own.inside = inBlindSide(ctx, boss.pos, face, state.rider.pos);
        // Once a loop (l.29): after the quarrel, and while one waits, nothing more is counted.
        if (!own.inside || own.quarrelled || own.ready) {
          own.held = 0;
          return;
        }
        own.held += 1;
        if (own.held >= ctx.ticks(ctx.data.number('ettin.blind_hold_s'))) {
          own.ready = true;
          own.held = 0;
        }
      },
      // WHEN THE HEADS QUARREL (l.29 "When the rider holds ... for 1.5 s straight, the two heads erupt"; l.31
      // "never shortens any tell"; the lead's ruling bb26 of Dec 10, 2026, 4:10 AM MT, with the card open at
      // l.29 to l.31: "(i) a hold that comes whole inside a tell or a strike waits for the end of that
      // strike, no tell shortened; (ii) a hold that comes whole while the Ettin already stands open (an open
      // recovery, a Wall Stun, an Opening) pays at the step that open state ends, its 1.8 s on top of it,
      // and NOT at a later rest ... (iii) still at most once a loop"):
      //  - on the first tick the Ettin rests or stands in a recovery that is not open (`earned`): the tick
      //    a strike ends in a closed recovery, and the tick the Smash's open recovery ends in the rest;
      //  - on the tick a Wall Stun ends, and on the tick the loop's Opening ends (`owing`): a stronger
      //    Ettin's Wall Stun at the loop's last place runs into the Opening, and pays as that ends.
      // Either way the opening is on top of the stand that ended, and the next tell starts as it ends.
      // PICK (the ruling names the open stand the hold comes whole IN; a hold that came whole in the tell or
      // the strike of a Charge that then ends at the wall is in neither of its two cases): it waits out the
      // strike by (i) and then the Wall Stun as by (ii), and pays as the stun ends. To undo: begin the
      // quarrel on the stun's first tick, laid over it, the times not added.
      // PICK (l.29 "at most once per loop"; the frame turns the loop on the tick the Opening ends): the
      // quarrel that begins as the Opening ends is the new loop's one, as it was while it waited for that
      // loop's first rest. To undo: ask `owing` before `looped` (index.ts, nextPhase, 'opening').
      // A rise again forgets a quarrel that waits.
      earned: (_state, ctx, fight, boss) => quarrels(ctx, fight, boss),
      owing: (_state, ctx, fight, boss) => quarrels(ctx, fight, boss),
      // "After Snowslide Stomp (B3) ... The rings show when the stomp lands, after its wave has passed" (l.28):
      // on the tick the Quake Stomp's strike is over.
      struck(state, ctx, fight, boss, now) {
        if (now.attack !== QUAKE) return;
        const n = ctx.data.number;
        const own = quarrelOwn(fight);
        const kit = kitOf(ctx.data, LAND).breaker;
        const ring = fight.ring!;
        const r = n('ettin.chunk.ring_L');
        const away = n('ettin.chunk.dist_L');
        const gapMid = frameOf(fight).gapMid;
        const cls = classOf(ctx.data.word('ettin.chunk.class'));
        const tick = state.clock.tick;
        // The first loop's longer tell is every tell's of that loop (ENEMIES-bosses.md l.160).
        const liveAt = tick + ctx.ticks(n('ettin.chunk.tell_s') + now.extraTellS);
        // PICK (l.28 "Landing rings of radius 1.2 L (1.0 s tell, Hit)" names no time the ring hurts for): a
        // chunk's ring hurts as long as the Landing ring of card B2 does, whose mark it is (FX6-7), and at
        // least a tick. To undo: a name of its own in the data.
        const endAt = liveAt + Math.max(1, ctx.ticks(kit.smash.strikeS ?? 0));
        for (const name of ['ettin.chunk.bearing_first_deg', 'ettin.chunk.bearing_second_deg', 'ettin.chunk.bearing_third_deg'] as const) {
          const bearing = gapMid + rad(n(name));
          const x = boss.pos.x + cos(bearing) * away;
          const y = boss.pos.y + sin(bearing) * away;
          // "A ring that would touch the ring wall or the gap's sector is not dropped" (l.28): a ring that
          // only meets either with its edge touches it.
          if (hypot(x - ring.x, y - ring.y) + r >= ring.r) continue;
          if (fromGap(boss.pos, gapMid, kit.quake.gap / 2, { x, y }) <= r) continue;
          const hazard = addHazard(state, {
            ownerId: boss.id, owner: 'boss', attack: NAME, class: cls, phase: 'tell', shape: { kind: 'circle', x, y, r },
            liveAt, endAt, once: false, raw: now.raw(cls), own: {}, tellAt: tick,
          });
          own.chunks.push({ hazard: hazard.id, liveAt, endAt });
        }
      },
      looped(_state, _ctx, fight) {
        quarrelOwn(fight).quarrelled = false;
      },
      // The frame spends every tell and strike of the boss at a rise again (LR34) and as the boss dies
      // (ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once"): the chunks go
      // with them, and so does a hold or a quarrel that waits.
      rose: (_state, _ctx, fight) => clear(fight),
      over: (_state, _ctx, fight) => clear(fight),
    },
  };
}
