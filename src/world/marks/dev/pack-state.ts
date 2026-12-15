// The state the marks' dev page of a pack shows (dev/pack.ts), built with no picture and no window: the
// bodies, the marks and the moment, from the rules' own fixture. The page draws it; the rides' measure
// (dev/rides-cover.mjs --dense) reads the same state under Node and holds its geometry against the page's
// drawn stills. It reads no clock and types no number of the game.
import { levels, settingNumber } from '../../../data/index';
import { addEnemy, addHazard, buildData, fieldZoomChoices, levelId, makeFixture, parseLevelId, shapeBox, shapeHoled, viewOf } from '../../../sim/contract/index';
import type { AnyShape, DamageClass, Enemy, EnemyForm, Hazard, HazardShape, State } from '../../../sim/contract/index';
import { landCodeOf } from '../../../scenes/level/lands';
import { eliteClass, eliteNumber, radians } from '../../../sim/enemies/elites/index';
import { PACK, barPlaces, denseCone, densePlaces, holedPlaces, holedStrip, packLane, packPlaces, packRing, thinPlaces } from './pack-places';
import type { CapName } from './pack-places';
import { slabBoard, slabCard } from './slabs';
import { layPatches, patchCard, patchRow } from './patch-lay';
import { barrelCard, layBarrel } from './barrel-lay';
import { layTrail } from './trail-lay';
import { callCard, layCall } from './entry-lay';
import type { EntryHow } from './entry-hand';
import { layRoar } from './gust-lay';
import { laneCardOf, layLane } from './lane-lay';
import type { LaneWhich } from './lane-lay';
import { backOf, beamLine, headAt, layLord, laySweep, sweepCardOf } from './sweep-lay';
import type { SweepWhich } from './sweep-lay';
import { layTeeth, teethCardOf } from './teeth-lay';
import { TOLL_LAY, layToll, tollCardOf } from './toll-lay';
import { heapOf, layPops, sparkCard } from './spark-lay';
import { laySnag, snagCard } from './snag-lay';
import { layEdge } from './edge-lay';
import { PREVIEW_LAY, crossCardOf, layPreview, type PreviewWhich } from './preview-lay';
import { chaseModules, layStatusChase, type ChaseCast } from './status-chase';
import { STATUS_BAR, layStatus, layStatusClose, layStatusSpots, layStatusWalk } from './status-lay';
import QUAKE from './quake-strip.json';

/** The card of the lay `cleave`, by its heading in the data (the elites' hand reads it so). */
const CLEAVE = 'Heavy Cleave, Ironclad Captain';

/**
 * The pack's body: the Gargoyle Hound, a plain one (work/PHASE-1-MAP.md, 1.3: a Pack Flanker of the Light
 * class), laid as the scene's own dev state lays a body. Its sizes and its health are the data's, by name.
 * (The scene's dev folder is reached by no file outside it: tests/scenes/level/standins.test.ts.)
 */
export function placeHound(state: State, x: number, y: number, form: EnemyForm = 'regular'): Enemy {
  const hp = settingNumber('hp_light');
  return addEnemy(state, {
    body: 'enemy_la1_gargoyle_hound', role: 'Pack Flanker', hpClass: 'Light', form, owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_light_body_radius_L'), hurtRadius: settingNumber('enemy_light_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The densest pack's body: the Boar Raider, a plain one (work/PHASE-1-MAP.md, 1.3: a Swarmer of the Fodder
 * class), laid the same way.
 */
export function placeBoar(state: State, x: number, y: number): Enemy {
  const hp = settingNumber('hp_fodder');
  return addEnemy(state, {
    body: 'enemy_la1_boar_raider', role: 'Swarmer', hpClass: 'Fodder', form: 'regular', owner: 'enemies',
    pos: { x, y }, prev: { x, y }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_fodder_body_radius_L'), hurtRadius: settingNumber('enemy_fodder_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Graze',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/**
 * The lay `barrel`, the page's own and no number of the game: how far the ring's middle lies right of the
 * rider and above him, in its radius; the bearings of the bodies on its rim, in turns from 3 o'clock
 * clockwise on the screen; and how far from its middle their feet stand, in its radius (on its painted rim).
 */
const BARREL = { right: 0.4, up: 0.55, bodies: [-1 / 8, 1 / 12, 1 / 4, 11 / 20], out: 1.12 } as const;

export interface Asked {
  /** The land whose floor is shown, by its code. */
  land: string;
  /** The land's level whose floor is shown, by its number (left out: the fixture's own). */
  level?: number;
  /** The bodies: none, free, or held under the Freeze's ice. */
  pack: 'none' | 'free' | 'held';
  /** The marks: none, in their tell (half run) or in their strike. */
  marks: 'none' | 'tell' | 'live';
  /**
   * What is laid: the two packs of twelve with a ring and a lane (the default), or the densest pack the
   * cap allows over the land's smallest mark (BUILD-57, 7 (a); pack-places.ts), with the cap's name, or
   * the ring and the lane with a thin pack on each, its bodies on the mark's line (the cure's sheet), or
   * the ring alone with an elite body under its line, whose health mark the line runs through, and plain
   * bodies along the line behind that mark (the still of the line under a health mark: pack-places.ts),
   * or the ring alone with a strip cut out of it (the rules' own shape with a hole), the thin pack on its
   * outer line and a body on each long side of the strip (addendum 029 rule 7's sheet: pack-places.ts),
   * or the Dawn Archon's slabs of the Marble Sentence and no body: two boards of four, the gate-aligned
   * and the diagonal, as the rules lay them (dev/slabs.ts; the mapper's row O1313). Asked `live`, they
   * stand at the strike's first tick: the first pair live, the second still told (ENEMIES-lords.md l.700),
   * or the densest pack at the cap with a mark of EVERY body, the land's smallest, each at its maker's
   * place and its maker's own: more lines than any state of play holds, a bound from above for the cost
   * owed by kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10, and no picture of the game.
   */
  lay?: 'pair' | 'dense' | 'cleave' | 'thin' | 'bar' | 'holed' | 'quake' | 'slabs' | 'every' | 'patch' | 'barrel' | 'trail' | 'entry' | 'gust' | 'lane' | 'sweep' | 'teeth' | 'spark' | 'snag' | 'edge' | 'status' | 'toll' | 'preview';
  cap?: CapName;
  /**
   * Of the lay `patch` alone (dev/patch-lay.ts: the four caltrop patches of a Fall Back in a row through the
   * window's middle, the rider beside them): the share of their live time that is gone at the still (0 where
   * left out), and whether they carry the painter's word of lingering ground (they do where left out; false:
   * the picture as the game draws them today). Bodies asked: three of the pack's stand on the patches.
   */
  spent?: number;
  word?: boolean;
  /**
   * Of the lay `lane` alone: the look of the chevrons the page hands each lane in its tell (dev/chevron-hand.ts,
   * chevronWordOf: `two`, `two.open`, `two.filled`, `train`, `train.open`, `train.filled`, `train.threes`,
   * `train.lead`). Left
   * out: the lane's two in the look the lever names. Not read with `word` false.
   */
  chevrons?: string;
  /**
   * Of the lay `patch` alone: where the row's middle lies on the ground, in L from the window's middle (left
   * out: where the first pack would stand, as before), so that a sheet can show the patches on a pale and
   * on a dark piece of a land's floor; and two words the page reads, not the state (dev/patch-cast.ts):
   * `cast`, the live patches are handed the discs of their cast by hand (the scene hands none yet); `offer`,
   * the stripes are a sheet's offer and not the fixture's.
   */
  place?: { x: number; y: number };
  cast?: boolean;
  offer?: boolean;
  /**
   * Of the lay `barrel` alone (dev/barrel-lay.ts: the Great Barrel's ring about `place`, left out: a place
   * of the lay's own that keeps the whole ring in a wide and in an upright window with the rider inside it):
   * the time left to the burst at the still, in fuse marks (left out: all the card counts; more: a first
   * loop's longer tell). `first`: the first frame of a first loop's tell instead (game-plan/ENEMIES-bosses.md
   * l.146: "The first loop of a boss's first fight in a run plays every tell 0.2 s longer"), by the data's
   * names. `word` as above. Bodies asked: four of the pack's stand on the fuse marks' line.
   */
  left?: number;
  first?: boolean;
  /**
   * Of the lay `trail` alone (dev/trail-lay.ts: the Fox's flight in its locked ring, a stand-in for its body,
   * and its dust trail as the fight keeps it; no other body and no mark of danger): how many strides of its
   * Run the Runner has ridden along the trail (0 where left out), and whether the rider is planted on the
   * trail (the view is then his). `word` false: no trail is handed to the painter: the picture as the game
   * draws the fight today (the page reads it, not the state: dev/trail-hand.ts).
   */
  ridden?: number;
  on?: boolean;
  /** Of the lay `trail` alone: the Runner's stand-in is gone: the floor and the ring alone. */
  nobody?: boolean;
  /** The share of a tell that is run at the still (0 where left out), of the lays below that say so. */
  share?: number;
  /**
   * Of the lay `preview` alone (dev/preview-lay.ts): which of the plan's two attacks that show a mark as a
   * preview, hand-set about the window's middle (left out: the Cross Swoop). `share`: of the first beat's
   * tell. `later`: the first beat is over and the later mark's own tell is so far run (it is no preview then).
   */
  preview?: PreviewWhich;
  later?: number;
  /** Of the lay `toll` alone (dev/toll-lay.ts): the beat of the still, `share` of it run (left out: the tell). */
  beat?: 'tell' | 'wake' | 'drop' | 'surge';
  /**
   * Of the lay `entry` alone (dev/entry-lay.ts: a boss's call in its locked ring, a stand-in for its body and
   * the call's entry marks in its role's bag; `marks` 'tell' at the `share` of its tell run, or 'live': its
   * strike's first tick; `pack` other than 'none': a body of the pack on each mark, the helpers as they
   * step in): which call, and where the rider stands, in the ring's radius from its middle (left out: the
   * lay's own place). The window looks at the ring's middle, or (`near`) at the rider.
   * `word` false: the role's bag keeps no mark at all (the sheet's proof of what the game draws of them today).
   * `how`, read by the page and not the state (dev/entry-hand.ts): how the marks are handed to the painter;
   * left out: none is handed, the picture as the game draws the call today.
   */
  call?: 'arms' | 'rookery';
  riderAt?: { x: number; y: number };
  near?: boolean;
  how?: EntryHow;
  /**
   * Of the lay `gust` alone (dev/gust-lay.ts: the Warlord's Rallying Roar in its locked ring, a stand-in for
   * its body on the banner's foot; `marks` 'tell' at the `share` of its tell run, or 'live' with the gust's
   * front at the `share` of its way; `pack` other than 'none': bodies of the pack in the gust's way, the
   * guards; `nobody`: no stand-in; `near`: the window on the rider). `gust`, read by the page and not the
   * state (dev/gust-hand.ts): the gust is handed to the painter; left out: the picture as the game draws
   * the Roar today. `past`: so many ticks after the strike's last, the front carried on (the settle by hand,
   * PICK 58: dev/gust-lay.ts).
   */
  gust?: boolean;
  past?: number;
  carry?: number;
  /**
   * Of the lay `lane` alone (dev/lane-lay.ts: one of land 1's two lanes that the plan gives way A, an elite
   * Pack Flanker's Cut-in or the Crow Sweep's crossing, with nothing else of danger; `marks` 'tell' at the
   * `share` of its tell run, or 'live': its strike's first tick; `pack` other than 'none': a Cut-in's maker
   * at its first end and a body of the pack on its middle line, or bodies of the pack in the crossing).
   * `word`, read by the page and not the state (dev/chevron-hand.ts): false, the lane is handed to the
   * painter as the game hands it today (way B's band); else with the word of the chevrons.
   */
  lane?: LaneWhich;
  /**
   * Of the lay `sweep` alone (dev/sweep-lay.ts: one of Castellan Vane's two swept cones, V1 or V5, or the
   * Horned Warden's cone with a hole, W2, or the Winter Sovereign's cone of a beam, F1, with nothing else of
   * danger and no lord: the apex up the fan's aim from the rider, who stands inside it;
   * `marks` 'tell' at the `share` of its tell run, or 'live': its strike with `spent` of the strike's time
   * run, the fan the rules hold live then). `edge`, read by the page and not the state (dev/sweep-hand.ts):
   * the look of the swept edge the page hands the cone in its tell, `bare` or `filled`; left out, the lever's.
   * Of a beam's cone: the look of its stripe, `full`, `soft` or `softer` (numbers.ts, SWEEP.stripeOf); any other, the game's.
   * With `word` false the cone is handed as the game hands it today (the crescent; with a hole, the fill from
   * the hole outward).
   */
  sweep?: SweepWhich;
  edge?: 'bare' | 'filled' | 'full' | 'soft' | 'softer';
  /**
   * Of the lay `sweep`: `lord` true, the lord whose cone it is stands with his front foot at the apex
   * (dev/sweep-lay.ts, layLord). Read by the page and not the state (dev/sweep-hand.ts): `part` true, the
   * strike is handed as the whole fan with the word and the part crossed beside it (of F1: the whole fan
   * with the beam's breadth and its middle line beside it; without `part` F1's strike is the beam alone, as
   * the rules hold it today); `reduce` true, the tell is handed with Reduce Motion's bit.
   */
  lord?: boolean;
  /**
   * Of the lay `spark` alone (dev/spark-lay.ts: the Dead Fuse's pop at `place`, in L of the world (left out:
   * its origin), which the window then looks at, with no body and nothing else of danger): `step`, the ticks gone since the
   * Sapper died (0 where left out); `link`, the pop is a chain's link (it waits the chain's delay; false: the
   * rider's own kill, no wait); `heap`, the pop is the first of a heap (a first ring of links about it and a
   * second: dev/spark-lay.ts, heapOf), `step` then counted from the first pop's death; `washed`, a danger
   * ring in its tell is laid after the pops, half over them (the page's own, of the pop's radius: no card's).
   * `marks` 'none': the floor alone. Read by the page and not the state (dev/spark-hand.ts): `cure`, the
   * spark is laid in the cure of that name (left out: as the game paints it).
   */
  step?: number;
  link?: boolean;
  heap?: boolean;
  washed?: boolean;
  cure?: 'pointed' | 'small';
  /**
   * Of the lay `snag` alone (dev/snag-lay.ts: a Briar Snag at `place`, in L of the world (left out: the
   * world's origin), as the land rule lays it; the window looks at it): `marks` 'tell', the snag `step` ticks
   * after it was laid; 'live' (and left out), the snag in its live time, `step` ticks after it went live;
   * 'none', the floor alone. Read by the page and not the state (dev/snag-hand.ts): `fade`, the patch is
   * handed on as on that tick of its harmless fade (0 its first; left out: as the game paints it, live).
   * With `wired` true and `fade` (dev/pack.ts): NOTHING is handed; the state is the snag's last live tick
   * (ask `step` so), the page then takes the snag off as the rules do and shows the tick `fade` ticks after
   * its end, and the scene lists the fade itself (its row O1898).
   */
  fade?: number;
  // The lay `status` (dev/status-lay.ts: bodies of the pack in a grid about the knight, each with the rules'
  // word of what it shows written by hand; the window looks at the grid's middle; no mark of danger) reads
  // `marks` alone: 'none', the same bodies with no word; `pack` is not read (the bodies always stand, free).
  // Read by the page and not the state (dev/status-hand.ts): the rows of the five status marks are laid by
  // hand over each body; the scene lists none.
  /** Of the lay `status` alone, read by the page (dev/status-hand.ts): `shaded`, the rows in the offer's way (dev/status-shaded.ts); left out, as built. */
  statusWay?: 'shaded' | 'picture';
  /**
   * Of the lay `status` alone: Chill's stack pips (status.ts, statusPipParts), laid in the way named, the
   * bodies' stacks written by hand (dev/status-lay.ts, STATUS_LAY); left out, no stack is handed and the rows
   * are as they were.
   */
  pips?: 'foot' | 'corner' | 'under';
  /** Of the lay `status` with `pips`: the pips' look (status.ts, STATUS_PIP_LOOKS; MARKS 136: two offers for the pale ground); left out, the working one. */
  pipLook?: 'plain' | 'wide' | 'blue';
  /**
   * Of the lay `status` alone (MARKS 137, the row under a boss's bar): one body of the lay is named the body
   * of a fight by hand (dev/status-lay.ts, STATUS_BAR) and shows so many words, 0 to five; the page lays a
   * stand-in of the bar at the top and that body's row under it (dev/status-bar.ts). Left out: no fight.
   */
  bar?: number;
  /** With `bar` (MARKS 146): the words the fight's body shows, handed by hand (a row of a counted fight), in the place of the first `bar` of the lay's own order (dev/status-lay.ts, layStatus): any of the contract's, laid in the contract's order, each once. */
  barShown?: readonly string[];
  /** With `bar`: true, the window looks at the grid's middle as without a bar, so that bodies stand under the bar; left out, it looks higher (STATUS_BAR.up) and the row is seen on bare ground. */
  barFoes?: boolean;
  /** With `bar`: the offer of a chip's size under the bar (dev/status-bar.ts, BAR_CHIPS; MARKS 139, a sheet Brandon chooses from); left out, the plan's. */
  barChip?: 'plan' | 'between' | 'foe';
  /** With `bar`: true, the offered dark strip under the bar's row (dev/status-bar.ts, barStripBox; MARKS 140, one sheet), or its tone by name (BAR_STRIPS; MARKS 141; true is the track's); left out, none. */
  barStrip?: boolean | 'track' | 'ring';
  /** With `bar`: true, the stand-in's bar at its named low share of health (dev/status-bar.ts, BAR_LOW; MARKS 141), the fill ending to the left of the row; left out, the share the UI's layout names. */
  barLow?: boolean;
  /** With `bar`: the way of the bar's row (dev/status-bar.ts, BAR_ROW_WAYS; MARKS 143, an offer): `kept`, a place kept for each of the five; `left` (MARKS 147), the row grown from the left end of the five; `edge` (MARKS 148), the row grown from the bar's own left end; `flush` (MARKS 149), that row with what is drawn of its first mark at the bar's left edge; left out or `close`, the row as it is laid now. */
  barWay?: 'close' | 'kept' | 'left' | 'edge' | 'flush' | 'even' | 'level';
  /** With `bar`: an order of the row drawer's own by name (dev/status-bar.ts, BAR_ROW_ORDERS; MARKS 149, an offer): `calm`, Rot, Burn, Bleed, Chill, Shock; left out or `contract`, the row's own order. */
  barOrder?: 'contract' | 'calm';
  /** With `bar` and a way of the row: each mark a whole number of pixels from where it stands as a row of one (dev/status-bar.ts, barRowPlaces, `whole`: a yes, or a word of BAR_ROW_WHOLES; MARKS 153 and 154, offers). */
  barWhole?: boolean | string;
  /** Of the lay `status`: the way of the rows over the foes (dev/status-foe-row.ts, FOE_ROW_WAYS; MARKS 159, two offers): `even`, one length between the rooms and the row's middle over the body; `foot`, that with the feet level; left out or `step`, the game's own row. */
  foeWay?: 'step' | 'even' | 'foot';
  /** Of the lay `status` alone (dev/status-lay.ts, STATUS_CLOSE; MARKS 161): true, in place of the twelve bodies the groups of foes that stand as near as the rules keep them; `same` (MARKS 162), its groups of neighbours that carry the same words; `huddle` (MARKS 163), its huddles of three and of twelve. */
  close?: boolean | 'same' | 'huddle';
  /** Of the lay `status` (dev/status-huddle.ts; MARKS 163, an offer): true, the rows that would lie on each other laid as one row, each word once. */
  huddle?: boolean;
  /** Of the lay `status` (dev/status-hand.ts, statusFoeSizeL): the size of the marks over plain foes: `game`, the game's own rule; `chip` (MARKS 163), the chip's size where that is the lesser; the two multiples of the chip of the sheet of MARKS 166. Not asked: the mark's own. */
  foeSize?: 'game' | 'chip' | 'chip-half-more' | 'chip-twice';
  /** Of the lay `status` alone (dev/status-lay.ts, layStatusSpots; MARKS 166): in place of the twelve bodies a plain hound at each of these places, in L from where the window looks at the twelve, each with one of the five words in turn; an empty list, the bare ground. `foeSize` then also `chip-half-more` and `chip-twice` (dev/status-hand.ts, FOE_SIZE_TIMES). */
  spots?: readonly { readonly x: number; readonly y: number }[];
  /**
   * Of the lay `status` alone (dev/status-chase.ts; MARKS 164): in place of the twelve bodies THE CHASE of this
   * cast at its first tick: twelve hounds moved by the rules' own step after the knight. The page steps it on
   * (pack.ts, chaseStep). Laid on the fixture's own floor: another land or level asked stops the page.
   */
  chase?: ChaseCast;
  /** With `close`: the words of the body of this place in the lay's list alone; left out, of every body. */
  only?: number;
  /**
   * Of the lay `status` alone: the view the still's ride starts at, a row of the list `field_zoom_start_choices`
   * handed as the ride's own (RunStart.fieldZoomStart): `closest`, the least row (a mark is drawn largest);
   * `widest`, the greatest (a mark is drawn smallest in the field). Left out, the setting `field_zoom_start`.
   */
  view?: 'closest' | 'widest';
  /** Of the lay `edge` alone (dev/edge-lay.ts): false, no cut of the Greatsword is laid over the mark; left out, one is. */
  cut?: boolean;
  /** Of the lay `edge` alone (dev/edge-lay.ts): so many elite hounds more on the mark's outline, each with his health mark; left out, none. */
  crowd?: number;
  /**
   * Of the lay `edge` alone (dev/edge-lay.ts): the step of a walk of plain hounds across the mark's outline under
   * the cut's look; the state's clock is so many ticks on and the cut's own time is held. Left out, no walkers.
   * Of the lay `status` (dev/status-lay.ts, STATUS_WALK): the step of the walk of two foes with their marks on,
   * for a film; the state's clock is so many ticks on. Left out, the twelve bodies stand.
   */
  walk?: number;
  /**
   * Of the lay `edge` alone (dev/edge-lay.ts, WORST_LAY): the worst rim of the game in place of the disk, with so
   * many plain hounds along its outer outline, or with `over` in rows over its band; with `elite` the hounds are elite, each with his health mark. Left
   * out, the disk.
   */
  worst?: number;
  over?: boolean;
  elite?: boolean;
  /**
   * Of the lay `edge` alone (dev/edge-lay.ts, CLOSING_LAY): a disk with a notch in place of the disk, the
   * meeting of its two grown sides at `place`, and one plain hound who walks across it; `walk` is the step,
   * and here it may be under nothing (the steps before the hound reaches the place). `closingWay`: which way
   * he walks (CLOSING_WAYS; left out, down the notch).
   */
  closing?: boolean;
  closingWay?: 'down' | 'up' | 'across' | 'side';
  /** Of the lay `edge` alone (dev/edge-lay.ts, LANE_END_LAY): a lane's end in place of the disk, round (a Bolt line's footprint) or square with round corners; the hound, the crowd and the walkers stand and walk as on the disk. */
  laneEnd?: 'round' | 'square';
  /**
   * Of the lay `sweep`, a card with no disk alone, for the measure of a step's time (dev/sweep-cost.mjs) and
   * no picture of the game: the cone is laid this many times about one apex, each a quarter turn on from the
   * last and one tick of the strike (or of the tell) further run, so that no two are one shape. 1 where left out.
   */
  fans?: number;
  /** Of the lay `sweep`, read by the page (dev/sweep-hand.ts): `notch` false, a card with notches (A6) is handed without them. */
  notch?: boolean;
  /** Of the lay `sweep`: true, a stand-in stone's strip is cut out of the cone along its middle way (dev/sweep-lay.ts, STONE). */
  stone?: boolean;
  part?: boolean;
  reduce?: boolean;
  /** Of the lay `sweep`, read by the page (dev/sweep-hand.ts): the look of the strike asked by name, `kept` or `crossed` (numbers.ts, SWEEP.asKept); left out, the lever's. */
  strike?: 'kept' | 'crossed';
  /** Read by the page: true, the picture is held still (the player's Screen shake handed as none, as dev/cut.ts: a strike that hits the rider shakes and rolls the picture, and a sheet that sets a tell beside a strike at one box needs both where the state holds them); left out, the scene's own. */
  still?: boolean;
  /**
   * Of the lay `teeth` alone (dev/teeth-lay.ts: Castellan Vane's V3 Pike Wall, its two rows across the gate
   * line with nothing else of danger; the rider stands in the gap; `marks` 'tell' at the `share` of its tell
   * run, or 'live': the tick its rows hurt). `lord` true: the lord stands up the gate line from the gap.
   * `end` true: the window looks at the far end of the row at the screen's right, where the ring's rim would
   * be. Read by the page and not the state (dev/teeth-hand.ts): with `word` false the rows are handed as the
   * game hands them today (the fill alone); `reduce` true, with Reduce Motion's bit.
   * `wired` true (round T52; the lead's ruling of Dec 6, 2026, 5:23 AM MT: "THE WORD teeth IS WIRED"): the
   * rows carry the contract's word `teeth` in the STATE, as their maker writes it from that round, the page
   * hands nothing by hand, and `reduce` true turns the scene's own Reduce Motion on.
   */
  end?: boolean;
  wired?: boolean;
}

/**
 * The lay `teeth`, the page's own and no number of the game: how far down the screen from the gap's middle
 * the rider stands, and how far up the gate line from it the lord's front foot, each a share of the gap; how
 * far inside a row's far end the window looks with `end`, a share of the window's breadth.
 */
const TEETH_LAY = { rider: 0.12, lord: 1.1, end: 0.3 } as const;

/**
 * The lay `sweep`, the page's own and no number of the game: the fan's aim in a wide and in an upright
 * window, in turns from 3 o'clock clockwise on the screen; how far down the aim from the apex the rider
 * stands and where the window looks, each a share of the fan's reach; how far beside the aim the rider
 * stands, a share of the reach too.
 */
// `gapOfDisk`: of a reverse cone with a disk at the rider (A6), the middle of the lord's body lies so many of the
// disk's radii from the rider (the two marks stand clear of each other; no line of the card says his standoff).
const SWEEP_LAY = { aimWide: 0.06, aimTall: 0.2, rider: 0.62, look: 0.5, aside: 0.18, beamWide: 0, beamTall: 0.25, gapOfDisk: 1.85 } as const;

/** The lay `sweep`: the aim of a card's fan in a window (a beam's fan, as broad as it is long, lies along the window's long side). */
const sweepAim = (wide: number, tall: boolean, disk = 0): number => (wide > 0 || disk > 0 ? (tall ? SWEEP_LAY.beamTall : SWEEP_LAY.beamWide) : tall ? SWEEP_LAY.aimTall : SWEEP_LAY.aimWide) * Math.PI * 2;

/**
 * Of the lay `sweep` and a reverse cone with a disk (A6) in its strike: the head's wedge at the `spent` asked
 * as the item's `part` (its middle and its half angle), or null before the head enters; in a window of that shape.
 */
export function sweepHead(asked: Asked, aspect: number): { angle: number; arc: number } | null {
  const card = sweepCardOf(asked.sweep ?? 'V1');
  if (!(card.disk > 0)) return null;
  const { head } = headAt(card, { x: 0, y: 0 }, sweepAim(card.wide, aspect < 1, card.disk), asked.spent ?? 0);
  return head ? { angle: head.dir, arc: head.halfAngle } : null;
}

/** Of the lay `sweep` and a beam's cone in its strike: the beam's middle line at the `spent` asked, in a window of that shape. */
export function sweepLine(asked: Asked, aspect: number): number {
  const card = sweepCardOf(asked.sweep ?? 'V1');
  return beamLine(card, sweepAim(card.wide, aspect < 1), asked.spent ?? 0);
}

/**
 * The lay `lane`, the page's own and no number of the game: the way of the lane's length in a wide and in an
 * upright window, in turns from 3 o'clock clockwise on the screen; where a Cut-in's middle lies, in the
 * window's shorter side from its middle; how far along it a body of the pack stands on its middle line; how
 * far beside its far end the rider stands, in its painted half width; and, of a crossing, where bodies
 * stand in it, each a share of the window's longer side along it from the window's middle and a share of
 * its half width aside.
 */
const LANE = {
  wayWide: 0.04, wayTall: 0.21, middle: { x: -0.08, y: -0.06 }, on: 0.62, riderAside: 3.6,
  crossing: [[-0.3, 0.3], [-0.05, -0.5], [0.12, 0.1], [0.33, -0.2]],
} as const;

/**
 * The lay `entry`, the page's own and no number of the game: where the rider stands, in the ring's radius from
 * its middle (off the line to any mark, and clear of every mark by more than the card's length).
 */
const ENTRY = { rider: { x: 0.3, y: 0.42 } } as const;

/**
 * The lay `gust`, the page's own and no number of the game: where the Warlord stands with its banner and
 * where the rider stands, in the ring's radius from its middle (the banner off the middle, so that the gust
 * meets the wall on one side first); the guards, each a bearing in turns about the banner and how far from
 * it, a share of the gust's reach.
 */
const ROAR = {
  stand: { x: -0.22, y: -0.12 }, rider: { x: 0.5, y: 0.42 },
  guards: [[0.02, 0.3], [0.2, 0.5], [0.36, 0.22], [0.55, 0.42], [0.72, 0.34], [0.88, 0.62]],
} as const;

/** What `packState` builds: the state, the tick of the still, and the middle of each pack on the ground. */
export interface PackState { state: State; tick: number; at: { x: number; y: number }[] }

/** The state of a still: `aspect` is the window's width over its height. */
export function packState(asked: Asked, aspect: number): PackState {
  if (!levels.some((l) => l.code === asked.land)) throw new Error(`There is no land "${asked.land}": the lands are ${levels.map((l) => l.code).join(', ')}`);
  // The lay `status` may ask for a row of the field zoom's start list: the least or the greatest, as the data holds it.
  const rows = asked.lay === 'status' && asked.view !== undefined ? fieldZoomChoices(buildData()) : [];
  const zoomed = rows.length ? { fieldZoomStart: asked.view === 'closest' ? Math.min(...rows) : Math.max(...rows) } : {};
  if (asked.lay === 'status' && asked.chase !== undefined) {
    // THE CHASE (dev/status-chase.ts): a state of its own, made here with the modules that move it, at its first tick.
    // A ride OUTSIDE the players' way: the rules' own fixture, stepped on by the rules' loop; HAND-SET, and its films say so.
    const run = layStatusChase(makeFixture({ start: { view: viewOf(aspect), ...zoomed }, modules: chaseModules() }), asked.chase, asked.marks !== 'none');
    const stands = parseLevelId(run.state.meta.start.level);
    if (landCodeOf(stands.land) !== asked.land || (asked.level !== undefined && asked.level !== stands.level)) throw new Error(`The chase is laid on the fixture's own floor (${landCodeOf(stands.land)}, level ${stands.level}): it was asked on ${asked.land}${asked.level === undefined ? '' : `, level ${asked.level}`}`);
    // Where the window looks, the knight's place, then every hound's.
    return { state: run.state, tick: run.state.clock.tick, at: [{ x: run.state.view.x, y: run.state.view.y }, { x: run.state.rider.pos.x, y: run.state.rider.pos.y }, ...run.state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y }))] };
  }
  const { state, data } = makeFixture({ start: { view: viewOf(aspect), ...zoomed } });
  const start = state.meta.start;
  start.level = start.level.replace(landCodeOf(parseLevelId(start.level).land), asked.land) as typeof start.level;
  if (asked.level !== undefined) {
    const ref = parseLevelId(start.level);
    start.level = levelId({ land: ref.land, level: asked.level });
  }
  // The moment of the still: one second of the rules in; the marks' tells began at tick 0 and are half run.
  const tick = settingNumber('sim_step_hz');
  const v = state.view;
  const far = Math.max(v.w, v.h) * PACK.aside;
  const at = v.w >= v.h ? [{ x: -far, y: 0 }, { x: far, y: 0 }] : [{ x: 0, y: -far }, { x: 0, y: far }];
  const lay = (shape: HazardShape, cls: DamageClass, attack: string): void => {
    if (asked.marks === 'none') return;
    const live = asked.marks === 'live';
    // The rules' Hazard holds no shape with a hole yet (src/sim/contract/types.ts, Hazard.shape: AnyShape); the
    // scene's model reads one all the same (model.ts, wholeOf and holeOf of `h.shape`), so the page lays it so.
    addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: cls, phase: live ? 'live' : 'tell', shape: shape as AnyShape, liveAt: live ? 0 : tick * 2, endAt: tick * 4, once: false, own: {} });
  };
  // A frozen body, as the weapons' Freeze leaves one: stunned to the same tick, and shown as frozen.
  const hold = (e: Enemy): void => {
    if (asked.pack === 'held') { e.stunUntil = tick * 2; e.shown = ['frozen']; }
  };
  const dense = asked.lay === 'dense';
  if (dense) {
    // The smallest mark of the land under the densest pack the cap allows: one pack, where the ring's stands.
    const c = at[0]!;
    // The Raking Pair's cut is a Graze (ENEMIES-behaviours.md l.95: "Graze once").
    lay({ kind: 'sector', ...denseCone(c.x, c.y) }, 'Graze', 'dense cone');
    if (asked.pack !== 'none') {
      if (!asked.cap) throw new Error('The densest pack is asked with the name of its cap (cap_phone, cap_ipad or cap_computer)');
      for (const p of densePlaces(c.x, c.y, settingNumber(asked.cap))) hold(placeBoar(state, p.x, p.y));
      // THE MARK'S MAKER, for the cure's line (the lead's ruling of Dec 4, 2026, 4:34 PM MT: "NEVER ACROSS THE
      // MARK'S OWN MAKER"). PICK (the sheet's own; the ruling names no maker for a dev pack, and the card's
      // line, ENEMIES-behaviours.md l.95, says the cut is "a stationary ... Cone" and not where its maker
      // stands): the body whose middle lies nearest the cone's point. The rules' word for a maker is
      // Hazard.ownerId; no picture as built reads it for a cone (src/scenes/level/model.ts reads the owner
      // for a lane alone).
      const cone = state.hazards[state.hazards.length - 1];
      if (cone && cone.shape.kind === 'sector') {
        const point = cone.shape;
        let near: Enemy | null = null;
        for (const e of state.enemies) {
          if (near === null || Math.hypot(e.pos.x - point.x, e.pos.y - point.y) < Math.hypot(near.pos.x - point.x, near.pos.y - point.y)) near = e;
        }
        if (near) cone.ownerId = near.id;
      }
    }
  } else if (asked.lay === 'cleave') {
    // A LARGER CONE (the keeper's row O2649, cell 1: the growing fill of a cone; the dense cone above is the
    // land's smallest). The card is the Ironclad Captain's Heavy Cleave (game-plan/ENEMIES-elites.md l.32 on;
    // the keeper's sheet names it among the first level's cones): its reach, its breadth and its class are
    // the data's, read by the names the elites' hand reads them by (src/sim/enemies/elites/cards.ts,
    // coneCard), and held equal to the rules' own cone by tests/world/marks/cleave-lay.test.ts.
    // PICK (O2649's line of the plan words the look and not which cone a dev page shows; no line says where a
    // dev page lays one): this card, laid as the dense cone is laid, about the pack's middle and pointing up
    // the screen, at the page's own moment, nobody's (ownerId -1) and with no body. To undo: take this branch
    // and the word `cleave` of the lays out, and the test file with them.
    const c = at[0]!;
    const cls = eliteClass(CLEAVE);
    if (cls === null) throw new Error(`The card "${CLEAVE}" names no class`);
    const reach = eliteNumber(CLEAVE, 'reach_L');
    lay({ kind: 'sector', x: c.x, y: c.y + reach / 2, rInner: 0, rOuter: reach, dir: -Math.PI / 2, halfAngle: radians(eliteNumber(CLEAVE, 'cone_deg')) / 2 }, cls, 'cleave cone');
  } else if (asked.lay === 'every') {
    // The cap of bodies where the densest pack stands, and of each body one mark: the land's smallest (the
    // Raking Pair's cone, a Graze as above), laid about its maker's own place as the dense cone is laid
    // about the pack's middle, and its maker's by the rules' word (Hazard.ownerId). With no body asked the
    // same marks are laid and nobody made them.
    const c = at[0]!;
    if (!asked.cap) throw new Error('The heaviest load of lines is asked with the name of its cap (cap_phone, cap_ipad or cap_computer)');
    for (const p of densePlaces(c.x, c.y, settingNumber(asked.cap))) {
      const maker = asked.pack === 'none' ? null : placeBoar(state, p.x, p.y);
      if (maker) hold(maker);
      lay({ kind: 'sector', ...denseCone(p.x, p.y) }, 'Graze', 'every cone');
      const cone = state.hazards[state.hazards.length - 1];
      if (maker && cone && asked.marks !== 'none') cone.ownerId = maker.id;
    }
  } else if (asked.lay === 'bar') {
    const c = at[0]!;
    lay({ kind: 'ring', ...packRing(c.x, c.y) }, 'Heavy', 'pack ring');
    if (asked.pack !== 'none') {
      const places = barPlaces(c.x, c.y);
      for (const p of places.behind) hold(placeHound(state, p.x, p.y));
      hold(placeHound(state, places.elite.x, places.elite.y, 'elite'));
    }
  } else if (asked.lay === 'slabs') {
    // A lord's hazards as his frame lays them (src/sim/boss/lords/frame.ts, lay: owner 'boss', the card's
    // name and class, once, `own.card`; archon.ts: `own.part`), but for the lord himself: none stands here
    // (ownerId -1), and no strength is written (the page hurts nobody). All four are told to one tick
    // (archon.ts, tell: every slab is laid to `strikeAt`); at the strike's first tick the first pair is live.
    if (asked.marks !== 'none') {
      const card = slabCard();
      const live = asked.marks === 'live';
      const liveAt = live ? tick : tick * 2;
      at.forEach((c, k) => {
        for (const slab of slabBoard(card, c, k > 0)) {
          addHazard(state, {
            ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: live && slab.part === 'first' ? 'live' : 'tell',
            shape: slab.shape, liveAt, endAt: liveAt + Math.round(card.strikeS * tick), once: true, own: { card: card.code, part: slab.part },
          });
        }
      });
    }
  } else if (asked.lay === 'patch') {
    // The row lies across the window where the first pack would stand, level with the screen: its first
    // patch farthest from the rider, the row toward him (card M3: "toward the rider").
    const card = patchCard();
    const c = at[0]!;
    const half = ((card.count - 1) * card.spacingL) / 2;
    const mid = asked.place ?? (v.w >= v.h ? c : { x: 0, y: c.y });
    const row = patchRow(card, { x: mid.x - half, y: mid.y }, 0);
    if (asked.marks !== 'none') layPatches(state, card, row, tick, asked.marks === 'live', asked.spent ?? 0, asked.word !== false);
    if (asked.pack !== 'none') {
      // A body on a patch's middle, one where two patches overlap and one on a patch's rim.
      hold(placeHound(state, row[1]!.x, row[1]!.y));
      hold(placeHound(state, (row[2]!.x + row[3]!.x) / 2, row[2]!.y));
      hold(placeHound(state, row[0]!.x, row[0]!.y - card.radiusL));
    }
    return { state, tick, at: row };
  } else if (asked.lay === 'barrel') {
    const card = barrelCard();
    // The ring's middle: up and to the right of the rider by shares of its radius, so that the rider stands
    // inside it (card Bo4, "What the rider does: leave the ring") and its whole rim is in both windows.
    const spot = asked.place ?? { x: card.radiusL * BARREL.right, y: -card.radiusL * BARREL.up };
    const left = asked.first ? (card.tellS + settingNumber('boss_first_loop_extra_tell_s')) / card.markS : asked.left ?? card.marks;
    if (asked.marks !== 'none') layBarrel(state, card, spot, tick, asked.marks === 'live', left, asked.word !== false);
    if (asked.pack !== 'none') {
      // A body on the rim at each of four bearings: with the time of one mark and a half left, on the mark
      // that stands, in a gap, on the burning end and on a burnt mark.
      for (const turn of BARREL.bodies) hold(placeHound(state, spot.x + Math.cos(turn * Math.PI * 2) * card.radiusL * BARREL.out, spot.y + Math.sin(turn * Math.PI * 2) * card.radiusL * BARREL.out));
    }
    return { state, tick, at: [spot] };
  } else if (asked.lay === 'entry') {
    const card = callCard(asked.call ?? 'arms');
    const r = settingNumber('boss_arena_radius_L');
    const off = asked.riderAt ?? ENTRY.rider;
    const rider = { x: off.x * r, y: off.y * r };
    const laid = layCall(state, card, { middle: { x: 0, y: 0 }, rider, tick, live: asked.marks === 'live', share: asked.share ?? 0, body: asked.nobody !== true, kept: asked.word !== false });
    if (asked.pack !== 'none') {
      // A helper on each mark, as it steps in (bodies of the pack, laid by hand: the land's own guards and Fliers are the roles').
      laid.marks.forEach((m, k) => hold(k % 2 === 0 ? placeHound(state, m.x, m.y) : placeBoar(state, m.x, m.y)));
    }
    const look = asked.near ? rider : { x: 0, y: 0 };
    state.view.x = look.x;
    state.view.y = look.y;
    // The ring's middle, the rider's place, then every mark: the sheet reads the picture there.
    return { state, tick, at: [{ x: 0, y: 0 }, rider, ...laid.marks] };
  } else if (asked.lay === 'gust') {
    const r = settingNumber('boss_arena_radius_L');
    const rider = { x: ROAR.rider.x * r, y: ROAR.rider.y * r };
    const stand = { x: ROAR.stand.x * r, y: ROAR.stand.y * r };
    const laid = layRoar(state, { middle: { x: 0, y: 0 }, stand, rider, tick, live: asked.marks === 'live', share: asked.share ?? 0, body: asked.nobody !== true, past: asked.past, carry: asked.carry });
    const guards: { x: number; y: number }[] = [];
    if (asked.pack !== 'none') {
      // The guards (bodies of the pack, laid by hand: the land's own guards are the roles'), inside the ring.
      ROAR.guards.forEach(([turn, share], k) => {
        const a = turn * Math.PI * 2;
        const g = { x: stand.x + Math.cos(a) * share * laid.reach, y: stand.y + Math.sin(a) * share * laid.reach };
        if (Math.hypot(g.x, g.y) >= r) return;
        guards.push(g);
        hold(k % 2 === 0 ? placeHound(state, g.x, g.y) : placeBoar(state, g.x, g.y));
      });
    }
    const look = asked.near ? rider : { x: 0, y: 0 };
    state.view.x = look.x;
    state.view.y = look.y;
    // The ring's middle, the rider's place, the banner's foot, a point of the ring wall, then every guard: the
    // sheet reads the picture there.
    return { state, tick, at: [{ x: 0, y: 0 }, rider, stand, { x: r, y: 0 }, ...guards] };
  } else if (asked.lay === 'lane') {
    const which = asked.lane ?? 'charge';
    const card = laneCardOf(which);
    const wide = v.w >= v.h;
    const way = (wide ? LANE.wayWide : LANE.wayTall) * Math.PI * 2;
    const u = { x: Math.cos(way), y: Math.sin(way) };
    const short = Math.min(v.w, v.h);
    const live = asked.marks === 'live';
    // A Cut-in runs its card's length from its maker's feet; a crossing from beyond one edge of the window to beyond the other.
    const long = which === 'charge' ? card.reachL : Math.hypot(v.w, v.h) + card.wideL * 2;
    // The rider stays where the fixture put him, and the lane is laid by him: a Cut-in's far end beside him
    // (it locks toward him and he rides sideways out), a crossing's middle beside him.
    const painted = card.wideL / 2 + settingNumber('mark_paint_outset_L');
    const rider = { x: state.rider.pos.x, y: state.rider.pos.y };
    const near = { x: rider.x + u.y * painted * LANE.riderAside, y: rider.y - u.x * painted * LANE.riderAside };
    const mid = which === 'charge' ? { x: near.x - u.x * long / 2, y: near.y - u.y * long / 2 } : near;
    const from = { x: mid.x - u.x * long / 2, y: mid.y - u.y * long / 2 };
    // The window: the lane's middle at the lay's own place in it.
    state.view.x = mid.x - LANE.middle.x * short;
    state.view.y = mid.y - LANE.middle.y * short;
    const maker = which === 'charge' && asked.pack !== 'none' ? placeHound(state, from.x, from.y, 'elite') : null;
    if (maker) hold(maker);
    if (asked.marks !== 'none') layLane(state, { which, from, way, long, tick, live, share: asked.share ?? 0, maker: maker ? maker.id : -1 });
    const bodies: { x: number; y: number }[] = [];
    if (asked.pack !== 'none') {
      if (which === 'charge') bodies.push({ x: from.x + u.x * long * LANE.on, y: from.y + u.y * long * LANE.on });
      else for (const [along, aside] of LANE.crossing) bodies.push({ x: mid.x + u.x * along * Math.max(v.w, v.h) - u.y * aside * card.wideL / 2, y: mid.y + u.y * along * Math.max(v.w, v.h) + u.x * aside * card.wideL / 2 });
      bodies.forEach((b, k) => hold(which === 'charge' || k % 2 === 0 ? placeHound(state, b.x, b.y) : placeBoar(state, b.x, b.y)));
    }
    // The lane's middle, its first end, the rider's place, then every body on it: the sheet reads the picture there.
    return { state, tick, at: [mid, from, rider, ...bodies] };
  } else if (asked.lay === 'sweep') {
    const card = sweepCardOf(asked.sweep ?? 'V1');
    const aim = sweepAim(card.wide, v.w < v.h, card.disk);
    const u = { x: Math.cos(aim), y: Math.sin(aim) };
    if (card.disk > 0) {
      // A reverse cone with a disk (A6): the rider stays where the fixture put him, in the disk; the lord's
      // middle lies up the cone's way from him, and the cone runs on, straight away from the rider.
      const rider = { x: state.rider.pos.x, y: state.rider.pos.y };
      const gap = card.disk * SWEEP_LAY.gapOfDisk;
      const apex = { x: rider.x + u.x * gap, y: rider.y + u.y * gap };
      const look = (gap + card.reach - card.disk) / 2;
      state.view.x = rider.x + u.x * look;
      state.view.y = rider.y + u.y * look;
      if (asked.marks !== 'none') laySweep(state, card, { at: apex, aim, tick, live: asked.marks === 'live', share: asked.share ?? 0, spent: asked.spent ?? 0, whole: asked.part === true && asked.word !== false, rider });
      // He faces the locked rider: his back to the cone.
      if (asked.lord === true) layLord(state, data, apex, aim + Math.PI, true);
      const end = (a: number): { x: number; y: number } => ({ x: apex.x + Math.cos(a) * card.reach, y: apex.y + Math.sin(a) * card.reach });
      return { state, tick, at: [apex, rider, end(aim), end(aim - card.turn * card.full / 2), end(aim + card.turn * card.full / 2)] };
    }
    // The rider stays where the fixture put him, and the fan is laid over him: its apex up the aim from him.
    // (Of a beam's cone `apex` is the lord's front foot, which the beam turns about; the fan's own point lies behind it.)
    const rider = { x: state.rider.pos.x, y: state.rider.pos.y };
    const apex = { x: rider.x - u.x * card.reach * SWEEP_LAY.rider + u.y * card.reach * SWEEP_LAY.aside, y: rider.y - u.y * card.reach * SWEEP_LAY.rider - u.x * card.reach * SWEEP_LAY.aside };
    state.view.x = apex.x + u.x * card.reach * SWEEP_LAY.look;
    state.view.y = apex.y + u.y * card.reach * SWEEP_LAY.look;
    if (asked.marks !== 'none') {
      const live = asked.marks === 'live';
      // One tick of the strike, or of the tell, as a share of it (the rules' ticks in a second: `tick`).
      const one = 1 / Math.max(1, Math.round((live ? card.strikeS : card.tellS) * tick));
      for (let k = 0; k < Math.max(1, Math.round(asked.fans ?? 1)); k++) {
        laySweep(state, card, { at: apex, aim: aim + (k * Math.PI) / 2, tick, live, share: (asked.share ?? 0) + (live ? 0 : k * one), spent: (asked.spent ?? 0) + (live ? k * one : 0), whole: asked.part === true && asked.word !== false, stone: asked.stone === true });
      }
    }
    if (asked.lord === true) layLord(state, data, apex, aim);
    // The apex, the rider's place, then the far end of the fan's middle line and of its two sides (the side
    // the blade enters at first): the sheet reads the picture there.
    const back = backOf(card);
    const point = { x: apex.x - u.x * back, y: apex.y - u.y * back };
    const end = (a: number): { x: number; y: number } => ({ x: point.x + Math.cos(a) * (card.reach + back), y: point.y + Math.sin(a) * (card.reach + back) });
    return { state, tick, at: [point, rider, end(aim), end(aim - card.turn * card.full / 2), end(aim + card.turn * card.full / 2)] };
  } else if (asked.lay === 'edge') {
    // The cut ends of a mark's edge lines (dev/edge-lay.ts): the knight at `place`, the window on him; `marks`
    // 'none', no disk; `cut` false, no weapon's look; `step`, the ticks of the cut's time that are run.
    const mid = asked.place ?? { x: 0, y: 0 };
    state.view.x = mid.x;
    state.view.y = mid.y;
    const laid = layEdge(state, mid, tick, (x, y, elite) => placeHound(state, x, y, elite ? 'elite' : 'regular'), { marks: asked.marks !== 'none', cut: asked.cut !== false, since: Math.max(0, Math.round(asked.step ?? 0)), crowd: asked.crowd, ...(asked.walk !== undefined ? { walk: asked.walk } : {}), ...(asked.laneEnd === 'round' || asked.laneEnd === 'square' ? { lane: asked.laneEnd } : {}), ...(asked.closing === true ? { closing: true, ...(asked.closingWay !== undefined ? { closingWay: asked.closingWay } : {}) } : {}), ...(asked.worst !== undefined ? { worst: asked.worst, over: asked.over === true, elite: asked.elite === true } : {}) });
    // The knight's feet, the hound's, then the disk's middle: the sheet reads the picture there.
    return { state, tick: tick + (asked.closing === true ? Math.round(asked.walk ?? 0) : Math.max(0, Math.round(asked.walk ?? 0))), at: [mid, laid.maker, laid.middle, ...laid.crowd] };
  } else if (asked.lay === 'status') {
    const body = (x: number, y: number, kind: 'hound' | 'elite' | 'boar'): Enemy => kind === 'boar' ? placeBoar(state, x, y) : placeHound(state, x, y, kind === 'elite' ? 'elite' : 'regular');
    if (asked.walk !== undefined) {
      // The walk for a film (dev/status-lay.ts, STATUS_WALK): the step asked, the state's clock so many ticks on.
      const walk = Math.max(0, Math.round(asked.walk));
      const walked = layStatusWalk(state, asked.marks !== 'none', walk, body);
      state.view.x = walked.middle.x;
      state.view.y = walked.middle.y;
      // Where the window looks, the knight's place, then every walker's.
      return { state, tick: tick + walk, at: [walked.middle, { x: state.rider.pos.x, y: state.rider.pos.y }, ...walked.bodies] };
    }
    if (asked.close === true || asked.close === 'same' || asked.close === 'huddle') {
      // Foes that stand close (dev/status-lay.ts, STATUS_CLOSE): where the window looks, the knight's place, then every body's.
      const near = layStatusClose(state, asked.marks !== 'none', body, asked.pips !== undefined, asked.only, asked.close === true ? 'groups' : asked.close);
      state.view.x = near.middle.x;
      state.view.y = near.middle.y;
      return { state, tick, at: [near.middle, { x: state.rider.pos.x, y: state.rider.pos.y }, ...near.bodies] };
    }
    if (asked.spots !== undefined) {
      // Plain hounds at the places handed (dev/status-lay.ts, layStatusSpots): where the window looks, the knight's place, then every body's.
      const spots = layStatusSpots(state, asked.marks !== 'none', body, asked.spots, asked.pips !== undefined);
      state.view.x = spots.middle.x;
      state.view.y = spots.middle.y;
      return { state, tick, at: [spots.middle, { x: state.rider.pos.x, y: state.rider.pos.y }, ...spots.bodies] };
    }
    const laid = layStatus(state, asked.marks !== 'none', body, asked.pips !== undefined, asked.bar, asked.barShown);
    if (asked.bar !== undefined && asked.barFoes !== true) laid.middle.y -= STATUS_BAR.up;
    state.view.x = laid.middle.x;
    state.view.y = laid.middle.y;
    // The grid's middle, the knight's place, then every body's: the sheet reads the picture there.
    return { state, tick, at: [laid.middle, { x: state.rider.pos.x, y: state.rider.pos.y }, ...laid.bodies] };
  } else if (asked.lay === 'snag') {
    const card = snagCard();
    const mid = asked.place ?? { x: 0, y: 0 };
    // The window looks at the snag: the rider stands where the level began, in the picture or out of it.
    state.view.x = mid.x;
    state.view.y = mid.y;
    if (asked.marks !== 'none') {
      const step = Math.max(0, Math.round(asked.step ?? 0));
      laySnag(state, card, mid, asked.marks === 'tell' ? tick - step : tick - card.tellTicks - step, tick);
    }
    return { state, tick, at: [mid] };
  } else if (asked.lay === 'spark') {
    const card = sparkCard();
    const mid = asked.place ?? { x: 0, y: 0 };
    // The window looks at the pop: the rider stands where the level began, in the picture or out of it.
    state.view.x = mid.x;
    state.view.y = mid.y;
    if (asked.marks !== 'none') {
      const born = tick - Math.max(0, Math.round(asked.step ?? 0));
      const pops = asked.heap === true ? heapOf(card, mid, born) : [{ x: mid.x, y: mid.y, born, link: asked.link !== false }];
      layPops(state, card, pops, tick);
      // A danger ring laid after the pops, its middle a radius aside: half over the heap.
      if (asked.washed === true) lay({ kind: 'circle', x: mid.x + card.radiusL, y: mid.y, r: card.radiusL }, 'Heavy', 'a danger ring over the pops');
    }
    return { state, tick, at: [mid] };
  } else if (asked.lay === 'teeth') {
    const card = teethCardOf();
    // The rider stays where the fixture put him: the gap's middle lies a little up the screen from him.
    const rider = { x: state.rider.pos.x, y: state.rider.pos.y };
    const middle = { x: rider.x, y: rider.y - card.gap * TEETH_LAY.rider };
    const laid = layTeeth(state, data, parseLevelId(state.meta.start.level).land, card, { middle, tick, live: asked.marks === 'live', share: asked.share ?? 0 }, asked.wired === true ? 'teeth' : undefined);
    if (asked.marks === 'none') state.hazards.length = 0;
    // The row at the screen's right, and the lord up the gate line from the gap, facing down it.
    const right = laid.ends[0]!.x > laid.ends[1]!.x ? laid.ends[0]! : laid.ends[1]!;
    const left = right === laid.ends[0] ? laid.ends[1]! : laid.ends[0]!;
    if (asked.lord === true) layLord(state, data, { x: middle.x, y: middle.y - card.gap * TEETH_LAY.lord }, Math.PI / 2);
    state.view.x = asked.end === true ? right.x - v.w * TEETH_LAY.end : middle.x;
    state.view.y = middle.y;
    // The gap's middle, the rider's place, the two rows' far ends (the right one first), and the right row's first end.
    return { state, tick, at: [middle, rider, right, left, { x: middle.x + card.gap / 2, y: middle.y }] };
  } else if (asked.lay === 'toll') {
    // The Drowned Baron's B5 The Toll Returns (dev/toll-lay.ts): the seal at `place` (left out: the window's
    // middle on the ground as the fixture set it), the rider in the dry notch, the window on the seal; `beat`
    // and `share`, the moment of the still; `marks` 'none', no mark.
    const card = tollCardOf();
    const seal = asked.place ?? { x: state.view.x, y: state.view.y };
    if (asked.marks !== 'none') layToll(state, card, { middle: seal, tick, beat: asked.beat ?? 'tell', share: asked.share ?? 0 });
    const way = TOLL_LAY.notchTurn * Math.PI * 2;
    const rider = { x: seal.x + Math.cos(way) * card.reach * TOLL_LAY.rider, y: seal.y + Math.sin(way) * card.reach * TOLL_LAY.rider };
    state.rider.pos = { ...rider };
    state.rider.prev = { ...rider };
    state.view.x = seal.x;
    state.view.y = seal.y;
    // The seal, then the rider's place.
    return { state, tick, at: [seal, rider] };
  } else if (asked.lay === 'preview') {
    // The plan's two attacks that show a mark as a preview (dev/preview-lay.ts), HAND-SET about the window's
    // middle on the ground as the fixture set it, so that every corner of the outlines stands in the window:
    // the X's two lanes as long as the window's short side lets at the lay's own turn; First Light's ring as
    // broad as the short side lets. The rider on the crossing (the X is laid through him); under First Light
    // in a first gap, on the floor under the preview. `marks` 'none', no mark.
    const which = asked.preview ?? 'cross';
    const middle = { x: state.view.x, y: state.view.y };
    const way = PREVIEW_LAY.turn * Math.PI * 2;
    const outset = settingNumber('mark_paint_outset_L');
    const short = Math.min(v.w, v.h);
    const reach = which === 'cross'
      ? (short - (crossCardOf().wideL / 2 + outset + PREVIEW_LAY.edge) * 2) / Math.cos(way)
      : short / 2 - outset - PREVIEW_LAY.edge;
    if (asked.marks !== 'none') layPreview(state, { which, middle, way, reach, tick, share: asked.share ?? 0, ...(asked.later !== undefined ? { later: asked.later } : {}) });
    const aside = way + Math.PI / 2;
    const rider = which === 'cross' ? { ...middle } : { x: middle.x + Math.cos(aside) * reach * PREVIEW_LAY.rider, y: middle.y + Math.sin(aside) * reach * PREVIEW_LAY.rider };
    state.rider.pos = { ...rider };
    state.rider.prev = { ...rider };
    // The middle, then the rider's place.
    return { state, tick, at: [middle, rider] };
  } else if (asked.lay === 'trail') {
    const laid = layTrail(state, v.w >= v.h, asked.ridden ?? 0, asked.on === true, asked.nobody !== true);
    // The Runner's place, then every place of its trail, nearest first: the sheet reads the picture there.
    return { state, tick, at: [{ x: laid.runner.pos.x, y: laid.runner.pos.y }, ...laid.trail.map((p) => ({ x: p.x, y: p.y }))] };
  } else if (asked.lay === 'quake') {
    // THE BOGGART'S QUAKE WITH ITS STRIP (the keeper's rows O2625 and O2626: the picture of the strip's near end
    // and of an arrowhead the strip's side cuts). The hazard is THE RULES' OWN, whole: one tick of the tell and
    // one of the strike of the plain Boggart's Quake with the knight behind the stone, kept in
    // dev/quake-strip.json and held equal to the rules' ride by tests/world/marks/quake-wired.test.ts. This
    // page runs no rules, and nothing of the rules' lay is written again here.
    // PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.53 and l.56 word the strip; no line of the plan says
    // how a dev page shows it): the hazard is moved whole so that the rider stands in the strip's middle, and
    // its ticks so that the kept tick is the page's; no stone, no Boggart and no ring stand here (ownerId -1,
    // as every mark of this page; no wall cuts the mark). To undo: take this branch, the word `quake` of the
    // lays and dev/quake-strip.json out, and the test's clauses of the lay with them.
    if (asked.marks !== 'none') {
      const live = asked.marks === 'live';
      const kept = live ? QUAKE.strike : QUAKE.tell;
      const h = structuredClone(kept.hazard) as unknown as { ownerId: number; shape: { of: { x: number; y: number }; hole: { x: number; y: number } }; mark: { shape: { x: number; y: number }; from: number }; liveAt: number; endAt: number; tellAt: number };
      const dx = state.rider.pos.x - h.shape.hole.x;
      const dy = state.rider.pos.y - h.shape.hole.y;
      const dt = tick - ((live ? h.liveAt : h.tellAt) + kept.k);
      for (const place of [h.shape.of, h.shape.hole, h.mark.shape]) {
        place.x += dx;
        place.y += dy;
      }
      h.liveAt += dt;
      h.endAt += dt;
      h.tellAt += dt;
      h.mark.from += dt;
      h.ownerId = -1;
      addHazard(state, h as unknown as Omit<Hazard, 'id'>);
    }
    // The strip's middle, where the rider stands: the sheet reads the picture about it.
    return { state, tick, at: [{ x: state.rider.pos.x, y: state.rider.pos.y }] };
  } else if (asked.lay === 'holed') {
    const c = at[0]!;
    const strip = holedStrip(c.x, c.y);
    // No body made it (ownerId -1, as every mark of this page but the dense cone): the line is laid whole.
    lay(shapeHoled({ kind: 'ring', ...packRing(c.x, c.y) }, shapeBox(strip.x0, strip.y0, strip.x1, strip.y1, strip.half)), 'Heavy', 'pack holed ring');
    if (asked.pack !== 'none') {
      for (const p of thinPlaces('ring', c.x, c.y)) hold(placeHound(state, p.x, p.y));
      for (const p of holedPlaces(c.x, c.y)) hold(placeHound(state, p.x, p.y));
    }
  } else {
    lay({ kind: 'ring', ...packRing(at[0]!.x, at[0]!.y) }, 'Heavy', 'pack ring');
    lay({ kind: 'capsule', ...packLane(at[1]!.x, at[1]!.y) }, 'Hit', 'pack lane');
    if (asked.pack !== 'none') {
      if (asked.lay === 'thin') {
        for (const p of thinPlaces('ring', at[0]!.x, at[0]!.y)) hold(placeHound(state, p.x, p.y));
        for (const p of thinPlaces('lane', at[1]!.x, at[1]!.y)) hold(placeHound(state, p.x, p.y));
      } else {
        for (const c of at) {
          for (const p of packPlaces(c.x, c.y)) hold(placeHound(state, p.x, p.y));
        }
      }
    }
  }
  return { state, tick, at: dense || asked.lay === 'bar' || asked.lay === 'holed' || asked.lay === 'every' ? at.slice(0, 1) : at };
}
