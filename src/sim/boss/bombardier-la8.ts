// Snag the Chain: the signature of the Smoke-Chain Bearer, the Bombardier of the Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.111 to l.115; the land table's row l.106.
//
//   Sees    (l.112) "after the Censer Bowl bursts at the lane's end, the chain lies along the lane's middle,
//                    a thin dark line from his hand to the censer, and the lane refills from its far end
//                    back toward him for `chainbearer.haul_tell_s` = 0.9 s. He leans back, chain wrapped
//                    round his arm."
//   Happens (l.113) "if the knight crosses the chain while the haul-back lane is filling, the chain snags on
//                    the horse's barding. The haul is cancelled before its lane goes live (cleared, no
//                    damage), and the Smoke-Chain Bearer is yanked forward onto his knees for
//                    `chainbearer.snag_open_s` = 2.0 s, open (`open_bonus_boss`). If nobody snags it, the
//                    censer is hauled back along the lane at Run and its leading edge hurts (Hit)."
//   Can do  (l.114) "dodge the bowl and its burst, then cut straight across the lane while it refills. Every
//                    crossing of the lane crosses the chain, so the play is simple: go through, not round."
//   Never   (l.115) "a snag never hurts the knight or holds him, the chain never moves sideways, and the
//                    haul-back never starts before its full 0.9 s refill."
//   Table   (l.106) the Censer Bowl's recovery: "the haul-back (signature): the lane refills from its end
//                    back toward him; he wraps the chain round his forearm; held, leaning back, the chain
//                    taut across the floor. Then the haul: travel pose, the censer dragged back along the
//                    lane"; its mark: "then the same lane refills back toward him for the haul-back, and the
//                    chain lies along its middle as a thin dark line, not the danger colour"; its
//                    overrides: "tell `chainbearer.haul_tell_s` = 0.9 s (refill from the end), censer at
//                    Run, leading edge Hit".
//
// What it gives the role (bombardier.ts, BombardierSeams): when the Censer Bowl's end ring has burst, the
// haul-back as ground laid beside the loop (`burst`); the snag's open stand (`staggers`, and `before` while
// he waits); his wait through the haul (`before`); the Lattice's rings on the compass (`rings`, below); the
// called Acolytes' file (`calls` and `called`, below). It moves nobody, and writes nothing of the knight's.
//
// THE HAUL-BACK'S SHAPE is a BOX, the card's rectangle, the kind the role tells the Censer Bowl's own lane
// as (bombardier.ts, startRoll; role.ts, laneTold; the keeper's row O783): one shape for the rider's reader
// and for the picture (the lead's rule of Dec 3, 2026, 9:02 PM MT), and live, what hurts is a part of that
// rectangle, the censer's leading band (role.ts, leadingBand).
// THE HAUL-BACK'S PRINT (l.107, the mark: "then the same lane refills back toward him for the haul-back";
// l.113 "the censer is hauled back along the lane"; the lead's order of Dec 10, 2026, 1:44 PM MT): the
// answer asks the role for the print of a lane (beat.ts, Ground.mark), so the hazard carries the whole lane
// in its `mark` from the tick it is laid, through its tell and through the haul, while its shape is cut to
// the leading band. tests/sim/boss/bombardier-la8.test.ts holds the rider's reader and the marks' painter
// to the same shape, and the picture of the haul to the lane left ahead of the censer.
// PICK (game-plan/ENEMIES-animation.md l.93, "The part of the lane behind the leading body is cleared as it
// passes, the part ahead stays", is written of a travelling body; the card's l.107 and l.113 do not say how
// the lane is cut behind the hauled censer; the lead left the manner to this file): the print is of the
// family `lane`, which the scene clears behind what hurts and keeps ahead of it
// (src/scenes/level/footprint.ts, CUT_BEHIND), so the lane still to be struck, between the censer and
// his hand, stays drawn. To undo: leave `mark` out of the answer of `burst`.
//
// The sounds (l.117; game-plan/sound/cues.tsv): B376 `chain_haul_creak` ("warning (tell) of Snag the
// Chain") is asked by the tell of a mark of this name: the boss's module says it of the haul-back's hazard
// (beats.ts, sayMarks). B377 `chain_snag_clank` and B378 `chainbearer_fall_grunt` ("signature or counter
// moment: Snag the Chain") are said on the tick of the snag.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE LEADING EDGE (l.113 "its leading edge hurts"): the answer says where the censer travels
// (`travels`, beat.ts Ground.travels, the role's door B9): the role tells the whole lane and, live, has it
// hurt only at the censer's leading band, hauled from the lane's far end to his hand in the ground's life.
//
// THE LATTICE (l.108, the land table's row of the Powder Ring; Land 8's difference D5, the keeper's row
// O2390): "Four Landing rings in the kit's plus shape, turned to the compass points", its override
// "`bombardier.powder_ring.orientation` = compass (north, east, south, west, not his facing)". The role lays
// the kit's plus by his facing and asks the seam `rings` before they lock: where his card sets the word,
// the answer is the same rings, each as far from him and as wide, on north, east, south and west.
//
// THE CALLED ACOLYTES' FILE (l.117, the card's line of its helpers; Land 8's difference D6, the keeper's row
// O2391): "the kit calls up to 3 Marble Acolytes each loop. On this fight they use the land rule, Geometric
// Formation, exactly as the behaviours file sets it: ... its own entry clearances (the kit's helper marks at
// least 2 L from the knight), files of up to three bodies 0.80 L apart". game-plan/ENEMIES-behaviours.md
// l.517: "arena helpers keep the plain attack unless the fight explicitly calls for the land variant": this
// fight does. The role asks the seam `calls` before a helper of a call is born and tells the seam `called`
// of each one born: the answer lays the helpers of a call as a file (its first body on a mark of the kit's,
// each next one the card's spacing behind it, on the floor's axis that leads in through the ring wall), and
// each body born on its place is given the file's word in its bag, as the director gives it to a file of
// the waves (src/sim/director/file.ts). The march, the cue, the release and the cap are the land rule's
// (src/sim/enemies/formation.ts), which reads that word; this file asks the rule nothing and imports
// nothing of it (R89: the boss imports nothing of src/sim/enemies).
//
// WAITS: nothing.
import { cardOverride, landRuleAttackNumber } from '../../data/index';
import type { BossFight, Ctx, Json, State, Tick, Vec } from '../contract/index';
import { sayMoment } from './beats';
import type { Ground } from './beat';
import { bombardierKit, bombardierOwn } from './bombardier';
import type { BombardierSeams } from './bombardier';
import { censerPhase } from './bombardier-la8-swing';
import { dist, entryKeyBegins, laneTold, laySignOwn, signOwn, spend } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const SNAG_KEY = 'bombardier.la8';

/** The signature's name, and the name of its mark: the sound's line reads `...|Snag the Chain|tell`. */
const NAME = 'Snag the Chain';
/** The cues of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. */
const CLANK = 'B377';
const GRUNT = 'B378';
/** The censer swinging on its chain (censer_swing_whoosh), as the Bearer's entry says it. */
const SWING = 'B373';

/** The kit card of the Powder Ring, the plan's name of its orientation and the word the Bearer's card sets (l.108). */
const RING_CARD = 'Bo3';
const ORIENTATION = 'bombardier.powder_ring.orientation';
const COMPASS = 'compass';
/**
 * "north, east, south, west" (l.108), the order his censer drops its coals in (the row's wind-up), as ways
 * out from him on the state's ground, where y grows downward: directions, no measures.
 */
const POINTS: readonly Vec[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];

/**
 * The Bombardier's seam `rings` for the Lattice (l.108): the rings of a Powder Ring of a body whose card sets
 * its orientation to the compass stand north, east, south and west of him, "not his facing", each as far
 * from him and as wide as the kit's ring it takes the place of. Null for every other attack and every
 * other body, and for a plus of more rings than there are compass points.
 */
export const latticeRings: NonNullable<BombardierSeams['rings']> = (_state, _ctx, _fight, body, attack, _nth, rings) => {
  if (attack !== 'ring' || rings.length > POINTS.length) return null;
  if (cardOverride(body.body, RING_CARD, ORIENTATION)?.value.value !== COMPASS) return null;
  return {
    rings: rings.map((ring, k) => {
      const away = dist(body.pos, ring);
      const o = POINTS[k]!;
      return { x: body.pos.x + o.x * away + 0, y: body.pos.y + o.y * away + 0, r: ring.r };
    }),
  };
};

/** The card of the land's rule (game-plan/ENEMIES-behaviours.md l.603), by its heading in the data. */
const FILE_CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
/**
 * The key of the word a body of a file is born with, in its bag: `{ id, x, y }`, the number its file's
 * bodies share and the file's bearing (the director's key for a file of the waves, src/sim/director/file.ts;
 * the one the land's rule reads, src/sim/enemies/formation.ts). tests/sim/boss/bombardier-la8-files.test.ts
 * holds the three to one word.
 */
export const FILE_KEY = 'file';
/**
 * What the rule's card says of a file (l.605, its When): the body that comes in files ("Marble Acolyte may
 * use the waves' rostered column budget"), how many a file holds ("up to three bodies per file") and how
 * far apart ("0.80 L apart along the grid bearing"). The count and the spacing are asked of the data by the
 * card's own names of them (views.landRuleAttacks, `fileMost` and `fileGap_L`; the keeper's row O2615): no
 * word of the card is read for them by a pattern or by its place. The body's name is read off the When as
 * the director reads it for the waves (src/sim/director/file.ts).
 */
export function fileOfCard(data: Ctx['data']): { body: string; most: number; gapL: number } {
  const when = data.tables.enemyCards.find((c) => c.heading === FILE_CARD)?.fields['When'];
  if (!when) throw new Error(`The data holds no card "${FILE_CARD}" with a When`);
  const body = /^(.+?) may use the waves' rostered column budget/.exec(when.raw)?.[1];
  if (!body) throw new Error(`The card "${FILE_CARD}" names no body of a file in its When`);
  return { body, most: landRuleAttackNumber(FILE_CARD, 'fileMost'), gapL: landRuleAttackNumber(FILE_CARD, 'fileGap_L') };
}

/** A file of a call: its number (-1 until its first body is born), its bearing, and the places of its bodies, the first first. */
export type CalledFile = { id: number; x: number; y: number; places: Vec[] };

/**
 * The floor's axis that leads in through the ring wall at a mark: of the four (POINTS), the one that goes
 * most toward the ring's middle.
 * PICK (l.117 and ENEMIES-behaviours.md l.605, "along the grid bearing", name no bearing for a file a fight
 * calls; ENEMIES-bosses.md l.362, "called at the start of each loop in through the ring wall"): a file comes
 * straight in across the wall where its mark stands, as a file of the waves comes straight in across the
 * screen's edge (src/sim/director/file.ts, fileBearing). Of two axes as near, the first of the compass's
 * order: a fixed order, no draw. To undo: this function.
 */
function wayIn(ring: { x: number; y: number }, mark: Vec): Vec {
  let best = POINTS[0]!;
  let most = Number.NEGATIVE_INFINITY;
  for (const o of POINTS) {
    const toward = (ring.x - mark.x) * o.x + (ring.y - mark.y) * o.y;
    if (toward > most) {
      best = o;
      most = toward;
    }
  }
  return best;
}

/**
 * The Bombardier's seam `calls` for the Acolytes' file (l.117): the marks of a call of the land's file body
 * laid as files. Each file takes a mark of the kit's for its first body and sets each next body the card's
 * spacing behind it, outside the wall, on the axis that leads in there (wayIn); a file holds no more bodies
 * than the card's count, and the files of a call no more than the room. `files` is filled with what was
 * laid, for `called`. Null (the kit's marks, and no file) for a call of another body, and where no mark of
 * the kit's can head a file.
 * A MARK CAN HEAD A FILE where every place of the file stands the helpers' clearance from the knight (l.117:
 * "its own entry clearances (the kit's helper marks at least 2 L from the knight)"; ENEMIES-bosses.md l.108),
 * so that the frame moves none of them out of its line (role.ts, Frame.helper), and where the knight stands
 * ahead of the first body on the file's bearing.
 * PICK (l.117 names no place for the file but the kit's marks; ENEMIES-behaviours.md l.608 gives a file its
 * march and three releases, and the rule lets a file go at once whose march can bring it no nearer the
 * knight, formation.ts, the PICK of 'past'): a file is laid only where its march leads toward him; the
 * marks are tried in the kit's order and the first that can is taken. To undo: the two tests of `heads`.
 * PICK (l.117: "the kit calls up to 3"; ENEMIES-behaviours.md l.609, "a denied formation may fall back to
 * the ... plain parent move"): what the room holds beyond the files (a mark that can head none) comes in on
 * the kit's own marks left over, with no word: plain helpers, as the kit alone calls them. To undo: the
 * last lines of the function.
 */
export function fileMarks(state: State, ctx: Ctx, fight: BossFight, behaviour: string, marks: Vec[], room: number, files: CalledFile[]): Vec[] | null {
  files.length = 0;
  const ring = fight.ring;
  if (!ring || room <= 0) return null;
  const card = fileOfCard(ctx.data);
  const land = state.meta.level.land;
  const called = ctx.data.tables.rosters.find((l) => l.number === land)?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  if (called?.name !== card.body) return null;
  const clear = ctx.data.number('boss_helper_clearance_L');
  const rider = state.rider.pos;
  const out: Vec[] = [];
  const spare: Vec[] = [];
  let left = room;
  for (const mark of marks) {
    const way = wayIn(ring, mark);
    const places: Vec[] = [];
    for (let k = 0; k < Math.min(left, card.most); k++) places.push({ x: mark.x - way.x * card.gapL * k + 0, y: mark.y - way.y * card.gapL * k + 0 });
    const heads = places.length > 0
      && places.every((p) => dist(p, rider) >= clear)
      && (rider.x - mark.x) * way.x + (rider.y - mark.y) * way.y > 0;
    if (!heads) {
      spare.push(mark);
      continue;
    }
    files.push({ id: -1, x: way.x, y: way.y, places });
    out.push(...places);
    left -= places.length;
  }
  if (files.length === 0) return null;
  for (const mark of spare) {
    if (left <= 0) break;
    out.push(mark);
    left -= 1;
  }
  return out;
}

/**
 * The Bombardier's seam `called` for the Acolytes' file: a helper born on a place of a file of its call is
 * given the file's word. A helper the frame set elsewhere (the knight had come near its mark) and a helper
 * of a mark of the kit's own get none, and come in as the kit's plain helpers.
 * THE FILE'S NUMBER is the machine's greatest whole number less the id of the file's first body born: one
 * number a file, since no two bodies share an id, and never the number of a file of the waves, which the
 * director counts from one upward on each level (src/sim/director/index.ts, `files`) and reads the rule's
 * answers by (src/sim/director/file-budget.ts, readFileAnswers). No number of the game.
 */
export function fileWord(files: CalledFile[], helper: { id: number; pos: Vec; ai: Record<string, Json> }): void {
  for (const file of files) {
    if (!file.places.some((p) => p.x === helper.pos.x && p.y === helper.pos.y)) continue;
    if (file.id < 0) file.id = Number.MAX_SAFE_INTEGER - helper.id;
    helper.ai[FILE_KEY] = { id: file.id, x: file.x, y: file.y };
    return;
  }
}

/** The haul-back as the role is asked for it: ground, and where the censer travels (beat.ts, Ground.travels). */
export type Haul = Ground & { travels: NonNullable<Ground['travels']> };

/** A haul-back under way. */
export type Hauling = {
  /** The chain: the lane's middle, from his hand (the lane's first end) to the censer (its far end). */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  length: number;
  /** Its hazard; -1 on the tick it was asked for, before the role has laid it. */
  id: number;
  /** The tick its lane goes live and the tick the censer is home (the role's own clock of the ground). */
  liveAt: Tick;
  endAt: Tick;
  /** Where the knight was at the last look. */
  px: number;
  py: number;
  /** The side of the chain he was last seen on: one, minus one, or none while he has stood on it only. */
  side: number;
};

export type SnagOwn = {
  haul: Hauling | null;
  /** True from the snag to the tick the role is given its open stand. */
  owed: boolean;
  /** The haul-backs asked for and the snags of this fight, counted, and the tick of the last snag; -1 before the first. */
  hauls: number;
  snags: number;
  snagged: Tick;
  /** Fraction along the locked lane where the barding caught the links. */
  snagAt?: number;
  /** The files of the last call of helpers (l.117), as `calls` laid them; none after a call that laid none. */
  files: CalledFile[];
};

export function snagOwn(fight: BossFight): SnagOwn {
  return signOwn<SnagOwn>(fight, SNAG_KEY);
}

/**
 * The chain for the picture (l.112 "a thin dark line from his hand to the censer"; l.106 "not the danger
 * colour"): its two ends while a haul-back is under way, from his hand to the censer; null with none.
 */
export function chainOf(fight: BossFight): { x0: number; y0: number; x1: number; y1: number } | null {
  const haul = snagOwn(fight).haul;
  return haul ? { x0: haul.x0, y0: haul.y0, x1: haul.x1, y1: haul.y1 } : null;
}

/** Which side of the chain's line a place lies on, and how far along the chain from his hand. */
function across(haul: Hauling, x: number, y: number): { off: number; along: number } {
  const ux = (haul.x1 - haul.x0) / haul.length;
  const uy = (haul.y1 - haul.y0) / haul.length;
  const dx = x - haul.x0;
  const dy = y - haul.y0;
  return { off: ux * dy - uy * dx, along: ux * dx + uy * dy };
}

/** Snag the Chain, for the Bombardier's role: `bombardier(frame, [snagTheChain()])`. */
export function snagTheChain(): Signature<BombardierSeams> {
  /**
   * Has the knight crossed the chain since the last look? "Crosses" (l.113) is read of his middle: he was on
   * one side of the chain and is on the other, and the way between the two looks meets the chain between
   * his hand and the censer. PICK (l.113 names no part of the knight): his middle, a point; a knight who
   * stops on the chain and rides on has crossed it on the tick he leaves it, one who turns back has not.
   */
  function crossing(haul: Hauling, rider: Vec): number | null {
    const was = across(haul, haul.px, haul.py);
    const is = across(haul, rider.x, rider.y);
    const side = Math.sign(is.off);
    let hit: number | null = null;
    if (side !== 0 && haul.side !== 0 && side !== haul.side) {
      // Where the way from the last look meets the chain's line: at the last look itself if he stood on it.
      const share = was.off === 0 ? 0 : was.off / (was.off - is.off);
      const along = was.along + (is.along - was.along) * share;
      if (along >= 0 && along <= haul.length) hit = along / haul.length;
    }
    if (side !== 0) haul.side = side;
    haul.px = rider.x + 0;
    haul.py = rider.y + 0;
    return hit;
  }

  return {
    land: 8,
    role: 'Bombardier',
    name: NAME,
    key: SNAG_KEY,
    seams: {
      groundedRoll: true,
      begin(_state, _ctx, fight) {
        laySignOwn<SnagOwn & Record<string, Json>>(fight, SNAG_KEY, { haul: null, owed: false, hauls: 0, snags: 0, snagged: -1, files: [] });
      },

      /**
       * The swing of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv:
       * "Smoke-Chain Bearer (LA8) with censer_swing_whoosh at entry key 2 (line 98)"; game-plan/SOUND.md
       * l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the
       * same sound is a tell later"): said once under the cue's own id for this body, on the first tick of
       * the key its row names; both forms'. The same sound is the warning of his kit card Bo1 later (its row
       * of cues.tsv), by that tell's own beat. No chain is laid and no haul owed by it.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, SWING, state.clock.tick, bombardierOwn(fight).from)) sayMoment(ctx, body, SWING);
      },

      // SOUND.md:1241, cues.tsv:970. The primary censer of either form, not the
      // belt censer, the entry whoosh or the chain on the ground. The rest's
      // own clock pauses under Freeze, runs through a walk in and starts anew
      // on a Rise again. No catch-up for turns missed while the censer was out.
      restMotion: {
        free(fight) {
          const sign = snagOwn(fight);
          return sign.haul === null && !sign.owed;
        },
        step(ctx, body, age) {
          const hz = ctx.data.stepHz;
          if (censerPhase(age, hz).turns > censerPhase(age - 1, hz).turns) sayMoment(ctx, body, 'B668');
        },
      },

      /**
       * "after the Censer Bowl bursts at the lane's end ... the lane refills from its far end back toward him
       * for `chainbearer.haul_tell_s`" (l.112); "the censer is hauled back along the lane at Run and its
       * leading edge hurts (Hit)" (l.113). The lane is the bowl's own, as the role keeps it (its two ends and
       * its length), and so is the mark: the same rectangle, said from the far end toward him. The class is the
       * rolling censer's own (card Bo2: "it hurts what it touches (Hit)").
       * PICK (l.113 "its leading edge hurts (Hit)" names no count): one hit, as a thing that passes gives.
       */
      burst(state, ctx, fight, body, blast): Haul | null {
        if (blast.attack !== 'roll') return null;
        const own = snagOwn(fight);
        const lane = bombardierOwn(fight).roll;
        if (!(lane.length > 0)) return null;
        const kit = bombardierKit(ctx.data, state.meta.level.land);
        const rider = state.rider.pos;
        own.haul = {
          x0: lane.x0 + 0, y0: lane.y0 + 0, x1: lane.x1 + 0, y1: lane.y1 + 0, length: lane.length,
          id: -1, liveAt: 0, endAt: 0, px: rider.x + 0, py: rider.y + 0, side: 0,
        };
        own.haul.side = Math.sign(across(own.haul, rider.x, rider.y).off);
        own.hauls += 1;
        void body;
        return {
          name: NAME,
          class: kit.roll.class,
          tellS: ctx.data.number('chainbearer.haul_tell_s'),
          lifeS: lane.length / kit.runLs,
          once: true,
          // The bowl's lane as the role tells it (role.ts, laneTold), turned round: from its far end toward him.
          marks: [laneTold({ x0: lane.x1, y0: lane.y1, x1: lane.x0, y1: lane.y0, length: lane.length }, kit.roll.wideL)],
          mark: 'lane',
          travels: { from: { x: lane.x1 + 0, y: lane.y1 + 0 }, to: { x: lane.x0 + 0, y: lane.y0 + 0 }, wideL: kit.roll.wideL },
        };
      },

      /**
       * The haul-back's own look, first thing on a tick: the hazard the role laid for it is found (none: the
       * role found no way out and laid none, and there is no haul); while its lane is filling a crossing of
       * the chain snags it; when the censer is home, or the role has cleared its ground (a Rise again), the
       * haul is over.
       */
      tick(state, ctx, fight, body) {
        const own = snagOwn(fight);
        const haul = own.haul;
        if (!haul) return;
        const ground = bombardierOwn(fight).ground;
        if (haul.id < 0) {
          const laid = state.hazards.find((h) => h.ownerId === body.id && h.attack === NAME && h.phase !== 'spent' && ground.some((g) => g.id === h.id));
          const clock = laid ? ground.find((g) => g.id === laid.id) : undefined;
          if (!laid || !clock) {
            own.haul = null;
            return;
          }
          haul.id = laid.id;
          haul.liveAt = clock.liveAt;
          haul.endAt = clock.endAt;
        }
        const tick = state.clock.tick;
        if (tick >= haul.endAt || !ground.some((g) => g.id === haul.id)) {
          own.haul = null;
          return;
        }
        if (tick >= haul.liveAt) return;
        const at = crossing(haul, state.rider.pos);
        if (at === null) return;
        // "The haul is cancelled before its lane goes live (cleared, no damage)" (l.113).
        spend(state, haul.id);
        own.haul = null;
        own.owed = true;
        own.snags += 1;
        own.snagged = tick;
        own.snagAt = at;
        sayMoment(ctx, body, CLANK, GRUNT);
      },

      /** The Lattice (l.108): the Powder Ring's plus turned to the compass points. */
      rings: latticeRings,

      /** The called Acolytes come as a file (l.117): where they enter, and the file's word in each one's bag. */
      calls: (state, ctx, fight, _body, behaviour, marks, room) => fileMarks(state, ctx, fight, behaviour, marks, room, snagOwn(fight).files),
      called: (_state, _ctx, fight, _body, helper) => fileWord(snagOwn(fight).files, helper),

      /** "yanked forward onto his knees for `chainbearer.snag_open_s` = 2.0 s, open" (l.113). */
      staggers(_state, ctx, fight) {
        const own = snagOwn(fight);
        if (!own.owed) return null;
        own.owed = false;
        return { openS: ctx.data.number('chainbearer.snag_open_s') };
      },

      /**
       * The haul is his recovery (l.106 "held, leaning back, the chain taut across the floor. Then the haul:
       * travel pose"): PICK: no attack of the loop begins while a haul-back is under way; he stands where he
       * is, not open, and is asked again on the next tick. A snag while he stands so (the role asks `staggers`
       * on no tick of a stand) is given its open stand here.
       */
      before(_state, ctx, fight) {
        const own = snagOwn(fight);
        if (own.owed) {
          own.owed = false;
          return { at: null, openS: ctx.data.number('chainbearer.snag_open_s') };
        }
        return own.haul ? { at: null, openS: 0 } : null;
      },
    },
  };
}
