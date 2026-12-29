// Loose Drum: the signature of the Gold-Seam Titan, the Breaker of Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60.
//
//   Sees    (l.56) "each Overhead Smash knocks the top drum off the column. It rolls to a stop at the far edge
//                   of the Landing ring and lies on the floor, its long axis on the compass axis nearest to
//                   across the Titan's line, gold ends gleaming. It is solid to bodies, 1.0 L long and 0.7 L
//                   across, and lies for `titan.drum_life_s` = 8.0 s. It is low: it does not clip marks, and
//                   the Quake's band rolls over it. When the knight comes within 1 L of its side, a thin
//                   neutral gold line shows the way it would roll."
//   Happens (l.57) "the knight riding into the drum's side pushes it. It rolls along its compass axis, the
//                   way it was pushed, at `titan.drum_roll_speed_L_s` = 3.2 (Run), until it hits a body or the
//                   ring of light, where it breaks into harmless gold dust. If it hits the Titan, the statue
//                   is knocked off balance for `titan.drum_stagger_open_s` = 1.8 s, open (`open_bonus_boss`),
//                   and any of its marks not yet live are cleared (the shared interrupt rule). Each drum rolls
//                   once; the gold seams knit a fresh drum onto the column during the opening."
//   Can do  (l.58) "after a Smash, ride round so the drum lies between you and the Titan on the drum's roll
//                   line. The Titan walks at you along that line; push the drum into it and punish the
//                   stagger, or push it in the middle of a Charge tell to stop the Charge before its lane
//                   goes live."
//   Never   (l.59) "a rolling drum never hurts the knight, the roll line never changes once shown, and a drum
//                   never rolls by itself."
//
// What it gives the frame (breaker.ts, BreakerSeams): at the lock of an Overhead Smash it keeps the Landing
// ring and the Titan's line; as the Smash ends it has the field lay the drum for its time (the contract's
// field.raise: a solid that blocks and never hurts); tick by tick it shows the roll line, takes the knight's
// push, rolls the drum and breaks it; a drum that broke on the Titan stuns it on the first tick the frame
// asks (`stunned`): the tick it broke, or, where it broke in a strike, the tick after the strike's last.
//
// The lying drum is the field's barrier; the rolling drum and the roll line are neutral: nothing of the three
// is a hazard and nothing of them hurts. The picture reads them from this signature's state
// (fight.own['breaker.la8']) until the contract carries a word for a signature's neutral things.
//
// THE QUAKE OF FOUR GAPS, the card's own row of the kit's Quake Stomp (l.52):
//   Mark      "Shockwave ring FX6-8 with four gaps of 40 degrees, one on each compass point from its feet (a
//              gap is 2.1 L wide from 3.07 L from its feet, `LR471 (9) point 5`), lined up with the floor's
//              stars"
//   Overrides "`breaker.quake.gaps` = four, 40 degrees each, on the compass points (replaces the one turning
//              gap). LR29: a place in a gap at least `boss_safe_gap_L` wide must be reachable in the tell
//              less 0.3 s (no credit for the band's travel); if none is, the kit swaps in B1"
// It answers the frame's seam `gaps` (breaker.ts, BreakerSeams.gaps) with the four compass points and the
// card's width; the frame lays the fans between them, checks the way out on them (LR29) and swaps in B1.
//
// Every number is read by its name from src/data/ or off the kit's own mark. No number of the game is typed here.
import { atan2, cos, hypot, sin } from '../../core/math';
import { cardOverride, proseNumber } from '../../data/index';
import { RIDER_PASSING, firstHit, leftOf, rightOf, solidCapsule, solidGap, solidsOf } from '../contract/index';
import type { BossFight, Ctx, Enemy, Solid, SolidShape, State } from '../contract/index';
import { sayMoment } from './beats';
import type { BreakerGaps, BreakerSignature } from './breaker';
import { rad } from './kit';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const LOOSE_DRUM_KEY = 'breaker.la8';

/** The frame's code name of the Overhead Smash, card B2 (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';

const QUARTER = Math.PI / 2;

export type Drum = {
  /**
   * The field's id of the barrier while the drum lies; absent once it rolls (a barrier's id of the real
   * field is under zero, src/sim/field/barriers.ts, nextId; so no number says none: the lead's ruling of
   * Dec 7, 2026, 1:43 PM MT).
   */
  solid?: number;
  /** Its middle. */
  x: number;
  y: number;
  /** True: it rolls along x (east and west) and its long axis lies along y. False: the other way about. */
  rollsX: boolean;
  /** The tick its time of lying ends. */
  until: number;
  /** True from the first tick the knight came within the line's distance of its side: the roll line shows. */
  shown: boolean;
  /** 0 while it lies; 1 or -1 once pushed: the way it rolls along its axis. */
  way: number;
};

export type LooseDrumOwn = {
  /** True from the lock of a Smash to its end: the ring and the line below are that Smash's. */
  armed: boolean;
  /** The Landing ring of the Smash, locked with it, and the bearing of the Titan's line, in radians. */
  x: number;
  y: number;
  r: number;
  line: number;
  /** The drums on the floor, the oldest first. */
  drums: Drum[];
  /** True from the tick a drum broke on the Titan until the frame took the stagger. */
  hit: boolean;
  /** The last drum that broke: where, on what and the tick; -1 with none yet. For the picture's gold dust. */
  brokeAt: number;
  brokeX: number;
  brokeY: number;
  brokeOn: string;
};

export function looseDrumOwn(fight: BossFight): LooseDrumOwn {
  return signOwn<LooseDrumOwn>(fight, LOOSE_DRUM_KEY);
}

// Sweep the drum's centre against fixed scenery expanded by its spine.
// The release and the rider's roll guide stop against the same metal ends.
export function rollStops(state: State, hx: number, hy: number): Solid[] {
  const stops: Solid[] = [];
  for (const solid of solidsOf(state)) {
    if (solid.class === 'barrier') continue;
    const s = solid.shape;
    const cap = (x: number, y: number) => stops.push({ ...solid, shape: { kind: 'capsule', x, y, hx, hy, r: s.r } });
    if (s.kind === 'circle') cap(s.x, s.y);
    else for (const side of [-1, 1]) {
      cap(s.x + side*s.hx, s.y + side*s.hy);
      stops.push({ ...solid, shape: { ...s, x: s.x + side*hx, y: s.y + side*hy } });
    }
  }
  return stops;
}

/** Share the ring-clamped landing and compass axis with the departing drum's picture. */
export function drumLanding(fight: BossFight, length: number, across: number, state: State) {
  const own = looseDrumOwn(fight);
  // PICK (l.56 "It rolls to a stop at the far edge of the Landing ring" names no tick and no place
  // where the ring of light is nearer than that edge): the drum lies from the tick the Smash ends, its
  // middle on the ring's edge at the point farthest from the Titan along its line; where that point
  // would put a part of the drum outside the ring of light, its middle is drawn straight toward the
  // middle of the ring of light until its whole length is inside. The roll to that stop is the
  // picture's. To undo: the three lines of `reach`.
  let x = own.x + cos(own.line) * own.r;
  let y = own.y + sin(own.line) * own.r;
  const ring = fight.ring;
  if (ring) {
    const reach = ring.r - length / 2;
    const away = hypot(x - ring.x, y - ring.y);
    if (away > reach) {
      x = ring.x + ((x - ring.x) / away) * reach;
      y = ring.y + ((y - ring.y) / away) * reach;
    }
  }
  // "its long axis on the compass axis nearest to across the Titan's line" (l.56): so it rolls along
  // the compass axis nearest to the line itself.
  // PICK (l.57 "It rolls along its compass axis" could name the long axis, and l.58 "the drum lies
  // between you and the Titan on the drum's roll line. The Titan walks at you along that line" has it
  // roll along the Titan's line): it rolls square to its long axis, as a drum does; and on a line that
  // lies evenly between the two compass axes it rolls east and west. To undo: `rollsX`.
  const rollsX = Math.abs(cos(own.line)) >= Math.abs(sin(own.line));
  const spine = (length - across) / 2;
  const stops = rollStops(state, rollsX ? 0 : spine, rollsX ? spine : 0);
  const hit = firstHit(stops, own.x, own.y, x, y, across / 2);
  return { x: hit?.x ?? x, y: hit?.y ?? y, rollsX, blocked: hit !== null };
}

/** The drum's body on the floor: as long and as far across as the card says, its long axis square to its roll. */
export function drumShape(ctx: Ctx, drum: { x: number; y: number; rollsX: boolean }): SolidShape {
  return solidCapsule(drum.x, drum.y, ctx.data.number('titan.drum_long_L'), ctx.data.number('titan.drum_across_L'), drum.rollsX ? QUARTER : 0);
}

/** How far a point lies from the drum's middle along its roll axis and along its long axis. */
function offsets(drum: Drum, x: number, y: number): { roll: number; long: number } {
  return drum.rollsX ? { roll: x - drum.x, long: y - drum.y } : { roll: y - drum.y, long: x - drum.x };
}

/** The Quake's card in the kit (ENEMIES-bosses.md l.277, "Card B3: Quake Stomp") and the plan's name of the Titan's cell for it (l.52): names. */
const QUAKE_CARD = 'B3';
const QUAKE_GAPS = 'breaker.quake.gaps';

/** The aim to the north on the state's ground, where y grows down the screen (contract/ground.ts; l.11 "north being the top of the screen"). */
const NORTH = leftOf(0);
/**
 * The compass points from the Titan's feet (l.52 "one on each compass point from its feet"): north, and a
 * quarter turn with the clock for each point on. The compass's own points, no measure of the game.
 */
const COMPASS: readonly number[] = [NORTH, rightOf(NORTH), rightOf(rightOf(NORTH)), rightOf(rightOf(rightOf(NORTH)))];

/** The data's names of the count of the Titan's gaps and of the width of each, in degrees (src/data/views.ts, the prose; pipeline/views.where.tsv): names. */
const QUAKE_GAP_COUNT = 'titan.quake_gaps';
const QUAKE_GAP_DEG = 'titan.quake_gap_deg';

/** The width a body's Quake leaves its gaps, in radians, by the body's id of the Bestiary; null for a body whose card sets no gap set. Read once a body. */
const widths = new Map<string, number | null>();

/**
 * The gap set of a body's Quake Stomp as its card's cell "Overrides" gives it (l.52 "`breaker.quake.gaps` =
 * four, 40 degrees each, on the compass points (replaces the one turning gap)"): a gap on each compass point
 * from its feet, each as wide as the card says; null for a body whose card sets none (the kit's one turning
 * gap).
 * Whether a body's card sets the gap set is the data's cell of the card (src/data/views.ts, cardOverride).
 * The count and the width are the data's two names of that cell's words (`titan.quake_gaps`,
 * `titan.quake_gap_deg`, read from the plan's line by the pipeline; tests/data/titan-quake-gaps.test.ts),
 * asked by name: no word of the card is read here by a pattern (the keeper's row O2480; the pick of
 * Dec 9, 2026 undone as it said, the names standing in main). The count must be the compass's own count of
 * points: a card that asks another count is a fault and throws, at the first Quake.
 */
function quakeGaps(body: string): BreakerGaps | null {
  if (!widths.has(body)) {
    const cell = cardOverride(body, QUAKE_CARD, QUAKE_GAPS);
    if (cell === null) widths.set(body, null);
    else {
      const count = proseNumber(QUAKE_GAP_COUNT);
      if (count !== COMPASS.length) throw new Error(`${cell.shown}'s card sets ${QUAKE_GAPS} = ${cell.value.raw} (${QUAKE_GAP_COUNT} = ${count}), and the gaps lie on the ${COMPASS.length} compass points`);
      widths.set(body, rad(proseNumber(QUAKE_GAP_DEG)));
    }
  }
  const width = widths.get(body) ?? null;
  return width === null ? null : { mids: [...COMPASS], width };
}

/** Loose Drum, for the frame of the Breaker. */
export function looseDrum(): BreakerSignature {
  const none = (): LooseDrumOwn => ({ armed: false, x: 0, y: 0, r: 0, line: 0, drums: [], hit: false, brokeAt: -1, brokeX: 0, brokeY: 0, brokeOn: '' });

  // "drum_roll_rumble: release or travel of Loose Drum" (game-plan/sound/cues.tsv, the cue B358, a loop). Its
  // ends by the data are the moments of a drum's two breaks (B359, B666). The moment is named here, at one
  // place, and said at the release (the push) and for the travel that goes on past another drum's break.
  const rumbles = (ctx: Ctx, boss: Enemy): void => sayMoment(ctx, boss, 'B358');

  const breaks = (state: State, ctx: Ctx, boss: Enemy, own: LooseDrumOwn, drum: Drum, on: string): void => {
    // The drum's two ends (game-plan/sound/cues.tsv): B359, "drum_hit_shins", where it breaks on the Titan;
    // B666, "the rolling drum reaches the ring of light or a helper and breaks", on all else it breaks on.
    if (on === 'titan') sayMoment(ctx, boss, 'B359');
    else sayMoment(ctx, boss, 'B666');
    own.drums = own.drums.filter((d) => d !== drum);
    // PICK (game-plan/sound/cues.tsv, B358: "release or travel of Loose Drum"; the loop's ends are moments
    // of the Titan and name no drum, and a loop has one voice): two drums can roll at once (a drum pushed
    // late in its time still rolls when the next Smash leaves its drum, the sooner after a Rise again), and
    // the break of one ends the rumble of both. Where another drum still rolls its travel is said again,
    // after the end, so the rumble lasts as long as a drum rolls. To undo: drop this line; the test is
    // tests/sim/boss/breaker-la8-two-drums.test.ts.
    if (own.drums.some((d) => d.way !== 0)) rumbles(ctx, boss);
    own.brokeAt = state.clock.tick;
    own.brokeX = drum.x;
    own.brokeY = drum.y;
    own.brokeOn = on;
  };

  /** One tick of a rolling drum: it goes its way and breaks on what it meets. */
  const rolls = (state: State, ctx: Ctx, fight: BossFight, boss: Enemy, own: LooseDrumOwn, drum: Drum): void => {
    const stride = (ctx.data.number('titan.drum_roll_speed_L_s') / ctx.data.stepHz) * drum.way;
    if (drum.rollsX) drum.x += stride;
    else drum.y += stride;
    const shape = drumShape(ctx, drum);
    // "until it hits a body or the ring of light" (l.57). The Titan first: its stagger is the card's point.
    if (!boss.gone && solidGap(shape, boss.pos.x, boss.pos.y, boss.radius) <= 0) {
      own.hit = true;
      return breaks(state, ctx, boss, own, drum, 'titan');
    }
    for (const e of state.enemies) {
      if (e.gone || e.id === boss.id) continue;
      if (solidGap(shape, e.pos.x, e.pos.y, e.radius) <= 0) return breaks(state, ctx, boss, own, drum, 'body');
    }
    // PICK (LA8-dawnreach-terrace.md l.57 "until it hits a body or the ring of light" names neither a solid
    // prop nor another drum that lies in the way): a solid breaks the rolling drum as a body does, a lying
    // drum too, which stays where it lies. To undo: drop the test.
    // The drum is a round body swept along its spine, which is what the contract's first hit asks for.
    if (shape.kind !== 'capsule') return;
    const ax = shape.x - shape.hx;
    const ay = shape.y - shape.hy;
    const bx = shape.x + shape.hx;
    const by = shape.y + shape.hy;
    if (firstHit(solidsOf(state), ax, ay, bx, by, shape.r) !== null) return breaks(state, ctx, boss, own, drum, 'solid');
    const ring = fight.ring;
    if (ring) {
      const far = Math.max(hypot(ax - ring.x, ay - ring.y), hypot(bx - ring.x, by - ring.y));
      if (far + shape.r >= ring.r) return breaks(state, ctx, boss, own, drum, 'ring');
    }
  };

  /** One tick of a lying drum: its time, its roll line and the knight's push. */
  const lies = (state: State, ctx: Ctx, boss: Enemy, own: LooseDrumOwn, drum: Drum): void => {
    const tick = state.clock.tick;
    const barrier = (state.field.barriers ?? []).find((b) => b.id === drum.solid);
    // Its time is over, or the field took it off: the drum is gone, unrolled.
    if (tick >= drum.until || barrier === undefined) {
      own.drums = own.drums.filter((d) => d !== drum);
      return;
    }
    const rider = state.rider;
    const off = offsets(drum, rider.pos.x, rider.pos.y);
    // PICK (l.56 "When the knight comes within 1 L of its side" and l.57 "riding into the drum's side" name
    // no measure of the side): the knight is at its side while his middle stands between the drum's two
    // ends, taken along its long axis; the 1 L (`titan.drum_line_within_L`) runs from his middle to the
    // drum's edge. The line is the drum's roll axis through its middle, both ways, and once shown it stays
    // (l.59 "the roll line never changes once shown"). To undo: the two tests below.
    const beside = Math.abs(off.long) <= ctx.data.number('titan.drum_long_L') / 2;
    const shape = drumShape(ctx, drum);
    if (beside && solidGap(shape, rider.pos.x, rider.pos.y) <= ctx.data.number('titan.drum_line_within_L')) drum.shown = true;
    // A knight who stood where the drum came to lie passes it until he is once clear (the contract's S1):
    // he does not push what he stands in.
    if (barrier.passing?.includes(RIDER_PASSING)) return;
    // PICK (l.57 "the knight riding into the drum's side pushes it" names no measure of riding into it): he
    // pushes it on the first tick his steering, held for one more tick at `knight_ride_speed_L_s`, would
    // carry his body into the drum from its side; it rolls the way of its axis that leads away from him.
    // A knight who only leans on it, who rides along it or who meets one of its ends does not push it
    // (l.59 "a drum never rolls by itself"). To undo: this test.
    const steer = hypot(rider.steer.x, rider.steer.y);
    if (!beside || off.roll === 0 || !(steer > 0)) return;
    const way = off.roll > 0 ? -1 : 1;
    const along = (drum.rollsX ? rider.steer.x : rider.steer.y) * way;
    if (!(along > 0)) return;
    const step = ctx.data.number('knight_ride_speed_L_s') / ctx.data.stepHz / steer;
    const body = ctx.data.number('rider_body_radius_L');
    if (!(solidGap(shape, rider.pos.x + rider.steer.x * step, rider.pos.y + rider.steer.y * step, body) < 0)) return;
    // PICK (l.56 "It is solid to bodies" is said of the drum that lies, and l.57 and l.59 name no body the
    // rolling drum stops but those it breaks on): once pushed the drum is no solid; the field takes its
    // barrier off and the drum rolls in this signature's state. The knight, who rides faster than it rolls,
    // rides through a rolling drum, which neither stops nor hurts him and does not break on him. To undo:
    // keep the barrier and move it with the drum.
    // O3512 (the contract's R181, types.ts, BARRIER_ENDS: 'moved', "a lying drum pushed, that rolls on"):
    // nothing ended, so the end's word is 'moved' and no ending is shown where the drum lay.
    ctx.modules.field.lower?.(state, ctx, barrier.id, 'moved');
    delete drum.solid;
    drum.way = way;
    drum.shown = true;
    // The release: the tick the push starts the roll.
    rumbles(ctx, boss);
  };

  /** A drum that broke on the Titan staggers it, once, on the first tick the frame asks. */
  const stagger = (ctx: Ctx, fight: BossFight): { openS: number } | null => {
    const own = looseDrumOwn(fight);
    if (!own.hit) return null;
    own.hit = false;
    return { openS: ctx.data.number('titan.drum_stagger_open_s') };
  };

  return {
    land: 8,
    role: 'Breaker',
    name: 'Loose Drum',
    key: LOOSE_DRUM_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn(fight, LOOSE_DRUM_KEY, none());
      },
      locked(_state, _ctx, fight, boss, now, mark) {
        const own = looseDrumOwn(fight);
        own.armed = false;
        if (now.attack !== SMASH || mark.shape.kind !== 'circle') return;
        const { x, y, r } = mark.shape;
        // "the Titan's line" (l.56): from the Titan to the middle of the Landing ring, as locked. A ring
        // that lies on the Titan's own middle has no line and so no far edge: no drum comes off.
        if (!(hypot(x - boss.pos.x, y - boss.pos.y) > 0)) return;
        own.armed = true;
        own.x = x;
        own.y = y;
        own.r = r;
        own.line = atan2(y - boss.pos.y, x - boss.pos.x);
      },
      struck(state, ctx, fight, boss, now) {
        const own = looseDrumOwn(fight);
        if (now.attack !== SMASH || !own.armed) return;
        own.armed = false;
        const { x, y, rollsX, blocked } = drumLanding(fight, ctx.data.number('titan.drum_long_L'),
          ctx.data.number('titan.drum_across_L'), state);
        const until = state.clock.tick + ctx.ticks(ctx.data.number('titan.drum_life_s'));
        const drum: Drum = { x, y, rollsX, until, shown: false, way: 0 };
        // The capital rolled into a pillar before it could settle. No barrier to push.
        if (blocked) return breaks(state, ctx, boss, own, drum, 'solid');
        // A knight or a body that stands where it comes to lie passes it until once clear (the contract's S1).
        const solid = ctx.modules.field.raise?.(state, ctx, {
          shape: drumShape(ctx, { x, y, rollsX }), until, owner: 'boss', ownerId: boss.id, passUntilClear: true, what: 'drum',
        });
        // A field that lays no barrier holds no drum: nothing to lie, nothing to push. The id is whatever
        // number the field gave, of either sign.
        if (solid === undefined) return;
        own.drums.push({ ...drum, solid });
      },
      // The card's own row of the Quake Stomp (l.52): four gaps on the compass points, in place of the kit's one.
      gaps(_state, _ctx, _fight, boss) {
        return quakeGaps(boss.body);
      },
      tick(state, ctx, fight, boss) {
        const own = looseDrumOwn(fight);
        for (const drum of [...own.drums]) {
          if (drum.way !== 0) rolls(state, ctx, fight, boss, own, drum);
          else lies(state, ctx, boss, own, drum);
        }
      },
      // The stagger (l.57 "knocked off balance for `titan.drum_stagger_open_s` = 1.8 s, open ... any of its
      // marks not yet live are cleared (the shared interrupt rule)"; ENEMIES-bosses.md l.161 "marks already
      // striking finish"), as the manager ruled it on Dec 3, 2026 (BUILD-31, item 6 c): "the stagger begins
      // on the hit's tick, or on the tick after a live strike's last. If the Titan is open then, or an
      // opening would begin then, it is open until the later of the two ends; the times are not added. It
      // clears the marks not yet live on that tick (l.57) and no tell that begins later." The frame plays
      // it so (index.ts, stuns); this signature answers once for each drum that broke on the Titan.
      stunned(_state, ctx, fight) {
        return stagger(ctx, fight);
      },
      low(fight) {
        const lying: number[] = [];
        for (const d of looseDrumOwn(fight).drums) if (d.solid !== undefined) lying.push(d.solid);
        return lying;
      },
      // PICK (LR34 "every tell and strike of its own is spent" names no lasting harmless thing): a Rise again
      // leaves the drums as they are, lying or rolling: they are neither a tell nor a strike, and they hurt
      // nobody. A stagger not yet taken is dropped with the form it struck.
      rose(_state, _ctx, fight) {
        const own = looseDrumOwn(fight);
        own.armed = false;
        own.hit = false;
      },
      // The fight is over: the lying drums leave the field with their Titan.
      // THAT they leave is the plan's: ENEMIES-bosses.md l.161, "When a boss dies, everything it made is
      // cleared at once" (l.111 speaks of HELPERS alone). O3512, the WORD of that end: "cleared" is no
      // sinking and no break, and the Titan's death, l.46, names the column's drums and no end of a drum
      // that lies: so no word is said and the end is told 'lowered' (R181's default; no pick). Clause (D) of
      // tests/sim/boss/breaker-carried-solid-moved.test.ts holds it.
      over(state, ctx, fight) {
        const own = looseDrumOwn(fight);
        for (const drum of own.drums) if (drum.solid !== undefined && state.clock.tick < drum.until) ctx.modules.field.lower?.(state, ctx, drum.solid);
        own.drums = [];
        own.armed = false;
        own.hit = false;
      },
      poses: { earned: 'drumStagger' },
    },
  };
}
