// The painted rider: the knight on the Destrier, laid in layers in the place of the scene's stand-in
// (kind `rider`). Painted keys: the horse's body and legs (six of a gallop, two of a halt, two of the rear of
// the death moment), the mane and the tail (three each), the knight's upper body with his starter, his fall
// (two), the cape streaming (three) and hanging (three); kit/03 l.96, game-plan/ENEMIES-animation.md l.36. The code picks the keys by the tick of the rules
// and by the rider's speed, lifts and leans the knight with the horse's stride, mirrors and squashes the turn
// (`facing_flip_s`), throws him back on a hit (`rider_hit_recoil_L` over `rider_hit_recoil_s`), and lays the
// contact shadow and the outline pair (LR323, LR113, LR114; game-plan/BALANCE-feel.md, Mounted rider edge and
// contact shadow).
//
// It keeps no memory and reads no clock but `sink.now`: the same run gives the same pictures, live or replayed.
// Where the layers join is rig.json, made from the pictures by assets-src/rider/build-rig.py.
import type { PictureBend, WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { proseNumber, settingNumber, settings } from '../../data/index';
import { stepHz } from '../../sim/contract/ticks';
import * as world from '../index';
import { hitPulseRgb, lineColour, lineNumber, regularClipTable } from '../bodies/plan';
import rigJson from './rig.json';
import { mountedSource } from './outfit-source';
import { fist, paintedSlope } from './lance-cut';
import { drawLinks, FLAIL_SOCKET } from './flail-links';
import { beastCrestOffset, beastMarks } from './beast-marks';
import { FEATHERS, GRYPHON, gryphonCrown } from './gryphon-light';

/** A frame's size in L and its anchor as shares of it (the sheets' `frameInfo`). */
export type FrameBook = (name: string) => { wL: number; hL: number; ax: number; ay: number } | null;

export const PACK = 'common';
export const MOUNT = 'mount-destrier';
export const KNIGHT = 'rider';
/** The contact shadow every body stands on (assets-src/body-common/, made by code). */
export const SHADOW_FRAME = 'body-common/shadow';
/**
 * The form of the scene's second item of the kind `rider` (kit/REQUESTS.md R85, R86; the lead's word of Dec 4,
 * 2026, 3:45 AM MT): listed among the floor paint while his own item says `risen`, under the gems, the gold,
 * every body and him, with his item's place, flags, state, `stateSince` and `until`. For it the painter lays the
 * ring of the safety after a rise and nothing else.
 */
export const SAFETY_RING = 'safetyRing';
/**
 * THE FROST ON THE DESTRIER'S NOSE (MU6; the lead's ruling of Dec 4, 2026, 1:01 PM MT). The word of the mount's
 * frost line; its frames are `<MOUNT>/frost-<rank>-horse-<key>` with their white shapes `flash-frost-...`
 * (assets-src/mount-destrier/frostcut.py), one a key of the horse.
 */
export const FROST = 'frost';
/**
 * The frost rank the rider's item tells, 0 where it tells none. PICK (the scene tells the mount's mutation
 * stage in no field of the item today, src/sim/contract/types.ts `Build.mutation`; asked of the lead for
 * kit/REQUESTS.md): the item's `look` holds a word a line of the mount's mutation, `<line><stage>`, with
 * spaces between; '' with none. A proof page sets it by `Proof.alter`.
 */
export function frostRank(item: WorldItem): number {
  if (item.look === '') return 0;
  for (const word of item.look.split(' ')) {
    if (!word.startsWith(FROST)) continue;
    const rank = Number(word.slice(FROST.length));
    if (Number.isInteger(rank) && rank > 0) return rank;
  }
  return 0;
}
/** The ring's segment and the rising fleck of that safety (assets-src/rider/build-rig.py, `aura_pieces`). */
export const SEGMENT_FRAME = `${MOUNT}/aura-segment`;
export const FLECK_FRAME = `${MOUNT}/aura-fleck`;
/**
 * What this painter lays ABOUT him and not ON him: the shadow under him, the ring's segment on the ground, the
 * rising fleck (the lead's ruling of Dec 4, 2026, 8:23 AM MT: `The count is of what is laid ON him: his body, his
 * mount, the outline, the gold light on his body. What the painter lays ABOUT him ... is left out`). Every other
 * frame it lays is a key of his body or his mount, or that key's flash, dark edge or light. A measure of the
 * painted knight leaves this list out and types no frame name (tests/sim/rider/knight-reach.ts); a frame the
 * painter lays about him from now on is named here (held by tests/world/rider/about-him.test.ts).
 */
export const ABOUT_HIM_FRAMES: readonly string[] = [SHADOW_FRAME, SEGMENT_FRAME, FLECK_FRAME];

/**
 * Where the layers join on one key of the horse; `rise` (L) and `lean` (radians) are the knight's on that key.
 * `muzzle`: the front of the horse's nose on that key, measured on the key's picture (build-rig.py, `muzzle_of`).
 */
interface Join { seat: number[]; withers: number[]; poll: number[]; dock: number[]; muzzle: number[]; maneRot: number; rise: number; lean: number; touch: boolean }
const RIG = rigJson as unknown as {
  gallop: string[]; halt: string[]; states: Record<string, Join>;
  mane: string[]; tail: string[]; cape: string[]; capeHang: string[]; collar: number[];
  /** The lance's point on the knight's own key, in L from his seat: the key's foremost paint (build-rig.py, `lance_of`). */
  lance: number[];
  haltTurn: { tail: number; swing: number; cape: number };
  /** The death moment: the horse's rearing keys, the knight's two keys of the fall, and how they play (rig-marks.json, `fall.play`). */
  rear: string[]; fall: string[];
  fallPlay: FallPlay;
  /** The painter's picks of the look, each Brandon's lever (rig-marks.json, `look`). */
  look: Look;
  /** The near wing (assets-src/mount-destrier/wing-cut-marks.json, `game`, with the cue's length out of the data): see `WING`. */
  wing: Wing;
};
/**
 * The near wing as the rig tells it: `states`, the states that are cut; `word`, the Holy line's word in the item's
 * look; `fromStage`, the stage whose wing these frames are; `cue`, the name of the sweep's cue and `cueS` its length
 * in the data; `beat`, the states a sweep plays, each with its share of that length; `rest`, the state between sweeps.
 */
interface Wing { states: string[]; word: string; fromStage: number; cue: string; cueS: number; beat: [string, number][]; rest: string; raised: Raised }
/**
 * THE STAGE AFTER THE WING'S (the Holy line's wings and rayed ring; the lead's rulings of Dec 7, 2026, 6:01 AM MT
 * and 6:44 AM MT): three pictures of the mount, ONE EACH, laid by the rig and never drawn larger than they are
 * held (assets-src/mount-destrier/holycut.py): `near`, the raised near wing; `far`, the far wing; `ring`, the rayed
 * ring. `at`, a key of the horse: each picture's place in L from his place on the ground (for a rider looking
 * right) and its turn in radians, clockwise; `stop`: what is added to it on a key of the gallop by the share the
 * wings are raised (`wingRaised`: where his item tells no `gaitFrom`, the share of his riding speed he has lost,
 * `RiderPose.slack`), so that the wing rises as the cape falls; a whole `stop` is the place and turn of the halt's
 * keys, and on a key of the halt the share NOT yet raised is taken off. `swingS`: how long the three take from laid
 * to raised and back (the marks' pick; the lead's order of Dec 9, 2026, 4:26 PM MT). THE SWEEP'S BEAT AT
 * THIS STAGE (the lead's ruling of Dec 7, 2026, 7:25 AM MT: `the ONE picture turned further by the rig through the
 * beat, no new picture`; which way and how far: his ruling of 8:50 AM MT on the film): `sweep`, a key of the horse: what is added to each picture's place and turn where the wing
 * is whole in its beat (`wingOpen`), and `sweepStop`, what is added to that on a key of the gallop by the share the wings are raised.
 * The far wing is moved by no beat, at the halt as at the gallop (his ruling of 9:58 AM MT), and the near wing has the
 * arc shorter at the gallop (his ruling of 10:43 AM MT): the rig's figures say so, no line of code here.
 */
interface Raised { fromStage: number; near: string; far: string; ring: string; swingS: number; at: Record<string, Record<string, number[]>>; stop: Record<string, number[]>; sweep: Record<string, Record<string, number[]>>; sweepStop: Record<string, number[]> }
const RIG_WING = RIG.wing;
/**
 * THE NEAR WING AT THE DESTRIER'S SHOULDER (the Holy line's stage of the wings, Wings of Light; the lead's rulings
 * of Dec 6, 2026, 11:45 PM MT and Dec 7, 12:28 AM MT). `HOLY`: the word of that line in the item's `look`, as the
 * scene writes it (src/scenes/level/mount-look.ts). The wing's frames are `<MOUNT>/wing-<state>-horse-<key>` with
 * their white shapes `flash-wing-...` (assets-src/mount-destrier/wingcut.py), one a state of the wing and a key of
 * the horse: each holds the wing with its dark line, and its shade on the horse's own paint, where that key wears it.
 */
export const WING = 'wing';
export const HOLY = RIG_WING.word;
/** The Holy stage the rider's item tells, 0 where it tells none: read as `frostRank` reads the frost's. */
export function holyStage(item: WorldItem): number {
  if (item.look === '') return 0;
  for (const word of item.look.split(' ')) {
    if (!word.startsWith(HOLY)) continue;
    const stage = Number(word.slice(HOLY.length));
    if (Number.isInteger(stage) && stage > 0) return stage;
  }
  return 0;
}
/**
 * The state of the wing `since` ticks after the tick of a sweep (undefined: none told): the beat's states, each for
 * its share of the cue's own length (rig.json `wing`: `beat`, and `cueS`, the length of the cue `cue` as the data
 * holds it, read by build-rig.py by the cue's name); the state of rest before the sweep and once the cue is over.
 */
export function wingState(since: number | undefined): string {
  if (since === undefined || since < 0) return RIG_WING.rest;
  const cue = RIG_WING.cueS * stepHz();
  let to = 0;
  for (const [state, share] of RIG_WING.beat) {
    to += share * cue;
    if (since < to) return state;
  }
  return RIG_WING.rest;
}
/**
 * How far the wing is in its beat `since` ticks after the tick of a sweep, a share: none where no sweep is told, on
 * the sweep's tick and once the cue is over; growing through the beat's FIRST share of the cue (the wing opens), whole
 * through the shares between (the steps the scene lists the sweep's light from there on: src/scenes/level/kinds.ts,
 * wingOpenSteps), falling through its LAST (the wing closes). It starts and ends each way slowly (the curve of a
 * smooth step: a form, no number of the game). Read by the stage whose wing is ONE picture turned by the rig.
 */
export function wingOpen(since: number | undefined): number {
  if (since === undefined || since <= 0) return 0;
  const cue = RIG_WING.cueS * stepHz();
  const beat = RIG_WING.beat;
  const opened = beat[0]![1] * cue;
  let closing = 0;
  for (let i = 0; i < beat.length - 1; i++) closing += beat[i]![1] * cue;
  const over = closing + beat[beat.length - 1]![1] * cue;
  const smooth = (share: number): number => share * share * (3 - 2 * share);
  if (since < opened) return smooth(since / opened);
  if (since <= closing) return 1;
  return since < over ? smooth((over - since) / (over - closing)) : 0;
}
/** The length of the swing of the raised wings between the gaits in ticks of the rules: the rig's `wing.raised.swingS`, the painter's eye. */
export function wingSwingTicks(): number {
  return RIG_WING.raised.swingS * stepHz();
}
/**
 * THE SWING OF THE RAISED WINGS BETWEEN THE GAITS (the lead's order of Dec 9, 2026, 4:26 PM MT on the sheet of the
 * halt, the gallop and the halt: `THE SNAP of the wing between raised and laid, inside the 5 steps of the setting off
 * and the 4 of the stop, is cured now ... Slow the swing in the rig (the time is your pick)`; and his ruling R54 of
 * 4:37 PM MT: `The scene keeps the memory, as turnFrom and sweepAt were: one optional word on the item of the rider
 * ... read by no rule; the swing is a plain function of that step and sink.now, with the time of the swing in the
 * rig`). How far the wings are raised, a share: none, laid as at the whole riding speed; whole, raised as at a stand.
 * `from` is his item's `gaitFrom` (src/contracts/world.ts): the tick a whole swing to the gait he is in would have
 * begun for the wings to stand where they stand now, the scene's own count, so a gait changed inside a swing turns
 * the wings back from where they stand. The swing lasts `wingSwingTicks()`, however fast the rules bring him to his
 * speed (`rider_accel_s`) or to a stand (`rider_stop_s`), and starts and ends slowly (the curve of a smooth step: a
 * form, no number of the game). Between two ticks it runs on by the part of the tick (`now` is then no whole number).
 * Where the item tells no `gaitFrom` (before his first setting off; a still by a page's hand; a scene that keeps no
 * such count) the wings lie as they did before: whole at a stand, else by `slack`, the share of his riding speed
 * he has lost. A plain function of its arguments: no memory, no clock.
 */
export function wingRaised(halted: boolean, slack: number, from: number | undefined, now: number): number {
  if (from === undefined) return halted ? 1 : slack;
  const ticks = wingSwingTicks();
  const done = ticks > 0 ? Math.min(1, Math.max(0, (now - from) / ticks)) : 1;
  const run = done * done * (3 - 2 * done);
  return halted ? run : 1 - run;
}
/**
 * How the death moment plays (rig-marks.json, `fall.play`, where each is told): the painter's eye, no number of
 * the game. Every share is a share of the fall, which is the death moment less the white's length before it.
 */
export interface FallPlay {
  /** The shares at which the rear is full, the horse begins to come down, and its fore hooves are on the ground. */
  rise: number; hang: number; down: number;
  /** While it stands reared: the share of the full rear it gives and takes again, and how often. */
  sway: number; swayBeats: number;
  /** The pairs of shares between which the second standing key is laid after the landing (the head dips, a hind hoof lifts), and the share at which mane and tail hang still. */
  dip: number[][]; settle: number;
  /** From which share of the full rear's turn each key of the horse is laid (`halt`: the first standing key). */
  keys: [number, string][];
  /** The hind hoof each key is turned about, in L from the rider's place on the ground, for a rider looking right. */
  hoof: Record<string, number[]>;
  /** How many keys of the mane and of the tail are laid until they hang still; the tail's swing in swings and as a multiple of the halt's. */
  maneKeys: number; tailKeys: number; tailBeats: number; tailSwing: number;
  /** The knight's flight: the share at which he has landed, where (L), the lift of the arc (L), the turn from and to. */
  fly: number; land: number[]; arc: number; turn: number[];
}
/** The painter's picks of the look (rig-marks.json, `look`, where each is told). */
export interface Look {
  flashCap: number;
  auraFallL: number; auraGlaze: number; auraHigh: number; auraLow: number; auraBreathS: number; auraOutS: number;
  ringSlots: number; ringCover: number; ringAlpha: number; ringGold: number; ringThin: number; ringEdge: number; ringEdgeAlpha: number;
  fleckCount: number; fleckOfRing: number; fleckLifeS: number; fleckLeast: number; fleckAcrossL: number; fleckTall: number; fleckAlpha: number; fleckLight: number; fleckGold: number;
  fleckOfGround: number; fleckHoofRise: number; fleckThin: number; fleckSpreadL: number; fleckCrownRise: number; fleckHelm: number; fleckOverMost: number;
}

const WHITE = 0xffffff;
/** The most a colour's channel holds. */
const BYTE = 0xff;
const PER_CENT = 100;
/** A whole turn of a swing, in radians: a unit of angle, not a number of the game. */
const TURN = Math.PI * 2;
/** The middle of a tick, as a share of it: where the turn's width is read, so that no picture lays a width of nothing. */
const MID_TICK = 0.5;
/** How many times a layer's shape is laid round its place for a line of the hurt's outline: a count of lays, not a number of the game. */
const RING_LAYS = 12;
/** The half of a sum: the middle between two widths, not a number of the game. */
const HALF = 0.5;
/** A thrown thing's rise over its flight is s(1 - s), a quarter at the middle: times this it is 1 there. Not a number of the game. */
const ARC_PEAK = 4;
/** A quarter of a turn: a unit of angle. */
const QUARTER_TURN = TURN / 4;
/** The share of a turn by which each fleck's place steps from the one before: the golden section, so that no two share a place. */
const STEP = (Math.sqrt(5) - 1) / 2;
const frac = (v: number): number => v - Math.floor(v);
/** A number of the data by its name where the data holds it, and nothing where it does not (a name that a later rev of the data makes). */
function named(name: string): number | undefined {
  const s = (settings as unknown as Record<string, { kind?: string; value?: unknown } | undefined>)[name];
  return s && s.kind === 'number' && typeof s.value === 'number' ? s.value : undefined;
}

/** What the rider's painter reads of the plan, each by its name. */
export interface RiderPlan {
  /** Keys a second of the gallop and of the halt. */
  gallopRate: number;
  haltRate: number;
  /** `knight_ride_speed_L_s`: the speed at which the cape streams level. */
  rideSpeed: number;
  /** `facing_flip_s`, `rider_hit_recoil_s` in ticks; `rider_hit_recoil_L`. */
  flipTicks: number;
  recoilTicks: number;
  recoilL: number;
  /** `reduce_motion_rider_hit_jolt_L`: the throw of a hit while Reduce Motion is on (GAME-PLAN-settings.md l.97). */
  steadyJoltL: number;
  shadowWL: number;
  shadowRgb: number;
  shadowAlpha: number;
  /** `death_moment_s` in ticks: the length of the fall (kit/addenda/012-sizes-and-lengths.md, rule 4). */
  deathTicks: number;
  /** The hit's flash in the rules' ticks: `flash_hit_pulse_s` (GAME-PLAN-settings.md l.96), for the fall alone. */
  flashTicks: number;
  /** The colour the shape of a hit is laid in; see `riderPlan`. */
  flashRgb: number;
  /** The golden aura after a rise; see `riderPlan`. */
  aura: AuraPlan;
  /** The hurt's outline (kit/addenda/012-sizes-and-lengths.md, rule 7); see `riderPlan`. */
  hurt: HurtPlan;
}

/** The hurt's outline, each number by its name: widths in L, colours 0xRRGGBB, the stopgap's length in ticks. */
export interface HurtPlan {
  /** How far outside the paint the rig's own dark edge ends: where the outline's pale line begins. */
  fromL: number;
  /** The pale line's width at its least and at the tick of the hit. */
  leastL: number;
  peakL: number;
  /** The dark line outside the pale one. */
  rimL: number;
  pale: number;
  dark: number;
  /** `safety_after_hit_s` in ticks: the outline's length where the item carries no `endAt` (the stopgap). */
  safetyTicks: number;
}

/**
 * The gold of the safety after a rise (game-plan/SCREENS-run.md l.1130, l.1143; work/manager/BUILD-43.md, 5).
 * `gold`: the one gold the plan's lines name, `elite_rim_gold_rgb`. `acrossL`: the ring's width across,
 * the data's `revive_aura_across_L` (game-plan/LEAD-RULINGS.md l.658, LR499: `The aura is 3 L across`); where a
 * plan that is not the data's gives none, no ring is laid. `riseL`: how high above the ground his picture reaches,
 * the data's `rider_picture_reach_up_L` (kit/addenda/018, l.11), the height the flecks rise to; where a plan that
 * is not the data's gives none, the painter measures it on the knight's own frame. The data holds both names
 * (tests/world/rider/aura.test.ts, the plan of the gold reads the data).
 */
export interface AuraPlan {
  gold: number;
  acrossL: number | undefined;
  riseL: number | undefined;
}

let plan: RiderPlan | null = null;
export function riderPlan(): RiderPlan {
  if (plan) return plan;
  const clips = regularClipTable();
  const hz = stepHz();
  plan = {
    // PICK (game-plan/ENEMIES-animation.md l.36 gives the mount painted gallop keys and no rate of its own;
    // game-plan/ENEMIES-behaviours.md, The animation set, row Move: `regular_move_pose_rate_per_s`): the
    // gallop steps its keys at the Sprint rate of the regulars' walk, the halt at their idle's rate.
    gallopRate: clips.movePoseRate.Sprint,
    haltRate: clips.idlePoseRate,
    rideSpeed: settingNumber('knight_ride_speed_L_s'),
    flipTicks: settingNumber('facing_flip_s') * hz,
    recoilTicks: settingNumber('rider_hit_recoil_s') * hz,
    recoilL: settingNumber('rider_hit_recoil_L'),
    steadyJoltL: proseNumber('reduce_motion_rider_hit_jolt_L'),
    shadowWL: lineNumber('contact_shadow_w_L'),
    shadowRgb: lineColour('contact_shadow_rgb'),
    shadowAlpha: lineNumber('contact_shadow_alpha_pct') / PER_CENT,
    hurt: {
      // Rule 7 gives the least width (`edge_dark_L`) and leaves colour and strength to the painter.
      // PICK (game-plan/BALANCE-feel.md l.214 and l.215, the rig's own two lines; l.217, `not a larger
      // dangerous-looking outline`; kit/06-ASSETS.md l.318, the danger colour on no body): the outline is the
      // rig's own pair laid once more round him, outside his dark edge: a pale line in `edge_ivory_rgb` and,
      // outside it, a dark line in `edge_dark_rgb` as wide as the ivory companion (`edge_ivory_L`), so that the
      // pale line reads on a pale floor as on a dark one. The pale line is `edge_dark_L` wide at its least and
      // half an ivory line wider at the hit. The smaller crest leaves room above the knight in portrait
      // while the camera eases under the deeper top strip when the bar changes to the runner.
      fromL: lineNumber('edge_dark_L') - lineNumber('edge_dark_inside_L'),
      leastL: lineNumber('edge_dark_L'),
      peakL: lineNumber('edge_dark_L') + HALF * lineNumber('edge_ivory_L'),
      rimL: lineNumber('edge_ivory_L'),
      pale: lineColour('edge_ivory_rgb'),
      dark: lineColour('edge_dark_rgb'),
      safetyTicks: settingNumber('safety_after_hit_s') * hz,
    },
    deathTicks: settingNumber('death_moment_s') * hz,
    flashTicks: proseNumber('flash_hit_pulse_s') * hz,
    // A WORKING PICK, BRANDON'S TO REFUSE (the mapper's row O1889, its painter's by rule 24; kit/addenda/
    // 047-a-hits-pulse-is-warm-white.md, rule 4: `The knight is not ruled here. His own flash at a hit stays as it is
    // built until a sheet of his shows it in this colour`; the sheet: assets-src/rider/flash-colour-look.py, Dec 7,
    // 2026, its two questions picked YES and answered by no `no`): the shape of a hit on him, and of the hit that
    // felled him, is laid in the data's `HitFlash_rgb`, the colour every foe's pulse is laid in, read by the bodies'
    // one reader and typed nowhere (rule 2). Whole with Flashing on, at `look.flashCap` with reduced, none with off:
    // as before. The hurt's outline keeps the plan's two colours (`hurt.pale`, `hurt.dark`). To undo: `WHITE` here.
    // If Brandon refuses the warm white for every body, the data's value changes (rule 8) and he follows it.
    flashRgb: hitPulseRgb(),
    aura: { gold: lineColour('elite_rim_gold_rgb'), acrossL: named('revive_aura_across_L'), riseL: named('rider_picture_reach_up_L') },
  };
  return plan;
}

/** The moment of the rider, as R9 of kit/REQUESTS.md asks the scene to give it; each absent until then. */
export interface RiderMoment {
  /** L a second; 0 at a halt. Absent: the scene does not say, and he is drawn at a gallop. */
  speed: number | undefined;
  /** The tick of the last hit, and the direction away from who dealt it (the item's `angle`). */
  hitAt: number | undefined;
  /** The tick the facing last changed. */
  since: number | undefined;
  /**
   * The tick of the facing change before `since`: the item's `sinceBefore` (kit/REQUESTS.md R22; the scene gives
   * it from his second turn on). Absent, a turn starts from the old facing's full width.
   */
  before: number | undefined;
  /**
   * The tick a whole flip to his facing would have begun for him to stand where he stands: the item's
   * `turnFrom` (src/contracts/world.ts; the scene gives it from his first turn on). With it a third turn inside
   * a second starts where the second stood, which `sinceBefore` alone cannot tell; where an item carries none
   * the painter goes by `before`.
   */
  from: number | undefined;
  /**
   * The tick the safety his last hit began ends (the rules' `rider.safetyUntil` as that hit set it:
   * `safety_after_hit_s` or `lord_hit_grace_s`): the item's `endAt`, asked of the scene (kit/REQUESTS.md R63;
   * the scene's builder's SCENE 29 gives it wherever it gives `hitAt`). Absent where the scene gives none:
   * the outline then ends `safety_after_hit_s` after `hitAt` (HurtPlan).
   */
  end: number | undefined;
  /**
   * True while Reduce Motion is on: the outline holds one width, the aura one reach, and his throw is
   * `reduce_motion_rider_hit_jolt_L` (GAME-PLAN-settings.md l.96, l.97; addendum 012 rule 7). The scene's word for it (R63, SCENE 29) is the bit `reduceMotion` of the
   * item's `flags`.
   */
  steady: boolean;
}
export function momentOf(item: WorldItem): RiderMoment {
  // PICK, a stopgap (the lead's word of 9:41 AM MT, Dec 3, 2026; kit/REQUESTS.md R63): on a tree whose scene
  // gives no `endAt` the outline lasts `safety_after_hit_s` from `hitAt`. The bit `reduceMotion` is the sheets'
  // word's own name since main f7c9f80a (src/world/sheets/words.ts); on a tree whose scene does not set it no
  // item is steady: he pulses and is thrown under every setting.
  return {
    speed: item.speed, hitAt: item.hitAt, since: item.since, before: item.sinceBefore,
    from: item.turnFrom, end: item.endAt,
    steady: (item.flags & world.FLAG.reduceMotion) !== 0,
  };
}

/** There and back over a row of keys: 0, 1, 2, 1, 0, 1, ... */
export function pingPong(step: number, keys: number): number {
  if (keys < 2) return 0;
  const lap = (keys - 1) * 2;
  const at = ((Math.floor(step) % lap) + lap) % lap;
  return at < keys ? at : lap - at;
}

/** What is laid of the rig at a moment: the keys, the turn's width and the throw of a hit. */
export interface RiderPose {
  halted: boolean;
  state: string;
  mane: string;
  tail: string;
  /** The cape's key: one of the streaming three at a gallop, one of the hanging three at a halt. */
  cape: string;
  /** The turn of the tail and of the cape about their roots, for a rider looking right. */
  tailRot: number;
  capeRot: number;
  /**
   * The share of his riding speed he has lost on a key of the gallop, from 0 at the whole riding speed toward 1 as
   * he comes to a stand: by it the cape and the tail fall, and the wings of the Holy line's higher stage turn. 0
   * at the halt, whose keys are laid as they stand.
   */
  slack: number;
  /** From -1 to 1: the facing times the share of the squash flip. */
  width: number;
  /** The flinch at the helm in world L, not a translation of the mount. */
  dx: number;
  dy: number;
  /** The width of the pale line of the hurt's outline, in L; 0 where none is laid. */
  hurt: number;
  /** The gold of the safety after a rise as a share of its most, with Flashing on (`auraLight`); 0 where none is laid. */
  aura: number;
  /**
   * The death moment: the knight out of the saddle. `key` one of the fall's two, laid at `at` (L from the
   * rider's place, for a rider looking right) turned by `rot`. Null at every other time.
   */
  fall: { key: string; at: number[]; rot: number } | null;
  /**
   * The death moment: the turn of the horse's key about `pivot`, its hind hoof (L from the rider's place, for a
   * rider looking right), clockwise on the screen, so up at the front is under nothing. 0 and the rider's place
   * at every other time.
   */
  turn: number;
  pivot: readonly number[];
}

/**
 * The hurt's outline at a moment (kit/addenda/012-sizes-and-lengths.md, rule 7): laid from the tick of the hit
 * to the end of the safety that hit began, never thinner than `edge_dark_L`. PICK (game-plan/GAME-PLAN-systems.md
 * l.106, `a visible outline pulse`; the rule leaves its strength to the painter): one pulse a hit. It stands
 * widest on the tick of the hit and draws in to its least width as the safety runs out, fast at first and
 * slowly at the last, so its width tells how much of the safety is left; on the tick the safety ends it is
 * gone. It changes its width only and never its brightness, so it is no flash (GAME-PLAN-systems.md l.608).
 * PICK (rule 7: with Reduce Motion on it `holds one strength from its start to its end`; the manager's
 * BUILD-31 (c), Dec 3, 2026: one steady outline for the whole safety): `steady` holds one width from the hit
 * to the safety's end, the middle between the least and the widest, and ends in a cut. Nothing of it is timed
 * by `reduce_motion_rider_hit_tint_s`. To change that width: the line that returns it.
 */
export function hurtWidth(m: RiderMoment, now: number, h: HurtPlan): number {
  if (m.hitAt === undefined) return 0;
  const end = m.end !== undefined ? m.end : m.hitAt + h.safetyTicks;
  if (!(now >= m.hitAt && now < end)) return 0;
  if (m.steady) return (h.leastL + h.peakL) * HALF;
  const left = (end - now) / (end - m.hitAt);
  return h.leastL + (h.peakL - h.leastL) * left * left;
}

/**
 * How strong the light added to his body in the safety after a rise is on a tick, as a share of its most (the
 * gold laid as paint, the ring and the flecks do not breathe: they are laid at `auraOut`). It stands while the rider's item says `state`
 * 'risen' (the scene's word while the rules hold the safety of a rise: `until` = the rules'
 * `rider.reviveSafetyUntil`, `stateSince` = the tick of `revived`; src/contracts/world.ts) and is gone on the
 * tick `until`. RULED (work/manager/BUILD-43.md, 5, point 3: `0.5 breathing to 0.3 once a second, and out over
 * 0.15 s, a straight fall, the ring and the flecks with the light. With Flashing reduced or off nothing
 * breathes. Under Reduce motion ... nothing breathes; the ring and his light stand steady`): it breathes on a
 * cosine from its most (`look.auraHigh`) to `look.auraLow` and back once every `look.auraBreathS`, at its most
 * on the tick of the rise, and falls straight to nothing over the last `look.auraOutS` of the safety. `still`
 * (Flashing reduced or off, Reduce Motion), and wherever the scene gives no `stateSince`: one strength, the
 * middle of the breath (PICK: the ruling says steady and names no strength; to change it, the line that says
 * HALF below).
 */
export function auraLight(item: WorldItem, still: boolean, now: number, look: Look = RIG.look): number {
  if (item.state !== 'risen') return 0;
  if (item.until !== undefined && !(now < item.until)) return 0;
  const hz = stepHz();
  const low = look.auraHigh > 0 ? look.auraLow / look.auraHigh : 1;
  let share = (1 + low) * HALF;
  if (!still && item.stateSince !== undefined && look.auraBreathS > 0) {
    share = low + (1 - low) * (HALF + HALF * Math.cos(((now - item.stateSince) / (look.auraBreathS * hz)) * TURN));
  }
  return share * auraOut(item, now, look);
}

/**
 * The going out of the gold of the safety after a rise, as a share: whole until `look.auraOutS` before the safety's
 * end, then a straight fall to nothing on the tick `until`; nothing wherever the item does not say `risen`. The
 * ring and the flecks are laid at this share: they go out with the light and do not breathe with it (PICK: the
 * ring is paint on the floor and a fleck has its own life; a ring that dimmed with the breath was faint on the pale
 * floor half of every second).
 */
export function auraOut(item: WorldItem, now: number, look: Look = RIG.look): number {
  if (item.state !== 'risen') return 0;
  if (item.until === undefined) return 1;
  if (!(now < item.until)) return 0;
  return look.auraOutS > 0 ? Math.min(Math.max((item.until - now) / (look.auraOutS * stepHz()), 0), 1) : 1;
}

/**
 * A fleck of the safety after a rise: where it stands on the ground, in L from his place; how high above that it
 * is; the share of its life that is spent; `under`: laid under his layers, so that it is seen only where it stands
 * out over his contour; `thin`: its width as a share of a fleck's.
 */
export interface Fleck { x: number; y: number; lift: number; age: number; under: boolean; thin: number }

/**
 * The flecks of the safety after a rise on a tick (work/manager/BUILD-43.md, 5, part (c): `gold flecks or small
 * flames that rise from the ring's segments and from him to about a rider's height, things in motion`; LR328 (2),
 * game-plan/LEAD-RULINGS.md l.415). Told by the tick alone: no memory, no clock, no chance. Each of
 * `look.fleckCount` places lives `look.fleckLifeS` again and again from the tick of the rise (`since`), each at its
 * own share of that life, and none is laid that would have been born before the rise, so they come one after
 * another through the first life. `look.fleckOfRing` of them stand on the ring's line (`ringL` from his place),
 * inside a segment, and rise to between `look.fleckLeast` and the whole of `riseL`, quick at first. With no ring
 * (`ringL` not given) all of them rise from him.
 * THE FLECKS BORN OF HIM (the lead's ruling of Dec 4, 2026, 7:17 AM MT: `FEWER over him ... he reads as a rider on
 * fire, and the capes sun is hidden ... the flecks born of him rise from his upper contour (helm, shoulders, croup)
 * and from the ground at the hooves, thin over his body; the ring and the flecks round him stay as built`).
 * `look.fleckOfGround` of them are born on the ground line through his place, within `halfL` either side of it:
 * `look.fleckThin` of a fleck wide, and they rise no higher than `look.fleckHoofRise` of `riseL`, the height of the
 * horse's legs. The others are born at his `crown`, the marks of his upper contour, each as [L along from his
 * place, L above the ground], within `look.fleckSpreadL` either side of a mark; they rise by up to
 * `look.fleckCrownRise` of `riseL` over it and are `under`: the painter lays them under his layers, so that they
 * stand out over his contour and hide nothing of him. With no `crown` all of his own rise from the ground.
 * To have them as built to RIDER 22: `fleckOfGround` 1, `fleckThin` 1, `fleckHoofRise` 1.
 */
export function flecksAt(since: number, now: number, ringL: number | undefined, halfL: number, riseL: number, look: Look = RIG.look, crown: readonly (readonly number[])[] = []): Fleck[] {
  const out: Fleck[] = [];
  const life = look.fleckLifeS * stepHz();
  const n = look.fleckCount;
  if (!(life > 0) || !(n > 0)) return out;
  const ofRing = ringL === undefined ? 0 : Math.round(n * look.fleckOfRing);
  for (let i = 0; i < n; i++) {
    const u = (now - since) / life + frac((i + HALF) * STEP);
    const lap = Math.floor(u);
    // lap 0 began before the rise
    if (lap < 1) continue;
    const age = u - lap;
    // its own three shares, anew at every life it lives
    const m = i + lap * n + HALF;
    const h1 = frac(m * STEP), h2 = frac(m * STEP * STEP), h3 = frac(m * STEP * STEP * STEP);
    const top = riseL * (look.fleckLeast + (1 - look.fleckLeast) * h2);
    const risen = 1 - (1 - age) * (1 - age);
    if (i < ofRing && ringL !== undefined) {
      const a = (((i % look.ringSlots) + (h1 - HALF) * look.ringCover) / look.ringSlots) * TURN;
      out.push({ x: Math.cos(a) * ringL, y: Math.sin(a) * ringL, lift: top * risen, age, under: false, thin: 1 });
    } else if (crown.length === 0 || h3 < look.fleckOfGround) {
      out.push({ x: (h1 + h1 - 1) * halfL, y: 0, lift: top * look.fleckHoofRise * risen, age, under: false, thin: look.fleckThin });
    } else {
      // which mark, and how far beside it: both of the one share
      const of = h1 * crown.length, k = Math.min(Math.floor(of), crown.length - 1);
      const from = crown[k]![1]!;
      out.push({ x: crown[k]![0]! + (2 * (of - k) - 1) * look.fleckSpreadL, y: 0, lift: from + top * look.fleckCrownRise * risen, age, under: true, thin: 1 });
    }
  }
  return out;
}

/**
 * How far a key of the horse stands turned up from the first standing key, in radians, clockwise on the screen
 * for a rider looking right (so a rearing key's is under nothing): the turn of the line from its dock to its
 * withers, read off the rig's joins. Nothing for a key that is no key of the rear.
 */
export function bodyTurn(key: string): number {
  const of = RIG.states[key], stand = RIG.states[RIG.halt[0]!];
  if (!of || !stand || !RIG.rear.includes(key)) return 0;
  const line = (j: Join): number => Math.atan2(j.withers[1]! - j.dock[1]!, j.withers[0]! - j.dock[0]!);
  return line(of) - line(stand);
}

/** A point turned about another by `turn`, clockwise on the screen (y down). */
function turnedAbout(at: readonly number[], pivot: readonly number[], turn: number): number[] {
  if (turn === 0) return [at[0]!, at[1]!];
  const x = at[0]! - pivot[0]!, y = at[1]! - pivot[1]!, cos = Math.cos(turn), sin = Math.sin(turn);
  return [pivot[0]! + x * cos - y * sin, pivot[1]! + x * sin + y * cos];
}

/** What the fall lays at a moment: the horse's key and its turn about its hind hoof, the hair, and the knight's key. */
export interface Fall {
  /** The key of the horse, turned by `turn` about `pivot` (L from the rider's place, for a rider looking right). */
  state: string; turn: number; pivot: readonly number[];
  mane: string; tail: string; tailRot: number;
  /** The knight's key of the fall, where it is laid and how it is turned. */
  key: string; at: number[]; rot: number;
}

/**
 * The death moment (kit/addenda/012-sizes-and-lengths.md, rule 4: it lasts `death_moment_s` from the tick of
 * the lethal hit with no revive left, or from the press of Fall; game-plan/SOUND.md M013, M014: the horse
 * rears, the knight falls from the saddle). The item says that it is: `state` 'down' (the scene's word, agreed
 * Dec 3, 2026: only once the run has ended by a death). Its age is `sinceEnd`, the sink's ticks of the gate
 * since the run's end (the lead's ruling of Dec 3, 2026, R79): the world stands still in the moment
 * (work/manager/BUILD-31.md, item 3 (a)), so `sink.now` stands too and times nothing here.
 * HOW IT PLAYS (the lead's rulings of Dec 6, 2026, 9:32 and 9:34 AM MT, on the scene builder's film of the real
 * page: of the moment a third moved, the horse dropped in two one-picture jumps, and the white shape lay on a
 * horse already reared):
 *  - FOR THE WHITE'S LENGTH (`flashTicks`, the data's `flash_hit_pulse_s`) NO FALL IS TOLD: null. Horse and
 *    knight stay in the pose of the tick he was struck in (`poseAt` lays it), the white shape on it; the rear
 *    begins after it. The moment's length does not move: the fall has what is left of it.
 *  - THE HORSE is one turn of its body about its hind hooves, read off one curve over the share of the fall
 *    that is spent: up to the full rear fast off the ground and slow into the top (`rise`), standing reared
 *    and swaying a little (to `hang`), down slow at first and fast onto the ground (to `down`), then standing:
 *    the head dips on the second standing key (`dip`), mane and tail swing out (to `settle`). The key laid is
 *    the one whose own turn is nearest under the curve (`keys`), turned by what is missing about its own hind
 *    hoof (`hoof`): the in-betweens are the keys themselves, turned, and no picture of the rear jumps.
 *  - THE KNIGHT flies as he did: thrown from the saddle of the standing key along an arc to the ground behind
 *    the horse over `fly` of the fall, then lying there.
 * Where the sink gives no `sinceEnd`, and when the moment is spent: its last picture (PICK: a rear that never
 * comes down would read as a stuck picture, kit/FAULTS.md "motion that stutters or floats"). How it plays is
 * the painter's eye (rig-marks.json, `fall.play`), no number of the game.
 */
export function fallAt(item: WorldItem, sinceEnd: number | undefined, deathTicks: number, flashTicks = 0): Fall | null {
  if (item.state !== 'down') return null;
  if (sinceEnd !== undefined && sinceEnd < flashTicks) return null;
  const play = RIG.fallPlay;
  const span = deathTicks - flashTicks;
  const t = sinceEnd === undefined || !(span > 0) ? 1 : Math.min(Math.max((sinceEnd - flashTicks) / span, 0), 1);
  // the share of the full rear that stands at this share of the fall
  let up = 0;
  if (t < play.rise) { const x = 1 - t / play.rise; up = 1 - x * x; }
  else if (t < play.hang) { const x = (t - play.rise) / (play.hang - play.rise), wave = Math.sin(x * play.swayBeats * TURN * HALF); up = 1 - play.sway * wave * wave; }
  else if (t < play.down) { const x = (t - play.hang) / (play.down - play.hang); up = 1 - x * x; }
  let horse = play.keys[0]![1];
  for (const [from, key] of play.keys) if (up >= from) horse = key;
  const standing = horse === 'halt';
  const dipped = play.dip.some((d) => t >= d[0]! && t < d[1]!);
  const state = standing ? (dipped ? RIG.halt[RIG.halt.length - 1]! : RIG.halt[0]!) : horse;
  const turn = up > 0 ? up * bodyTurn(RIG.rear[RIG.rear.length - 1]!) - bodyTurn(state) : 0;
  // the hair: the mane flies and the tail swings until they hang still, the swing dying from the last dip on
  const mane = t < play.settle ? RIG.mane[pingPong((t / play.settle) * play.maneKeys, RIG.mane.length)]! : RIG.mane[0]!;
  const tail = t < play.settle ? RIG.tail[pingPong((t / play.settle) * play.tailKeys, RIG.tail.length)]! : RIG.tail[0]!;
  const last = play.dip.length ? play.dip[play.dip.length - 1]![0]! : play.down;
  const dying = t < last ? 1 : (play.settle - t) / (play.settle - last);
  const tailRot = RIG.haltTurn.tail + (t < play.settle ? Math.sin((t / play.settle) * play.tailBeats * TURN) * RIG.haltTurn.swing * play.tailSwing * dying : 0);
  const horseIs = { state, turn, pivot: play.hoof[state] ?? [0, 0], mane, tail, tailRot };
  const s = play.fly > 0 ? Math.min(t / play.fly, 1) : 1;
  if (s >= 1) return { ...horseIs, key: RIG.fall[RIG.fall.length - 1]!, at: [play.land[0]!, play.land[1]!], rot: 0 };
  const from = RIG.states[RIG.halt[0]!]!.seat;
  return {
    ...horseIs, key: RIG.fall[0]!,
    at: [from[0]! + (play.land[0]! - from[0]!) * s, from[1]! + (play.land[1]! - from[1]!) * s - play.arc * ARC_PEAK * s * (1 - s)],
    rot: play.turn[0]! + (play.turn[1]! - play.turn[0]!) * s,
  };
}

/**
 * The muzzle's point of the mount on one key of the horse (a name of rig.json's `gallop`, `halt` or `rear`), for
 * a rider looking right: [L toward the muzzle, L down the screen] from the rider's place on the ground. Null for
 * a name that is no key of the horse. For a rider looking left the first is times -1.
 */
export function muzzleOf(key: string): readonly number[] | null {
  return RIG.states[key]?.muzzle ?? null;
}

// Front edge of the nose or beak on each ride-* key, before atlas trimming.
// mount_pack.py: 192 px/L about (192,320). Gallop 1–6, halt 1–2, rear 1–2.
const muzzleKeys = [...RIG.gallop, ...RIG.halt, ...RIG.rear];
// MU9-2: front shoulder strap on each trimmed Drake cut, in muzzleKeys order.
// The Destrier's raised wing starts behind the Drake rider's boot.
const drakeShoulders: readonly (readonly [number, number])[] = [
  [100, 26], [96, 28], [98, 28], [96, 28], [95, 29], [94, 30],
  [90, 32], [90, 30], [83, 41], [67, 44],
];
// Midpoint between the outer antler tips on the trimmed White Hart cuts.
// The horse's halo socket crosses the brow behind the rider's sword.
const hartCrown: Record<string, number> = {
  'gallop-1': 86, 'gallop-2': 84, 'gallop-3': 116, 'gallop-4': 113,
  'gallop-5': 91, 'gallop-6': 82, 'halt-1': 81, 'halt-2': 90,
};
const mountNoses: Record<string, readonly (readonly [number, number])[]> = {
  mount_aurochs: [[296,219],[295,216],[300,235],[297,225],[300,210],[296,207],[290,192],[291,205],[239,117],[213,57]],
  mount_giant_boar: [[303,225],[304,219],[305,239],[305,228],[307,213],[307,210],[309,195],[305,213],[249,117],[229,44]],
  mount_gryphon: [[292,219],[290,216],[295,234],[292,222],[295,210],[291,205],[285,191],[285,201],[239,120],[214,57]],
  mount_ninth: [[293,216],[291,213],[296,233],[293,219],[296,207],[292,203],[286,185],[288,202],[234,111],[210,54]],
  mount_sabre_cat: [[293,222],[292,219],[296,237],[294,225],[297,211],[293,207],[288,192],[288,207],[238,117],[212,52]],
  mount_war_bear: [[300,222],[301,220],[301,237],[301,225],[304,211],[303,209],[294,189],[292,208],[242,123],[221,54]],
  mount_war_wolf: [[293,219],[291,221],[296,237],[293,225],[296,210],[293,207],[286,192],[287,210],[241,131],[217,63]],
  mount_wingless_drake: [[295,219],[293,219],[298,237],[296,225],[298,210],[295,207],[289,193],[289,210],[240,117],[216,54]],
};

function mountNoseOf(mount: string | undefined, state: string): readonly [number, number] | undefined {
  return mount ? mountNoses[mount]?.[muzzleKeys.indexOf(state)] : undefined;
}

/** The muzzle's point of the mount as it is drawn on a tick; see `muzzleAt`. */
export interface Muzzle {
  /** Where the front of the horse's nose is laid, in the world's L (y down the screen, over his place on the ground). */
  x: number;
  y: number;
  /** The side the muzzle looks to: 1 to the right, -1 to the left. */
  side: 1 | -1;
  /** The key of the horse that is laid. */
  key: string;
}

/**
 * Where the mount's muzzle is drawn on a tick (BUILD-56, point 4: the frost breath is the mount's and leaves the
 * muzzle; the lead's word of Dec 4, 2026, 11:18 AM MT). `item` is the rider's own item, `now` the sink's tick,
 * `sinceEnd` the sink's own in the death moment: the same three the rider's painter reads, and the point is on
 * the horse it lays with them. It reads the item and changes nothing, keeps no memory and reads no clock.
 *  - At a gallop and at a halt: the point of the key laid on that tick. It moves from key to key (the head drops
 *    as he stretches, nods at a halt), so a thing that leaves the muzzle asks on every tick.
 *  - ON THE TICK HIS FACING CHANGES he is laid mirrored, whole (the data's `facing_flip_s` is 0, BUILD-38), and
 *    the point stands on his other side at the same height on that one tick: a jump of twice its reach ahead.
 *    What has already left the muzzle is the asker's and stays where it is in the world; this answers only where
 *    the muzzle is now. (For a flip of any ticks the point follows the squashed width, as the horse does.)
 *  - A hit bends the knight only. The muzzle stays on the mount (G1).
 *  - IN THE DEATH MOMENT (`state` 'down'): for the white's length the point as on the tick he was struck in;
 *    then the point of the key the horse is laid on, turned with that key about its hind hoof: high over his
 *    place and little ahead of it while he rears, then the standing key's. The rules fire nothing then.
 *  - Null for the item of the safety's ring (`form` SAFETY_RING), which lays no horse.
 * The rules root the breath's sector at his place on the ground (src/sim/weapons/mutation.ts, `frost`). They
 * aimed it by his facing alone when this was written; since Brandon's word of Dec 5, 2026, 9:31 PM MT a forward
 * weapon takes the last direction ridden (the state's `rider.dir`, ADDENDUM 036), which may look up, down or
 * aslant. This point is the muzzle AS PAINTED, on the side he faces, and is no part of the hit; paint that is
 * aimed by a direction begins at `aimAt`.
 */
export function muzzleAt(item: WorldItem, now: number, sinceEnd?: number, p: RiderPlan = riderPlan()): Muzzle | null {
  if (item.form === SAFETY_RING) return null;
  const pose = poseAt(item, now, p, undefined, sinceEnd);
  const nose = mountNoseOf(item.mountId, pose.state);
  const own = nose ? [(nose[0] - 192) / 192, (nose[1] - 320) / 192] : muzzleOf(pose.state);
  if (!own) return null;
  const at = turnedAbout(own, pose.pivot, pose.turn);
  return { x: item.x + at[0]! * pose.width, y: item.y + at[1]!, side: pose.width < 0 ? -1 : 1, key: pose.state };
}

// Art coordinates, not a gameplay distance. assets-src/rider/rig-marks.json, measured as in
// build-rig.py: approved helm-to-foot / rump-to-muzzle, then the seat-to-helm share of the knight key.
// Keep the source sheets out of the runtime; seated-recoil.test.ts checks against the marks themselves.
const HELM_Y = (143 - 575) / (875 - 143) * ((400 - 62) / (632 - 205));
const flinchShare = (localY: number): number => Math.max(0, Math.min(1, localY / HELM_Y));
const LANCE_SHARE = flinchShare(RIG.lance[1]!);
const COLLAR_SHARE = flinchShare(RIG.collar[1]!);

// The seated cut, glove anchor and chain lean must agree even at zero sweep.
function gripWeapon(rider: WorldItem) {
  if (rider.lanceAngle !== undefined) return 'knight_lance';
  if (rider.swordSweep !== undefined) return 'greatsword';
  if (rider.bowShot) return 'longbow';
  return rider.flailOrbit !== undefined ? 'spiked_flail' : rider.starterId;
}

// Raise the handle on the far half of the orbit and follow through on the near
// half. The fore/aft weight shift mirrors with the seat, not with the orbit.
function flailLean(rider: WorldItem, width: number): number {
  const angle = rider.flailOrbit;
  if (angle === undefined || gripWeapon(rider) !== 'spiked_flail' || rider.state === 'down' ||
      (rider.flags & world.FLAG.reduceMotion) !== 0) return 0;
  return 0.24 * Math.sin(angle) + 0.09 * width * Math.cos(angle);
}

/** The first Storm arc shares the mane's current animation key and turn. */
export function stormCrest(rider: WorldItem, sink: WorldSink, frames: FrameBook) {
  const pose = poseAt(rider, sink.now ?? 0, undefined, undefined, sink.sinceEnd, sink.flashing);
  if (pose.fall) return;
  const part = rider.mountId && rider.mountId !== 'mount_destrier' ? 'ride-' + rider.mountId : null;
  const frame = part && (frames(part + '/' + pose.state) ?? mountedSource(part + '/' + pose.state));
  const poll = RIG.states[pose.state]?.poll;
  const offset = part && frame ? beastCrestOffset(part, pose.state, frame)
    : poll && { x: poll[0]!, y: poll[1]! };
  if (offset) return { x: rider.x + pose.width * offset.x, y: rider.y + offset.y };
}

/** Same hand for the ink above the mount and the thrust light beneath it. */
export function lanceGrip(rider: WorldItem, sink: Pick<WorldSink, 'now' | 'sinceEnd' | 'flashing'>, frame: NonNullable<ReturnType<FrameBook>>,
  pose = poseAt(rider, sink.now ?? 0, undefined, undefined, sink.sinceEnd, sink.flashing)) {
  const join = RIG.states[pose.state];
  if (!join || pose.fall || rider.lanceAngle === undefined) return;
  const w = pose.width, lean = join.lean * (w < 0 ? -1 : 1);
  const u = (fist.x / 173 - frame.ax) * frame.wL * w;
  const v = (fist.y / 126 - frame.ay) * frame.hL;
  const share = Math.abs(w) === 1 ? LANCE_SHARE : flinchShare(v);
  return {
    x: rider.x + join.seat[0]! * w + u * Math.cos(lean) - v * Math.sin(lean) + pose.dx * share,
    y: rider.y + join.seat[1]! - join.rise + u * Math.sin(lean) + v * Math.cos(lean) + pose.dy * share,
    angle: rider.lanceAngle,
  };
}

function seatedMotion(rider: WorldItem, pose: RiderPose, seated: string, base: number) {
  const w = pose.width, side = w < 0 ? -1 : 1;
  const moving = !(rider.flags & world.FLAG.reduceMotion) && rider.state !== 'down' && !pose.fall;
  const bow = moving && seated === 'knight-longbow' && Math.abs(w) === 1 ? rider.bowShot : undefined;
  // A drawn bow aims independently, and a committed cut keeps its side even
  // if the mount turns. Use that same gauntlet when a hatchet leaves it.
  const sword = seated === 'knight-greatsword' && !pose.fall && Math.abs(w) === 1 ? rider.swordFacing : undefined;
  const flail = moving && seated === 'knight-spiked_flail' && Math.abs(w) === 1 ? rider.flailFacing : undefined;
  const hand = bow ? (Math.cos(bow.angle) < 0 ? -1 : 1) : sword ?? flail ?? side;
  const swing = moving && seated === 'knight-greatsword' ? rider.swordSweep ?? 0 : 0;
  const swordLean = hand * swing * 0.28;
  const lean = base + flailLean(rider, flail ?? w) + swordLean + (bow ? Math.sin(bow.angle) * 0.32 : 0);
  // Project from the raised grip to chest height and remove the key's uphill rake.
  const aim = moving && sword !== undefined ? rider.swordAim : undefined;
  // The trail already supplies the sweep. Don't turn the steel a second time with the shoulder.
  const turn = aim && (Math.atan2(Math.sin(aim.angle) + .5, Math.cos(aim.angle)) + .21) * aim.reach - swordLean;
  const reach = .09 * (aim?.reach ?? 0);
  return { bow, hand, upper: bow || sword !== undefined || flail !== undefined ? hand : w, brace: -hand * (bow?.pull ?? 0) * 0.04, lean, turn, reach };
}

/** Centre of the forward gauntlet on the seated carry paintings, relative to
 * the rider's ground point. The hatchets are secondary; never replace the starter. */
export function hatchetGrip(rider: WorldItem, now: number) {
  const pose = poseAt(rider, now);
  const join = RIG.states[pose.state];
  if (!join || pose.fall) return;
  const w = pose.width;
  const { bow, hand, upper, brace, lean, reach } = seatedMotion(rider, pose, `knight-${gripWeapon(rider)}`, join.lean);
  const c = Math.cos(lean), s = Math.sin(lean) * hand;
  // (57, 60) on the 126-high carry, (58, 76) on the taller bow crop.
  const u = (0.15 + reach - (bow?.pull ?? 0) * 0.095) * upper, v = -0.15;
  return {
    x: join.seat[0]! * w + u * c - v * s + (pose.dx + brace) * LANCE_SHARE,
    y: join.seat[1]! - join.rise + u * s + v * c + pose.dy * LANCE_SHARE,
  };
}

/** The carry artwork's chain ring, (127,95) before the (16,40) trim.
 * Use the same seated turn, lean and recoil chart as the knight, not the horse's centre. */
export function flailHand(rider: WorldItem, sink: WorldSink, frame: NonNullable<ReturnType<FrameBook>>) {
  const pose = poseAt(rider, sink.now ?? 0, undefined, undefined, sink.sinceEnd, sink.flashing);
  const join = RIG.states[pose.state];
  if (!join || pose.fall) return;
  if (gripWeapon(rider) !== 'spiked_flail') {
    if (rider.flailOrbit === undefined) return;
    const glove = hatchetGrip(rider, sink.now ?? 0);
    return glove && { x: rider.x + glove.x, y: rider.y + glove.y };
  }
  const w = pose.width;
  const { lean, upper } = seatedMotion(rider, pose, 'knight-spiked_flail', join.lean);
  const c = Math.cos(lean), s = Math.sin(lean) * (upper < 0 ? -1 : 1);
  const u = (111 / 114 - frame.ax) * frame.wL * upper;
  const v = (55 / 126 - frame.ay) * frame.hL;
  // A full-width seated weapon recoils as one piece. A narrow turn bends by row.
  const share = Math.abs(w) === 1 ? LANCE_SHARE : flinchShare(v);
  return {
    x: rider.x + join.seat[0]! * w + u * c - v * s + pose.dx * share,
    y: rider.y + join.seat[1]! - join.rise + u * s + v * c + pose.dy * share,
  };
}

/**
 * The lance's point of the knight on one key of the horse he rides (a name of rig.json's `gallop` or `halt`), for
 * a rider looking right: [L ahead of the rider's place on the ground, L down the screen from it]. It is the
 * rig's one `lance` (the foremost paint of the knight's own key, from his seat) as he carries it on that key:
 * lifted by the key's `rise` and leaned by its `lean` about his seat, as the painter lays him. Null for the
 * rearing keys (he is out of the saddle then) and for a name that is no key of the horse. For a rider looking
 * left the first is times -1.
 */
export function lanceOf(key: string): readonly number[] | null {
  const join = RIG.states[key];
  if (!join || !(RIG.gallop.includes(key) || RIG.halt.includes(key))) return null;
  const cos = Math.cos(join.lean), sin = Math.sin(join.lean);
  return [join.seat[0]! + RIG.lance[0]! * cos - RIG.lance[1]! * sin, join.seat[1]! - join.rise + RIG.lance[0]! * sin + RIG.lance[1]! * cos];
}

/** The lance's point of the knight as it is drawn on a tick; see `lanceAt`. */
export interface Lance {
  /** Where the foremost paint of his lance is laid, in the world's L (y down the screen, over his place on the ground). */
  x: number;
  y: number;
  /** The side the lance looks to: 1 to the right, -1 to the left. */
  side: 1 | -1;
  /** The key of the horse he rides on that tick. */
  key: string;
}

/**
 * Where the point of the knight's lance is drawn on a tick (work/OWED.md O1175, asked by the effects' painter:
 * `no part of the tree says where the lance's point is in each facing`; the lead's order of Dec 4, 2026, 8:40 PM
 * MT). `item` is the rider's own item, `now` the sink's tick, `sinceEnd` the sink's own in the death moment: the
 * same three the rider's painter reads, and the point is on the knight it lays with them. It reads the item and
 * changes nothing, keeps no memory and reads no clock.
 *  - HE HAS TWO FACINGS, to the right and to the left, and one key with his lance, mirrored for the left: the
 *    lance looks level ahead of him on the side he faces and is never turned up or down the screen.
 *  - At a gallop and at a halt: the point as he carries it on the key of the horse laid on that tick. It moves
 *    from key to key with his lift and his lean, so a thing that begins at the point asks on every tick.
 *  - ON THE TICK HIS FACING CHANGES he is laid mirrored, whole (the data's `facing_flip_s` is 0, BUILD-38), and
 *    the point stands on his other side at the same height on that one tick: a jump of twice its reach ahead.
 *    (For a flip of any ticks the point follows the squashed width, as his key does.)
 *  - The full-width seated hit moves the lance as a unit. Its point keeps its unturned height share.
 *  - IN THE DEATH MOMENT (`state` 'down'): for the white's length the point as on the tick he was struck in
 *    (he sits as he sat); then null: he is out of the saddle, his key with the lance is not laid (the lance
 *    falls with him in the fall's own keys). The rules fire nothing then.
 *  - Null for the item of the safety's ring (`form` SAFETY_RING), which lays no knight.
 * The rules root the lance's lane at his place on the ground (src/sim/weapons/knight_lance.ts). They aimed it
 * by his facing alone when this was written; since Brandon's word of Dec 5, 2026, 9:31 PM MT a forward weapon
 * takes the last direction ridden (the state's `rider.dir`, ADDENDUM 036), which may look up, down or aslant.
 * This point is where the PAINTED lance ends, level on the side he faces (he keeps his two sides and his level
 * lance: the lead's ruling of Dec 5, 2026, 10:08 PM MT), and is no part of the hit; paint that is aimed by a
 * direction begins at `aimAt`.
 */
export function lanceAt(item: WorldItem, now: number, sinceEnd?: number, p: RiderPlan = riderPlan()): Lance | null {
  if (item.form === SAFETY_RING) return null;
  const pose = poseAt(item, now, p, undefined, sinceEnd);
  const tip = levelLance(item, pose);
  if (!tip) return null;
  tip.x += pose.dx * LANCE_SHARE;
  tip.y += pose.dy * LANCE_SHARE;
  return tip;
}

/** Lean and mirror only. The flinch is added after aiming, in world axes. */
function levelLance(item: WorldItem, pose: RiderPose): Lance | null {
  const join = RIG.states[pose.state];
  if (pose.fall !== null || !join || lanceOf(pose.state) === null) return null;
  // as the painter lays his key: on his seat, as wide as the turn's share (mirrored for the left), then turned by the lean on his side
  const w = pose.width, side = w < 0 ? -1 : 1;
  const cos = Math.cos(join.lean), sin = Math.sin(join.lean) * side;
  const ahead = RIG.lance[0]! * w, down = RIG.lance[1]!;
  return {
    x: item.x + join.seat[0]! * w + ahead * cos - down * sin,
    y: item.y + join.seat[1]! - join.rise + ahead * sin + down * cos,
    side, key: pose.state,
  };
}

/** The painted point a forward weapon's paint leaves from: the point of the knight's lance or the mount's muzzle. */
export type AimFrom = 'lance' | 'muzzle';

/** Where a forward weapon's paint begins when it is aimed by a direction; see `aimAt`. */
export interface AimStart {
  /** The place, in the world's L (y down the screen). */
  x: number;
  y: number;
  /** The painted point it is turned from. */
  from: AimFrom;
  /** The key of the horse laid on that tick. */
  key: string;
}

/**
 * Where the paint of a forward weapon (a streak of the lance, the mount's breath) begins when it is AIMED BY A
 * DIRECTION and not by the side he faces (the lead's order of Dec 5, 2026, 10:08 PM MT, on Brandon's word of 9:31
 * PM: the forward weapons take the last direction ridden, the state's `rider.dir`, ADDENDUM 036; `so that it does
 * not start at his side while it flies up or down`). He keeps his two sides and his level lance, so the painted
 * point (`lanceAt`, `muzzleAt`) stands at his side whatever the direction; this turns that point about his
 * middle to the direction asked:
 *  - HIS MIDDLE is his place on the ground at the height of the unflinched point;
 *    THE REACH is how far the painted point stands ahead of it. The answer is the middle and the reach along
 *    `dir`. Only then add the lance tip's flinch in world axes. The muzzle never flinches.
 *  - `dir` is a direction on the state's ground (x to the right, y down the screen), as `rider.dir` gives it. Its
 *    length is not asked to be one: it is brought to one here. A `dir` of no length answers the painted point.
 *  - AIMED LEVEL TO THE SIDE HE FACES it is the painted point itself, so a level strike begins where it always
 *    began. Aimed straight up or down it stands over or under his middle, at no side of him. Aimed to the side
 *    he does not face (a standstill after a turn keeps the last direction) it stands as far on that side.
 *  - Null where the painted point is null: the item of the safety's ring; for the lance, the death moment.
 * It reads the item and changes nothing, keeps no memory and reads no clock. It is the picture's alone: the rules
 * root a forward weapon at his place on the ground, and nothing here is part of a hit.
 */
export function aimAt(item: WorldItem, now: number, dir: { readonly x: number; readonly y: number }, from: AimFrom, sinceEnd?: number, p: RiderPlan = riderPlan()): AimStart | null {
  if (item.form === SAFETY_RING) return null;
  const pose = from === 'lance' ? poseAt(item, now, p, undefined, sinceEnd) : null;
  const painted = pose ? levelLance(item, pose) : muzzleAt(item, now, sinceEnd, p);
  if (!painted) return null;
  const mid = item.x;
  const reach = Math.abs(painted.x - mid);
  const long = Math.hypot(dir.x, dir.y);
  const ux = long > 0 ? dir.x / long : painted.x < mid ? -1 : 1, uy = long > 0 ? dir.y / long : 0;
  return {
    x: mid + ux * reach + (pose ? pose.dx * LANCE_SHARE : 0),
    y: painted.y + uy * reach + (pose ? pose.dy * LANCE_SHARE : 0),
    from, key: painted.key,
  };
}

// LR69: a live flinch goes out and back in the authored duration. Integrate a trapezoid
// of speed on each half: accelerate and brake over a tenth each, cruise between. Divide
// by its area so the peak is exactly one. Zero velocity at contact, reversal and return.
function liveFlinch(t: number): number {
  const u = 2 * Math.min(t, 1 - t);
  const ramp = 1 / 10;
  const area = 1 - ramp;
  if (u < ramp) return u * u / (2 * ramp * area);
  if (u > 1 - ramp) return 1 - (1 - u) ** 2 / (2 * ramp * area);
  return (u - ramp / 2) / area;
}

export function poseAt(item: WorldItem, now: number, p: RiderPlan = riderPlan(), m: RiderMoment = momentOf(item), sinceEnd?: number, flashing?: string): RiderPose {
  const fall = fallAt(item, sinceEnd, p.deathTicks, p.flashTicks);
  // THE WHITE'S LENGTH OF THE DEATH MOMENT (the lead's ruling of Dec 6, 2026, 9:34 AM MT: `horse and knight stay in
  // the pose of the tick he was struck in for the white's length, the rear begins after it`): the item says the
  // moment and no fall is told yet. The world's tick stands, so the keys read by `now` below are those of the
  // tick he was struck in, the throw of that hit with them; he is not laid as the standing figure at no health.
  const struck = item.state === 'down' && fall === null;
  const down = !struck && (item.flags & world.FLAG.down) !== 0;
  const halted = down || fall !== null || m.speed === 0;
  const seconds = now / stepHz();
  // A reversal can spend one tick at zero between two samples of the
  // same planted key. Don't flash an upright seat and a hanging cape
  // between them. Never hold a suspended hoof or delay a sustained halt.
  let plant = false;
  if (halted && !down && !fall && !struck && !m.steady && item.gaitFrom !== undefined &&
      now >= item.gaitFrom && now < item.gaitFrom + 1) {
    const at = item.gaitFrom, rate = p.gallopRate / stepHz();
    const step = Math.floor((at - 1) * rate);
    plant = step >= 0 && step === Math.floor((at + 1) * rate) &&
      RIG.states[RIG.gallop[step % RIG.gallop.length]!]!.touch;
  }
  let state: string, mane: string, tail: string, cape: string, tailRot = 0, capeRot = 0, slack = 0;
  if (halted && !plant) {
    const still = down || fall !== null;
    const step = still ? 0 : seconds * p.haltRate;
    state = fall ? fall.state : RIG.halt[Math.floor(step) % RIG.halt.length]!;
    mane = fall ? fall.mane : RIG.mane[0]!;
    tail = fall ? fall.tail : RIG.tail[pingPong(step, RIG.tail.length)]!;
    cape = RIG.capeHang[pingPong(step + 1, RIG.capeHang.length)]!;
    // the tail is turned down and the cape is the painted hanging one; both swing a little by the tick, so a
    // halt is never a still picture
    const swing = still ? 0 : Math.sin(seconds * p.haltRate / RIG.halt.length * TURN) * RIG.haltTurn.swing;
    tailRot = fall ? fall.tailRot : RIG.haltTurn.tail + swing;
    capeRot = -swing;
  } else {
    const step = seconds * p.gallopRate;
    state = RIG.gallop[Math.floor(step) % RIG.gallop.length]!;
    mane = RIG.mane[pingPong(step, RIG.mane.length)]!;
    tail = RIG.tail[pingPong(step + 1, RIG.tail.length)]!;
    cape = RIG.cape[pingPong(step / 2, RIG.cape.length)]!;
    // between gallop and halt the cape and the tail fall with the speed the rules give him (they bring him to a
    // stand over `rider_stop_s` and up over `rider_accel_s`): at the whole riding speed they stream level, at
    // none they lie as the hanging ones do. Read off the item alone: the painter keeps nothing.
    if (m.speed !== undefined && p.rideSpeed > 0 && m.speed < p.rideSpeed) {
      slack = 1 - m.speed / p.rideSpeed;
      capeRot = RIG.haltTurn.cape * slack;
      tailRot = RIG.haltTurn.tail * slack;
    }
  }
  // BUILD-38 (the manager on Brandon's words, Dec 3, 2026): `A turn narrows the rider by nothing. On the tick his
  // facing changes he is laid mirrored, whole`. That is the data's `facing_flip_s` at 0: the flip then has no
  // ticks and the lines below are not run; they stay for a value above 0 (the lead's pick: nothing deleted).
  // the squash flip: the width runs from the old facing through nothing to the new one over `facing_flip_s`.
  // It steps by the whole tick of the rules and is read at the middle of that tick, so the steps stand evenly
  // either side of nothing and no picture lays a rider of no width: the least is one part in `flipTicks` of his
  // width. The scene draws between ticks too (the draw's alpha: `sink.now` is then no whole number), and a
  // width that ran on between the ticks passed through nothing there (MEASURED by Q1, seed 20261202, tick 151
  // and a half: every layer but the shadow at width 0); so the flip does not run between ticks.
  // A turn begun while the turn before it was not done starts where that one stood, and runs back at the same
  // pace: no jump of width on the tick of the second turn.
  let width: number = item.facing;
  if (m.since !== undefined && p.flipTicks > 0) {
    let from = -item.facing;
    let begun = m.since;
    if (m.from !== undefined) {
      // the scene's own count of where he stands: one plain flip from that tick, however many turns lie in it
      begun = m.from;
    } else if (m.before !== undefined) {
      const done = (m.since - m.before) / p.flipTicks;
      if (done >= 0 && done < 1) from = item.facing * (1 - 2 * done);
    }
    const t = (Math.floor(now) - begun + MID_TICK) / p.flipTicks;
    const w = from + item.facing * 2 * t;
    if (Math.floor(now) >= m.since && w * item.facing < 1) width = w;
  }
  // the hit: thrown `rider_hit_recoil_L` away from who dealt it, back in place over `rider_hit_recoil_s`.
  // PICK (GAME-PLAN-settings.md l.97; the lead's word of 12:37 PM MT, Dec 3, 2026): with Reduce Motion on the
  // throw is the plan's own for it, `reduce_motion_rider_hit_jolt_L`, in the recoil's place over the same
  // ticks, and nothing is timed by `reduce_motion_rider_hit_tint_s`. To undo: `far`'s first line.
  let dx = 0, dy = 0;
  const aura = down || struck || fall ? 0 : auraLight(item, m.steady, now);
  // The struck pose holds through the lethal flash. The fall has its own keys, and a rise
  // must not replay the last hit simply because the world's tick stood under the prompt.
  if (!fall && !down && !aura && m.hitAt !== undefined && p.recoilTicks > 0 && now < m.hitAt + p.recoilTicks) {
    const t = (now - m.hitAt) / p.recoilTicks;
    if (t >= 0 && t < 1) {
      // The death moment holds the original struck key at the stopped world tick.
      // Keep its throw and the steady option independent of the live stroke.
      const far = (m.steady ? p.steadyJoltL : p.recoilL) * (struck || m.steady ? 1 - t : liveFlinch(t));
      dx = Math.cos(item.angle) * far;
      dy = Math.sin(item.angle) * far;
    }
  }
  // a rider at no health has no safety to show
  // PICK (rule 7 of kit/addenda/012-sizes-and-lengths.md, l.42: the outline is of `the safety which that hit
  // starts`; the hit that felled him starts none, and through the safety of a rise no hit lands,
  // game-plan/GAME-PLAN-exact-rules.md l.95, G2): while the aura stands it is the safety's picture, and no
  // outline of a hit is laid over it (seen on a rise by the rules: a white line of a hit round a rising
  // knight for the hit's safety). To undo: `|| aura > 0`.
  // THE OUTLINE ON THE STRUCK POSE UNDER FLASHING OFF (the lead's ruling of Dec 6, 2026, 6:36 PM MT, on row O1801:
  // `by GAME-PLAN-settings.md l.36 (off removes all flashes and uses steady outlines) and l.96: under Flashing off
  // the outline of the hurt is laid on the struck pose for the length of the white`; it goes before the PICK above
  // for those pictures and that word alone). `flashing` is the word of the one who shows the picture (the sink's
  // `flashing`, or a proof page's own): under 'off' no white shape says the hit that felled him, so the outline of
  // that hit does, at the width of the tick the world stands on. Once a fall is told it is gone, under every word.
  // PICK (the ruling says `for the length of the white`; the scene sets the bit of the white while a hit is younger
  // than `flash_hit_pulse_s`, src/scenes/level/model.ts, riderFlashUntil): the outline lies where the white would
  // lie under on, so a fall by no hit, or by the press of Fall later than that after his last hit, shows none under
  // any word. To undo: drop `&& now - m.hitAt < p.flashTicks`.
  const lone = struck && flashing === 'off' && m.hitAt !== undefined && now - m.hitAt < p.flashTicks;
  const hurt = down || (struck && !lone) || fall || aura > 0 ? 0 : hurtWidth(m, now, p.hurt);
  return { halted, state, mane, tail, cape, tailRot, capeRot, slack, width, dx, dy, hurt, aura, fall: fall ? { key: fall.key, at: fall.at, rot: fall.rot } : null, turn: fall ? fall.turn : 0, pivot: fall ? fall.pivot : [0, 0] };
}

/**
 * The cape's two looks, kept side by side by name until Brandon has seen them as a pair against KN1-1 (the
 * lead's ruling of 5:07 AM MT, Dec 3, 2026). `edged`: the cape wears the rig's outline where it is the rig's
 * outer shape, and the rig passes the plan's number (BALANCE-feel.md l.217; proof/contrast.json). `bare`: the
 * cape with its own painted dark line only, as KN1-1's, which fails that number where the cape is the contour.
 * Both are laid from the same keys; nothing is painted anew for either.
 */
export type CapeLook = 'edged' | 'bare';
/** THE ONE LINE: the cape the game lays. Write 'bare' here to turn on the cape without the edge. */
export const CAPE: CapeLook = 'edged';

/**
 * How the hurt's outline meets the hit's white shape while the item carries `flash` (RIDER 11). `pale`: the
 * white shape whole, and the outline's pale line lies against it: at the size of the game the two read as one
 * fatter white shape for the flash's ticks (kit/FAULTS.md, one thing reads as another). `edge`: each layer's
 * own dark edge (its `edge-` key, the rig's one outline) is laid over its white shape, so the white shape keeps
 * his contour and the pair of lines lies as on every other tick.
 * A third way was tried and is not taken (the lead, 12:37 PM MT, Dec 3, 2026): the pair turned for the flash's
 * ticks, dark inside and pale outside. The three beside each other: assets-src/rider/proof, `Hurt outline in
 * the flash three ways`.
 * RULED (the lead, 12:37 PM MT, Dec 3, 2026): `pale` stands. The manager's BUILD-31 (d): the flash may cover
 * the outline for its ticks so long as the outline is there when the flash ends; the fatter flash is the
 * painter's to cure or leave, judged in motion at play speed. `edge` stays one line away.
 */
export type FlashLine = 'pale' | 'edge';
/** THE ONE LINE: write 'edge' here to keep the rig's dark edge over the hit's white shape. */
export const FLASH_LINE: FlashLine = 'pale';

/**
 * What the hit's white shape is laid at, as a share of it: the setting `flashing` in the scene's words
 * (GAME-PLAN-settings.md l.36; the manager's BUILD-31 (b), Dec 3, 2026; agreed with the scene's builder).
 * on: the item carries `flash` for `flash_hit_pulse_s` at full strength (the seated painter keeps ink under it). reduced: it carries
 * `hitTint` for the same ticks and never `flash`: the pulse is capped, the white shape laid at the share
 * `look.flashCap` of rig.json, so his own colours stand under it and he is never a flat white figure. off:
 * neither bit, and nothing is laid over him: the outline of rule 7 and the recoil tell the hit.
 * PICK (l.36, `reduced caps luminance pulses`, names no cap): the cap is the one key `look.flashCap` of
 * assets-src/rider/rig-marks.json (build-rig.py writes it into rig.json), Brandon's lever.
 * `hitTint` is the sheets' word's own name since main f7c9f80a (src/world/sheets/words.ts); on a tree whose
 * scene does not set it no item is capped.
 */
export function flashShare(flags: number, cap: number = world.FLAG.hitTint): number {
  if ((flags & world.FLAG.flash) !== 0) return 1;
  return (flags & cap) !== 0 ? RIG.look.flashCap : 0;
}

/**
 * A proof page's hand (dev/level.ts); the game gives none. `alter`: the item as the scene will give it (a rise,
 * a fall), before it is painted. `flashing`: the setting, on a tree whose scene sets `flash` under every value:
 * `reduced` lays the capped shape wherever the item carries `flash`, `off` lays none. `sinceEnd`: the ticks
 * since the run's end, where the page's sink carries none.
 */
export interface Proof {
  alter?: (item: WorldItem, now: number) => WorldItem;
  flashing?: 'reduced' | 'off';
  sinceEnd?: (now: number) => number | undefined;
  /**
   * A length of the squash flip that is not the data's, in ticks: the flip's own tests and a proof of the turn as
   * it was. The game gives none: since BUILD-38 the data's `facing_flip_s` is to be 0 and he is mirrored whole.
   */
  flipTicks?: number;
  /** The look's levers changed for a sheet (rig.json, `look`): a proof page tries a strength without the rig being built anew. */
  look?: Partial<Look>;
  /**
   * The ring of the safety after a rise laid in his OWN item, under his shadow: a proof page's stand-in for the
   * scene's item of the form `safetyRing` until the scene lists it (R85). In the game the ring is that item's
   * alone: in his own item it would lie over every body, the rider's layer being above theirs.
   */
  ring?: boolean;
  /** A plan that is not the data's: the tests' own, and a proof page's with a width of the aura of its own. */
  plan?: RiderPlan;
  /**
   * Another beat of the raised wings tried by a proof page in the place of the rig's `sweep` and `sweepStop`: an
   * offer set beside the beat as built on a film, without the rig being built anew. The game gives none.
   */
  sweep?: Pick<Raised, 'sweep' | 'sweepStop'>;
  /**
   * An offer of the flash at a hit tried by a proof page in the place of today's (FlashOffer): set beside today's
   * on a sheet, nothing of it cut in. The game gives none, and without one every lay is as it was.
   */
  flash?: FlashOffer;
  /**
   * An offer for the laid wing that reads as a pale skirt, tried by a proof page (WingOver): set beside today's on a
   * sheet, nothing of it cut in. The game gives none, and without one every lay is as it was.
   */
  wingOver?: WingOver;
}

/**
 * AN OFFER FOR THE LAID WING THAT READS AS A PALE SKIRT, A PROOF PAGE'S ALONE (the lead's order of Dec 10, 2026,
 * 11:56 PM MT: `then one offer for the laid wing that reads as a pale skirt`). The fault, mine, on the sheet of the
 * halt, the gallop and the halt: when he comes to a stand the cape falls at once and the wings of the stage after
 * swing up over the rig's length; until they are up the near wing lies UNDER the fallen cape and only its pale
 * feather tips show under the cape's hem (kit/FAULTS.md, one thing reads as another). The offer: on a key of the
 * halt, while the wings are not yet raised, the near wing is laid ONCE MORE OVER THE CAPE and under the knight, where
 * it lies, at the share it is not yet raised to the power `ease`: whole as it lies along the flank, thinner with
 * every tick of the swing, none when it stands raised behind the cape as the look has it. `ease` is the pick of
 * assets-src/mount-destrier/wing-over.json. Nothing of the gallop, of the death moment or of a hit's shape changes.
 */
export interface WingOver {
  ease: number;
}

/**
 * AN OFFER OF THE FLASH AT A HIT, A PROOF PAGE'S ALONE (the lead's order of Dec 10, 2026, 11:56 PM MT: `two offers
 * on a sheet, nothing cut in, that cure your own four faults of the flash at a hit (the flat form, the pop back, the
 * cool outline round the warm form, reduced reading as a mist), inside the steps of the plan and the colour of the
 * data, beside today`). The picks are assets-src/rider/flash-offers.json; the painter types none of them.
 * Every list holds one share for each step of the plan's flash (`flashTicks`, the data's `flash_hit_pulse_s`), the
 * hit's own step first; a step past the plan's is laid nothing. The one colour is the plan's `flashRgb`.
 * `body`: the share the layer's shape is laid at, as paint. `light`: the share each layer's own lit side (its
 * `rim-` frame, the light with a side of the gold after a rise) is ADDED at, as light. `edge`: each layer's own dark
 * edge is laid once more over its shape (FlashLine `edge`), so the contour of every layer stands inside the shape.
 * `own`: each layer's shape and light are laid straight over that layer and under the next, so that no place of him
 * is laid over twice and no layer's shape shows through the layer above it (today all the shapes follow all the
 * layers: nothing to see at a whole share, a seam at a part of one). `pale`: the pale line of the hurt's outline
 * while the flash is laid, `plan` in the plan's own colour, `flash` in the flash's (the dark line outside it never
 * moves, and on the step after the flash the pale line is the plan's again). `reduced`: the two lists under
 * Flashing reduced, each a share OF `look.flashCap`, so no offer lays more than the cap there. Off lays none.
 */
export interface FlashOffer {
  body: readonly number[];
  light: readonly number[];
  edge: boolean;
  own: boolean;
  pale: 'plan' | 'flash';
  reduced: { body: readonly number[]; light: readonly number[] };
}

/** A colour moved a share of the way from white to `to`, channel by channel: the gold of the ring and of a fleck, whose pieces are painted pale. */
export function dyeToward(to: number, share: number): number {
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const c = (to >> shift) & BYTE;
    out |= Math.round(BYTE + (c - BYTE) * share) << shift;
  }
  return out;
}

/**
 * The painter. `frames` answers a frame's size and anchor (the sheets' `frameInfo`); `cape` is one of the two
 * looks; `hurt` false lays no outline of the hurt (the proof's still of the flash as it was, dev/level.ts);
 * `line` is one of the two ways the outline meets the white shape (FlashLine); `proof` is a proof page's.
 */
export function riderPainter(frames: FrameBook, cape: CapeLook = CAPE, hurt = true, line: FlashLine = FLASH_LINE, proof: Proof = {}): WorldPainter {
  let own: RiderPlan | undefined;
  return (given: WorldItem, sink: WorldSink): void => {
    const look: Look = proof.look ? { ...RIG.look, ...proof.look } : RIG.look;
    const base = proof.plan ?? riderPlan();
    const p = proof.flipTicks === undefined ? base : (own ??= { ...base, flipTicks: proof.flipTicks });
    const item = proof.alter ? proof.alter(given, sink.now ?? 0) : given;
    // THE GOLD AFTER A RISE (work/manager/BUILD-43.md, 5). With Flashing reduced or off, and under Reduce Motion,
    // nothing of it breathes: the player's word comes with the sink (src/contracts/world.ts, `flashing`; absent:
    // the setting's own start, on), a proof page's own word goes before it.
    const word = proof.flashing ?? sink.flashing;
    const calm = (item.flags & world.FLAG.reduceMotion) !== 0;
    const fallen = (item.flags & world.FLAG.down) !== 0 || item.state === 'down';
    const light = fallen ? 0 : auraLight(item, calm || word === 'reduced' || word === 'off', sink.now ?? 0, look);
    const left = fallen ? 0 : auraOut(item, sink.now ?? 0, look);
    // Part (b), THE RING: `a broken gold ring 3 L across on the ground round the mount's ground point, in separated
    // segments, moving with him, nothing filled, no glow on the floor` (LR290 (1), LR328 (1), (3),
    // game-plan/LEAD-RULINGS.md l.377, l.415; l.658: `The aura is 3 L across`). `look.ringSlots` segments, each
    // `look.ringCover` of its slot long and so never touching the next; paint and never added light. PICK (BUILD-43, 5,
    // point 4, left to the painter): it stands at its whole width from the first tick and does not grow out of the
    // rise's dashes (LR328 (2): no line that travels); it has their count and their angles, so each segment lies
    // outside one dash, in line with it. It keeps its place and its strength on every tick until it goes out with
    // the light, so neither Flashing nor Reduce Motion changes anything of it. PICK (the kit's gold as paint is close
    // to the palest floor's own colour): under each segment the same piece lies once more, `look.ringEdge` of its
    // width wider all round, in the rig's dark edge colour (`edge_dark_rgb`), so that the gold holds on a pale floor.
    const ringOf = (): void => {
      const f = frames(SEGMENT_FRAME);
      const across = p.aura.acrossL;
      if (!f || !(f.wL > 0) || across === undefined || !(left > 0) || !(look.ringSlots > 0)) return;
      const r = across * HALF;
      const k = ((r * TURN) / look.ringSlots) * look.ringCover / f.wL;
      const tint = dyeToward(p.aura.gold, look.ringGold);
      for (let i = 0; i < look.ringSlots; i++) {
        const a = (i / look.ringSlots) * TURN;
        // the piece is cut at the foot of its ring: a quarter turn back and it lies along the ring at the right hand
        const x = item.x + Math.cos(a) * r, y = item.y + Math.sin(a) * r, thick = f.hL * k * look.ringThin, more = thick * look.ringEdge;
        if (more > 0 && look.ringEdgeAlpha > 0) sink.picture(SEGMENT_FRAME, x, y, f.wL * k + more, thick + more, a - QUARTER_TURN, p.hurt.dark, look.ringEdgeAlpha * left, f.ax, f.ay);
        sink.picture(SEGMENT_FRAME, x, y, f.wL * k, thick, a - QUARTER_TURN, tint, look.ringAlpha * left, f.ax, f.ay);
      }
    };
    if (item.form === SAFETY_RING) { ringOf(); return; }
    // `sinceEnd` is WorldSink's own name since main fc03d98d (src/contracts/world.ts l.302; R79): the gate's
    // ticks since the run's end, absent while the run goes on; without it the fall shows its last picture.
    const sinceEnd = proof.sinceEnd?.(sink.now ?? 0) ?? sink.sinceEnd;
    const pose = poseAt(item, sink.now ?? 0, p, undefined, sinceEnd, word);
    const join = RIG.states[pose.state];
    if (!join) return;
    const requested = item.mountId && item.mountId !== 'mount_destrier' ? `ride-${item.mountId}` : null;
    const selected = requested && (frames(`${requested}/${pose.state}`) ?? mountedSource(`${requested}/${pose.state}`));
    const species = selected ? requested : null;
    const basePart = species ?? MOUNT;
    const baseKey = species ? pose.state : `horse-${pose.state}`;
    const baseName = `${basePart}/${baseKey}`;
    const liveBase = selected ?? frames(baseName);
    const baseFrame = liveBase ?? mountedSource(baseName);
    if (!baseFrame) return;
    // The rider at no health is drawn whole, under the revive prompt as in the death moment (BUILD-37 10 (b),
    // the manager's word of Dec 3: `Faint is not the plan's`; game-plan/SCREENS-run.md l.1129, `nothing is
    // tinted within 4 L of the rider's ground pivot`). The PICK of a share of alpha for him is ended.
    // In the death moment the world's tick stands still, so the scene's bit of the hit that felled him never
    // ends by it (seen on a death by the rules with the scene's rev 05e31912: a flat white figure through the
    // whole fall). There the white shape is timed by the sink's ticks since the end: laid for
    // `flash_hit_pulse_s` (GAME-PLAN-settings.md l.96) and not a tick more; where the sink says no such ticks,
    // not at all. PICK (BUILD-31 3 (c) and the lead's ruling of `sinceEnd` name no flash in the fall).
    // For that length the pose tells no fall (`poseAt`: he stays as he was struck, the lead's ruling of Dec 6,
    // 2026, 9:34 AM MT), so the white lies on the pose he was struck in; once a fall is told the white is spent.
    const struck = item.state === 'down' && pose.fall === null;
    const spent = pose.fall !== null;
    // The same bit where no hit can be told by the world's ticks (seen on a rise by the rules, the scene's rev
    // 05e31912). Under the revive prompt the world stands too, and he was a pale white ghost for as long as
    // the prompt stood; no clock of the sink runs there, so no white shape is laid on a rider at no health.
    // Through the safety of a rise no hit lands (src/sim/contract/types.ts l.294; GAME-PLAN-exact-rules.md l.95, G2), and the bit is the felling hit's,
    // left over for the ticks it had not run: he rose as a flat white figure. PICK (no line of the plan names
    // a flash under the prompt or on a rise): none is laid while the prompt stands or the aura does.
    const noHit = ((item.flags & world.FLAG.down) !== 0 && pose.fall === null && !struck) || pose.aura > 0;
    const said = spent || noHit ? 0 : flashShare(item.flags);
    const lit = proof.flashing === 'off' ? 0 : proof.flashing === 'reduced' && said > 0 ? RIG.look.flashCap : said;
    // AN OFFER OF THE FLASH (FlashOffer; a proof page's, the game gives none): the step of the flash is the hit's age
    // by the world's ticks, in the death moment (where the world's tick stands) by the sink's ticks since the end.
    const offer = proof.flash;
    const beat = Math.floor(struck ? sinceEnd ?? 0 : item.hitAt === undefined ? 0 : (sink.now ?? 0) - item.hitAt);
    const capped = proof.flashing === 'reduced' || (item.flags & world.FLAG.flash) === 0;
    // Full seated hit only. Wash each painted layer once, before its black
    // edge, so the horse underneath cannot bleach the cape or armour twice.
    const paintedHit = !offer && lit === 1 && !struck && line === 'pale' && hurt && pose.hurt > 0;
    const shareAt = (list: readonly number[]): number => (lit > 0 && beat >= 0 && beat < p.flashTicks ? (list[beat] ?? 0) * (capped ? RIG.look.flashCap : 1) : 0);
    const body = offer ? shareAt(capped ? offer.reduced.body : offer.body) : lit;
    const glow = offer ? shareAt(capped ? offer.reduced.light : offer.light) : 0;
    const w = pose.width;
    const side = w < 0 ? -1 : 1;
    // the shadow stays on the rider's place on the ground; the throw of a hit moves the picture only (LR69)
    if (proof.ring) ringOf();
    const shadow = frames(SHADOW_FRAME);
    if (shadow) {
      const k = p.shadowWL / shadow.wL;
      sink.picture(SHADOW_FRAME, item.x, item.y, shadow.wL * k, shadow.hL * k, 0, p.shadowRgb, p.shadowAlpha, shadow.ax, shadow.ay);
    }
    // All passes of the full-width seated key share one chart. A proof's narrow flip keeps
    // the row bend. The cape follows the collar separately; the saddle stays fixed.
    const seat = [join.seat[0]!, join.seat[1]! - join.rise];
    // All seated passes use the same silhouette. The original key carries the lance.
    const starter = gripWeapon(item);
    const carry = starter === 'greatsword' || starter === 'longbow' || starter === 'spiked_flail'
      ? `knight-${starter}` : null;
    const seated = carry && (frames(`${KNIGHT}/${carry}`) ?? mountedSource(`${KNIGHT}/${carry}`)) ? carry : 'knight';
    const { bow, hand, upper, brace, lean, turn, reach } = seatedMotion(item, pose, seated, join.lean);
    // A galloping mount can turn under a committed cut. Lift the streaming
    // cape clear of its brow so the two facings remain readable.
    const offsideCut = !pose.halted && (seated === 'knight-greatsword' || seated === 'knight-spiked_flail') && upper * w < 0;
    const capeRot = pose.capeRot + (offsideCut ? .32 : 0);
    const cos = Math.cos(lean), sin = Math.sin(lean);
    const bend: PictureBend | undefined = pose.dx || pose.dy || brace || reach
      ? { dx: pose.dx + brace + hand * reach * cos, dy: pose.dy + reach * sin, from: 0, to: HELM_Y, ...(Math.abs(w) === 1 ? { seated: true as const } : {}),
          ...(bow ? { bowPull: bow.pull } : {}), ...(turn === undefined ? {} : { swordTurn: turn, swordReach: reach }) } : undefined;
    const key = starter === 'knight_lance' && item.lanceAngle !== undefined && (frames('rider/knight') ?? mountedSource('rider/knight'));
    const grip = key && lanceGrip(item, sink, key, pose);
    const cut = (name: string): string => grip && name.endsWith('knight') ? name + '-grip' : name;
    // The sword and both hands are painted into the seated key. Pivot about the
    // saddle, including the cape attachment, edge, flash and safety rim.
    const collar = [seat[0]! + RIG.collar[0]! * cos - RIG.collar[1]! * sin, seat[1]! + RIG.collar[0]! * sin + RIG.collar[1]! * cos];
    // All passes share these exact anchors. Add the world offset after the turn, never through w.
    const xAt = (at: readonly number[]): number => item.x + at[0]! * w + (at === collar
      ? (pose.dx + brace) * COLLAR_SHARE + (at[0]! - seat[0]!) * (upper - w) : 0);
    const yAt = (at: readonly number[]): number => item.y + at[1]! + (at === collar ? pose.dy * COLLAR_SHARE : 0);
    const one = (name: string, at: readonly number[], rot: number, share = 1, tint = WHITE, add = false): void => {
      const f = frames(name) ?? mountedSource(name);
      if (!f) return;
      if (at === seat) name = cut(name);
      if (bend && at === seat) {
        sink.picture(name, xAt(at), yAt(at), f.wL * upper, f.hL, rot * hand, tint, share, f.ax, f.ay, add ? true : undefined, undefined, bend);
      } else {
        const rider = at === seat || at === collar;
        const span = name === farKey ? farSpan : 1;
        sink.picture(name, xAt(at), yAt(at), f.wL * (rider ? upper : w) * span, f.hL * span, rot * (rider ? hand : side), tint, share, f.ax, f.ay, add ? true : undefined);
      }
    };
    // Part (a), HIS BODY, A LIGHT WITH A SIDE (work/manager/BUILD-48.md, in the lead's mail of Dec 4, 2026, 6:12 AM
    // MT: `The even band goes from his body. His body may keep gold only as a light with a side ... from above and
    // behind him ... Gold on what faces up ... None on what faces down ... His own paint stays whole`). Each
    // layer's `rim-<key>` frame holds that light (assets-src/rider/build-rig.py, `rim_of`: where the key's contour
    // faces the light, falling inward, none in his own shade nor on the legs; white on the steel, the paint's own
    // colour made lighter on the cloth, the hide and the hair) and is laid over the layer and its edge, and under
    // every layer that lies over this one, so that no contour hidden by another layer shines through: first in
    // the gold as paint at `look.auraGlaze`, then in the gold added as light at `look.auraHigh`. The added light
    // alone breathes; the paint stands whole until both go out together (PICK: the lit steel is to read gold for
    // the whole safety, at the breath's least too; light added to a pale place can only whiten it, so the gold is
    // laid there as paint first, by the same frame; none of his own frames is dyed or changed).
    const layer = (part: string, key: string, at: readonly number[], rot: number, edged: boolean, share?: number): void => {
      if (at === seat && item.flailNear) {
        const chain = frames('fx-flail/chain'), carry = frames('rider/knight-spiked_flail');
        const hand = carry && flailHand(item, sink, carry);
        if (chain && hand) {
          const head = item.flailNear, comet = head.look === 'comet_flail';
          const dx = head.x - hand.x, dy = head.y - hand.y;
          const scale = head.size / settingNumber(comet ? 'f_comet_comet_radius_L' : 'w_flail_ball_radius_L');
          drawLinks(sink, chain, hand.x, hand.y, dx, dy, Math.hypot(dx, dy), Math.atan2(dy, dx),
            scale, 0, head.size * (comet ? 1 : FLAIL_SOCKET), 'inner',
            comet ? Math.atan2(head.y - item.y, head.x - item.x) : undefined);
        }
      }
      if (share !== undefined) { one(`${part}/${key}`, at, rot, share); return; }
      one(`${part}/${key}`, at, rot);
      if (ownWings && holy >= RIG_WING.fromStage &&
          (pose.fall ? part === GRYPHON : part === KNIGHT && key === pose.cape)) {
        // MU9: the gold wash uses the exact body crop, not a second
        // wing silhouette. The existing sweep drives its only change.
        const beat = calm || word === 'off' || word === 'reduced' ? 0 : open;
        const strength = holy >= high.fromStage ? .88 : .72;
        sink.picture(`${FEATHERS}/${baseKey}`, xAt(here), yAt(here), baseFrame.wL * w, baseFrame.hL,
          pose.turn * side, WHITE, strength + (1 - strength) * beat, baseFrame.ax, baseFrame.ay);
      }
      if (part === species && item.look) {
        beastMarks(sink, part, key, item.look, baseFrame, xAt(at), yAt(at), w, rot, frames, mountNoseOf(item.mountId, key));
      }
      if (paintedHit) shape(part, key, xAt(at), yAt(at), rot, p.flashRgb, .62, undefined, key !== frost && key !== wing);
      if (edged) one(`${part}/edge-${key}`, at, rot);
      if (light > 0) {
        if (look.auraGlaze > 0) one(`${part}/rim-${key}`, at, rot, look.auraGlaze * left, p.aura.gold);
        if (look.auraHigh > 0) one(`${part}/rim-${key}`, at, rot, look.auraHigh * light, p.aura.gold, true);
      }
    };
    // THE DEATH MOMENT: the horse's key is turned about its hind hoof (`fallAt`); its place, its poll and its dock
    // go round that hoof with it, the mane turns with the neck, the tail hangs from the turned dock by its own turn.
    const here = turnedAbout([0, 0], pose.pivot, pose.turn);
    const poll = turnedAbout(join.poll, pose.pivot, pose.turn), dock = turnedAbout(join.dock, pose.pivot, pose.turn);
    const maneRot = join.maneRot + pose.turn;
    // Each Storm cut replaces one hair key, never the horse. Its anchor is
    // the root of that key. A missing cut must not leave a bald mount.
    const storm = /(?:^| )storm(\d+)(?: |$)/.exec(item.look)?.[1];
    const hair = (key: string) => {
      if (!storm) return key;
      const name = `storm-${storm}-${key}`;
      return frames(`${MOUNT}/${name}`) ? name : key;
    };
    const tail = species ? '' : hair(pose.tail), mane = species ? '' : hair(pose.mane);
    // The cropped hide is the exposed coat window in the barding. Laying
    // the full Ironclad cut last buried Blightborn under the rump plates.
    const wear: string[] = [];
    // Only the Destrier wears full-frame layers. The other mounts use
    // their own shoulder, haunch and foot positions in beastMarks.
    for (const line of species ? [] : ['steel', 'blight', 'fire']) {
      const rank = item.look.split(' ').find(word => word.startsWith(line))?.slice(line.length);
      if (!rank) continue;
      const name = `${line}-${rank}-horse-${pose.state}`;
      if (!frames(`${MOUNT}/${name}`)) continue;
      wear.push(name);
    }
    // THE FROST: the frame of the highest rank that is cut at or under the item's, for the key the horse is laid
    // on; '' where the item names none or none is cut. The brow sits in front of the mane (MU8-4), or
    // Living Lightning covers the Winter Crown. The frost holds the union's one edge already
    // and wears none of its own. PICK: the gold light of a rise is not laid on the frost, which has no `rim-` frame.
    let frost = '';
    for (let rank = species ? 0 : frostRank(item); rank > 0 && frost === ''; rank--) {
      const name = `${FROST}-${rank}-horse-${pose.state}`;
      if (frames(`${MOUNT}/${name}`)) frost = name;
    }
    // THE NEAR WING: where the item tells the Holy stage of the wings or a higher one (PICK: until a higher stage is
    // cut it wears this one), the frame of the wing's state for the key the horse is laid on; '' where it tells
    // none or none is cut. Laid as a layer of its own at the horse's place, size and turn, over the mane and under
    // the cape and the knight: its frame holds its own dark line and its shade on the horse, and wears no edge key.
    // PICK, as the frost: the gold light of a rise is not laid on it, which has no `rim-` frame.
    // THE STAGE AFTER (`Raised`): the raised near wing in the place of the stage's wing, the far wing and the rayed
    // ring, one picture each, laid by the rig where `at` tells it for the horse's key, moved by `stop` times the
    // share the wings are raised (below), and carried round the hind hoof with the horse in the death moment. Each is laid where its
    // frame is in the book; where the raised wing is in none, he wears the stage before. PICK: a higher stage wears
    // this one until it is cut.
    // THE SWEEP (src/contracts/world.ts, WorldItem.sweepAt: the tick of his last sweep of the Wings of Light, earlier
    // by the gate's ticks the world has stood since, so that the sink's tick less it is the sweep's age): the wing
    // plays its beat by that age. At the stage of the wing, the state's frame (`wingState`); at the stage after, the
    // ONE picture moved and turned by the rig's `sweep` times the share the wing is in its beat (`wingOpen`), each
    // wing by its own figures and the ring not at all. RULED: under every word of Flashing alike (his picture moving, no light).
    // THE SWING BETWEEN THE GAITS (`wingRaised`; the lead's order of Dec 9, 2026, 4:26 PM MT): `stop` and `sweepStop` are
    // laid by the share the wings are RAISED, told by the item's `gaitFrom` and the sink's tick: added by it on a key
    // of the gallop, and on a key of the halt (whose `at` is the raised place) taken off by what is not yet raised.
    // On the rearing keys of the death moment nothing is added, as before.
    const holy = holyStage(item);
    const ownWings = species === GRYPHON;
    const high = RIG_WING.raised;
    const swept = item.sweepAt === undefined ? undefined : (sink.now ?? 0) - item.sweepAt;
    const open = wingOpen(swept);
    const up = pose.fall !== null ? 1 : wingRaised(pose.halted, pose.slack, item.gaitFrom, sink.now ?? 0);
    // The wing clock follows velocity; its socket follows the painted key.
    const lifted = pose.halted && !RIG.gallop.includes(pose.state) ? up - 1 : up;
    // The Drake's long back and cape hide the far wing at a gallop.
    // Open it about the shoulder pin without moving its root or the sweep.
    const drakeRun = species === 'ride-mount_wingless_drake' ? 1 - up : 0;
    const farKey = `${MOUNT}/${high.far}`;
    const farSpan = 1 + .32 * drakeRun;
    // The two plain rings share the rayed ring's moving socket, not its art.
    // The first is worn before there are wings; the brighter one accompanies
    // the folded wing. All three sit behind the rider and turn with the horse.
    const lift = (name: string): [string, number[], number] | null => {
      if (!holy) return null;
      const early = holy < high.fromStage;
      if (early && name !== high.ring) return null;
      const frame = early ? (holy < RIG_WING.fromStage ? 'thin-halo' : 'bright-halo') : name;
      if (!frames(`${MOUNT}/${frame}`) || (!early && !ownWings && !frames(`${MOUNT}/${high.near}`))) return null;
      const beat = proof.sweep ?? high;
      const at = high.at[pose.state], stop = high.stop[name], sweep = beat.sweep[pose.state], more = beat.sweepStop[name];
      if (!at || !at[name] || !stop || !sweep || !sweep[name] || !more) return null;
      let [x, y, rot] = at[name] as [number, number, number];
      if (species === 'ride-mount_wingless_drake' && name !== high.ring) {
        const shoulder = drakeShoulders[muzzleKeys.indexOf(baseKey)];
        const near = at[high.near];
        if (shoulder && near) {
          // Translate both roots together before the sweep and facing flip.
          x += shoulder[0] / 98.534446 - baseFrame.ax * baseFrame.wL - near[0]!;
          y += shoulder[1] / 98.534446 - baseFrame.ay * baseFrame.hL - near[1]!;
          rot += (name === high.far ? .38 : .19) * drakeRun;
        }
      }
      const [sx, sy, srot] = sweep[name] as [number, number, number];
      const beatX = (sx + more[0]! * lifted) * open, beatY = (sy + more[1]! * lifted) * open, beatRot = (srot + more[2]! * lifted) * open;
      const hart = species === 'ride-mount_ninth';
      // The running cape buries the Hart's far feathers. Open them
      // above the cape about their own pin, clear of the antler rack.
      if (hart && name === high.far) rot += .52 * (1 - up);
      const crown = ownWings ? gryphonCrown[baseKey] : hart ? hartCrown[baseKey] : undefined;
      if (crown !== undefined && name === high.ring) {
        const centre = crown / 98.534446 - baseFrame.ax * baseFrame.wL;
        const above = -baseFrame.ay * baseFrame.hL - (hart ? .1 : .26);
        return [frame, turnedAbout([centre + beatX, above + beatY], pose.pivot, pose.turn), rot + beatRot + pose.turn];
      }
      return [frame, turnedAbout([x + stop[0]! * lifted + beatX, y + stop[1]! * lifted + beatY], pose.pivot, pose.turn), rot + stop[2]! * lifted + beatRot + pose.turn];
    };
    const farWing = ownWings ? null : lift(high.far), nearWing = ownWings ? null : lift(high.near), halo = lift(high.ring);
    let wing = '';
    // Awarded mounts share the saddle and gait keys. The folded wing is
    // its own layer, not a replacement for the base mount painting.
    if (!ownWings && !nearWing && holy >= RIG_WING.fromStage) {
      const name = `${WING}-${wingState(swept)}-horse-${pose.state}`;
      if (frames(`${MOUNT}/${name}`)) wing = name;
    }
    // every layer's own shape (its `flash-` frame, the key in white) laid RING_LAYS times round its place, `far`
    // outside it, in one colour: the stuff of the aura and of the hurt's outline, on his own picture and under it
    // THE WHITE SHAPE OF A LAYER, MADE AT THE DRAW (src/contracts/world.ts, `WorldSink.shapeOf`; the lead's order
    // of Dec 4, 2026, 6:56 PM MT, and its ruling of 11:03 PM MT: `THE 25 FLASH FRAMES: YES. Out of the PACK, the
    // files kept in assets-src`). The white shape of a WHOLE key is that key's own alpha in white, of the key's
    // size and anchor (MEASURED by build-rig.py, assets-src/rider/proof/flash-shape.json), so the sink is given the
    // key's own name and the key's numbers and makes the shape; no pack holds a `flash-` frame of a whole key, and
    // a sink without the word, or one that names it undefined, is laid none. `whole` false: a layer whose white
    // shape is not its own alpha (the frost's: the horse-with-frost's shape less the horse's own), a stored frame
    // of the pack laid by `picture` under every sink. The wing's is such a one too: the wing's shape where the
    // horse's own is not whole, so that no place of the horse is whitened twice.
    const shape = (part: string, key: string, x: number, y: number, rot: number, tint: number, share: number, add: boolean | undefined, whole: boolean): void => {
      if (whole) {
        const made = sink.shapeOf ? frames(`${part}/${key}`) : null;
        if (made && sink.shapeOf) {
          if (bend && part === KNIGHT && key === seated) {
            sink.shapeOf(cut(`${part}/${key}`), x, y, made.wL * upper, made.hL, rot * hand, tint, share, made.ax, made.ay, add, bend);
          } else {
            const span = part === MOUNT && key === high.far ? farSpan : 1;
            sink.shapeOf(cut(`${part}/${key}`), x, y, made.wL * (part === KNIGHT ? upper : w) * span, made.hL * span, rot * (part === KNIGHT ? hand : side), tint, share, made.ax, made.ay, add);
          }
        }
        return;
      }
      const name = `${part}/flash-${key}`;
      const f = frames(name);
      if (f) sink.picture(name, x, y, f.wL * w, f.hL, rot * side, tint, share, f.ax, f.ay, add);
    };
    const ring = (far: number, tint: number, share: number, add = false): void => {
      const lay = (part: string, key: string, at: readonly number[], rot: number, whole = true): void => {
        for (let i = 0; i < RING_LAYS; i++) {
          const a = (i / RING_LAYS) * TURN;
          shape(part, key, xAt(at) + Math.cos(a) * far, yAt(at) + Math.sin(a) * far, rot, tint, share, add, whole);
        }
      };
      if (farWing) lay(MOUNT, farWing[0], farWing[1], farWing[2]);
      if (tail) lay(MOUNT, tail, dock, pose.tailRot);
      lay(basePart, baseKey, here, pose.turn);
      for (const key of wear) lay(MOUNT, key, here, pose.turn);
      if (mane) lay(MOUNT, mane, poll, maneRot);
      if (frost !== '') lay(MOUNT, frost, here, pose.turn, false);
      if (wing !== '') lay(MOUNT, wing, here, pose.turn, false);
      if (nearWing) lay(MOUNT, nearWing[0], nearWing[1], nearWing[2]);
      if (halo) lay(MOUNT, halo[0], halo[1], halo[2]);
      lay(KNIGHT, pose.cape, collar, capeRot);
      lay(KNIGHT, seated, seat, lean);
    };
    if (hurt && pose.hurt > 0) {
      // the hurt's outline: first in the dark line's colour as far out as the dark line ends, then in the pale
      // line's as far as the pale line ends. All the dark ones lie under all the pale ones, so the two lines
      // run round the whole rig and none crosses him; his layers then cover all of it but what stands outside
      // his own edge. Laid whole (no share of alpha): the lays lie over each other, and a share would show where.
      const h = p.hurt;
      ring(h.fromL + pose.hurt + h.rimL, h.dark, 1);
      ring(h.fromL + pose.hurt, offer && offer.pale === 'flash' && (body > 0 || glow > 0) ? p.flashRgb : h.pale, 1);
    }
    // what is laid over a layer: the hit's shape at its share, in the plan's `flashRgb` (the data's HitFlash_rgb)
    const over = (part: string, key: string, at: readonly number[], rot: number, edged: boolean, share?: number): void => {
      if (share !== undefined) return;
      if (offer) {
        if (body > 0) {
          shape(part, key, xAt(at), yAt(at), rot, p.flashRgb, body, undefined, key !== frost && key !== wing);
          if (edged && offer.edge) one(`${part}/edge-${key}`, at, rot);
        }
        if (glow > 0) one(`${part}/rim-${key}`, at, rot, glow, p.flashRgb, true);
        return;
      }
      if (lit > 0) {
        shape(part, key, xAt(at), yAt(at), rot, p.flashRgb, lit, undefined, key !== frost && key !== wing);
        if (edged && line === 'edge' && hurt && pose.hurt > 0) one(`${part}/edge-${key}`, at, rot);
      }
    };
    // the sixth: the share a layer is laid at where it is not whole (the wing laid once more over the cape, WingOver)
    const rig: [string, string, readonly number[], number, boolean, number?][] = [];
    // the far wing lies under the whole horse; the raised wing and the ring over the mane, under the cape and the
    // knight, so that no ray lies over his helm or his lance. None of the three wears an edge key: the wings'
    // pictures hold their own dark line
    if (farWing) rig.push([MOUNT, farWing[0], farWing[1], farWing[2], false]);
    if (tail) rig.push([MOUNT, tail, dock, pose.tailRot, tail === pose.tail]);
    rig.push([basePart, baseKey, here, pose.turn, !species]);
    for (const key of wear) rig.push([MOUNT, key, here, pose.turn, false]);
    if (mane) rig.push([MOUNT, mane, poll, maneRot, mane === pose.mane]);
    if (frost !== '') rig.push([MOUNT, frost, here, pose.turn, false]);
    if (wing !== '') rig.push([MOUNT, wing, here, pose.turn, false]);
    if (nearWing) rig.push([MOUNT, nearWing[0], nearWing[1], nearWing[2], false]);
    if (halo) rig.push([MOUNT, halo[0], halo[1], halo[2], false]);
    if (pose.fall) {
      // the death moment: the knight out of the saddle, with his cape and his lance in the key
      rig.push([KNIGHT, pose.fall.key, pose.fall.at, pose.fall.rot, true]);
    } else {
      // the cape wears the rig's one outline where it is the rig's outer shape (the plan's pass number is
      // measured on the whole contour); its edge key holds none where the horse lies under it (BALANCE-feel.md
      // l.212). The look `bare` lays the cape without it (CapeLook, above)
      rig.push([KNIGHT, pose.cape, collar, capeRot, cape === 'edged']);
      // AN OFFER (WingOver; a proof page's, the game gives none): the near wing once more over the cape while it swings up at a stand
      const again = proof.wingOver && nearWing && pose.halted ? (1 - up) ** proof.wingOver.ease : 0;
      if (nearWing && again > 0) rig.push([MOUNT, nearWing[0], nearWing[1], nearWing[2], false, again]);
      rig.push([KNIGHT, seated, seat, lean, true]);
    }
    // Part (c), THE FLECKS, each as paint and once more as light, so that it is gold on a pale floor and bright on
    // a dark one. None under Reduce Motion (BUILD-43, 5, point 3: `no fleck flies`). They are small and apart: the
    // edge of a danger mark under them is read between them. The height they rise to is the data's
    // `rider_picture_reach_up_L`; where a plan that is not the data's gives none, the top of the knight's own frame at a halt above
    // the ground. PICK (no line of the plan gives a fleck a shape): a fleck dims as the root of its age runs out,
    // whole at a quarter of its life, and draws in to half its width.
    // THOSE BORN OF HIM (the lead's ruling of Dec 4, 2026, 7:17 AM MT, `flecksAt`): at his helm (`look.fleckHelm`
    // of the knight's height over his seat), his shoulders (the collar) and his croup (the tail's dock), as the
    // pose of this tick has them, LAID UNDER ALL HIS LAYERS: each is seen only where it stands out over his
    // contour, so none of them hides his body or the cape's sun; and from the ground under him, thin and low,
    // over his layers. The ring's flecks over his layers, as built.
    const fleck = frames(FLECK_FRAME);
    const flecks: Fleck[] = [];
    if (left > 0 && !calm && fleck && fleck.wL > 0 && item.stateSince !== undefined) {
      const halt = RIG.states[RIG.halt[0]!];
      const knight = frames(`${KNIGHT}/knight`);
      const riseL = p.aura.riseL ?? (halt && knight ? knight.ay * knight.hL + halt.rise - halt.seat[1]! : 0);
      const helm = knight ? knight.ay * knight.hL * look.fleckHelm : 0;
      // A rise has no hit bend. In particular the croup belongs to the mount, not the knight.
      const crown = pose.fall || !knight ? [] : [[seat[0]! + helm * sin, seat[1]! - helm * cos], collar, join.dock].map((at) => [at[0]! * w, -at[1]!]);
      flecks.push(...flecksAt(item.stateSince, sink.now ?? 0, p.aura.acrossL === undefined ? undefined : p.aura.acrossL * HALF, baseFrame.wL * HALF, riseL, look, crown));
    }
    const rising = (under: boolean): void => {
      if (!fleck) return;
      const tint = dyeToward(p.aura.gold, look.fleckGold);
      for (const f of flecks) {
        if (f.under !== under) continue;
        const root = Math.sqrt(f.age);
        const share = ARC_PEAK * root * (1 - root) * left;
        const k = (look.fleckAcrossL * (1 - f.age * HALF)) / fleck.wL;
        const x = item.x + f.x, y = item.y + f.y - f.lift;
        sink.picture(FLECK_FRAME, x, y, fleck.wL * k * f.thin, fleck.hL * k * look.fleckTall, 0, tint, look.fleckAlpha * share, fleck.ax, fleck.ay);
        sink.picture(FLECK_FRAME, x, y, fleck.wL * k * f.thin, fleck.hL * k * look.fleckTall, 0, tint, look.fleckLight * share, fleck.ax, fleck.ay, true);
      }
    };
    rising(true);
    if (offer?.own) {
      for (const l of rig) { layer(...l); over(...l); }
    } else {
      for (const l of rig) layer(...l);
      if (!paintedHit) for (const l of rig) over(...l);
    }
    if (grip && key) {
      // Do not mirror the bearing again when the mount turns. The edge
      // was trimmed separately, so pivot both passes in saddle coordinates.
      const rot = grip.angle - paintedSlope;
      const ax = fist.x / 173, ay = fist.y / 126;
      sink.picture('rider/lance-shaft', grip.x, grip.y, key.wL, key.hL, rot, WHITE, 1, ax, ay);
      const edge = frames('rider/edge-knight') ?? mountedSource('rider/edge-knight');
      if (edge) sink.picture('rider/edge-lance-shaft', grip.x, grip.y, edge.wL, edge.hL, rot, WHITE, 1,
        edge.ax + (ax - key.ax) * key.wL / edge.wL, edge.ay + (ay - key.ay) * key.hL / edge.hL);
      // The white silhouette erases the fingers between the two lengths
      // of wood. Keep the original gauntlet at their shared pivot.
      if (body > 0) sink.picture('rider/knight-gauntlet', grip.x, grip.y, key.wL * w, key.hL,
        lean * side, WHITE, body, ax, ay);
    }
    if (item.hornBlast && !pose.fall) {
      // Vent at (64,42) on the 126-high carry. Follow the seated helm
      // through recoil, but aim the bell along the gust, not the sword.
      const { angle, winter } = item.hornBlast;
      const u = .20 * upper, v = -.29, share = flinchShare(v);
      const x = xAt(seat) + u * cos - v * sin * hand + (bend?.dx ?? 0) * share;
      const y = yAt(seat) + u * sin * hand + v * cos + (bend?.dy ?? 0) * share;
      const face = Math.cos(angle) < 0 ? -1 : 1;
      const rot = angle - (face < 0 ? Math.PI : 0) + face * (winter ? .70 : .79);
      sink.picture(winter ? 'rider/evolved_horn_of_the_long_winter' : 'rider/frost_horn',
        x, y, face * (winter ? .52 : .42 * 368 / 432), winter ? .52 : .42,
        rot, WHITE, 1, winter ? .09 : .025, winter ? .64 : .75);
    }
    rising(false);
  };
}

/** What the sheets add to src/world/index.ts: read where it stands. */
interface Sheets {
  paint?(pack: string, kind: 'rider', look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
  ANY?: string;
}

/**
 * What a proof page asked to see (dev/level.ts): kept, because the app's door names the painter anew with no
 * argument after the page has (src/world/index.ts, `installRider()`). The game asks nothing, and so lays the
 * cape of `CAPE`, the hurt's outline, and the line of `FLASH_LINE` in the flash.
 */
const shown: { cape: CapeLook; hurt: boolean; line: FlashLine; proof: Proof } = { cape: CAPE, hurt: true, line: FLASH_LINE, proof: {} };

/**
 * Name the rider's painter for the pack `common` (kind `rider`, every look, every form). Safe twice; loads
 * nothing: its line stands in the register only while the pack's textures stand, and until then the scene
 * lays its stand-in. Answers how many lines were named. `cape`, `hurt`, `line` and `proof` are a proof page's (see `shown`).
 */
export function installRider(register: Sheets = world as Sheets, cape?: CapeLook, hurt?: boolean, line?: FlashLine, proof?: Proof): number {
  if (cape !== undefined) shown.cape = cape;
  if (hurt !== undefined) shown.hurt = hurt;
  if (line !== undefined) shown.line = line;
  if (proof !== undefined) shown.proof = proof;
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  const any = register.ANY ?? '*';
  paint(PACK, 'rider', any, any, riderPainter(frameInfo, shown.cape, shown.hurt, shown.line, shown.proof));
  return 1;
}
