// The numbers and the colours of the marks on the ground (Q6; work/SAMPLE-MAP.md 3.2, P7). Every number of
// the game is read here by its name from src/data: the plan's numbers of the paint (the wash, the edges, the
// laws of the Disk's and the Cone's fronts, the two neutral colours) by the names of the data's DV18
// (kit/REQUESTS.md R31). What stands only in research/round6/tools/mark_paint.py (the shockwave's law, the
// band's material, the cue's arcs, the ring's ticks) and what is measured off an approved picture stays
// below once each, as a PICK with its file and line.
import { kitCardNumber, kitNumber, planTable, proseNumber, rosters, settingFlag, settingNumber, settingOfLand, settingWord, views } from '../../data/index';

/** The four colours of a danger palette (GAME-PLAN-settings.md l.195 on, the table `danger_mark_palette`). */
export interface DangerPalette {
  /** `Dark outer rim`: the dark outer edge and the surround of a front's pale line. */
  readonly rim: number;
  /** `Core stroke`: the filled part of a front. */
  readonly core: number;
  /** `Translucent fill`: the wash. */
  readonly fill: number;
  /** `Bright interior motion`: the pale inner edge and the pale line of a front. */
  readonly bright: number;
}

const HEX = /#([0-9A-Fa-f]{6})/;

function colourOf(cell: string, what: string): number {
  const m = HEX.exec(cell);
  if (!m) throw new Error(`The marks read no colour in "${cell}" (${what})`);
  return Number.parseInt(m[1]!, 16);
}

/** The danger palette of a name, read from the plan's own table by the heads of its columns. */
export function dangerPalette(name: string): DangerPalette {
  for (const table of planTable('GAME-PLAN-settings').tables) {
    const head = table.header;
    const first = head[0] ?? '';
    if (!first.includes('danger_mark_palette')) continue;
    const col = (word: string): number => {
      const i = head.findIndex((h) => h.startsWith(word));
      if (i < 0) throw new Error(`The table of danger palettes has no column "${word}"`);
      return i;
    };
    const rim = col('Dark outer rim');
    const core = col('Core stroke');
    const fill = col('Translucent fill');
    const bright = col('Bright interior motion');
    for (const row of table.rows) {
      if (!(row[0] ?? '').includes('`' + name + '`')) continue;
      return { rim: colourOf(row[rim]!, name), core: colourOf(row[core]!, name), fill: colourOf(row[fill]!, name), bright: colourOf(row[bright]!, name) };
    }
    throw new Error(`The table of danger palettes has no row "${name}"`);
  }
  throw new Error('GAME-PLAN-settings has no table of danger palettes');
}

/** The numbers a mark is painted by, made once (`paintNumbers`). Lengths in L, widths of the screen in points. */
export interface PaintNumbers {
  readonly palette: DangerPalette;
  /** `mark_paint_outset_L`: how far the card's shape is grown. */
  readonly outsetL: number;
  /** The dark outer edge in L (BALANCE-feel.md l.160) and its floor in points (`danger_border_min_pt`). */
  readonly darkL: number;
  readonly darkPt: number;
  /** What `Highlight enemy attacks` adds to the dark edge, in points. */
  readonly highlightDarkPt: number;
  /** The pale inner edge and a front's pale line: their share of the dark edge, and their floor in points. */
  readonly paleShare: number;
  readonly palePt: number;
  /** `front_surround_L` and its floor in device pixels (GAME-PLAN-settings.md l.144, "never under 2 px"). */
  readonly surroundL: number;
  readonly surroundPx: number;
  /** `cone_front_inset_L`, and the Cone's arc: the angle left at each side, in radians. */
  readonly coneInsetL: number;
  readonly coneSideRad: number;
  /** `Highlight enemy attacks` as the plan starts it; on, the wash below already holds what it adds. */
  readonly highlight: boolean;
  /** The wash at the tell's first frame and what it climbs by to release, as shares. */
  readonly washFrom: number;
  readonly washClimb: number;
  /** The strength of `Core stroke` in the filled part of a front, laid over the wash. */
  readonly coreStrength: number;
  /**
   * The strength of `Core stroke` in a lingering patch's stripes. PICK 36 (GAME-PLAN-settings.md l.137: "a
   * patch's stripes are `Core stroke` at 0.82 strength", by its name of the data): the plan's own, in both
   * looks. The approved look's lower strength (FILL_STRENGTH) was MEASURED off the approved FX6-3's whole
   * fill; no approved picture shows a patch, and a stripe is a line between plain gaps, not a fill.
   */
  readonly stripeStrength: number;
  /** The brightening of a lane's fill toward its head: how far behind the head it starts, in L, and its strength at the head. */
  readonly glowReachL: number;
  /**
   * The same on a round front (a Disk's fill, a shockwave's, a ring's): how far behind the head it starts,
   * as a share of the head's own radius, so that a front that grows makes no shape of its own.
   */
  readonly glowShare: number;
  readonly glowMost: number;
  /** The colour of the outer edge line and of a front's surround. */
  readonly edge: number;
  /** Whether a lane is painted with square ends (the rectangle that holds the capsule, grown with round corners). */
  readonly squareLanes: boolean;
  /** The boss's ring: the band's width outside the wall, and its share of strength in the warning. */
  readonly arenaBandL: number;
  readonly arenaWarningShare: number;
}

// The plan writes the wash and what the switch adds to it in per cent (GAME-PLAN-settings.md l.118, l.44):
// a share is a hundredth of it.
const PER_CENT = 100;
// THE LOOK OF A FRONT, RULED (the lead's mail of Dec 3, 2026, 3:10 AM MT; kit/00-README.md l.46: "Words and
// an approved picture disagree: the picture wins"). GAME-PLAN-settings.md l.137 writes the fill of a front as
// "`Core stroke` at 0.82 strength"; the approved FX6-3 moments show the ground through the fill, a fill that
// brightens to its head, an outer edge of full crimson and a lane with square ends. The painter is built to
// the picture in its fill and its square ends; the edge was ruled back to the plan's (EDGE_IN_USE, below).
// What the plan words stays here by its name, not in use, so that the turn back is one line.
// MEASURED off references/approved/ FX6-3 moments 1 to 3 by src/world/marks/dev/measure.py (its lines are in
// work/reports/marks_painter.md), on the part of the lane no body stands on:
//   - the fill at its tail is `Core stroke` at 0.55 against the floor beside the lane, and at 0.32 against the
//     wash of moment 1 at the same place. The fill is laid over the wash (l.137's order), so 0.32 is laid.
const FILL_STRENGTH = 0.32;
//   - the fill brightens toward the head: `Bright interior motion` over it, nothing 0.22 of the lane's length
//     behind the head, 0.47 to 0.49 at 0.10 to 0.08 behind, more at the head's own line. The approved lane is
//     the fixture's 3.20 L (mark_paint.py l.74), so the reach is 0.22 x 3.20 L; it is laid in steps that rise
//     evenly to 0.5 at the head.
const GLOW_REACH_SHARE = 0.22;
const GLOW_REACH_L = GLOW_REACH_SHARE * 3.2;
//   - on a round front the brightening is far narrower. MEASURED off references/approved/ FX6-7 and FX6-9,
//     moment 2 against moment 3, by src/world/marks/dev/measure-round.py (its lines are in
//     work/reports/marks_painter.md): on the Disk (FX6-7) nothing 0.08 of the head's radius behind the head,
//     0.08 at 0.06, 0.23 at 0.04, 0.46 at 0.02; on the shockwave (FX6-9) nothing 0.06 behind, 0.10 at 0.04,
//     0.29 at 0.02. PICK (kit/00-README.md l.46; the two measures): 0.07, the middle of the two reaches, of
//     the head's own radius, rising to the lane's 0.5 at the head (the Disk's measure; the shockwave's is
//     weaker).
const GLOW_ROUND_SHARE = 0.07;
const GLOW_MOST = 0.5;
const GLOW_PLAN = 0;
/** How many steps the brightening is laid in. */
export const GLOW_STEPS = 8;
//   - the outer edge line is #BC1436, #D11E41 and #CE134A in the three moments: the middle one of each
//     channel is laid for the palette `default`. The other palettes have no approved picture: theirs is the
//     plan's `Dark outer rim`. (The line inside it measures #FEF4F6 to #FFFFFF; the plan's `Bright interior
//     motion` is kept: nobody named it.)
const EDGE_APPROVED: Readonly<Record<string, number>> = { default: 0xce1441 };
// THE EDGE, RULED AGAIN (the lead's mail of Dec 3, 2026, 4:01 AM MT; the manager's mail BUILD-22, Dec 3, 2026,
// 3:39 AM MT, point 7: the picture approves one floor and the plan's checks hold on all eight): the approved
// crimson edge fails the plan's screen (GAME-PLAN-settings.md l.167, at least 3.0:1), MEASURED 1.74:1 on LA1's
// painted floor and 1.87:1 on land 8's, so the edge in use is the plan's `Dark outer rim` again. The crimson
// stays above by its name; this one line turns it on ('approved'), and a dev page turns it by `edgeLook`.
const EDGE_IN_USE: EdgeLook = 'plan';
//   - a lane's ends are square: the paint is the card's rectangle (the rectangle that holds the handed
//     capsule; a box of the contract is handed as the capsule that lies in it end to end,
//     src/scenes/level/footprint.ts, laneOf) grown by `mark_paint_outset_L` as a true offset, so its four
//     corners are round by that length (GAME-PLAN-settings.md l.132; the manager's BUILD-36, Dec 3, 2026,
//     4:54 PM MT: "the paint's corners are round, not square"). The rectangle holds the capsule, so the
//     paint holds the capsule grown by the same length: the area that hurts lies inside it whether the
//     rules carry the capsule or the card's rectangle, and no number of a card is changed.
const SQUARE_LANES = true;

/** `approved`: built to the approved picture (in use). `plan`: as the plan words it (the pair's lower half). */
export type PaintLook = 'approved' | 'plan';
/** `plan`: the plan's `Dark outer rim` (in use). `approved`: the crimson of the approved picture. */
export type EdgeLook = 'approved' | 'plan';
let look: PaintLook = 'approved';
let edge: EdgeLook = EDGE_IN_USE;
/** The outer edge in use; given one, sets it (a dev page, a test). The look `plan` wears the plan's rim always. */
export function edgeLook(next?: EdgeLook): EdgeLook {
  if (next !== undefined && next !== edge) {
    edge = next;
    made.clear();
    atStart = null;
  }
  return edge;
}
/** The look in use; given a look, sets it (a dev page, a test). */
export function paintLook(next?: PaintLook): PaintLook {
  if (next !== undefined && next !== look) {
    look = next;
    made.clear();
    atStart = null;
  }
  return look;
}
// THE RIM ACCENT (ENEMIES-animation.md l.86: "Strike frame 1 gives one small rim accent or release flash, not
// a second warning"; l.112: "Strike frame 1 shows the rim accent once"). PICK (those two lines; the plan
// sizes no accent): for the first tick of the rules a mark is live, its dark outer edge is laid in the
// palette's `Bright interior motion`, and nothing else of it changes: no shape grows, nothing is added.
// GAME-PLAN-settings.md l.36: `flashing` at `reduced` "drops bright strike flares" and at `off` "removes all
// flashes and uses steady outlines", so the accent is laid at `on` alone. The player's word is the sink's
// `flashing` (kit/REQUESTS.md, the marks' row of update 17; on main since T30); where no sink hands one the
// setting's own start is read.
export const ACCENT_TICKS = 1;
const FLASHING_ON = 'on';
/** Whether the strike's first frame wears its rim accent, by the word of `flashing` handed, or the setting's start. */
export function flashes(flashing?: string): boolean {
  return (flashing ?? settingWord('flashing')) === FLASHING_ON;
}

const made = new Map<string, PaintNumbers>();
let atStart: PaintNumbers | null = null;

/**
 * The numbers of the paint, read once from src/data for each pair of the two settings a player can turn:
 * `highlight` (`highlight_enemy_attacks`) and `name` (the word of `danger_mark_palette`), as the sink hands
 * them (kit/REQUESTS.md R30). Absent, each is the setting's own start.
 */
export function paintNumbers(highlightAttacks?: boolean, markPalette?: string): PaintNumbers {
  if (highlightAttacks === undefined && markPalette === undefined && atStart) return atStart;
  const highlight = highlightAttacks ?? settingFlag('highlight_enemy_attacks');
  const name = markPalette ?? settingWord('danger_mark_palette');
  const key = `${highlight ? 1 : 0}${name}`;
  const held = made.get(key);
  if (held) {
    if (highlightAttacks === undefined && markPalette === undefined) atStart = held;
    return held;
  }
  let palette: DangerPalette;
  try {
    palette = dangerPalette(name);
  } catch (fault) {
    // A word of the sink that the plan's table does not hold never throws a picture away: the setting's own
    // start is painted and the word is said once (it is held under its own key from here on). The setting's
    // own word with no row is a fault of the data and is thrown: the tests paint with it.
    if (markPalette === undefined || name === settingWord('danger_mark_palette')) throw fault;
    console.warn(`The marks have no danger palette "${name}": the setting's own, "${settingWord('danger_mark_palette')}", is painted in its place.`);
    const own = paintNumbers(highlightAttacks, settingWord('danger_mark_palette'));
    made.set(key, own);
    return own;
  }
  const approved = look === 'approved';
  const washFrom = proseNumber('mark_fill_from_pct');
  const numbers: PaintNumbers = {
    palette,
    outsetL: settingNumber('mark_paint_outset_L'),
    darkL: proseNumber('danger_border_L'),
    darkPt: settingNumber('danger_border_min_pt'),
    highlightDarkPt: proseNumber('highlight_dark_rim_add_pt'),
    paleShare: proseNumber('pale_edge_dark_share'),
    palePt: proseNumber('pale_edge_min_pt'),
    surroundL: settingNumber('front_surround_L'),
    surroundPx: proseNumber('front_surround_min_px'),
    coneInsetL: settingNumber('cone_front_inset_L'),
    coneSideRad: (proseNumber('cone_arc_side_deg') * Math.PI) / 180,
    highlight,
    washFrom: (washFrom + (highlight ? proseNumber('highlight_mark_fill_add_pct') : 0)) / PER_CENT,
    washClimb: (proseNumber('mark_fill_release_pct') - washFrom) / PER_CENT,
    coreStrength: approved ? FILL_STRENGTH : proseNumber('core_stroke_strength'),
    stripeStrength: proseNumber('core_stroke_strength'),
    glowReachL: GLOW_REACH_L,
    glowShare: GLOW_ROUND_SHARE,
    glowMost: approved ? GLOW_MOST : GLOW_PLAN,
    edge: approved && edge === 'approved' ? EDGE_APPROVED[name] ?? palette.rim : palette.rim,
    squareLanes: approved && SQUARE_LANES,
    arenaBandL: proseNumber('boss_arena_band_L'),
    arenaWarningShare: proseNumber('boss_arena_warning_band_strength_share'),
  };
  made.set(key, numbers);
  if (highlightAttacks === undefined && markPalette === undefined) atStart = numbers;
  return numbers;
}

// The laws of the fronts: where a front stands at a share p of its tell (0 at the first frame, 1 at release).

// A Disk's fill has the radius "(0.17 + 1.10 x progress) / 1.35 of the painted radius" and a Cone's arc
// "(0.25 + 0.46 x progress) / 0.71 of the distance from the apex to its stopping place"
// (GAME-PLAN-settings.md l.135): the three numbers of each by their names of the data, read once.
interface Law { readonly from: number; readonly run: number; readonly of: number }
let disk: Law | null = null;
let cone: Law | null = null;
const diskLaw = (): Law => (disk ??= { from: proseNumber('disk_front_from'), run: proseNumber('disk_front_run'), of: proseNumber('disk_front_of') });
const coneLaw = (): Law => (cone ??= { from: proseNumber('cone_front_from'), run: proseNumber('cone_front_run'), of: proseNumber('cone_front_of') });
// PICK (GAME-PLAN-settings.md l.136: a shockwave's radial fill is the fixture's of mark_paint.py, function
// `fixture`, "r = 1.18 + 4.64 * f" on a card of 6 L, "the same share of the painted footprint's ... radius
// as the fixture's is of the card's").
const SHOCK = { from: 1.18, run: 4.64, of: 6, hole: 1 } as const;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A Disk's fill: its radius as a share of the painted radius. */
export function diskShare(p: number): number { const l = diskLaw(); return (l.from + l.run * clamp01(p)) / l.of; }
/** A Cone's arc: its radius as a share of the way from the apex to its stopping place. */
export function coneShare(p: number): number { const l = coneLaw(); return (l.from + l.run * clamp01(p)) / l.of; }
/** A shockwave's fill: its radius as a share of the painted radius. */
export function shockShare(p: number): number { return (SHOCK.from + SHOCK.run * clamp01(p)) / SHOCK.of; }
/**
 * A ring's fill: how far its head stands across the band, from the painted hole to the painted rim, as a
 * share. PICK (GAME-PLAN-settings.md l.136, "the same share of the painted footprint's length or radius as
 * the fixture's is of the card's"): on a ring that lies far from its centre the share of the radius would
 * keep the head inside the hole for most of the tell, and the mark would tell no time; the share of the
 * band's width (the fixture's own: its band runs from 1 L to 6 L) is taken there instead.
 */
export function ringShare(p: number): number { return (SHOCK.from - SHOCK.hole + SHOCK.run * clamp01(p)) / (SHOCK.of - SHOCK.hole); }

// The neutral cue (GAME-PLAN-settings.md l.120: "a neutral graphite `#30343C` outer and off-white `#DEDFDD`
// inner"): the two colours of a cue that hurts nobody, by their names of the data (the settings
// `neutral_cue_outer_rgb` and `neutral_cue_inner_rgb`, each a word `#RRGGBB`).
// PICK (research/round6/tools/mark_paint.py l.339, fixture FX9-1: `#62584D` in the warning, `#6E644F`
// after): the material of the ring's band, a colour of paint that no table of src/data carries.
const rgb = (word: string): number => {
  if (!/^#[0-9A-Fa-f]{6}$/.test(word)) throw new Error(`The marks read no colour in "${word}"`);
  return parseInt(word.slice(1), 16);
};
// THE AURA'S OWN COLOUR (the lead's mail of Dec 4, 2026, 10:32 PM MT, answer 3: "The War Banner cue colour:
// YES your pick: a colour word of the aura own in the data, warm bone, read by name, no strength under 1").
// The plan words the aura's line "A broken, warm bone outline" (game-plan/ENEMIES-behaviours.md l.415) and
// "Broken warm bone-gold circle" (ENEMIES-elites.md l.43) and gives it no value; the cue's off-white
// (GAME-PLAN-settings.md l.120) stood MEASURED at 2.8 to 3.1:1 on land 1's floor, over the band of
// LEAD-RULINGS.md LR290 (3), 1.5:1 to 2.5:1.
// PICK 33 (no line of the plan names the word or gives it a value): the name `neutral_aura_inner_rgb` and
// its value are mine, laid by the pipeline's builder as a PICK of the data's picks and no setting (its mail of
// Dec 4, 2026, 10:44 PM MT: agent/data-views 7de59484, pipeline/picks.where.tsv; "a word no line of the plan
// gives stays out of settings.json"), read here from `views.picks` by its name. To undo: the word below.
// Until the picks hold the name, or where its word is no colour, the aura wears the cue's off-white: nothing
// throws (the lead's ruling: "a throw in a painter must never stop the picture").
export const AURA_INNER_NAME = 'neutral_aura_inner_rgb';
// THE COLOURS OF TWO AURAS THAT SAY WHICH THEY ARE (MARKS 204, Dec 9, 2026; the keeper's row O1738: "The
// Coven Mire-Witch's Drowned Toll aura is painted as the same off-white broken ring as the Alpha Dire Wolf's
// howl ring, where the plan names one bone-green and the other warm-ivory"; game-plan/ENEMIES-elites.md
// l.207 "one broken bone-green aura circle", l.120 "Broken warm-ivory howl ring"). The plan names each colour
// in words and gives it no value, as it does the aura's own, so each is read as the aura's own is: a word of
// the data's picks under a name of its own. PICK 86 (a), mine by Rule 24 (1): the two names below. NO VALUE
// IS LAID YET (the picks are the pipeline builder's; asked of him): until the picks hold a name, or where
// its word is no colour, that aura wears the aura's own colour above, and nothing throws. The Sun-Priestess's
// and the Chime Caller's auras are the plan's "bone-gold" (l.273, l.552), the aura's own word.
export const AURA_HOWL_INNER_NAME = 'neutral_aura_howl_inner_rgb';
export const AURA_TOLL_INNER_NAME = 'neutral_aura_toll_inner_rgb';
/**
 * The aura's pale inside as the data's picks hold it under AURA_INNER_NAME (src/data/views.ts, PickValue), else
 * the cue's off-white. With a `name` of its own (an aura that says which it is): the picks' word under that
 * name, else the aura's own as said.
 */
export function auraInnerOf(picks: Readonly<Record<string, unknown>>, name: string = AURA_INNER_NAME): number {
  const held = picks[name] as { value?: unknown } | null | undefined;
  const word = held && typeof held === 'object' ? held.value : undefined;
  if (typeof word === 'string' && /^#[0-9A-Fa-f]{6}$/.test(word)) return rgb(word);
  return name === AURA_INNER_NAME ? rgb(settingWord('neutral_cue_inner_rgb')) : auraInnerOf(picks);
}
export const NEUTRAL = { outer: rgb(settingWord('neutral_cue_outer_rgb')), inner: rgb(settingWord('neutral_cue_inner_rgb')), aura: auraInnerOf(views.picks.values), auraHowl: auraInnerOf(views.picks.values, AURA_HOWL_INNER_NAME), auraToll: auraInnerOf(views.picks.values, AURA_TOLL_INNER_NAME), bandWarning: 0x62584d, band: 0x6e644f } as const;

// The line of a holed mark's hole (R81; game-plan/boss-cards/LA7-gloaming-glade.md l.53: "The strip's edges
// are drawn with a thin ivory line, never the danger colour").
// PICK 26 (l.53 names the line ivory and gives it no value; game-plan/BALANCE-feel.md l.222 holds the plan's
// one ivory with a value, "the ivory companion, `#E7E6E1`", in the data under the name `edge_ivory_rgb`):
// `line` is that ivory. Its width is the mark's own pale edge (paint.ts, Widths.pale: half the dark edge, with
// its floor in points), the thinnest line a mark draws: l.53 says "thin" and no width, and the companion's
// own 0.0104 L (`edge_ivory_L`) is a body's hairline, under a pixel of the ground at game size.
// PICK 27 (no line of the plan; hole.ts): `rimOff` is how far, as a share of the pale edge, the round rim of a
// piece cut beside the hole may lie off its circle, where that rim is laid in straight pieces. The wash ends
// under the middle of the pale edge (paint.ts, paintDanger) and a front's fill under its own line, so a
// quarter of that edge is hidden by them.
// PICK 28 (no line of the plan; hole.ts, `lapped`; found on the sheet of Dec 4, 2026): `lap` is how far, as a
// share of one device pixel (the sink's `pixelL`), a straight piece of a cut at full strength, and one of
// the wash, is laid out over its neighbours at every side. The scene draws each part with hard edges, and
// where a corner of one piece lies on the side of another (a triangle here is laid as triangles with two
// equal sides: hole.ts, `triangle`) a pixel between them stays unpainted now and then. An eighth of a pixel
// closed them in the lines and in the wash of the sheet's stills (MEASURED by eye at 600 percent on the
// upright phone's still, Dec 4, 2026); no pixel's middle is reached that the piece did not already own or
// that its neighbour does not paint in the same colour. NOT MENDED BY IT: the fill, which the floor shows
// through, is laid side by side as before (a lap of it would be painted twice and stand darker), and keeps
// single pixels a shade off in the slices the hole meets (dev/hole-specks.py counts them). `lapMost`: no
// corner of a thin piece moves further than so many laps (half a device pixel); where a piece is lapped,
// a triangle with a corner under 30 degrees is first cut into pieces with their point at that corner
// (hole.ts, `sharp`), so that long thin pieces meet side to side and not corner to side.
export const STRIP = { line: rgb(settingWord('edge_ivory_rgb')), rimOff: 1 / 4, lap: 1 / 8, lapMost: 4 } as const;

// THE LANE'S WAY A: TWO TRAVELLING CHEVRONS (FX6-2 and FX6-4; game-plan/ENEMIES-behaviours.md l.48: "A:
// travelling chevrons, FX6-2/4 | Chevrons point along the attack path and reach the far rim at release";
// l.131, an elite's Cut-in: "two chevrons slide down the line and stop at the far rim"; l.115, the Crow
// Sweep: "moving chevrons cover the crossing"; GAME-PLAN-settings.md l.103: "Fixed footprint with moving Way
// A chevrons/ticks or Way B advancing fill"; l.136: "The fixtures are those of research/round6/tools/
// mark_paint.py (function fixture): a lane's chevrons ... A glyph's own size (a chevron's arms, a tick's
// length) and every line weight are not scaled"). The mapper's row O1630 ("a danger lane has no sign of its
// way"), the lead's order of Dec 5, 2026, 11:58 AM MT: "the lanes travelling chevrons as a SHEET FIRST (way
// A ...; no arrowhead, the plan has no line for one)". The numbers are the fixture's own, in L:
//   `count`: two (mark_paint.py l.284 and l.285: "s.chevron(x, 0, ...)" and "s.chevron(x - .24, 0, ...)").
//   `gapL`: the second stands so far behind the first (l.285, ".24").
//   `armL`, `clearL`: an arm reaches so far to each side of the lane's middle line, and no nearer the edge
//     than so far (l.284: "min(.24, half - .12)"; settings l.136: "What the fixture keeps at a set distance
//     from the shape's edge keeps that distance, in L, from the painted outline").
//   `back`, `tip`: a chevron's two arm ends lie so many arms behind the fixture's place of it and its point
//     so many ahead (l.253 to l.255: "(x - s * .65, y - s), (x + s * .55, y), (x - s * .65, y + s)").
//   `word`: the item's `mark` that says a lane's tell wears them. MINE UNTIL RULED, as PATCH.word is: no
//     builder writes it, so no lane of the game wears a chevron: every lane wears way B's band (the pick of
//     MARKS 1: the level's cards name no way).
// PICK 59 (where the two stand along the lane; the fixture's is a sheet's three stages, "f = .10 + .80 * t"
// of a card's length, l.270, which at release stands a tenth short of the far end, against l.48 "reach the
// far rim at release" and l.131 "stop at the far rim"; settings l.137: "All of it lies inside the two edge
// lines"): the lead chevron's point runs evenly with the tell from where the two first stand whole inside
// the two edge lines at the attacker's end to where the point's surround touches the far rim's edge lines,
// so the two are whole and inside the lines at every share of the tell and the point is at the far rim at
// release. A lane too short or too thin to hold the two whole wears way B's band: never a tell without a
// front. To undo: the fixture's share in paint.ts, laneChevrons.
// THE TRAIN ON A CROSSING (the lead's ruling of Dec 5, 2026, 12:43 PM MT: "the train on a crossing (l.115
// moving chevrons cover the crossing; FX6-4 shows one, two, three), red first").
//   `train`: the item's `mark` that says a lane's tell wears the train. MINE UNTIL RULED, as `word` is: no
//     builder writes it. The Cut-in keeps `word` and its two (l.131: "two chevrons slide down the line").
//   `stepOf`: from one unit of the train to the next along the lane, as a share of the painted breadth.
//   `trainMost`: a train is never more than so many units (a lane without end is never thrown for nor
//     painted without end; a crossing as long as a wide window holds far fewer).
//   `hair`: how near a whole step a length counts as one (a length in L; no size of the game).
// PICK 61 (no line of the plan says how far the train's chevrons stand apart nor where they come from; the
// approved FX6-4 at its three moments shows one, two, three, the newer nearer the attacker, about seven
// tenths of the lane's painted breadth from point to point, read by eye: STATED): the lead unit runs as
// PICK 59 says, and a unit stands again at every `stepOf` of the painted breadth behind it for as long as
// it stands whole inside the two edge lines at the attacker's end. So the train is one unit at the tell's
// first frame, grows by one each time the lead has run a step, never shrinks, and at release covers the
// lane from the far rim back to within a step of the attacker's end. To undo: take `train` out of
// paint.ts, wayAOf.
// THE TWO LOOKS BEHIND ONE LEVER (the lead's ruling of Dec 5, 2026, 12:43 PM MT: "settings l.136 itself
// calls the fixtures chevrons a proposal, not yet a judged look, and the only chevrons Brandons eye has
// passed are the FILLED ones of FX6-2 and FX6-4, more than half the lane broad. So the second sheet lays
// BOTH beside one another ...: the thin open pair as built, and filled pale chevrons in the dark surround at
// about half the painted breadth (a filled chevron is a pale line grown broad: l.137 holds, all of it
// inside the two edge lines). My working pick is the FILLED ... Keep both behind the one lever until he has
// seen it").
//   `filled`: THE LEVER, Brandon's: what a lane of the plain words (`word`, `train`) wears. false: the
//     fixture's thin open two, as built. true: the filled look, the train in threes. AT TRUE since the lead's
//     ruling of Dec 5, 2026, 4:02 PM MT on the third sheet ("WAY (b), IN THREES WITH A GAP AS LONG AS A
//     THREE: YES, the working pick ... It goes to Brandon once, in a status, as a working pick; his word
//     replaces it"; and of 3:13 PM MT: "FILLED stays the working pick for both lanes once the shape is
//     sharp"). Nothing of the game carries the words yet: the wiring is the scene's.
//   `fillBroadOf`: a filled chevron is so broad, from the outside of one arm's end to the outside of the
//     other's, as a share of the painted breadth (the ruling's "about half").
//   `fillLineOf`: a filled chevron's pale line is so broad, as a share of the chevron's breadth.
//   `asOpen`, `asFilled`: the names by which a look is asked whatever the lever says, for the sheet that
//     sets them side by side: `word` or `train`, a point, `asOpen` or `asFilled`.
//   `fillOf`: what a filled chevron's lighter edge holds in is `Bright interior motion` at so much strength.
//   `fillUnder`: the body reaches so far of the edge's breadth under its edge, which is laid after it at full
//     strength: the third sheet's stills showed single pixels of the floor between a body and an edge that
//     ended on one line (tests/world/marks/chevron-seam.test.ts). No look of its own: nothing of it shows.
// PICK 62 (the filled chevron's size; no line of the plan sizes it, and the approved pictures are read by
// eye: STATED): the chevron is `fillBroadOf` of the painted breadth broad from the outside of one arm's end
// to the outside of the other's, an arm `fillLineOf` of that breadth across itself, the arms the fixture's
// lean; one chevron a unit; a lane's two stand the train's step apart, both whole inside the lines at the
// tell's first frame.
// PICK 64 (THE SHARP SHAPE; the lead's ruling of Dec 5, 2026, 3:13 PM MT on the second sheet, point (4):
// "sharp and notched as the approved FX6-2 and FX6-4 show (a pointed tip, a notched tail, the arms ends cut,
// the lighter edge inside the fill), red first. The dark surround STAYS: settings l.137 is the plans word
// ...; the plan rules, the surround at the weight it has today"; no line of the plan draws a filled
// chevron, and the approved ones are read by eye: STATED):
//   the arms meet in a point and are notched behind it; an arm's end is cut ALONG THE LANE (the approved
//     FX6-4's are; so a chevron's outside is a straight line beside the lane's edge);
//   the lighter edge is a line of the rim's own pale line's breadth inside the outline, all round, in
//     `Bright interior motion` at full strength (settings l.137: "Every pale line is Bright interior motion
//     at full strength"; l.136: "every line weight" is the mark's);
//   what it holds in is the same colour at `fillOf`, laid once: the lane shows through it, as it does
//     through the approved chevrons' bodies (0.55: tuned by eye on the third sheet's stills);
//   the dark surround lies outside the outline, all round, with sharp corners, the front's surround's own
//     breadth: so its point stands that breadth over the lean's sine ahead of the pale point, and it is
//     that point which touches the far rim's lines at release (PICK 59 of the sharp shape).
// The round filled chevron of the second sheet (one broad pale line, round at the point and at the ends) is
// no longer built.
//   `runOf`: a lane's filled two stand a step apart where the lead one then still travels so many steps
//     from the tell's first frame to release.
// PICK 65 (the second sheet's fault D2, "the filled two hardly travel"; the lead's ruling of 3:13 PM MT,
// point (2): "your pick: on a lane too short for the step the two stand as near as their surrounds let";
// no line of the plan says when a lane is too short): too short is a lane on which the lead, with the two a
// step apart, would travel less than `runOf` steps (1: it travels at least as far as the two stand apart).
// There the second's surround's front lies on the back of the first's: from point to point an arm's breadth
// along the lane and the surround twice over the lean's sine. On a lane as broad as an elite's Cut-in
// (0.52 L, game-plan/ENEMIES-behaviours.md l.132) the full step holds from a length of about 2.05 L (a
// reckoning from the numbers above: STATED until a sheet reads it); the Cut-in is 1.50 L.
// THE CROSSING'S TRAIN IN THREE WAYS, FOR THE THIRD SHEET (the second sheet's fault U2; the lead's ruling of
// Dec 5, 2026, 3:13 PM MT: "17 pale arrows across the whole window is the brightest thing on the field and
// the approved shows one, two, three and no more. THE THIRD SHEET lays on the crossing, in the sharp shape
// ...: (a) the whole train as built, (b) the train in groups of three with a gap as long as a group, (c) the
// lead three alone, which grow one, two, three at the entry and travel to the far rim ... My lean is (b) or
// (c); no pick until seen").
//   `groupOf`: so many chevrons to a group.
//   `asThrees`, `asLead`: the names by which (b) and (c) are asked of the filled train, after `asFilled` and
//     a point; (a) is the filled train with no name after it. Names for the sheet: no word of the game.
//     RULED Dec 5, 2026, 4:02 PM MT: (b) is the working pick and is what the plain `train` wears while the
//     lever stands at filled (paint.ts, WAYS_A); (a) and (c) are OUT of the game.
//     PICK 68 (the ruling puts (a) and (c) out and does not say whether their names go; mine): both stay
//     askable by name, for a dev page alone, until Brandon's word on the look is in; no plain word reaches
//     them, and both come out on the lead's no.
// PICK 66 (what "a gap as long as a group" measures; the ruling's own words, read by me): a group is as long
// as from its lead point to its hindmost chevron's arm ends, and the next group's lead point stands twice
// that behind this group's: the bare lane between two groups is as long as a group. In every way a chevron
// stands only where it is whole inside the lines at the attacker's end, so (b) and (c) grow there one by
// one as (a) does.
// THE CROSSING'S WARNING ROW (the lead's ruling of Dec 5, 2026, 5:23 PM MT: "(a) YES (it is the fit ruled 5:15
// PM): the threes on a warning row whose mark is stampede in its tell; a bosss Stampede lane of kind hazard
// keeps way B; red first, behind your lever"). The scene writes no word of way A into a row's `mark` (its
// builder, 5:02 PM MT): the level's crossing comes as a row of kind `warning`, a bare capsule, with the
// contract's own word of its footprint.
//   `crossing`: that word (src/sim/contract/types.ts, DANGER_MARK_KINDS: `stampede`), the contract's, not mine.
//   `onCrossing`: THE LEVER. True: such a row's tell wears what the plain word `train` wears (so, `filled`
//     true, the filled train in threes; with Reduce Motion's bit the same stepped). False: way B's band, as
//     before. A row of kind `hazard` with the word keeps way B whatever the lever says.
// PICK 69 (a lever of its own, not `filled`'s nor a new word: the ruling says "behind your lever" and names
// none; a lever of its own takes the crossing back to way B without touching a dev page's looks). To undo:
// `onCrossing` false; tests/world/marks/chevron-crossing.test.ts holds both.
// PICK 63 IS OUT (the lead's ruling of Dec 5, 2026, 3:13 PM MT on the second sheet: "THE SWEPT WASH: NO,
// dropped, as you read D4 and D5 (two clocks in one lane)", and the number 63 with it by the same ruling): no
// faint swept wash lies under the chevrons, its number and its name are gone, and the word that asked it is
// no word of way A.
export const CHEVRON = {
  word: 'chevrons', count: 2, gapL: 0.24, armL: 0.24, clearL: 0.12, back: 0.65, tip: 0.55,
  train: 'chevronTrain', stepOf: 0.7, trainMost: 64, hair: 1e-6,
  filled: true as boolean, fillBroadOf: 0.5, fillLineOf: 0.22, fillOf: 0.55, fillUnder: 0.5, runOf: 1, asOpen: 'open', asFilled: 'filled',
  groupOf: 3, asThrees: 'threes', asLead: 'lead',
  crossing: 'stampede', onCrossing: true as boolean,
} as const;

// THE STRIPED LINGERING PATCH (FX8-4; game-plan/ENEMIES-behaviours.md l.55: "the separate pale rim arc drains;
// the outline and stripes hold"; GAME-PLAN-settings.md l.136: the fixtures "are those of
// research/round6/tools/mark_paint.py (function `fixture`): ... a lingering patch's stripes and draining arc.
// ... an angle is not changed. What the fixture keeps at a set distance from the shape's edge keeps that
// distance, in L, from the painted outline. A glyph's own size ... and every line weight are not scaled").
// PICK 34 (mark_paint.py l.325 to l.329, fixture FX8-4: "for x in np.arange(-1.0, 1.05, .18): s.line([(x - .39,
// .61), (x + .39, -.61)], 5, s.dd, 1)" and "s.arc(.44, 270, 270 + 360 * (1 - t), p, s.td)" on a card
// "s.disk(.60)"; l.35, DARK_PX = 6): the numbers below stand in no table of src/data, so they are typed here
// once, each the fixture's own.
//   `runX`, `runY`: the way a stripe runs (y down the screen), the fixture's line from its first end to its second.
//   `stepL`: from one stripe to the next along x, in L (not scaled: a bigger patch wears more stripes).
//   `lineOfDark`: a stripe's width, 5 px where the dark edge is 6 px, said as a share of the dark edge's plain
//     width so that it holds the same floor in points of the screen; never over half the pitch across the
//     stripes, so that a patch seen from far is still striped.
//   `arcInsetL`: the outer side of the draining arc's pale line lies so far inside the painted outline (the
//     fixture's 0.60 - 0.44 inside its card's edge); never on the two edges nor their surround.
//   `word`: the item's `mark` that says a live round mark is lingering ground. MINE UNTIL RULED (the lead's
//     ruling of Dec 5, 2026, 3:56 AM MT, point 2: "the scene's and the contract's builders settle between
//     them whether the card's word comes by R71's field or by the scene's item"; point 3: "a dev lay that
//     hands the word by hand"): no builder writes it yet, so nothing of the game is painted as a patch.
// PICK 35 (no line of the plan says where a patch's stripes begin; the fixture's lie about its own card's
// middle): the stripes lie on ONE lattice of the ground, its lines through the ground's own origin, so that
// the patches of one cast, which overlap by the outset (card M3, ENEMIES-bosses.md l.336: four rings "1.4 L
// apart" of radius 0.7 L), wear stripes that meet and no stripe is laid beside another's in the overlap. To
// undo: the lattice about each patch's own middle, in `paintPatch` (paint.ts).
export const PATCH = { word: 'patch', runX: 0.78, runY: -1.22, stepL: 0.18, lineOfDark: 5 / 6, arcInsetL: 0.16 } as const;

// THE FUSE MARKS of the Great Barrel (card Bo4, game-plan/ENEMIES-bosses.md l.409: "one Landing ring of
// radius 3.5 L around the spot where the barrel is set; three fuse marks on its rim burn down one after
// another, 0.8 s each, so the rider can count"; l.1206 "Great Barrel: the three fuse marks on the ring's
// rim"; game-plan/boss-cards/LA1-borderland-keep.md l.90 "One large Landing ring with three fuse marks burning
// in turn"). How many they are and how long each burns are the card's, read by name (`fuseCard`, below).
// PICK 39 (no fixture of mark_paint.py and no approved picture draws a fuse mark; the plan's nearest words
// are the Lit Fuse's ring, ENEMIES-behaviours.md l.281: "outer outline stays fixed while an inner line grows
// and a bright bead runs along the rim", and the lingering patch's arc, l.55, mark_paint.py l.329: time left
// is a pale arc inside the rim that stands from 12 o'clock clockwise and drains from its far end back):
// the marks are that one arc parted into as many equal pieces as the card counts, so each is a pale line in
// its dark surround along the rim, and they burn as that arc drains: the last clockwise first, each from its
// far end back to its near end, a bead at the burning end. The whole footprint, its wash, its filling front
// and its two edges stay the Landing ring's own (way B), so the fuses add a count and take nothing away.
//   `word`: the item's `mark` that says a round mark's tell wears them. MINE UNTIL RULED, as PATCH.word is:
//     no builder writes it yet, so nothing of the game wears a fuse mark.
//   `card`: the kit card whose Tell names their count and the time of each.
//   `insetL`: the middle of their line lies so far inside the painted outline. PICK 42 (the lead's ruling of
//     Dec 5, 2026, 5:11 AM MT on the first sheet: "set a little further in", with no number): a third again
//     of where the Landing ring's own fixture keeps its rim notch (mark_paint.py l.290 to l.292, fixture
//     FX6-6: "s.disk(1.35)" and "s.arc(1.11, 259, 281, p, s.td)", an arc 0.24 inside its card's edge;
//     GAME-PLAN-settings.md l.136: "What the fixture keeps at a set distance from the shape's edge keeps that
//     distance, in L, from the painted outline"), where the marks of the first sheet stood and read as the
//     rim's line laid twice. To undo: 0.24.
//   `gapDeg`: the bare rim between two marks, from cap's tip to cap's tip, in degrees (mark_paint.py l.294,
//     fixture FX6-6, the Landing ring's three ticks stand 17 degrees apart: "for da in (-17, 0, 17)"); the
//     first gap lies about 12 o'clock. An angle, as the fixtures' are: three long lines, never the short
//     segments of a neutral cue.
// THE SECOND LOOK (the same ruling: "THE THREE LONG ARCS STAY ... with four mends": "(i) the mark is a CORD,
// not a line: about twice as broad as the rim's pale line and set a little further in, marked as a cord in a
// way that reads at 100 percent in the wide window (a twist of slanted stitches if it reads there; the
// breadth alone if nothing does). Its dark surround stays whole along a mark, so it is never the harmless
// ring's parted line. (ii) The ash is the faintest thing on the ring: a third as broad, half strength, so
// the eye counts what is left. (iii) The bead at least 0.12 L across, a pale core in its dark surround, a
// short pale flare behind it. (iv) Round caps at a mark's ends."):
//   `cordOfPale`: the cord's pale, in rim's pale lines broad (the ruling's "twice").
//   `stitchStep`, `stitchOfCord`, `stitchDeg`: the cord's stitches, PICK 43 (the ruling names a twist of
//     slanted stitches and no measure of one): a dark slant across the cord's pale every so many cord's
//     breadths along it, so broad a share of the cord's breadth, at so many degrees to the cord's line;
//     counted from the mark's near end, so that a stitch stays where it is while the mark burns. 0 for
//     `stitchStep` is the ruling's other way: the breadth alone.
//   `ashOfCord`, `ashStrength`: a burnt mark's ash: so broad a share of the standing cord with its surround,
//     at so strong a share of the dark edge's colour (the ruling's "a third as broad, half strength").
//     PICK 44: the ruling does not say a third of what; of the standing mark's whole breadth, which is what
//     the eye sets it against. A third of the first sheet's ash would be a quarter narrower.
//   `beadMinL`: the bead's pale core is no less than this across (the ruling's "at least 0.12 L").
//   `beadOfCord`: the bead's pale core across, in cord's pales broad. PICK 45 (the ruling names the least;
//     the first sheet's core was that least, 0.12 L across at the stills' size, and its fault B2 was that
//     the ash outweighed it): two and a half cords, so that it stands clear of the cord with its surround.
//   `flareOfBead`: the pale flare behind the bead reaches so many bead's breadths from the bead's middle,
//     back over the ash, and tapers to a point there. PICK 46 (the ruling: "a short pale flare behind it",
//     with no length).
//   `halvings`: a cord that burns and its ash are laid as pieces of the circle whose lengths are the mark's
//     run halved so many times at most (paint.ts, `fuseMarks`: the scene keeps a shape for each length asked,
//     so the lengths must be the same few at every moment). What the least piece leaves lies under the bead:
//     a test holds that the least is shorter than the bead's radius. The paint's own, no number of the game.
// PICK 40 (the card says "burn down" and no line says what a burnt mark leaves): a burnt mark leaves its ash
// where it stood, so that the rider counts three at any moment of the tell: the cords are the time left, the
// ash the time gone. RULED on the first sheet (above): the ash stays, as the faintest thing on the ring. To
// undo: lay no ash in `fuseMarks` (paint.ts), and the tests of tests/world/marks/fuse.test.ts that name it.
// PICK 41 (the role's own, src/sim/boss/bombardier.ts of the trial t46, `jarsOfTell`: "each mark's tick is
// the one it begins to burn on, counted back from the burst ... in a longer tell the first begins that much
// later"): the marks' time is counted back from the tick the mark goes live on (WorldItem.liveAt less the
// sink's `now`), so a first loop's longer tell wears them whole until their time begins. Where the item or
// the sink says no clock, the tell's own share (`t`) is parted evenly among them.
export const FUSE = {
  word: 'fuse', card: 'Bo4', insetL: 0.32, gapDeg: 17,
  cordOfPale: 2, stitchStep: 2, stitchOfCord: 0.35, stitchDeg: 45,
  ashOfCord: 1 / 3, ashStrength: 0.5,
  beadMinL: 0.12, beadOfCord: 2.5, flareOfBead: 1.5,
  halvings: 8,
} as const;

// THE FOX'S DUST TRAIL (game-plan/boss-cards/LA1-borderland-keep.md l.175: "a faint dust trail (neutral, not
// the danger colour) shows the path the Runner will take for the next `fox.path_preview_s` = 1.5 s, curving
// along the inside of the ring wall"; l.177 "Plant the horse on the trail and wait"; l.178 "the trail is
// never a lie"; l.233 "neutral dust trail ... To be drawn": no approved picture and no fixture draws one).
// Its form is the rulings' of a harmless cue (game-plan/LEAD-RULINGS.md, LR290 (2): "a thing or the trace of
// a thing: rope, dust ... no closed outline, no point at its origin, no glow and no flat fill, and it
// touches the body or floor feature that makes it"; LR328 (2): "puffs, flecks ... never a line or band that
// travels"): separated puffs of dust and loose flecks between them, on the places the Runner will ride,
// from its body to the path's end. EVERY PUFF LIES STILL ON THE GROUND: where one lies and how it looks is
// read from its own place alone (trail.ts), so the Runner rides the dust off and nothing slides with it.
//   `look`: the look of the row `warning` that is the trail; the places come in the item's `path`, nearest
//     first (the scene lists none yet: every picture of it is a dev lay's until its builder says yes).
// THE SECOND LOOK (the lead's ruling of Dec 5, 2026, 8:54 AM MT, (B), on the first sheet, whose grey-white
// round puffs "read as cotton or popcorn laid in a row": "(1) THE TONE: the lands dust tan as the gusts. (2)
// THE SHAPE: each puff low and broad and DRAWN OUT ALONG THE PATHS WAY (dust lying on the ground seen from
// above and in front: longer along the path than across it, uneven soft lobes, a weak heart, no stepped
// rim), so that the row reads as a way to ride and not as stones ... (3) YOUR D3 CURE: YES, the last half L
// at the far end thinner by its distance from the end, and the same at the near end if a puff pops under
// the Runner. (4) YOUR D1: YES to your pick, still first ... (5) YOUR D9: YES to your pick, no edge.").
// PICK 47, rewritten for it (no line of the plan gives a size or a spacing of the dust):
//   `everyL`: about one whole puff in so much of the path. Half of this is how far from a place the painter
//     looks for another puff, so two whole puffs are never nearer than half of it.
//   `longL`: a whole puff's LENGTH along the path's way, least and most; `broadOf`: its breadth, a share of
//     its length, least and most: longer along the way than across. `smallOfPuff`: a small puff's size in a
//     whole one's (it wears a lobe fewer). The small ones are a second row that does not ask after the
//     whole ones: so a small one may lie on a whole one (the first sheet's D7, left as it is), and none
//     comes or goes late as the trail grows.
//   `lobes`: the lobes of a whole puff, strung along the way from its back to its front, each a filled
//     round longer than broad whose long way is the path's at its own place (so a puff bends with the
//     path); `lobeLongOf`, `lobeBroadOf`: a lobe's length and breadth in the puff's, least and most (with
//     `broadOf` they leave every lobe half again as long as broad, at the least: a test holds it);
//     `tiltDeg`: how far a lobe's long way may be turned off the path's, either side: uneven.
//     `bendL`, `bendSteps`: where the path bends, a lobe whose ends would leave the path by more than
//     `bendL` is laid smaller, by these shares of its size in turn, and not at all where none fits.
//   `lobeAlpha`: a lobe's strength: soft, and where two lobes of a puff lap the dust is thicker (no lobe
//     lies in another about one middle: no stepped rim). `heartOf`, `heartAlpha`: the weak paler heart: its
//     length and breadth in the puff's, and its strength, less than a lobe's.
//   NO CAST SHADE: dust that lies on the ground casts none (the first look's shade made a raised ball of
//     each puff).
//   `asideL`: how far a puff's middle may lie off the path's line, either side.
//   `offMostL`: THE BOUND: no place of the dust lies farther from the path's line than this (a test rounds
//     every part's rim). It is no more than the rider's body radius (`rider_body_radius_L`, the Head Off's
//     touch: src/sim/boss/runner-la1.ts, shies), so a rider who stands on dust stands on the trail; the
//     test holds it against the data's name.
//   `thinL` (the cure of D3): the dust thins toward the trail's far end over so much of the path: nothing
//     where a puff first can lie (half of `everyL` from the end: a puff is weighed among its neighbours to
//     both sides), its full strength this much farther from the end; a loose fleck from nothing at the end
//     itself. So no dust comes whole: it comes faint and thickens as the trail grows beyond it. AT THE NEAR
//     END the same from where a puff goes (half of `everyL` ahead of the Runner's place) to the Runner's
//     body's rim (the item's `size`): what thins lies under the body that rides it off, and no dust outside
//     the body is taken away or thinned before the body is at it (l.178, "never a lie").
//   `fleckShare`, `fleckL`, `fleckAsideL`, `fleckAlpha`: the share of the places that wear a loose fleck,
//     the most it is across, how far off the line it may lie and its strength.
//   `gapMostL`: the longest stretch of the path's own line that may lie bare of dust (a test's bound).
//   `underLeast`, `underMost`: the share of the path's places that lie under dust: enough to read as a
//     path, never so much that it is a band (a test's bounds).
//   `partsMost`: the most parts the plan's whole trail may be (a test's bound on its cost).
// PICK 48 IS TAKEN OUT (the trail's three tones of its own, read off the pack's frame `fx-steel/dust-2`,
// "the game's own dust"): the lead's eye found them grey-white; the trail wears the land's one dust
// (LAND_DUST below). The pack's frame is the effects painter's and stays as it is: this painter raises no
// dust at a blow.
const mixRgb = (a: number, b: number, t: number): number => {
  const ch = (shift: number): number => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};
/** A tone lit: each of its three channels raised by one factor (so its hue and its warmth stay), none past the full. */
function lifted(rgb: number, by: number): number {
  const c = (shift: number): number => Math.min(0xff, Math.round(((rgb >> shift) & 0xff) * by));
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

// ONE DUST TONE FOR A LAND (the lead's ruling of Dec 5, 2026, 8:54 AM MT, (b), on the gust's second sheet:
// "YES, ONE DUST TONE FOR A LAND, read from that lands road and named once in your numbers (land 1 the tan
// of this sheet; lands 2 to 8 when their floors are built), for the gust, the Foxs trail and any dust your
// painter raises from the ground at a blow. NOT yours to retone: a painted frame of the effects painters
// pack"). Named HERE and nowhere else: the gust (gust.ts) and the Fox's trail (trail.ts) read it.
//   `road`: the land's road as its floor was made. LAND 1: the take's tan, (205, 151, 78), which the
//     floor's maker leads to the land's dense earth, (176, 137, 69) (assets-src/floor-la1/make.py l.102 to
//     l.103 and l.112 to l.113). No picture is read at the game's run: the tone is written here.
//   PICK 54 (the lead's ruling of 7:54 AM MT, (c)(1): "the dust in the tan of land 1s road ..., not
//   grey-white"; the tan and its heart TAKEN by his ruling of 8:54 AM MT on the second sheet):
//   `DUST_TONE.pale`: the dust is the road's tan so far toward white; `lift`: its heart is the dust LIT,
//     each channel raised by one factor, so it stays as warm as the dust and does not grey.
//   WHY NOT THE ROAD'S TAN ITSELF: three stills of Dec 5, 2026 (STATED, by eye): the dense earth and the
//     take's tan as they are cannot be seen on land 1's floor, a third of which IS that earth; a twelfth
//     toward white is still unseen at 300 percent. A fifth was the least that a wisp is seen at 100 percent
//     on the grass, and it stood on the gust's second sheet.
//   THE LIFT IS TWO FIFTHS (the lead's ruling of Dec 5, 2026, 9:35 AM MT, on the sheet of three lifts,
//     fb2c30cd: "THE LIFT IS 0.4 (two fifths toward white), your pick and mine. It is the lands ONE tone
//     for the gust and the trail both; DUST_TONE.pale is the one figure that moves. A LEADS RULING"): at a
//     fifth the Fox's trail was not seen on the bare earth by the paving (his fault E1); at three fifths
//     the sheet read as flour (src/world/marks/dev/dust-faults.txt). The dust stays warm, (red - blue) /
//     red at least 0.30, which two fifths passes (0.34) and three fifths does not (0.22): held by
//     tests/world/marks/dust.test.ts, restated before this figure moved.
//   LANDS 2 TO 8 are not here: their floors are not built. PICK 56 (the ruling's "lands 2 to 8 when their
//   floors are built" names no answer until then): until a land's road is read, `landDust` answers
//   land 1's for it (never a throw; a picture in the wrong tan, never a picture lost), and the painters
//   ask with no land: no item and no sink names the land to a mark's painter today (a question for the
//   contract when land 2's floor is built).
export const DUST_TONE = { pale: 0.4, lift: 1.12 } as const;
export interface LandDust { readonly road: number; readonly dust: number; readonly light: number }
function dustFrom(road: number): LandDust {
  const dust = mixRgb(road, 0xffffff, DUST_TONE.pale);
  return { road, dust, light: lifted(dust, DUST_TONE.lift) };
}
export const LAND_DUST: Readonly<Record<string, LandDust>> = { LA1: dustFrom(0xcd974e) };
/** The dust of a land (`LA1` to `LA8`): its own where its road is read, else land 1's. Never a throw. */
export function landDust(land?: string): LandDust {
  const own = typeof land === 'string' && Object.prototype.hasOwnProperty.call(LAND_DUST, land) ? LAND_DUST[land] : undefined;
  return own ?? LAND_DUST.LA1!;
}

export const TRAIL = {
  look: 'trail',
  everyL: 0.6, longL: [0.4, 0.52], broadOf: [0.4, 0.44], smallOfPuff: 0.65, lobes: 3,
  lobeLongOf: [0.6, 0.85], lobeBroadOf: [0.75, 0.9], tiltDeg: 8, bendL: 0.04, bendSteps: [1, 0.7, 0.5, 0.35],
  lobeAlpha: 0.5, heartOf: [0.45, 0.5], heartAlpha: 0.45,
  asideL: 0.05, offMostL: 0.26, thinL: 0.5, fleckShare: 0.22, fleckL: 0.08, fleckAsideL: 0.1, fleckAlpha: 0.5,
  gapMostL: 1, underLeast: 0.2, underMost: 0.8, partsMost: 320,
} as const;

// THE SAND-KHAN'S ENTRY TRAILS (fork-trail.ts; MARKS 209, the lead's order mp165b of Dec 10, 2026, 2:38 AM MT;
// game-plan/boss-cards/LA4-scorched-wastes.md l.157, Outrider Fork: "two paired neutral tan sand-ripple
// trails race inward from the ring wall for `sandkhan.fork_trail_s` = 1.6 s to two entry marks 4.0 L left
// and right of the Khan, forming a readable V-fork"; l.151 "never danger colour"; l.160 "never deals damage
// from the sand trails"). A WORKING PICTURE (the GUARD of Dec 9, 2026, 1:08 PM MT: Land 4's look is judged
// after the look sample): the Fox's dust (TRAIL above) laid along the trail's line, in the land's one dust.
//   `look`: the word of the fight's ground (src/sim/contract/types.ts, FightGround.kind) and so the look of
//     the scene's item of the kind `warning` (src/contracts/world.ts, "On a warning whose `look` is the kind
//     of a fight's neutral ground"): the boss roles builder's FORK_TRAIL_KIND (src/sim/boss/warlord-la4.ts in
//     his c8e9b512, STATED in his mail of Dec 10, 2026, 2:37 AM MT; in no main yet). The scene lists a ground
//     only where its look has a line of its own in the register: index.ts, MARK_ROWS.
// PICK 95 (no line of the plan gives a sand ripple a size, a spacing or a tone beyond "neutral tan"):
//   `stepL`: how far apart the places of the trail's line lie, the first `clearL` from the wall's point:
//     about the Fox's own stride (0.053 L: a Run's way in one step of the rules, MEASURED Dec 10, 2026), so
//     the dust is as dense as the Fox's and a place or two come with every step of the run (a trail of 8 L
//     in 96 steps). They are
//     the places the Fox's dust is laid by, each wearing what its own two lengths say, so the dust LIES
//     STILL and the trail grows at its far end alone, thin there (TRAIL.thinL): things in motion, never a
//     line, band or edge that travels (LR328 (2), (7)).
//   `clearL`: how far in from the wall's point the first place lies: the Fox's bound (TRAIL.offMostL), so
//     that no dust lies behind the wall's point. The last place lies as far short of the entry mark's
//     middle: no dust beyond it.
// PICK 96, REDUCE MOTION (the plan's list of what it changes, GAME-PLAN-settings.md l.91 on, names danger
//   marks and no harmless trail): no growth between steps. The trail stands to the NEXT of the data's steps
//   of a mark (`reduce_motion_mark_step1_pct` to `3`: 0, 50, 90 of 100; the whole from the last), still
//   until the run reaches that step (chevronStepAfter below). WHY AHEAD and not at the step reached: at the
//   step reached nothing would lie for the first half of the run, and where the arm comes from is the thing
//   the trail is for; the time is told by the Khan's keys and the entry mark. To undo: chevronStep.
export const FORK_TRAIL = { look: 'forkTrail', stepL: 0.05, clearL: TRAIL.offMostL } as const;

// THE SEAM OF CROSSED GRAFT (graft-seam.ts; the keeper's row O1835; game-plan/boss-cards/LA2-blackwood-weald.md
// l.32, l.33). `look`, `crossed`, `returned`: the role's words of the ground and of its two states (src/sim/
// boss/breaker-la2.ts, SEAM_KIND, SEAM_STATES; tests/world/marks/graft-seam.test.ts holds them equal).
// PICK 204, THE FIGURES (the card names a dashed seam, hoof ticks and return arrows, and no measure but the
// seam's length): the seam wears the neutral cue's line (CUE.widthInDarks) in dashes `dashL` long with `gapL`
// of floor between them (four on the plan's 1.6 L); a tick is a stroke of the same line `tickLongL` long at
// right angles beside each dash's middle, its near end `tickClearL` clear of the seam's line; a return arrow
// is a head as long as the tick, `arrowWideL` across its base. WHY: one line's weight for every neutral cue,
// and a head broad enough to hold its off-white at the plan's dark edge. A WORKING PICTURE: judged on stills
// of the game. To undo: the numbers here.
// PICK 205, "light the nearer side's ticks first" (l.32): the nearer side's ticks are lit from the lock and
// the far side's stand in the graphite alone until the crossing turns them into arrows. WHY: no clock is
// read (LR161), and the lit side says where to ride from. To undo: a share of the run in graft-seam.ts at
// which the far side lights.
// PICK 206, the return (l.33 names the second root and nothing of the ticks): the arrows are answered, so
// ticks stand on both sides again, all lit. To undo: `returned` read as `crossed` in graft-seam.ts.
export const GRAFT_SEAM = { look: 'seam', crossed: 'crossed', returned: 'returned', dashL: 0.28, gapL: 0.16, tickClearL: 0.1, tickLongL: 0.3, arrowWideL: 0.36 } as const;

// THE RALLYING ROAR'S GUST (card W2, game-plan/ENEMIES-bosses.md l.500: "nothing is drawn on the floor but
// litter stirring at the banner's foot ... On release a neutral gust spreads from the banner, 0 to 6 L:
// separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow
// and no danger colour"; l.502 "the gust grows from the banner to the ring wall; its front of separated
// puffs is 0.4 L deep and has no line and no edge"; LEAD-RULINGS.md l.415, LR328 (2) "things in motion
// (puffs, flecks), never a line or band that travels", (8) "LA1 road dust and straw", "which the painter may
// choose within the land's palette"; the LA1 card l.143). All of it is code (gust.ts).
//   `look`: the look of the row `warning` that is the gust: `x`, `y` the banner's foot; in the strike
//     (`form` 'live') `size` how far the gust's front is from the banner (the role's own word:
//     src/sim/boss/warlord.ts, `gust`), in the tell `t` the share of the tell run; `x2`, `y2`, `size2` the
//     ring's middle and its wall where the scene hands them (nothing is laid beyond the wall). The scene
//     lists none yet: every picture of it is a dev lay's until its builder says yes.
//   `card`: the kit's card whose Tell (`from_L`, `to_L`) and Strike (`deep_L`) are read by name (gustCard).
// PICK 52 (no line of the plan gives a size, a spacing or a tone of the litter):
//   `rowL`, `alongL`: THE PLACES of the floor's litter about the banner: a row in so much of the way out, a
//     place in so much of a row's round. `asideOf`: how far a place may lie off its turn along the row, a
//     share of `alongL`. `fewest`: the fewest places of a row. The places lie far closer than the litter
//     can: `apartL`: SEPARATED: a place whose litter would lie nearer than this to litter lifted before it,
//     while both are in the air, is bare. So the front wears as much litter as can lie apart, and which
//     places are bare is the floor's own, the same at every tick.
//   `puffL`: a puff's LENGTH along the gust's way, least and most: under the front's depth, so that a puff
//     lies WHOLE in the front (a test holds it) and has room to fall back through it. `broadOf`: its breadth,
//     a share of its length, least and most. `tiltDeg`: how far its long way may be turned off the gust's
//     way, either side. `deepOf`: how strong it is at its strongest, a share of the alphas below, least and
//     most ("of unlike sizes and depths").
//   `drift`: THINGS IN MOTION: a puff is lifted as the front reaches its place and is carried out with it,
//     slower than the front by this share of the front's own way, so it falls back through the front's
//     depth and is gone at its back; the next litter is lifted ahead. No puff rides the front all the way:
//     nothing of one shape travels over the floor (LR328 (7)).
//   `rise`, `fall`: a thing's strength over its life: it comes over the first share of it and thins over
//     the last, so the front has no edge ahead and none behind (l.502 "no line and no edge").
//   `headOf`, `tailBroadOf`, `heartOf`, `heartOut`, `tailAlpha`, `headAlpha`, `lightAlpha`: A PUFF IS DRAWN
//     OUT ALONG THE GUST'S WAY (the lead's ruling of Dec 5, 2026, 7:54 AM MT, (c)(2): "each puff DRAWN OUT
//     along the gusts way, longer than it is broad and thinning at its tail, of unlike sizes and depths, so
//     that no still reads as pebbles or as a ring"): a thin tail its whole length (so much of its breadth),
//     a head at the end that leads (so much of its length, its whole breadth), a paler heart in the head
//     (so much of the puff's length and of its breadth; so far toward the head's leading end, a share of
//     the room). No part of it is round and no shade lies under it: thin and pale (l.500). It was three to
//     five round discs with stepped rims (the first sheet, aed8da79): pebbles, the lead's eye said.
//   `askAt`: at how many fronts between two places' first and last shared one `apartL` is asked (and the two).
//   `sectors`: the round is kept in so many shares by bearing, so a place's litter is asked against the
//     litter near its bearing alone (a way of working: it changes no answer, only how many are asked).
//   THE HANG (the lead's ruling of Dec 5, 2026, 8:54 AM MT, on sheet 10: "a puff may outlive the fronts
//     back, as a look alone, inside these bounds ...: (1) nothing is ever drawn ahead of the fronts leading
//     edge ...; (2) at every tick the strongest puff lies inside the cards 0.4 L; (3) behind that band a puff
//     is at most half the bands strength and thins to nothing by 1.0 L behind the bands back, slowing as it
//     falls behind (dust that hangs, not a second front); (4) no line, edge, fill, glow or danger colour ...
//     THE PLANS WORD OF 0.4 L STANDS FOR THE FRONT; the hang behind it is the leads ruling of today"; the
//     card W2 is not edited). `hangL`: THE RULING'S 1.0 L: the dust is gone by so far behind the band's
//     back. `hangMost`: THE RULING'S HALF: behind the band a puff is at most this share of the band's
//     strongest at that tick (the painter holds it at every tick, whatever the band holds).
//     PICK 57 (the ruling gives the two bounds, not how the dust falls between them): `hangOf`: a puff that
//     hangs thins in the band to this share of its own strength and no further, and from there to nothing
//     as it falls behind, evenly with its distance. Two fifths, under the ruling's half: with a puff's tail
//     and head laid one over the other the place is covered 0.48 where the band's most covered is 0.99 (the
//     painter's own reading; the test holds only "at most half"), so it is under half as the eye meets
//     it too, not only part for part. SLOWING: behind the band a puff's
//     way out slows evenly from the band's `drift` to rest, over just so much of the front's way that it
//     comes to rest as it lies `hangL` behind the band's back (no number of its own). ONLY THE DUST HANGS:
//     the paler heart and the straws are the front's and are gone at its back as before. A PUFF HANGS ONLY
//     WHERE IT STAYS APART (`apartL`) FROM WHAT HANGS ALREADY (asked in the order the puffs leave the band,
//     every `hangAskL` of the front's way while the two lie abreast), so no two hanging puffs touch or lap;
//     a puff that would is gone at the band's back as before. THE BAND'S OWN LITTER IS NOT ASKED: a puff
//     lifted in the band where one still hangs lies over it for the ticks it takes the band to pass (asked
//     of all litter, one puff in ten or fewer hung in the middle of the room, and the fault of the sheet
//     stood). THE FRONT ITSELF is the same litter in the same places as on the sheet the lead took: a puff
//     that hangs is only the stronger at the band's back, where it thins to `hangOf` and not to nothing.
//     PAST THE CARD'S REACH, THE SETTLE (PICK 58, the marks painter's; the lead's yes of Dec 5, 2026,
//     11:29 AM MT: "my bounds (2) and (3) of 8:54 AM stand word for word for every tick OF THE STRIKE and no
//     paint of the strike moves, held by a test; past the cards reach nothing is lifted anew, nothing lies
//     beyond the reach or ahead of the carried front, what hung at the strikes last tick thins by the same
//     rule and is never stronger than it was"): the rules hand no front past the reach (warlord.ts); the
//     scene may carry the item's size on after the strike's last tick, as a look alone. THE GUST IS SPENT
//     AT ITS REACH: what hung at the strike's last tick is carried no farther (dust at rest) and thins by
//     the hang's own rule as the carried front leaves it behind, held to `hangMost` of the band's
//     strongest AT THE STRIKE'S LAST TICK. It was: the hang went with the band's last litter over the
//     stretch in which the band empties, and at the strike's last tick, with no front handed on, all of
//     it was gone at once (G3 of the third sheet, H4 of the second: a pop). (The first child, cde54ed9,
//     carried the band's own litter on with the front and cut it at the reach, and ended the settle the
//     band's depth later: the bright part of the gust was gone in two ticks, S1 of the settle's sheet.)
//     THE SETTLE, RULED (the lead, Dec 5, 2026, 12:11 PM MT, on the settle's sheet and its two clips; this
//     bends the cut at the reach "for the band alone"). (2) "the bands own dashes
//     rest where they stood at the strikes last tick and thin by the hangs own rule ...: no dash lies beyond
//     the reach; no dash is stronger at any tick after the last than it was at the last; no dash is born
//     after the last tick; nothing of the settle is left 30 ticks after the last; no paint of the strikes
//     own ticks moves by one pixel". So after the strike's last tick NOTHING MOVES: every part the strike
//     laid at its last tick (dust, paler hearts, straws, and what hung) lies where it lay and thins evenly
//     with the carried front's way; the band's own parts are nothing when that front has gone `hangL` past
//     the card's reach (the hang's rule read from the strike's last tick: read from the band's back, a dash
//     at the band's front would be left 36 ticks, over the ruling's 30); what hung thins as before. The
//     settle's reach is the card's reach and `hangL` (gust.ts, `gustSettleReachL`: no number of its own).
//     PICK 60 (the lead's ruling (1): "the carried front goes on by a third of its last step. The share is
//     ONE named number in the rules or the painters own table, not typed twice, a PICK ..., Brandons
//     lever"): `settleStepOf`: THE SHARE OF ITS LAST STEP THE CARRIED FRONT GOES ON BY, A TICK, after the
//     strike's last tick. The scene reads it by gust.ts, `gustSettleStepOf` (its piece is not built). A
//     third: the lead's MEASURE on the two clips of the settle's first child (pixels more than 12 levels
//     of 255 off the bare floor, counted from the strike's last frame): with the front on its own step
//     10,221 at the last frame, then 5,679, 3,065, 1,865, 544 and 0 at 1, 2, 4, 6 and 8 frames after (the
//     brightest pixel falls from 148 levels to 52 in two frames: the pop); with the front on a third of
//     its step 10,246, then 9,020, 7,079, 5,859, 4,541, 3,342, 2,094, 1,299, 586, 48 and 0 at 1, 2, 3, 4,
//     6, 12, 16, 20, 24 and 26 frames after (brightest 138 at 4 frames, 52 at 6): "a fall over 0.43 s with
//     no step in it". With `hangL` and the strike's step it is thirty ticks to nothing (gust-rest.test.ts).
//     `restLeast`: AT REST A PART THINS TO NOTHING AND IS NOT CUT: the table's `faint` would take every
//     part two ticks' worth of thinning before it was nothing, all at once (the child's own stills: 28 to
//     29 ticks after, the brightest pixel fell 19 levels of 255 to nothing). A part the strike's last tick
//     laid is laid until it is weaker than this: half a level of 255, under which it moves no pixel (a
//     fact of the picture, not a figure of the game).
//   `strawEvery`, `strawL`, `strawThinL`, `strawAlpha`, `strawTurns`: one place in so many holds a straw
//     and no puff; a straw's length, its thickness and strength, and how many turns it tumbles in its life.
//   `footL`, `footFlecks`, `footStraws`, `footTurns`, `fleckL`, `fleckAlpha`: THE TELL: so many flecks of
//     dust and so many straws stirring within so much of the banner's foot, each going round its own small
//     way so many turns in the tell; a fleck's breadth and strength.
//     `footOff`: about a banner that stands alone, the nearest a thing's way lies to the pole, a share of
//     the foot's reach. With a body on the foot (the item's `size`) the litter lies between the body's rim
//     and `footL` beyond it.
//   `faint`: a part weaker than this is not laid.
//   A TEST'S BOUNDS: `underLeast`, `underMost`: the share of the front's round under litter at its fullest
//     depth: enough to read as a gust, never so much that it is a band. `thingEveryL`: a thing in so much
//     of the round at the least. `bareMostL`: the longest stretch of the round with no litter at any depth.
//     `partsMost`: the most parts a gust may be.
//   THE FIRST NUMBERS were smaller and fewer (puffs 0.14 to 0.26 L, a place in 1.1 L): the first stills
//     (Dec 5, 2026) showed some 2,500 px of litter in two million, specks a fresh eye does not see. These
//     are the second: broader puffs, the places close, the bare ones left to `apartL`.
//   The tones: the dust and its lit heart are the LAND'S ONE DUST (LAND_DUST above, PICK 54). `straw`: the lightest tenth of land 1's floor inside the ring
//     (196, 153, 87, MEASURED Dec 5, 2026 on the dev still out/work/marks/entry/LA1-wide-arms-nobody.png of
//     main 5c604899, a tool's reading) a third of the way to the neutral cue's off-white: within the land's
//     palette (LR328 (8)) and paler than the floor it lies on. LAND 1's litter alone: the seven other
//     lands' (dead leaves, marsh mist, sand, powder snow, ash, petals, stone dust) are not built.
export const GUST = {
  look: 'gust', card: 'W2',
  rowL: 0.08, alongL: 0.18, asideOf: 0.3, fewest: 3, apartL: 0.06,
  puffL: [0.2, 0.38], broadOf: [0.3, 0.45], deepOf: [0.6, 1], drift: 0.9, rise: 0.15, fall: 0.3,
  headOf: 0.72, tailBroadOf: 0.6, heartOf: [0.45, 0.5], heartOut: 0.5, tailAlpha: 0.6, headAlpha: 0.8, lightAlpha: 0.9, askAt: 3, sectors: 90,
  hangL: 1, hangMost: 0.5, hangOf: 0.4, hangAskL: 0.03, settleStepOf: 1 / 3, restLeast: 1 / 510,
  strawEvery: 4, strawL: 0.22, strawThinL: 0.035, strawAlpha: 0.9, strawTurns: 0.75,
  footL: 0.35, footOff: 0.35, footFlecks: 8, footStraws: 4, footTurns: 1.5, fleckL: 0.11, fleckAlpha: 0.7,
  tiltDeg: 10,
  faint: 0.03, underLeast: 0.12, underMost: 0.6, bareMostL: 2.25, thingEveryL: 0.7, partsMost: 900,
  straw: mixRgb(0xc49957, NEUTRAL.inner, 1 / 3),
} as const;

/** What the kit says of the gust: where it starts, how far it goes and how deep its front is; null where it names none (never a throw). */
export interface GustRead { readonly fromL: number; readonly toL: number; readonly deepL: number }
let gustRead: GustRead | null | undefined;
export function gustCard(): GustRead | null {
  if (gustRead !== undefined) return gustRead;
  try {
    const fromL = kitCardNumber(GUST.card, 'Tell', 'from_L');
    const toL = kitCardNumber(GUST.card, 'Tell', 'to_L');
    const deepL = kitCardNumber(GUST.card, 'Strike', 'deep_L');
    gustRead = fromL >= 0 && toL > fromL && deepL > 0 ? { fromL, toL, deepL } : null;
  } catch {
    gustRead = null;
  }
  return gustRead;
}

let fuseRead: { count: number; ticks: number } | null | undefined;
/**
 * The card's fuse marks: how many, and the ticks each burns (the role's own rounding of the card's seconds,
 * ctx.ticks). Null where the data names none: the mark is then painted with no fuse, and nothing is thrown.
 */
export function fuseCard(): { count: number; ticks: number } | null {
  if (fuseRead !== undefined) return fuseRead;
  try {
    const count = kitNumber(FUSE.card, 'Tell', 'count');
    const ticks = Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz'));
    fuseRead = Number.isInteger(count) && count > 0 && ticks > 0 ? { count, ticks } : null;
  } catch {
    fuseRead = null;
  }
  return fuseRead;
}

// THE FALLING BLOCK'S SHADOW IS NOT THE MARKS' (card S2, game-plan/ENEMIES-bosses.md l.442: "Landing ring of
// radius 1.6 L at the rider's position; the block's shadow grows inside it as the fill closes, 1.0 s"). It is
// drawn by the floors' painter: the lying block's own flat contact shadow, grown through the tell
// (src/world/floors/raised.ts, by `FALLEN_BLOCK.fall` of src/world/floors/look.ts; the scene's item of the
// lead's row of Dec 5, 2026, 4:11 PM MT). A whole round mark with any word or none wears no shade here.
// PICKS 49 AND 50 ARE TAKEN OUT (a round shade of the marks for the word `block`, on the wash and under the
// mark's lines; its numbers `DROP`, the lead's ruling of Dec 5, 2026, 8:55 AM MT on its strength among them;
// built for sheets and never in the game: no builder wrote the word): the lead's pick of Dec 9, 2026,
// 12:24 PM MT on the strip of MARKS 187 (the game today, the round shade, the chunk's own shape): "MY PICK:
// THE GAME TODAY ... The flat shadow of the floors does that already; it is the contact shadow of the lying
// block itself, so the block lands exactly into it; and it is ONE shadow"; and "THEY GO ... nothing in the
// game reaches them, and a later reader would take the shade for drawn". Gone with them: the shade of
// paint.ts, tests/world/marks/block.test.ts and the lay by hand (dev/block-lay.ts, its stills and strip).
// The test that holds it: marks.test.ts, "the word `block` ... lays no shadow of the marks".

// PICK (mark_paint.py, fixture FX9-4, "for a in (8, 128, 248): s.arc(.35, a, a + 70, 18)"): a neutral
// circle is three arcs of 70 degrees, a third of a turn apart, 18 px wide at the plate's scale, which is
// three widths of the dark edge (6 px there); a cue's arcs start 8 degrees on.
export const CUE = { arcs: 3, arcDeg: 70, firstDeg: 8, widthInDarks: 3 } as const;

// PICK 51 IS TAKEN OUT (the arrival notch of the entry mark, LR162's "hollow lip notch", built by hand for
// sheets 7 and 9 and never in the game): the lead's ruling of Dec 5, 2026, 8:19 AM MT on sheet 9: "the notch
// at 100 percent is a nick nobody reads ... The notch is dropped: take its code and its pick out, so that
// nothing unused rides." The entry mark is three whole arcs. Its code stood last in 3df22434.
//
// PICK 53 (the lead's rulings of Dec 5, 2026: 7:36 AM MT: "The DRAWING lies inward: the dashed circle is drawn
// with its middle ONE OF ITS OWN DRAWN RADII inward from the rules point along the line to the rings middle,
// so that it stands whole on the floor and its outer edge touches the wall at the rules point ... The drawn
// radius is yours and the looks, named in your part, typed nowhere in the rules"; 8:19 AM MT on sheet 9:
// "(a) ... INWARD, TURNED IN, TODAYS LINE, NO NOTCH ... KEEP the broad line in the code, OFF
// (ENTRY_BROAD.inGame false), named in your report as the ready answer if Brandons eye finds the mark too
// faint on his phone: one flag, no new work"): THE ENTRY MARK.
// THE INWARD DRAWING needs no number: where an entry mark's item names the ring (`x2`, `y2` its middle,
// `size2` its wall, more than nought) the item's `x`, `y` are the rules' point and the mark is drawn one of
// its own drawn radii (paint.ts, entryDrawn: the item's `size` and the line's breadth) toward the ring's
// middle, its first arc's middle turned to the ring's middle (so a GAP lies at the wall, where the helper
// steps in), the item's `angle` on from there. An item that names no ring is drawn where it lies.
// THE BROAD LINE, KEPT AND OFF: the line of the second sheet (0941037c, cells 9, 10 and 13), which the lead
// found "loud, white as road paint" beside a danger mark.
//   `inGame`: whether the game's own entry marks wear it. FALSE. THE ONE FLAG: true, and every entry mark
//     of the game wears the broad line (drawn inward by the same rule: its drawn radius is its own).
//   `pale`, `left`: its breadth, as it stood on that sheet: the two dark edges and so many of the plan's
//     least pale lines (the paint's own `pale` width), over `left`. No breadth is typed. `left` is what the
//     dropped notch left of the line under its tip (the fixture's polygon, mark_paint.py l.376: 0.36 L less
//     0.265 L, less the 0.01 L it starts outside the lip, of a line 18 px wide at 96.4 px to the L): the
//     line was made so broad that the pale ran whole under the notch. The notch is gone; the breadth the
//     lead saw stays, so that the flag shows what the sheet showed. By hand: paint.ts, entryByHand (the
//     tests and the dev page).
export const ENTRY_BROAD = { pale: 1, left: 1 - (0.36 - 0.265 - 0.01) / (18 / 96.4), inGame: false } as const;

// PICK 17 (research/round6/tools/mark_paint.py l.358 to l.364, fixture FX9-3, "Sand Ridges open corner
// bracket", the plate's footprint of l.90 and l.505: each corner piece runs along the long side from 0.43 to
// the corner at 0.75 and is 0.138 thick against a half thickness of 0.225; game-plan/LEAD-RULINGS.md l.219,
// LR162: "FX9-3 keeps open corner brackets for Sand Ridges only ... neutral cues never paint a central
// wash"): the bracket of a thing that will stand solid, as shares of its own footprint, so that a footprint
// of any size wears the same bracket. `along`: an arm's length on a long side, of half the footprint's
// length; `mostOfRoom`: the most a line is wide, of the footprint's lesser half measure (the line is the
// cue's own, CUE.widthInDarks, where that is narrower).
// PICK 18 (the lead's ruling of Dec 3, 2026, 11:34 AM MT: "At the ridge's own size the four pieces read as
// dashes: offer a form that reads as a bracket at 1.50 L by 0.45 L, your pick"): the back of each bracket is
// the WHOLE end, not the fixture's two corner stubs of an end (l.519 counts four pieces): at 0.45 L an end
// broken in its middle leaves two stubs shorter than the line is wide.
// PICK 20 (the lead's ruling of Dec 3, 2026, 12:16 PM MT, on the sheet of the two forms at four angles: "B
// goes in, as your PICK 20 (gap half a line width, dash two and a half)"; ENEMIES-behaviours.md l.562, "No
// arrows"): the bracket is BROKEN AT ITS CORNERS. Each end wears its back and, parted from it by `gap`, a
// dash of `dash` along each long side, both in widths of the line, so that no piece has a corner and none
// stands as an arrow head at any angle (MARKS 14's joined arms did at 45 degrees). Looked at and let go: gap
// 1 with dash 2 (six loose dashes), gap 0.35 (the corner closes at play size on a dark floor). `bare`: the
// least floor left bare at the middle of a long side between the two brackets' dashes, in line widths: a
// short ridge has its dashes cut to keep it, so the outline never closes (LR290 (2)).
// `along` stays the fixture's share for the pieces of a wedge and of a neutral lane's dashes.
// These are shares of the plate's paint and no number of the game: the footprint is the rules'.
// To undo the look: the case `solid` of paint.ts (warning, brokenMark) and this line.
export const BRACKET = { along: (0.75 - 0.43) / 0.75, mostOfRoom: 0.138 / 0.225, gap: 0.5, dash: 2.5, bare: 1 } as const;

// The three neutral families of a whole circle (the contract's R71, src/sim/contract/types.ts,
// NEUTRAL_MARK_KINDS: `spark`, `aura`, `spot`; the fourth, `bracket`, is BRACKET above). Each is the cue's
// own line in separated pieces (CUE; GAME-PLAN-settings.md l.120), never closed, with nothing at its centre
// (LEAD-RULINGS.md l.377, LR290 (2)), inside its footprint (settings l.138). Shares of paint, no number of
// the game. To undo a look: its row here and its case in paint.ts (brokenMark); the plain neutral comes back.
// PICK 21 (game-plan/ENEMIES-behaviours.md l.303: "a neutral broken spark at the death point ... Chain links
// show a growing neutral spark during their 0.10 s delay"; no fixture and no picture draws it): `rays`
// separate LOZENGES, pointed at both ends, on the bearings of a star about the death point, long and short
// by turns, each from `from` of the footprint's radius out to `long` or `short` of it and `broad` of the
// cue's line across at its middle; in a tell they grow from their inner ends (the chain link's "growing"),
// from `grown` of their length at its first step, so that the mark is on the floor from the first picture
// of a tell six steps long; in the strike they are whole. Each star is turned by its own place (the plan's
// line names no bearing), by a share of the two rays' turn after which a star is itself again.
// The lead's ruling of Dec 6, 2026, 9:58 AM MT on the sheet of MARKS 57 (the bars with square ends, 0.3 to
// 0.8 and 0.55 of the radius, "reads as dominoes"): "CURE 2 (the lozenges, the star half as large): YES";
// "Each star turned by its place ONLY if the plan's line ... names no bearing". The shares are the sheet's
// (dev/spark-hand.ts, the cure `small`). To undo: this row and the case `spark` of paint.ts (brokenMark).
export const SPARK = { rays: 8, from: 0.12, long: 0.42, short: 0.28, grown: 1 / 3, broad: 1.3 } as const;
// PICK 22 (research/round6/tools/mark_paint.py l.377 to l.379, fixture FX9-5, "for a in range(0, 360, 30):
// s.arc(3, a + 5, a + 22, 19)", its l.92 "3.00 L aura reach; short segmented edge"; ENEMIES-elites.md l.43:
// "Broken ... circle, radius 3.00 L, expands with notched shield-rim ticks ... for 0.90 s";
// ENEMIES-behaviours.md l.784 "broken neutral aura"; LEAD-RULINGS.md LR291: "separated segments ... never one
// closed ring, no glow on the floor, no hot core line"): twelve short segments of 17 degrees, the bare
// notches between them the rim's ticks; in the tell the rim runs out from `from` of its radius to the whole
// (the fixture is the whole aura; where it starts is mine), in the strike it is whole.
export const AURA = { segments: 12, segmentDeg: 17, firstDeg: 5, from: 0.5 } as const;
// PICK 86 (MARKS 204, Dec 9, 2026; mine by Rule 24 (1), looks inside my files; WORKING PICTURES under the
// GUARD, none judged before the look sample): THE FOUR AURAS THAT SAY WHICH THEY ARE (the contract's words
// `aura.howl`, `aura.toll`, `aura.sun`, `aura.chime`, of the aura's family; the keeper's row O1738). Each is
// the aura's own line and its own run (out from AURA.from of its radius over the tell, whole in the strike,
// clear of the radius its item tells), in separated pieces, never closed, nothing at its centre, inside its
// footprint. What differs is what the plan's own line of each names, and no more:
//   (b) `aura.howl` (game-plan/ENEMIES-elites.md l.120: "Broken warm-ivory howl ring ... pulses outward with
//       jagged fang-notches"): the aura's twelve segments, and in each bare notch between two of them a FANG:
//       a pointed tooth, its base on the rim and its point toward the middle, `fang` of the rim's radius long
//       and `ofNotch` of the notch broad, so that floor stays bare at both its sides.
//   (c) `aura.toll` (l.207: "one broken bone-green aura circle"): the aura's own form; its colour alone is
//       its own (AURA_TOLL_INNER_NAME above).
//   (d) `aura.sun` (l.273: "Broken warm bone-gold sunburst ring ... unfolds radially around her planted staff
//       point"): no segment along the rim at all: `rays` separate rays on the bearings of a sun, each pointed
//       at both ends, its outer point on the rim, long and short by turns (`long`, `short` of the rim's
//       radius), `broad` of the cue's line across at its middle. The first long ray lies on the item's own
//       bearing 0 (the plan names no bearing).
//   (e) `aura.chime` (l.552: "Crisp geometric octagonal broken bone-gold aura ... unfolds from Chime Caller's
//       shadow"): `sides` STRAIGHT dashes, one on the middle of each side of the octagon whose corners lie on
//       the rim, each `along` of its side long, so that every corner is bare; a side lies square to the
//       bearing 0.
// Shares of paint, no number of the game: the radius is the rules'. To undo a look: its row here and its
// case in paint.ts (brokenMark, the aura's family); the plain aura comes back for that word.
export const AURA_HOWL = { fang: 0.16, ofNotch: 0.45 } as const;
export const AURA_SUN = { rays: 24, long: 0.3, short: 0.18, broad: 1.3 } as const;
export const AURA_CHIME = { sides: 8, along: 0.62 } as const;
// PICK 23 (ENEMIES-behaviours.md l.367: "Neutral broken spawn circles at child spots, radius 0.35 L ... broken
// rings rotate toward the centres"; l.378 "turning toward their centres"; the arcs are the fixture FX9-4's,
// which CUE holds): the spot's three arcs turn by `turn` of a whole turn over the tell while their radius
// draws in to `close` of the footprint's; in the strike they stand there. The fixture's notch in one arc's
// outer lip (mark_paint.py l.375; GAME-PLAN-settings.md l.186, "a hollow arrival notch") is NOT painted: the
// line is three dark edges wide and holds no bite that keeps its two edges (and the lead dropped it on
// sheet 9, Dec 5, 2026, 8:19 AM MT: "a nick nobody reads").
export const SPOT = { turn: 1 / 3, close: 0.75 } as const;

// THE HARMLESS FADE OF A NEUTRAL PATCH (the mapper's row O1883, the marks' painter's since Dec 6, 2026,
// 11:37 PM MT: "the snag's harmless fade is drawn, not ruled; you draw the three fade keys"). The scene lists
// such a patch on after the rules ended it, where and as it stood, with `endAt` and `keptUntil` (his row
// O1898, src/scenes/level/patch-fades.ts); the share of the fade that is spent is `sink.now` less `endAt`
// over `keptUntil` less `endAt`.
// THE PLAN: game-plan/ENEMIES-behaviours.md l.543, the Briar Snag's Recovery: "0.30 s harmless fade; tips
// unhook, fold and become flat leaf scraps"; l.544: "3 / 1 / 3 overlay keys"; l.55: "At cutoff, remove the
// damage mark and leave only a harmless cosmetic fade if the card needs one"; GAME-PLAN-settings.md l.138:
// "Harmless cues are not grown". No approved picture shows the fade.
// PICK FADE (the lead looked at its sheet and ruled on Dec 7, 2026, 2:33 AM MT: the keys stand with two
// cures, IN PLACE and FLAT AND DULL below, and "lay it again and wire it as ONE sha over the scenes
// c97c7aa1"; WIRED):
//   `keys`: the keys of the fade in their order, as many as the card's third count of its Frames to draw
//     (tests/world/marks/fade-keys.test.ts reads the count from the data), each worn for the same share of
//     the fade: a STEP and no tween, as the plan words keys. Each of the cue's arcs (CUE) becomes one piece,
//     under the middle of the arc it came from, in the cue's own colours at full strength (the fade is
//     told by shape; no strength under 1, as on every neutral cue):
//       `long`  the piece's length, a share of the live arc's;
//       `line`  the breadth of the piece's line and of its dark edge, a share of the cue's;
//       `leaf`  the piece is a lozenge that lies along the circle (a flat leaf scrap) and no arc;
//       `core`  the piece keeps the cue's pale colour within its dark edge.
//     Key 1, "tips unhook": the arc has lost a quarter of its length, an eighth at each tip. Key 2,
//     "fold": shorter, and its line two thirds as broad. Key 3, "flat leaf scraps": a lozenge where the
//     folded piece lay, pointed at both ends, its line half as broad.
//     IN PLACE (the lead's cure of the sheet of MARKS 105, Dec 7, 2026, 2:33 AM MT: "the pieces shrink IN
//     PLACE, each on the radius it stood at, so the ring does not read as drawing in on the knight"): the
//     middle of every piece of every key stands on the radius of the live line's middle; no key carries a
//     radius of its own (a spot's arcs draw in to say that something comes: SPOT).
//     FLAT AND DULL (his second cure: "key 3 flat and dull, no pale core, so the scraps do not read as
//     small gems or pickups"): the last key is the cue's dark colour alone. PICK: the dull colour is the
//     cue's own dark edge colour (NEUTRAL.outer), at full strength as every key; no colour is added.
//     The cue's line is broad on so small a circle (three dark edges on a radius of some seven), and the
//     first look of the keys shortened the arcs at their full breadth: they stood as blocks (the lead on
//     the spark, Dec 6, 2026, 6:58 AM MT: "reads as dominoes"). So the line thins as the piece shortens
//     and every piece is near twice as long as broad or more (the test holds the least).
//   `broad`: a leaf's breadth at its middle, in the cue's line widths (the spark's lozenge is as broad:
//     SPARK.broad). It is as it was on the sheet the lead looked at, less its pale core.
//   `inGame`: whether the game's own row lays the keys. TRUE (the lead's ruling above). THE ONE FLAG: true,
//     and a neutral patch on a whole circle that carries `keptUntil` wears the keys from its `endAt` on
//     (the scene's O1898 lists it so: src/scenes/level/patch-fades.ts); false, it is laid as it stood
//     live for the ticks of the fade.
// To undo: this row, `fadeKey` and the door `fadeByHand` of paint.ts, and the test.
export const FADE = {
  keys: [
    { long: 0.75, line: 1, leaf: false, core: true },
    { long: 0.6, line: 2 / 3, leaf: false, core: true },
    { long: 0.5, line: 1 / 2, leaf: true, core: false },
  ],
  broad: 1.3,
  inGame: true,
} as const;

// THE FADE AT A CUT END OF A MARK'S EDGE LINES (the lead's order of Dec 7, 2026, 3:12 AM MT: "where a line
// of a mark is cut at a box (the knight, the maker) it ends square today, a stump. The cut ends in a fade
// over a short length, the length named where your other lengths are named (no bare number in the code)").
// The lines are those of the edges' listing above the weapons (paint.ts, edgesOf), which are left out of the
// knight's box and of the maker's (the order of Dec 6, 2026, 10:03 PM MT; game-plan/ENEMIES-lords.md l.31,
// "draw marks above weapon effects, never over the rider"). No line of the plan names a fade of a mark's
// line, its length or its steps; no approved picture shows one.
// PICK EDGE_FADE (the lead looks at its sheet before it rides):
//   `inLines`: the fade's length, in breadths of the mark's two edge lines together (the dark edge and the
//     pale one as this picture lays them: paint.ts, widths), so it grows with every setting and every window
//     that widens the lines and holds no length of its own.
//   `steps`: how many strengths the line wears on that length WHERE A FADE IS LAID FLAT, each on an equal
//     share of it. SINCE THE CURE (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE CURE IS THE FADING
//     BOX ... one part an end in place of the three steps"; src/world/marks/edge-fade.ts) an end is ONE part,
//     the scene's shape `fade` (src/contracts/world.ts, WorldShape), full at its far end and nothing at the
//     box. Flat steps are left in two places alone: beside the mark's OWN cut (a hole's or a wall's: a
//     `fade` through the cutting sink of hole.ts is laid whole, so there the fade is `steps` flat boxes),
//     and on a mark whose line holds a shape that is no piece of a line and no join of two sides, which
//     keeps the laying of before (box-fade.ts); which strokes of shapes.ts lay one is not walked. (The kite of a
//     closing wedge kept that laying until the lead's word of Dec 7, 2026, 8:09 AM MT, "the fade on a
//     closing wedge as ONE part": it is a join now and fades as one part, edge-fade.ts, A JOIN.) There
//     step k of `steps`, counted from the box, is worn at k parts of `steps` + 1. Both lines, and a hole's
//     side line, fade alike.
//   WHERE: outside the box alone. Inside it nothing is laid, as ruled. SINCE THE CURE the fade is the last
//     `inLines` of the line before the place where the line's breadth first meets a box, measured ALONG THE
//     LINE (edge-ends.ts): a line ends square to itself, and a box that covers no place of a line fades
//     nothing of it however near it lies. On the laying of before the length is measured straight out from
//     the box's sides.
//   `mostBoxes`: the most boxes read of the sink's list of bodies and health marks for one mark
//     (src/contracts/world.ts, WorldSink.coverBox: "A painter walks i from 0 until null"). No number of the
//     game: a guard, so that a door that never says null cannot hold the picture; the walk that reaches it
//     lays NOTHING of the item, as a sink that cannot say its boxes. Far above any crowd of the plan with a
//     bar each. To undo: this field and its one reading in paint.ts, edgesOf.
// To undo: `steps` 0 lays the cut as it was, square at the box; the fading box alone: the block of
// paint.ts, edgesLess, that calls `fadedLine`.
export const EDGE_FADE = { inLines: 3, steps: 3, mostBoxes: 4096 } as const;

// HOW THE SCENE MAKES A ROUND (src/scenes/level/shapes.ts, makeDynamicShape; read there, the scene's own and
// no number of the game): a ring's outline is straight steps of `stepRad` from the way 0 of the shape (8
// bands of 12 steps); a sector's is so many steps of its OWN span as `stepRad` goes into it, rounded up, no
// fewer than `leastSteps`, laid in bands of `bandRad` at most, each of as many steps (rounded up). The edges'
// listing lays a cut ring's part on those corners (edge-fade.ts, A CUT RING'S PART): the ground's line is
// that outline, and a part with other corners paints single pixels beside it. HELD AS ONE WITH THE SCENE'S
// by tests/world/marks/edge-fade-ring-pixels.test.ts, which reads the scene's made shapes themselves: if
// the scene makes a round another way, that test goes red and these numbers follow it. (`stepRad` is the
// number of SWEEP.sliceRad, which fills a card's angle in slices: another use, the same fineness.)
// To undo: `roundOf` in edge-fade.ts gives null, and a cut ring's part is laid on the ladder of before.
export const RING_MADE = { stepRad: Math.PI / 48, bandRad: Math.PI / 2, leastSteps: 2 } as const;

// PICK 19 (game-plan/ENEMIES-behaviours.md l.562, "neutral broken tan bracket", names no colour, and no
// table of src/data carries a tan; research/round6/tools/mark_paint.py l.69, the palette `neutral` of the
// fixtures the bracket was drawn with: graphite `#30343C`, off-white `#DEDFDD` and, as its third and fourth,
// `#796A53`): the tan of a solid's bracket. The lead's ruling of Dec 3, 2026, 11:34 AM MT: "the pieces tan,
// the edge as your other marks carry it". To undo: this line.
export const SOLID = { tan: 0x796a53 } as const;

// The gold cue of an elite going off at a boss's warning (the row `ring`, the look `going`; kit/REQUESTS.md
// R36). The plan words it and draws it nowhere: game-plan/ENEMIES-elites.md l.19 "withdraws cleanly off the
// nearest edge with a gold departure cue (LR70)", l.18 "a gold edge arrow ... (LR70; never danger crimson,
// never the boss horn)"; ENEMIES-bosses.md l.71 "withdraws off the screen with an edge cue". No approved
// picture shows it (FX6-1 to FX6-9 are the danger marks).
// PICK (those lines; the scene's stand-in of R36, two points ahead of him the way he goes): two open arrow
// heads ahead of him, pointing the way he goes, each a gold line with a dark line outside it, never closed,
// no wash, no countdown, in the gold and the dark of the elite rim (LR70, read by src/world/bodies/plan.ts);
// steady, so nothing of it flashes. The gold is what is seen: the dark outside is half a dark edge of the
// marks on each side (the rim's dark is half its gold too) and the gold three such widths.
// The places are paint alone. His painted body stands on his point and is as long as his class is drawn
// (drawnLengthL of the class Elite, for a body of the plan's elite radius), so the heads are laid from the
// middle of that body and the first clears its half length whatever the way he goes: over his head when he
// goes up, beside him when he goes to a side. The second lies most of a radius further, each arm is most of a
// radius long, and the two arms stand at a right angle so that their square ends close the point.
// To undo: this row and `going` of paint.ts; the scene's stand-in comes back when the row is not registered.
/** The radius of an elite's body, by its name of the plan (game-plan/ENEMIES-elites.md l.20). */
export function eliteRadiusL(): number {
  return settingNumber('enemy_elite_body_radius_L');
}
export const GOING = { heads: 2, stepR: 0.7, armR: 0.7, armDeg: 45, lineInDarks: 2.5, edgeInDarks: 0.5 } as const;

// PICK (game-plan/ENEMIES-bosses.md l.71, "each through the screen edge nearest where it left with an edge
// cue"; ENEMIES-elites.md l.19, "with a gold edge cue and `arrival_grace_s`"; l.18, "never danger crimson,
// never the boss horn"; no approved picture shows it; the lead's mail of Dec 3, 2026, 9:54 AM MT: the cue is
// this part's once the scene lists it; the scene's mail of 10:21 AM MT: the row `ring`, the look `coming`):
// the cue of an elite that comes back is the going's heads (GOING, the same gold, the same dark, the same
// size) pointing the way he comes. The rules set him beyond the edge by `spawn_ring_margin_L` and his radius,
// so the heads ahead of his body would lie off the window through the top and the left edge; while he is
// outside the view the heads therefore lie just inside the edge he comes through, the first wholly inside it
// (the item's second place: his drawn place held to the view), and once he is in they lie ahead of his body
// as the going's do. The scene holds that second place under the top strip of the app too (its rev of
// 1:09 PM MT, Dec 3, 2026: never above the view's top and `hudTop` times the zoom), so it lies as far from
// him as the edge and the strip together, and no distance of this file bounds it: a list that hands no
// second place leaves both of its numbers at 0 (a blank item's), and only that is taken for none; the heads
// then lie ahead of his body. (Until MARKS 16 a second place farther than twice the distance the rules set
// him beyond an edge was taken for none: under a strip of 2.59 L that dropped the cue through the top edge
// behind the app's bar, MEASURED on a ride of LA1.1 at step 21158.)
// To undo: this row and `coming` of paint.ts; the scene's stand-in comes back when the row is not registered.
/** How far beyond an edge of the view the rules set a body down, less its radius, by its name of the plan. */
export function spawnMarginL(): number {
  return settingNumber('spawn_ring_margin_L');
}
// PICK (game-plan/ENEMIES-elites.md l.19 "with a gold edge cue" and ENEMIES-bosses.md l.71 size no gap between
// the cue and his health mark; the scene's rev of 1:09 PM MT, Dec 3, 2026: the item's `size2` is how far
// over his place the top of his health mark is, 0 on a form with none): no head of a cue lies on his health
// mark. The first head's hindmost paint lies beyond the mark's top edge along his way by `clearInLines` of
// the cue's own dark line, so the two golds never touch; the mark is taken as wide as it is painted
// (field.ts, healthHalfWideL) and, where the pack held has no such picture, as wide as his painted body is
// long (the stand-in's bar and the painted track are both narrower than that for an elite). Where `size2`
// is 0, or the mark's top is no higher than the middle of his painted body, nothing changes; coming down
// nothing changes; level to a side the cue moves by less than its own line. The going's heads are laid by
// the same lines and read the same word (the scene hands none on the going's item today: 0).
// To undo: `clearInLines` and the lines of `heads` of paint.ts that read `size2`.
export const COMING = { clearInLines: 1 } as const;

// PICK (mark_paint.py, fixture FX9-1: inward ticks "range(0, 360, 12 if stage > 0 else 20)" from 0.10 L to
// 0.32 L outside the wall, 4 px wide: two thirds of the dark edge): the ticks of the ring's band.
export const ARENA_TICKS = { stepDegWarning: 20, stepDeg: 12, fromL: 0.1, toL: 0.32, widthInDarks: 2 / 3 } as const;

// THE CHEVRONS' REDUCED-MOTION STEP (game-plan/GAME-PLAN-settings.md l.103: "a steady positional step at 0%,
// 50% and 90% of the authored tell can replace smooth travel, with the endpoint reached at the same release
// event"; the lead's ruling of Dec 5, 2026, 4:02 PM MT: "the lead point stands at tell 0, 50 and 90 of 100,
// no slide, no strength change"). The three steps are the data's (`reduce_motion_mark_step1_pct`, `2`, `3`),
// read once. A row says Reduce Motion by the contract's bit (src/contracts/world.ts, WorldFlags.reduceMotion).
export const REDUCE_MOTION_BIT = 4096;
let chevronSteps: readonly number[] | undefined;
/** The share of the tell at which a lane's chevrons stand with Reduce Motion on: the last of the data's steps the tell has reached. */
export function chevronStep(p: number): number {
  chevronSteps ??= [proseNumber('reduce_motion_mark_step1_pct'), proseNumber('reduce_motion_mark_step2_pct'), proseNumber('reduce_motion_mark_step3_pct')].map((v) => v / 100).sort((a, b) => a - b);
  let at = chevronSteps[0]!;
  for (const step of chevronSteps) if (p >= step) at = step;
  return at;
}

/** The step AFTER the last the share has reached, the whole (1) after the last: where a harmless trail stands with Reduce Motion on (FORK_TRAIL, PICK 96). */
export function chevronStepAfter(p: number): number {
  chevronStep(0);
  for (const step of chevronSteps!) if (step > p) return step;
  return 1;
}

// THE BOLT'S TRACK (game-plan/GAME-PLAN-settings.md l.150 to l.159, "The Bolt's track"; the picture Brandon
// chose, "the warning line of a shot": "It shows the whole path at once. The bright part runs out from the
// shooter; when it reaches the far end, the shot flies. Chosen: the bright part has a thin dark edge"; the
// lead's word of Dec 5, 2026, 1:19 PM MT: "the Bolts track red first, a sheet to me first"). track.ts.
// The surround's width is the data's `bolt_lit_surround_L`, read by its name where it is laid.
// PICK 67 (mine until ruled; a sheet to the lead first, NOTHING IS WIRED):
//   `word`: the footprint's word the rules say of a Bolt line (src/sim/contract/types.ts, DANGER_MARK_KINDS).
//   `asTrack`, `inGame`: THE LEVER. While `inGame` is false a Bolt line by its plain word wears today's band
//     (way B's, as every lane), and the track is asked by its name alone, `word.asTrack` (the sheet's page
//     hands it by hand; no builder writes it). Set true, every Bolt line's tell wears the track.
//   The faint stretch's strength, l.155: "`bolt_track_ghost_strength`, a start value for each land: 0.50 on
//     LA1, LA2, LA3, LA4, LA6, LA7 and LA8, and 0.65 on LA5". THE DATA HOLDS THE NAME (src/data/settings.json,
//     a value a land; MARKS 208, the keeper's row O2422): no strength is typed here, trackGhost (below)
//     reads the land's by the data's reader. No item and no sink names the land to a mark's painter today
//     (see LAND_DUST above): the painter asks with no land and lays the strength the most lands share
//     (PICK 93); LA5's own is read and laid nowhere yet.
//   The lit stretch at the tell's first frame: none (the chosen picture: "The first moment, before any part
//     is bright"); from then on it is the capsule from the shooter's end to the tell's share of the track's
//     length, so its first sight is a disk of the track's width at the shooter's end (l.154: "lit at full
//     strength from the shooter to the travelling tip"; no line says how the first disk comes in).
export const TRACK = {
  word: 'boltLine',
  asTrack: 'track',
  inGame: false,
} as const;

// THE BOLT OF SEVERAL PIECES AS ONE LINE (bolt-one.ts; the keeper's row O1841, "the warning of a bent bolt of
// several pieces is painted as one line ... a chain of 8 to 10 capsules in level 5 of land 7"; the plan,
// game-plan/boss-cards/LA7-gloaming-glade.md l.76: "Three curved Bolt lines (new FX: the 0.25 L Bolt line
// drawn as an arc)"; the lead's rulings of Dec 6, 2026, 12:29 PM MT, point 3, and 1:00 PM MT, point 5; the
// contract's three words, src/contracts/world.ts, WorldItem.boltPath, boltTold, boltOver).
// PICK 85 (MARKS 200, Dec 9, 2026; mine by Rule 24 (1), a look inside my files; A WORKING PICTURE under the
// guard of that day, judged with the look sample and not before):
//   (a) `inGame`, THE LEVER, IS ON: every round-ended lane in its tell that carries a list it stands on is
//     painted as its share of the one line, WHATEVER ITS WORD; and a lane that names NO footprint and
//     carries the list is a Bolt line, round at both ends (paint.ts, laneCard; rulings/LR490.md (12) 2: the
//     Bolt's "ends are round"). Why: the plan asks ONE line drawn as an arc, the rules lay it as pieces
//     with no word of a mark (src/sim/boss/marksman.ts l.347: "It carries no box in a mark"), so each was
//     painted as a lane that names no footprint is, a rectangle with square ends, 1.19 L broad and 0.94 L
//     longer than the piece of 0.84 L and less: the wash twice and three times along most of the arc and a
//     dark rim across it at every joint. A lane that names a footprint keeps that footprint's ends. To
//     undo: the flag (a piece is as before, list or no list); to take it out, this, bolt-one.ts and its
//     lines of paint.ts.
//   (b) The name `boltLine.one`, by which the one line was asked while the lever was off, is gone: it was
//     in no main, no maker wrote it, and with the lever on it says nothing the list does not.
//   (c) THE EVEN LINE ON A CIRCLE (bolt-one.ts, even and parted): a line of even pieces evenly bent is
//     parted at every joint however short its pieces, where its circle's middle lies outside the paint and
//     it turns no more than a half turn. Why: MEASURED over the arcs the rules can lay in a ring of 6 L
//     (the numbers in the report), the rule of a piece as long as the paint is broad parts about three of
//     four; this one parts every one. Every other line keeps the first rule.
//   (d) A SPENT PIECE (SPENT below) lays the outline of its share, as its tell laid it at its first frame,
//     in its tell and in its strike alike, and reads neither of the bolt's two numbers: a spent mark's
//     outline is whole and fixed (LR279), so the pieces of a spent bolt wear ONE outline (the lead's look
//     of MARKS 84, Dec 6, 2026, 9:50 PM MT: "(b) the seam of a listless spent bolt waits for BOLT_ONE:
//     YES"). No thing of the game makes one today: Hazard.seen is written by the lords' frame alone and
//     Hazard.pieceOf by the Marksman alone (READ).
//   (e) IN THE STRIKE (form live) no cut: the scene lists a live piece as the shot, not as a ground mark
//     (MEASURED, tests/world/marks/bolt-lure.test.ts), and a strike is the whole capsule as before.
//   (f) No brightening toward the head: a round-ended lane wears none (paint.ts, laneGlow).
//   `meetL`: how near two ends are one end, in L: a piece is found on its list where each of its two ends
//     lies no farther than this from a place of it. A painter's own tolerance (a millionth of an L, the
//     rounding of the scene's two sums), no number of the game.
//   `even`: how near two lengths (in L) and the sines and cosines of two bends of a list are the same, for
//     an even line (c). A painter's own tolerance (a millionth; the rules' pieces differ by the rounding of
//     their sums, a few parts in a million million), no number of the game.
//   `slack`: how far outside a piece's fill a place still counts as on its outline, a share of the fill's
//     half breadth: the rounding of the sums that find where the head's line ends at a bend (bolt-one.ts,
//     leaves). A painter's own tolerance, no number of the game.
export const BOLT_ONE = { inGame: true as boolean, meetL: 1e-6, even: 1e-6, slack: 1e-9 } as const;

// THE LOOK OF A SPENT STRIKE (paint.ts, paintSpent; src/contracts/world.ts, WorldItem.seen; the lead's ruling
// of Dec 6, 2026, 3:30 PM MT: "a hazard seen and hurting no more stays to the end of its strike ... the look
// of a spent strike: yours, a sheet first when the word stands"). The plan: game-plan/LEAD-RULINGS.md,
// LR279, "A mark's outline stays whole and fixed from its first tell frame until its own strike ends";
// game-plan/ENEMIES-behaviours.md l.37, "Fade spent marks as the danger passes"; the lead's bound of Dec 6,
// 10:16 AM MT, "THE PART THAT HURTS NOW is the strongest thing in the mark". Nothing hurts now in a spent
// mark, so nothing of the strike's fill is laid; the outline stands.
//   `word`: the contract's word of an item that is spent. Any other is no word.
//   THE LOOK (the lead's ruling of Dec 6, 2026, 5:56 PM MT, from the sheet of MARKS 83: "THE LOOK IS shell
//     ... the two edge lines whole and still, nothing inside. It is the reading of LR279 ... cold and dark
//     are DROPPED"): the mark's two edge lines, nothing inside them; still (no `t`, no time, no part read).
//     The two looks dropped (the wash at the tell's first strength under the two edges, or under the dark
//     edge alone) are in no code of this head: "by my eye cold reads as a tell and dark as a stain".
//   WIRED (the lead's order of Dec 6, 2026, 9:50 PM MT: "the marks read the word and paint the shell ... in
//     every mark that can turn spent (ring, lane, fan, the beams fan, the bent bolt)"): every danger mark
//     whose item says the word wears the look, in its tell and in its strike, the mark and its line; a
//     lingering patch never. No lever stands: to undo, the word's two readings in paint.ts (spentAsked).
//     The turn is hard, in one step, no fade (his look of MARKS 84, the same mail). No number of the game
//     is typed here.
export const SPENT = { word: 'spent' } as const;

let trackSurround: number | undefined;
/** How far the dark surround lies beside the lit stretch, in L: the data's `bolt_lit_surround_L` (l.156), read once. */
export function trackSurroundL(): number {
  return (trackSurround ??= settingNumber('bolt_lit_surround_L'));
}

/** The data's name of the faint stretch's strength, a value a land (game-plan/GAME-PLAN-settings.md l.155). */
const TRACK_GHOST = 'bolt_track_ghost_strength';
let trackGhosts: { readonly of: ReadonlyMap<string, number>; readonly most: number } | undefined;
/**
 * The data's strengths of the faint stretch, read once: `of`, each land's of the rosters by its code; `most`,
 * the strength the most lands share (of two that share alike the fainter), which is laid where no land is
 * told (PICK 93: the plan gives the faint stretch no strength without a land, and the painter is told none
 * today; the strength of seven lands of eight is the one a Bolt most often wears).
 */
function trackGhostsOf(): { readonly of: ReadonlyMap<string, number>; readonly most: number } {
  if (trackGhosts) return trackGhosts;
  const of = new Map<string, number>();
  const shared = new Map<number, number>();
  for (const land of rosters) {
    const own = settingOfLand(TRACK_GHOST, land.code);
    of.set(land.code, own);
    shared.set(own, (shared.get(own) ?? 0) + 1);
  }
  let most = NaN;
  let lands = 0;
  for (const [strength, count] of shared) if (count > lands || (count === lands && strength < most)) [most, lands] = [strength, count];
  return (trackGhosts = { of, most });
}

/** The faint stretch's strength on a land (its code, `LA1` to `LA8`): the data's own for it; with no land told, or none the data names, the strength the most lands share. Never a throw for the land asked. */
export function trackGhost(land?: string): number {
  const all = trackGhostsOf();
  return (typeof land === 'string' ? all.of.get(land) : undefined) ?? all.most;
}

// A SWEPT CONE'S EDGE (Castellan Vane's V1 Gate Sweep and V5 Banner Reversal; the mapper's row O1474, the
// marks' table of land 1, row 33: his cones are drawn as the generic cone). sweep.ts.
// THE PLAN: game-plan/ENEMIES-lords.md l.64 (V1): "Tell: Cone, 1.25 s. A bright edge sweeps through the fill
// in the blade's direction"; l.108 (V5): "Cone ... drawn on the side he will strike. A pale stripe sweeps in
// the opposite direction to V1"; l.113: "Stay out until the moving fill makes the reversal clear"; l.58:
// "Expect ... the arc fill to show which side he sweeps"; l.28: "A swept cone advances its leading edge
// across the arc; an outward cone travels radially"; l.31: "a pale progress front shows time and
// direction"; game-plan/LEAD-RULINGS.md l.361 (LR274, of a cone's front in a reference picture): "the bright
// crescent is 0% across at W1, 26.7% at W2 ... the band at 26.7% (m2) and 53.3% (m3) of the cone's 110
// degrees" with LR167 there: the mark "runs linearly from 0 on tell frame 1 to 1 on the snap frame"; game-plan/GAME-PLAN-settings.md l.136: "an angle is not changed ...
// every line weight [is] not scaled"; l.137: "The filled part of a band or fill, a Fissure's crack and a
// patch's stripes are `Core stroke` at 0.82 strength. Every pale line is `Bright interior motion` at full
// strength, with the dark surround ... All of it lies inside the two edge lines" (the strength is read by
// its name from the data, where a later ruling stands); l.103 (Reduce Motion): "a steady positional step at
// 0%, 50% and 90% of the authored tell".
// AGAINST IT, and why a sheet goes first: l.32 of the lords' file: "Cone marks V1/V5/W2/F1 and the A1 and A6
// cones ... use a crescent", and GAME-PLAN-settings.md l.135 gives every cone one front, "accepted as built
// on Board A2": "one thin arc, a piece of a circle about the card's apex" whose radius grows (built: the
// crescent). A crescent that travels out says nothing of the side the blade comes from, which is what both
// cards and l.58 ask of the mark.
// PICK 75 (mine until ruled; a sheet to the lead first, NOTHING IS WIRED: no builder writes the word):
//   `word`: the word of an item's `mark` that asks the swept edge in the tell of a cone with no hole. The
//     edge crosses WITH the state's growing angle (clockwise on the screen), as the lord's own pick has V1's
//     blade (src/sim/boss/lords/vane.ts, the PICK over its card V1); with `asAgainst` after it, against it (V5).
//   The edge: ONE straight pale line of the rim's pale breadth in its dark surround, out to under the rim.
//     RULED Dec 6, 2026, 3:15 AM MT (the lead, on the first sheets): "WITH the fill. Your pick stands";
//     "the edge runs over the PAINTED fan, from its painted entering side to its painted far side: at 0 no
//     fill, at the tell's end the whole painted fan filled, no pale band left at the far side". So it lies on
//     the painted entering side at the tell's first frame, slides in to the card's side, turns about the
//     apex (the attacker's front foot) across the card's angle and slides out to the painted far side, at
//     one speed measured at the card's reach (sweep.ts; PICK, no line says how an edge crosses the grown
//     strip beside the angle). It takes the crescent's place: one front, one clock.
//   `filled`: the lever of the fill behind the edge. True: the painted fan is filled at the core's strength
//     wherever the edge has crossed it, laid once on every place, out to under the rim's pale line: none
//     at the first frame, the whole painted fan at the end. False: the edge alone. `asBare` and `asFilled`
//     ask a look by its name whatever the lever says (the sheet's two).
//   `sliceRad`: the card's angle is filled in slices no wider than this about the apex: the whole ones of
//     two made shapes that never change, the one the edge stands in of the static shapes `tri` and `box`,
//     so a fill that moves makes no shape of its own (shapes.ts, arcLine: the same care).
//   `hideOf`: PICK (no line of the plan says how much of a line's breadth may hide a seam; the lead's cure
//     (b) of Dec 6, 2026, 3:15 AM MT: "the single pixels along the entering side's join: none"): the share of
//     half the edge's breadth with its surround, and of half the rim's pale line, under which a piece of
//     the fill may end short or long: the last slice's outer part is a `box`, and a round corner is laid
//     whole once the edge is that near the card's side. Under 1, so a pixel's rounding shows no seam.
//   Reduce Motion: the edge and its fill stand at the last of the data's three steps the tell has reached
//     (chevronStep above), as a lane's chevrons do.
//   `asBeam`: THE BEAM (the Winter Sovereign's F1 Boreal Sweep; the lead's ruling of Dec 6, 2026, 4:36 AM MT:
//     "F1 Boreal Sweep: SWEPT, a stripe 0.75 L broad in the thin edge's place and NO fill behind it: only the
//     beam hurts (l.389)"; game-plan/ENEMIES-lords.md l.387: "A 0.75 L bright preview stripe turns from the
//     start edge to the stop edge inside the fan"; l.389: "A 0.75 L wide fixed-length beam sweeps the marked
//     angle at steady pace; only the beam hurts"). With this word after the sweep's, and the beam's breadth
//     handed beside it (the item's `part.wide`, in L: a number of the card, read by its maker), the tell
//     wears a STRIPE of the beam's own breadth and length in the thin edge's place and no fill, and the
//     strike the core on the beam alone (`part.angle`: its middle line then). PICK (no line says what the
//     stripe is painted in but "bright"; GAME-PLAN-settings.md l.154 has the Bolt's own narrow beam "in the
//     palette's `Bright interior motion` colour ... at full strength", l.137 "with the dark surround", l.146
//     "Do not widen the hitbox"): `Bright interior motion` at full strength in the front's dark surround,
//     the card's breadth, not grown. A sheet to the lead first, NOTHING IS WIRED: no builder writes the word.
//   `fadeOf`: THE EDGE FADES INTO THE RIM (the lead's ruling of Dec 6, 2026, 7:53 AM MT, on the swept cones'
//     sheets: "The fade of the edge's line and its surround into the rim over the last tenth of the tell: YES
//     on V1, V5, W2 and A6 ... (at 300 percent the doubled rim of today reads as two lines to the end; with
//     the fade it closes clean)"): over this last share of the tell (his "last tenth") the edge's pale line
//     and its surround lose their strength evenly, to none at the tell's end, where no edge is laid; the
//     fill is not touched. With Reduce Motion the edge stands at the data's steps, the last of them at the
//     share where the fade begins, so at full strength. To undo: take `fadeOf` and its lines of sweep.ts out.
//   `stripeInGame`, `asFull`: THE LOOK OF THE GAME FOR THE TELL OF EVERY BEAM (the lead's ruling of Dec 6,
//     2026, 2:14 PM MT, after his look at the four sheets of MARKS 71: "(1) SOFTER, 0.3: YES. At 0.6 the
//     stripe still outshouts the live beam on the darkest floor (your figures, 20.4 against 15.2 in colour);
//     at 0.3 the live beam is the strongest thing in the fan on both floors and the stripe is still found by
//     its line. (2) the surround lowered with the stripe: YES. (3) the darkest floor judged by colour: YES;
//     the pale rim of the live beam carries the light. BUILD IT as the look of the game for the tell of every
//     beam (no word of a builder needed)"). `stripeInGame` names the look a beam's tell wears under the
//     beam's word alone: `softer`. THE ONE NAME: set to `full`, and the stripe and its surround are at
//     their whole strength again (the look of before, the plan's GAME-PLAN-settings.md l.137 "Every pale
//     line is `Bright interior motion` at full strength, with the dark surround", which this ruling moves
//     for a beam's stripe alone). `asFull` asks that look by name, for a sheet's "before"; no builder
//     writes it. The strike is not touched.
//   `asSoft`, `asSofter`, `stripeOf`: THE STRIPE OF A BEAM'S TELL AT TWO LOWER STRENGTHS, FOR A SHEET (the
//     lead's look at MARKS 65, Dec 6, 2026, 12:03 PM MT: "the live beam must be the strongest thing in the
//     fan from its first step; on your sheet the tell s bright edge outshouts it. On the BUILT sheet show
//     today beside the edge at two lower strengths; the beam is not brightened beyond its bound"). Two looks
//     asked by name after the beam's word, as `bare` and `filled` are asked of a swept edge: no builder
//     writes them (the beam's word alone wears the look `stripeInGame` names, above).
//     With one of them the stripe AND its dark surround are laid at that share of their strength (the two
//     together, as `fadeOf` lowers an edge's: a surround at full strength about a faint stripe would itself
//     be the strongest line in the fan). The strike is not touched.
//     PICK of the two shares (no line gives them; the lead looked and took `softer`, above): STATED, a tool's figures
//     of four stills of today on the dev page (software drawing), the difference in colour (CIE76) from the
//     fan's wash beside it: the stripe at full strength 26.1 on the palest floor (land 5) and 43.0 on the
//     darkest (land 2), the live beam 17.3 and 15.2. If the difference falls evenly with the strength, the
//     stripe stands under the beam on the palest floor below 0.66 and on the darkest below 0.35: `soft` is
//     under the first alone, `softer` under both. What they are on drawn pictures is the sheet's to say.
//     To undo: `stripeInGame` to `full`; to take it out, the five names and their lines of sweep.ts and paint.ts.
//   `asKept`, `asCrossed`, `strikeInGame`, `liveOf`: THE STRIKE THAT KEEPS THE TELL'S FILL, A LOOK BY NAME
//     (the lead's order of Dec 6, 2026, 3:19 PM MT, on the sheets of V1 by the rules, MARKS 75: "a cure on a
//     dev lay, red first, a sheet to me first ...: the part swept takes the live colour at full, the rest
//     stays at the strength of the last tick of the tell, and the fill does NOT fall back at the tick the
//     danger begins. Nothing of it in the game before my look."). With `asKept` after the sweep's word the
//     strike of a swept cone lays the tell's last fill on the WHOLE painted fan (the core's colour at the
//     core's strength, the tell's own pieces) and over it, on the part the blade has crossed, the core's
//     colour at the strength `liveOf` names (below). `asCrossed` asks the look of today by name (the core on the part
//     crossed alone), for a sheet's "before". `strikeInGame` names the look the sweep's word alone wears:
//     `kept`, BY THE LEAD'S ORDER of Dec 6, 2026, 4:46 PM MT, after his look at the sheets ("wire the kept
//     look of the swept strike ... turn the lever, red first"; turned by the lords builder with the marks
//     painter's yes of 4:50 PM MT; the rules' test tests/sim/boss/lords/sweep-strike-kept-wired.test.ts).
//     THE ONE NAME: `kept`, and the game wears it; to undo, `crossed`, the look before that order.
//     PICK (no line names "the live colour"): `Core stroke`, the colour a strike's fill is painted in
//     (GAME-PLAN-settings.md l.137).
//     `liveOf`, THE STRENGTH OF THE PART CROSSED (the lead's ruling of Dec 6, 2026, 4:12 PM MT, on the first
//     sheet, where it stood at full, "a flat crimson slab with no floor through it": "THE PLAN, 0.82
//     (GAME-PLAN-settings.md l.137, the filled part of a front), not at full: my word of 3:19 PM was looser
//     than the plan and the plan stands. So: SWEEP.liveOf at 0.82, the fill of the tell kept on the rest"):
//     `stroke`, the plan's strength of a filled front, read by name (PaintNumbers.stripeStrength, the
//     prose's `core_stroke_strength`; no number typed here). The part crossed lies OVER the rest, so its
//     layer is laid at the strength that, with the rest under it, leaves of the floor what `Core stroke` at
//     the plan's strength leaves (sweepLiveOver below): the part STANDS at the plan's strength, not at two
//     fills one on another. `full` is the first sheet's look, kept by name to undo. Where the rest's own
//     strength is the plan's or more (a look whose core is laid at the plan's strength), nothing is laid
//     over it: the fan is then one fill, as the tell's last tick.
//     PICK, THE BLADE'S EDGE WEARS NO LINE OF ITS OWN (the lead's word of 4:12 PM MT: "your pick by what
//     the plan gives a front"): the plan gives a pale line to a TELL's front (l.137, "Every pale line is
//     `Bright interior motion`"; ENEMIES-lords.md l.64, V1's tell: "A bright edge sweeps through the fill")
//     and names none of a strike; a pale line crossing the fan in the strike would read as the tell's.
//     The tell, the
//     head's strike (`asHead`) and the beam's (`asBeam`) are not touched. To take it out: the four names
//     and their lines of sweep.ts and paint.ts.
export const SWEEP = {
  word: 'sweep',
  asAgainst: 'against',
  asBare: 'bare',
  asFilled: 'filled',
  asBeam: 'beam',
  asHead: 'head',
  asSoft: 'soft',
  asSofter: 'softer',
  asFull: 'full',
  stripeOf: { full: 1, soft: 0.6, softer: 0.3 },
  stripeInGame: 'softer' as 'full' | 'soft' | 'softer',
  asKept: 'kept',
  asCrossed: 'crossed',
  strikeInGame: 'kept' as 'crossed' | 'kept',
  liveOf: 'stroke' as 'stroke' | 'full',
  filled: true as boolean,
  sliceRad: Math.PI / 48,
  hideOf: 0.6,
  fadeOf: 0.1,
} as const;

/**
 * The strength of the layer a kept strike lays over the rest on the part the blade has crossed (SWEEP.liveOf
 * above): with the rest (the core's colour at the core's strength) under it, the two leave of the floor what
 * the core's colour at the named strength leaves. `stroke`: the plan's strength of a filled front; `full`:
 * the whole. Nothing (0) where the rest's own strength is that strength or more.
 */
export function sweepLiveOver(n: { readonly coreStrength: number; readonly stripeStrength: number }): number {
  const whole = SWEEP.stripeOf.full;
  const stands = SWEEP.liveOf === 'full' ? whole : n.stripeStrength;
  if (!(n.coreStrength < stands)) return 0;
  return whole - (whole - stands) / (whole - n.coreStrength);
}

// THE ORDER NOTCHES (the Ashen Monarch's A6 Hung Chain; notch.ts). game-plan/ENEMIES-lords.md l.531: "One
// Landing ring and one reverse Cone, 1.50 s ... One notch marks the disk, two the sweep" (the disk hurts
// first, the sweep second). The lead's ruling of Dec 6, 2026, 4:36 AM MT: "A6 Hung Chain's cone: SWEPT, the
// strike's blade decides, the card's two notches kept on it". NO ORDER NOTCH WAS PAINTED before this (READ), so the
// card's notches are built here. PICK (mine until ruled; a sheet to the lead first, NOTHING IS WIRED: no
// builder writes the word). Its name is not NOTCH: tests/world/marks/entry.test.ts holds that numbers.ts names
// no NOTCH (the entry mark's notch, ruled out by the lead on Dec 5, 2026, 8:19 AM MT, is another thing):
//   `word`, `counts`: an item's `mark` that ends, after a point where other words stand before it, with the
//     word and after a point the word of a count wears so many notches in its tell.
//   `spanDeg`, `atL`: a notch is as long, from tip to tip, as the Landing ring's own fixture draws its rim
//     notch (research/round6/tools/mark_paint.py l.292, FX6-6: "s.arc(1.11, 259, 281, p, s.td)": an arc of
//     so many degrees on so long a radius; GAME-PLAN-settings.md l.136: "A glyph's own size ... [is] not
//     scaled": a length, so a notch on a cone's far rim is no longer than one on a disk).
//   `gapDeg`: the bare rim between two notches, tip to tip, on the notch's radius (the same fixture's ticks,
//     l.294: "for da in (-17, 0, 17)"). PICK: no fixture draws two notches.
//   Its breadth and how far inside the painted outline it lies are the fuse marks' (FUSE.cordOfPale,
//     FUSE.insetL: the lead's ruling of Dec 5, 2026, 5:11 AM MT on a line beside the rim that "read as the
//     rim's line laid twice": "about twice as broad as the rim's pale line and set a little further in").
//   Where they stand: about 12 o'clock on a round mark (the fixture's place), about its middle line on a cone.
// THE HEAD (SWEEP.asHead above; l.533: "its leading head, a 13 degree wedge ..., enters the marked fan ...
// the opposite elbow catches the shaft at the far edge, ending damage"): only the head hurts, so the strike
// of a swept cone with this word lays the core ONCE on the head's wedge alone (the item's `part`: its middle
// and its half angle, anywhere inside the card's angle), on the whole fan's wash and rim. PICK (no line says
// what a strike that crosses as a wedge wears inside; the beam's rule above: only what hurts wears the core).
// THE FADING EDGE (SWEEP.fadeOf above) was first offered behind a word of its own on A6's sheet (the lead's
// word of Dec 6, 2026, 6:58 AM MT: "offer one cure on the next sheet: the edge's line fades into the rim over
// the last tenth, or the rim yields where the edge stands on it"); ruled at 7:53 AM MT, it is the rule of every
// swept cone (the hole's and the head's too) and the word is gone: a cone named with it wears its crescent,
// as with every part sweep.ts does not know. The beam wears no thin edge and so has none to fade.
export const ORDER_NOTCH = {
  word: 'notch',
  counts: { one: 1, two: 2 },
  spanDeg: 22,
  atL: 1.11,
  gapDeg: 17,
} as const;

// A LANE'S TEETH (Castellan Vane's V3 Pike Wall; the mapper's row O1474, the marks' table of land 1, row 33:
// his rows are drawn as the generic lane). teeth.ts.
// THE PLAN: game-plan/ENEMIES-lords.md l.86 (V3): "Tell: Stampede lane silhouette in two segments, 1.25 s.
// The fill slides from the wide gap outward to the rim, with short iron teeth ticking upward inside it. The
// gap stays clear"; l.88 (the strike): "when the pike tips breach inside the two 0.8 L wide segments";
// l.90: "Paint a separate pike row rising, standing and sinking" (the pikes are a prop's, not a mark's);
// game-plan/GAME-PLAN-settings.md l.137: "Every pale line is `Bright interior motion` at full strength,
// with the dark surround ... All of it lies inside the two edge lines"; l.103 (Reduce Motion): "a steady
// positional step at 0%, 50% and 90% of the authored tell".
// BUILT ALREADY, and kept: the fill slides from the lane's first end to its far end (paint.ts, laneFront),
// and the rules lay each row from the gap out to the rim (src/sim/boss/lords/vane.ts, pikeWall, `rows`).
// PICK 76 (mine until ruled; a sheet to the lead first, NOTHING IS WIRED: no builder writes the word):
//   `word`: the word of an item's `mark` that asks the teeth in the tell of a lane: over the lane's own
//     fill and front, which stay as they are. In the strike, on every other shape and with a part after
//     the word that teeth.ts does not know: nothing.
//   A tooth is one pale triangle in its dark surround, its tip UP THE SCREEN whatever the lane's way
//     ("ticking upward"; a pike's tip through the paving), its middle on the lane's middle line.
//   `stepOf`: the room from one tooth to the next along the lane, in the card's breadths; the first stands
//     half of it from the lane's first end, and no tooth where a whole step is not left.
//   `highOf`: a whole tooth's height, in the card's breadths (never taller than leaves its surround under
//     the rim); `baseOf`: its base, in its heights.
//   `riseOf`: a tooth comes up from its foot, its proportions kept, while the fill's head runs this share
//     of a step past it; so the teeth tick up one after another behind the head, none ahead of it, and all
//     stand whole at the tell's end. Reduce Motion: the head's place is the chevrons' three steps.
export const TEETH = {
  word: 'teeth',
  stepOf: 1,
  highOf: 0.6,
  baseOf: 0.5,
  riseOf: 0.5,
} as const;

// THE LANDING RING OF A FLIER'S DIVE: ONE BREAK AND A TURNING PAIR (dive.ts; paint.ts, diveOf).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.50 ("Ticks make one turn from a fixed rim notch and return to
// it as the dive starts"), l.441 ("Landing ring FX6-6, 0.95 s. Two bright ticks turn clockwise across a still
// outer edge while the flier's shadow drifts toward the centre"), l.443 ("0.28 s total, first 0.18 s is
// harmless downward movement"), l.452 (the Echo Dive: "1.12 s, then if legal a new 1.00 s Landing ring ...
// Each has turning ticks around its own fixed rim"); game-plan/GAME-PLAN-settings.md l.136 ("A glyph's own
// size ... and every line weight are not scaled"), l.137 ("Every pale line is `Bright interior motion` at
// full strength, with the dark surround ... All of it lies inside the two edge lines"), l.103 (Reduce Motion).
// THE LEAD'S RULINGS of Dec 9, 2026, 8:42 AM MT, on the second A1 sheet: "FORM 2, one break and two
// arrowheads ... ONE break, not the four turning breaks of FX6-6 ... THE CLOSE PAIR stands, not two opposite
// marks"; "The arrowheads ride INSIDE the rim, pointing the turn, at the size you laid (0.29 L long, 0.24 L
// across)"; "one whole turn clockwise at an even speed, home (the middle of the pair under the middle of the
// break) at the first and at the last step of the tell"; "THE BREAK AT 6 OCLOCK, the foot of the ring, not at
// 12: bodies are drawn upward from their ground point, so a rider at the middle of the ring hides 12 and never
// 6"; "THE SPEED STAYS: one turn in the 0.95 s of the tell (l.441)"; "THE SHADOW IS THE BODYS, NO PIECE OF THE
// MARK ... You paint no shadow"; "the turning pair in; the growing head of today out of a Fliers Dive, as
// ruled at 5:57 AM"; "The form holds for every Fliers Dive without a new sheet".
// RULED: `headLongL`, `headAcrossL` (an arrowhead: so long from its base to its tip, so broad across its
//   base); `breakAtDeg` (the middle of the break: 90, the foot of the ring, the angle growing clockwise from
//   3 o'clock with y down); one break; one turn clockwise; inside the rim; no shadow.
// PICK 77 (mine until ruled; NOTHING IS WIRED: no builder writes the word, and it is no word of the
//   contract's list, src/sim/contract/types.ts, DANGER_MARK_KINDS):
//   `word`: the word of an item's `mark` that asks the form in the TELL of a whole round mark: the break and
//     the pair in place of the disk's growing head and its glow; the wash stays. In the strike, on a ring
//     with a hole, on every other shape and on a ring too small for the pair (`mostTurn`): what the mark
//     wears without the word.
//   `breakDeg` at `breakAtL`: the break's length ALONG THE PAINTED OUTLINE, the fixture's notch (research/
//     round6/tools/mark_paint.py, FX6-6: 22 degrees at 1.11 L): 0.43 L on a ring of every radius, as the
//     sheet laid it (17.8 degrees of the 0.90 L Dive's outline).
//   THE BREAK'S ENDS: the rim's two lines are cut along the ring's own radius, and each end is closed in the
//     dark over the dark line's own breadth of the rim (dive.ts, rimCaps), as the sheet's hand closed them:
//     laid over both lines, last.
//   `pairStepL`: from the middle of one arrowhead to the middle of the other along the circle they ride:
//     the sheet's 17 degrees (the fixture's gap of its ticks) on the rim's middle line of the 0.90 L Dive
//     (0.394 L there), kept as a LENGTH (l.136), so the pair looks the same on a ring of every radius, and
//     inside the rim as it looked on it. (17 degrees on the nearer circle inside the rim are 0.33 L, and the
//     two surrounds would lie one on the other.)
//   THE SURROUND is round: every place nearer an arrowhead than `front_surround_L` (the sheet's hand grew it
//     so), not the sharp offset of a lane's tooth: a sharp one stands 0.08 L before the tip.
//   WHERE THE PAIR RIDES: as far out as leaves its surround inside the pale edge's inner side (l.137).
//   THE TURN'S TIME: with the rules' two ticks of the mark, the pair is home `descent` of `card` (the data's
//     word of l.443's "first 0.18 s is harmless downward movement", the same in both of the Flier's cards)
//     before the mark goes live, "as the dive starts" (l.50), and stands home through the descent; the turn
//     is one whole turn over the tell before it, whatever the tell's length (0.95 s; the Echo Dive's 1.12 s
//     and 1.00 s). With no clock, or where the data names no descent: one turn over the tell's own share.
//   REDUCE MOTION (l.103): the pair stands at the chevrons' three steps of the TURN (chevronStep) and home
//     once the turn is whole.
//   `mostTurn`: a ring wears the form only where the break, and the pair with its surrounds, each take no
//     more than this share of a whole turn of their circles.
// To undo: this block, dive.ts, and the lines of paint.ts that name `dive`.
export const DIVE = {
  word: 'dive',
  headLongL: 0.29,
  headAcrossL: 0.24,
  breakDeg: 22,
  breakAtL: 1.11,
  breakL: ((22 * Math.PI) / 180) * 1.11,
  breakAtDeg: 90,
  pairStepL: 0.39,
  mostTurn: 0.25,
  card: 'Dive, Flier',
  descent: 'descent_s',
} as const;
let diveDescent: number | undefined;
/** The harmless descent of a Flier's Dive in the rules' ticks (the role's rounding of the card's seconds); 0 where the data names none (never a throw). */
export function diveDescentTicks(): number {
  if (diveDescent !== undefined) return diveDescent;
  try {
    const cards = views.behaviourAttacks.cards as Record<string, { numbers?: Record<string, number | undefined> } | undefined>;
    const s = cards[DIVE.card]?.numbers?.[DIVE.descent];
    const ticks = typeof s === 'number' ? Math.round(s * settingNumber('sim_step_hz')) : 0;
    diveDescent = ticks > 0 ? ticks : 0;
  } catch {
    diveDescent = 0;
  }
  return diveDescent;
}

// THE TICKS OF A SHOCKWAVE RING, WAY A (shock.ts; paint.ts, ticksOf). MARKS 194.
// THE PLAN: game-plan/ENEMIES-bosses.md l.280, card B3 Quake Stomp of the Siege-Breaker Ogre, the boss of the
// look sample's level ("Shockwave ring (FX6-8, way A, LR217) drawn as its full path: the band from 1 L out to
// the ring wall ... with one gap 70 degrees wide ... Short ticks run outward along the band"; LR217, a
// PROPOSAL: "`ticks` is way A (FX6-2, FX6-6, FX6-8) ... B3 Quake Stomp is FX6-8"); game-plan/
// ENEMIES-behaviours.md l.46 ("Way A moves small indicators ... Both keep the full danger footprint visible
// and fixed from the start"), l.52 ("Boss or lord Shockwave ring | A/B: tick or radial fill, FX6-8/9, as the
// fight card specifies | The preview shows which way the damaging band will travel and when it will start.
// The fixed footprint includes the entire path and leaves any safe wedge unfilled"); game-plan/
// GAME-PLAN-settings.md l.136 (the fixture: "a shockwave's ticks or radial fill ... A glyph's own size (a
// chevron's arms, a tick's length) and every line weight are not scaled"), l.137 ("Every pale line is
// `Bright interior motion` at full strength, with the dark surround ... All of it lies inside the two edge
// lines"), l.103 (Reduce Motion). The fixture: research/round6/tools/mark_paint.py l.300 to l.305 (on the
// band of 1 to 6 L with its gap of 70 degrees, "for a in range(317, 591, 24)": a tick every 24 degrees, the
// first 12 degrees inside the band's side, each a short line along the radius on ONE circle that grows).
// THE APPROVED PICTURES (references/approved/APPROVED.tsv l.104 to l.106, FX6-8_m1 to m3, "Danger mark, boss
// shockwave way A"): a filled round about the Ogre with a pale ARROWHEAD at each of two places of its rim and
// the rim open at two; no hole about the Ogre and no gap of 70 degrees. They are older than the card's band
// and gap (LR29, LR471 (6)) and show neither.
// PICK 78 (mine by Rule 24 (1), a look inside my files; MINE UNTIL RULED and NOTHING IS WIRED: no builder
//   writes the word, and it is no word of the contract's list, src/sim/contract/types.ts, DANGER_MARK_KINDS,
//   whose PICK of T53 says "No word is added for the dress of a tell (the plan's FX6-8 ...)". Until a maker
//   writes it the Quake's tell wears way B's radial fill, as today):
//   `word`: the word of an item's `mark` that asks the ticks in the TELL of a ring: a round mark (whole or
//     with a hole), a ring with a gap, an arc of a ring. LR217's own word of the way. In the strike, on a
//     lane, on a cone (no hole and no wider than a half turn) and on a ring too small for the run: what the
//     mark wears without the word.
//   WHERE THE FOOTPRINT IS FROM: the card (the band, the hole, the gap), fixed and whole from the first step,
//     with its wash and its two edge lines unbroken: the gap is the way out (l.280), and a break in the rim,
//     as the pictures have two, would read as a second one.
//   THE TICK: the pictures' arrowhead and not the fixture's line, at the size the lead ruled for the game's
//     tick on the Flier's Dive (DIVE.headLongL, DIVE.headAcrossL; his rulings of Dec 9, 2026, 8:42 AM MT),
//     in the same round dark surround, pointing OUTWARD, the way the band will travel. Why: an arrowhead says
//     the way in a still too (Reduce Motion stands it at three steps; a short line on a circle says no way),
//     it is the glyph Brandon approved for this mark, and the game then has ONE tick.
//   `stepDeg`: the angle between two ticks of a circle (PICK 82 below: 15; the fixture's 24 until MARKS 197).
//     On a ring with a gap or an arc: as many as the band's angle holds (never fewer than one), the row
//     CENTRED in it, so none stands in the gap. On a whole ring: evenly round, one at 12 o'clock.
//   THE RUN (as PICK 59 has a lane's chevrons; the fixture's is a sheet's three stages, "f = .10 + .80 * t"):
//     the ticks' circles grow as one, evenly with the tell: the last from where its ticks first stand whole
//     (clear of the hole's two edge lines, of one another and of the band's two sides), the first to where
//     each point's surround touches the CARD's own edge at release, the last ground the band hurts: "when it
//     will start" (l.52), and all of it
//     inside the two edge lines at every share (l.137). NOT to the painted rim, the outset beyond the card's
//     edge: the Quake's band runs "out to the ring wall" (l.280), its painted rim lies under the wall's
//     palisade, and a tick run to it was hidden before the tell ended (MEASURED on the sheet's first stills,
//     Dec 9, 2026, 2:28 PM MT, land 1, both windows).
//   `leastRunHeads`: a ring wears them only where that run is at least so many of a tick's own length.
//   REDUCE MOTION (l.103): the circle stands at the chevrons' three steps of the run (chevronStep) and at its
//     end at release.
//   NOT BUILT: a tick that runs INWARD (the lords' five cards of this class, game-plan/ENEMIES-lords.md l.228,
//     l.261, l.439, l.450, l.495), and a second word for it.
// PICK 82 (MARKS 197, Dec 9, 2026; mine by Rule 24 (1), a look inside my files; the lead's look of mp31 (2),
//   2:55 PM MT: "at the computers size the twelve arrowheads read small and few against the whole band
//   between tell 25 and 75 ... a cure is yours to try before the word is written on the Quake"; my own eye
//   at true size agreed: twelve heads of 31 px on a band 533 px deep and 290 degrees round). THE CURE IS
//   MORE OF THEM, NOT LARGER ONES: the tick's size is the lead's ruling for the game's one tick and stays.
//   `stepDeg` 15, and no longer the fixture's 24: nineteen on a circle of the Quake where there were twelve.
//     THIS LEAVES THE FIXTURE'S NUMBER (mark_paint.py l.303), said plainly; the fixture's own ticks are short
//     lines on a sheet's still, not this glyph at this size.
//   `rows` 3, `rowGapL` 0.45: IN THREES, one behind another on the same way from the middle, as the lane's
//     chevrons were ruled a train in threes (CHEVRON.groupOf, Dec 5, 2026): three in a file read as a way
//     and as a thing that moves, where one reads as a dot. The gap leaves a head and both surrounds clear
//     of the next (0.45 - 0.29 > 2 x 0.031) and keeps the three one figure. On the Quake: 57 heads.
//   AS ONE, WHOLE FROM THE FIRST STEP: the three circles keep their gap for the whole tell; none comes in or
//     goes out (a thing that appears in a tell reads as a second event). The last stands at the tell's first
//     step where a single circle stood; the first comes to the card's edge at release, as before: "when it
//     will start" (l.52) is still one moment, read off the first.
//   A ring too short for three with a run of `leastRunHeads` for the first wears two, then one, then none.
//   TRIED AND LEFT, each seen at tell 25, 50 and 100 %, wide window, land 1 (out/work/marks/a4/stills, a
//     scratch copy of shock.ts with knobs): the second circle half a step aside (reads scattered, the way
//     weaker); a train of circles back to the hole (clutter over the Ogre); one circle at 12 degrees (still
//     few against the wall's length); 18 degrees in threes (thinner at the wall); two circles (a pair reads
//     as a pair, not as a way).
// To undo PICK 82 alone: `stepDeg` 24 and `rows` 1. To undo all: this block, shock.ts, and the lines of
// paint.ts that name `ticks`.
export const SHOCK_TICKS = {
  word: 'ticks',
  stepDeg: 15,
  rows: 3,
  rowGapL: 0.45,
  headLongL: DIVE.headLongL,
  headAcrossL: DIVE.headAcrossL,
  leastRunHeads: 1,
} as const;

// THE FISSURE'S CRACK AND ITS PALE HEAD (fissure.ts; row A3 of my count of lands 2 to 8, the keeper's O2238).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.467 (Erupt, Burrower): "Tell: Fissure strip, 0.95 s. An
// outward-travelling bright fault runs along its long axis from the seam inside a fixed rectangular
// footprint"; l.54: "lengthwise sweep for Fissure ... Fissure runs along the fixed 1.90 x 0.65 L strip with a
// separate pale head"; game-plan/GAME-PLAN-settings.md l.134: "Art that stands for the danger itself (a
// pool's liquid, a fissure's cracks, fire) fills the painted footprint"; l.136: "The fixtures are those of
// `research/round6/tools/mark_paint.py` ... a Fissure's crack and pale head ... Where the front is along its
// way is the same share of the painted footprint's length ... as the fixture's is of the card's; an angle is
// not changed. What the fixture keeps at a set distance from the shape's edge keeps that distance, in L,
// from the painted outline. A glyph's own size ... and every line weight are not scaled"; l.137: "a
// Fissure's crack and a patch's stripes are `Core stroke` at 0.82 strength. Every pale line is `Bright
// interior motion` at full strength, with the dark surround ... All of it lies inside the two edge lines";
// l.103 (Reduce Motion): "a steady positional step at 0%, 50% and 90% of the authored tell".
// THE FIXTURE (mark_paint.py, FX8-3, on a card of 1.90 x 0.65 L about its middle, x along and y down the
// screen): a crack through seven places, 3 px wide (the pale line's own width), that does not move; a pale
// slash from (shift - .05, .09) to (shift + .04, -.10), "shift = -.83 + 1.65 * f", "f = .10 + .80 * t".
// NO APPROVED PICTURE shows a Fissure (references/approved/keys.json ends at FX7-2). The working picture of
// round 5 (references/drafts/round-5, FX8-3) shows a PALE crack that grows from the seam; the settings' line
// names the fixture of round 6, whose crack is whole from the first frame and whose head alone travels.
// PICK 81 (mine by Rule 24 (1), a look inside my files and a gap of the plan inside them; a WORKING PICTURE
//   under the lead's GUARD of Dec 9, 2026: not called finished, not judged):
//   `word`: the contract's own (src/sim/contract/types.ts, DANGER_MARK_KINDS), written by its makers on the
//     Burrower's Erupt and Double Break (src/sim/enemies/burrower.ts), the elites' strips
//     (src/sim/enemies/elites/play.ts) and the Horned Warden's branches (src/sim/boss/lords/warden.ts).
//   `inGame`: THE ONE FLAG. True: a lane's tell that says the word wears the crack and the head IN PLACE of
//     way B's band and its glow, in the game from this sha on (no line of this folder named the word before:
//     a Fissure wore the band every lane wears). False: the band as before, and nothing asks the form.
//   THE FIXTURE OVER THE WORKING PICTURE: where the two part, the settings' line stands (l.136 names the
//     fixture; the round-5 picture is not approved): the crack is the danger's art, fixed and whole, in the
//     core's colour; the one thing that moves is the pale head.
//   `cardLongL`: the fixture's card, 1.90 L long, the length its numbers are shares of.
//   `crack`: the fixture's seven places. `endsL`: what the fixture keeps between the crack's two ends and the
//     card's two ends (0.95 - 0.86 and 0.95 - 0.81): kept, in L, from the painted outline's two ends, on a
//     strip of any length, and never less than the two edge lines' breadth and half the crack's own line
//     (l.137: "All of it lies inside the two edge lines"; the fixture's 0.09 L is the two lines' own
//     breadth, and its first stretch leans: at 0.09 L its flat end's corner lay 0.0056 L under the pale
//     edge line, MEASURED by the test's first run; so the first end stands at 0.105 L, the far at 0.14 L). Between
//     them the places are spread as the fixture has them, and ACROSS by the same ratio as along, so that no
//     angle of the crack is changed (l.136); on a strip too narrow for that, as far across as its two edge
//     lines leave. The crack's line is as wide as a pale line (the fixture's 3 px), in `Core stroke` at the
//     plan's 0.82 by its name (PaintNumbers.stripeStrength, as a patch's stripes, PICK 36: a line between
//     plain gaps, not a fill). At each bend the outer corner is filled flat, so the line is whole and no
//     place but the bend's inner corner wears its colour twice.
//   `head`: the fixture's slash by its two ends about its place `shift`: its own size, not scaled, and its
//     lean to the strip's way kept on a strip of any way; on the strip's middle line.
//   THE HEAD'S RUN (as PICK 59 has a lane's chevrons and PICK 78 a ring's ticks; the fixture's own,
//     "f = .10 + .80 * t", is a sheet's three stages and ends short of the far end at release):
//     FROM the place the fixture's head has on its card at the tell's first frame, `startL` from the CARD's
//     first end (0.95 + shift at f = .10: 0.285 L), which on a Burrower's strip is the seam within 0.065 L
//     (l.466: the strip starts 0.35 L behind the seam; l.467: "from the seam"). The first end is the end the
//     strip's maker writes first (READ: burrower.ts, stripBox, the end behind the seam; warden.ts, laneBox
//     from the knot; elites/play.ts, a strip's line from its origin). NOT the same share of the PAINTED
//     length (l.136): that place lies 0.39 L behind the seam, under the body that comes up there.
//     TO where the head's surround touches the far end's pale edge line, AT RELEASE, evenly with the tell:
//     the game's one law of way A ("when it reaches the far end", the Bolt's track Brandon chose; the
//     chevrons; the ticks), and the working picture's moment 3 (the fault whole at release).
//   `leastRunHeads`: a strip wears the form only where that run is at least so many of the head's own length.
//   REDUCE MOTION (l.103): the head stands at the data's three steps of the run (chevronStep).
//   WHERE A STRIP CANNOT HOLD IT (the run too short; the run is the card's own length within 0.001 L at
//     the test's point size, MEASURED, so: a strip a wall cut to under 0.21 L): way B's band, as every lane.
//   THE STRIKE: as every lane's, the whole footprint filled.
//   A LIMIT, NOT CURED (beyond my piece): a strip a wall cut SHORTER THAN IT IS WIDE is written with its
//     length across its travel (src/sim/enemies/hand.ts, cardBox: "the same rectangle either way"), and no
//     word of the item says the way of travel: its crack and its head then lie across it, as way B's band
//     did before this sha.
// To undo: `inGame` false; or this block, fissure.ts, and the lines of paint.ts that name `fissure`.
export const FISSURE = {
  word: 'fissure',
  inGame: true,
  cardLongL: 1.9,
  crack: [[-0.86, 0], [-0.61, -0.1], [-0.34, 0.11], [-0.05, -0.07], [0.2, 0.06], [0.53, -0.09], [0.81, 0.03]] as readonly (readonly [number, number])[],
  endsL: [0.09, 0.14] as readonly [number, number],
  head: [[-0.05, 0.09], [0.04, -0.1]] as readonly [readonly [number, number], readonly [number, number]],
  startL: 0.285,
  leastRunHeads: 1,
} as const;

// THE CLAMP BOX'S TWO CLOSING SEAMS (clamp.ts; row A4 of my count of lands 2 to 8, the keeper's O2238).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.54 ("FX8-2 ... inward closing seams for Clamp ... Clamp squeezes
// toward its centreline in the card's fixed box (1.00 x 0.80 L for the Elite Shell Snap; a regular's 0.80 x
// 0.62 L hit box is not painted, LR467 (1))"), l.319 ("Clamp box, 0.75 s, with two bright longitudinal seams
// closing inward across the fixed rectangle"), l.330 ("Tell: 0.90 s Clamp box, full fixed footprint with two
// longitudinal seams pinching toward the middle"); game-plan/GAME-PLAN-settings.md l.136 ("a Clamp's two
// seams closing on the centreline ... What the fixture keeps at a set distance from the shape's edge keeps
// that distance, in L, from the painted outline ... every line weight [is] not scaled"), l.137 ("Every pale
// line is `Bright interior motion` at full strength, with the dark surround ... All of it lies inside the two
// edge lines"), l.103 (Reduce Motion). The fixture: research/round6/tools/mark_paint.py l.313 to l.319 (FX8-2,
// on a card of 0.80 x 0.62 L: "offset = .20 * (1 - .94 * t)", two pale lines "(-.29, offset * direction),
// (.29, offset * direction)": along the card's length, 0.11 L inside each end, first 0.11 L inside each side).
// UNTIL MARKS 198 a Clamp box wore way B's band, as any lane: a fill running along it, which says a thing
// comes down its length, where the card's two halves shut across it.
// PICK 83 (mine by Rule 24 (1), a look inside my files; the word is the contract's and its one maker writes
//   it already: src/sim/enemies/splitter.ts l.300, the elite Splitter's Elite Shell Snap and a greater one's):
//   `word`: the contract's `clamp` (src/sim/contract/types.ts, DANGER_MARK_KINDS). `inGame`: false puts every
//     Clamp box back to the band.
//   A SEAM: one pale stretch along the box's length, a pale line wide, in a dark stretch that holds it with
//     the surround's breadth on every side (l.137); two of them, one to each side of the middle line. No
//     part in the core's colour: the fixture has none.
//   `sideL`: where a seam first stands: the fixture's 0.11 L inside the PAINTED side (l.136, a set distance),
//     and no nearer it than where its surround touches the side's pale edge line (l.137: at the game's line
//     weights that is the nearer bound, 0.136 L).
//   THE RUN ENDS ON THE MIDDLE LINE AT RELEASE, the two pale stretches edge to edge: the game's one law of
//     way A (the front arrives as the strike begins: the Bolt's track, the chevrons, the ticks, the
//     Fissure's head), and l.136's own words, "closing on the centreline". The fixture's last stage stands
//     0.012 L short of it, the two lines lying over one another; here they touch and read as one seam.
//   `endsL`: each end keeps the fixture's 0.11 L from the painted END (and its surround clear of the end's
//     pale edge line). THE LENGTH FOLLOWS THE OUTLINE: the painted outline is the card grown round (a true
//     offset), so beside the round of a corner a seam is only as long as the corner leaves its surround
//     inside the two edge lines: where it first stands about as long as the card, and longer as it closes,
//     to the painted length less the two ends once it is inside the card's own breadth. One length for the
//     whole run would be the shortest (the card's), and the seams would not span the box they shut.
//   `leastLongL`: a box on which a seam is shorter than this where it first stands (a wall cut it) wears the
//     band: never a tell without a front. The game's tick is as long (DIVE.headLongL): shorter is a dash.
//   REDUCE MOTION (l.103): the seams stand at the data's three steps of the run (chevronStep), together at
//     release.
// To undo: `inGame` false; or this block, clamp.ts, and the lines of paint.ts that name the Clamp.
export const CLAMP = {
  word: 'clamp',
  inGame: true,
  sideL: 0.11,
  endsL: 0.11,
  leastLongL: 0.29,
} as const;

// THE TWO SIGNS OF THE TOLL RETURNS (toll.ts; the lead's mp41 of Dec 9, 2026, 11:53 PM MT; PICK 88, MARKS 206).
// A WORKING LOOK under the guard: not called finished before the look sample is approved.
// THE PLAN: game-plan/ENEMIES-lords.md l.264 (B5 The Toll Returns, The Drowned Baron): "Tell: Two-way
// Shockwave ring with a fixed dry notch, 1.55 s. Give the first outward wake one stripe and the second inward
// drain surge two dotted stripes, both visible from lock"; l.265: "S1 at 0.00 s: ... a 0.60 L deep wake runs
// outward through the marked zone ... S2 ... the surface drops harmlessly. S3 at 0.62 s: ... an equally deep
// crest starts inward at radius 3.0 L"; game-plan/ENEMIES-behaviours.md l.46 (way A: "Both keep the full
// danger footprint visible and fixed from the start"); game-plan/GAME-PLAN-settings.md l.137 ("Every pale
// line is `Bright interior motion` at full strength, with the dark surround ... All of it lies inside the
// two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge"), l.136
// ("A glyph's own size ... and every line weight are not scaled"), l.103 (Reduce Motion).
// THE RULING (mp41): "the one mark of the ring says no beat (it strikes on both); the picture lays BOTH signs
// on the one ring from the lock, read by the marks card (Hazard.card), not by a new key: one stripe for the
// outward wake, two dotted stripes for the inward surge."
// NO APPROVED PICTURE and no fixture shows the two signs: every number below is my own (PICK 88).
//   `card`: the code the row's `card` says (WorldItem.card: the lord's own code of the card, as his frame
//     writes it on a mark; tests/world/marks/toll-signs.test.ts holds it against the data's card of
//     `heading` and against the plan's words of the two signs). `heading`: that card in the data.
//   `out` and `back`: how many stripes the outward wake wears (one, whole) and the inward surge (two, dotted).
//   THE FOOTPRINT IS FIXED (way A): the tell lays no growing fill; the wash and the two edge lines are what
//     they are without the card.
//   THE ONE STRIPE, the first beat: the game's pale line in its dark surround, an arc about the mark's middle
//     from side to side of the print (none in the notch), that RUNS OUTWARD with the tell as the wake will:
//     at the lock it stands at `fromL` from the middle (whole and seen: the notch is open there), at release
//     at its stop, `rowGapL` inside the inner dotted stripe: the three then stand evenly, one whole and two
//     dotted, and never cross. It is laid in the tell alone: once the strike begins its beat is no longer told.
//   THE TWO DOTTED STRIPES, the second beat: they STAND from the lock where the surge begins, at the card's
//     own rim: the outer one touches the card's own edge with its surround (the last ground that hurts; the
//     painted rim lies the outset beyond it: the law of the Shockwave's ticks, SHOCK_TICKS), the inner one
//     `rowGapL` inside it. Each is a dark stripe from side to side of the print, as broad as a dot and its
//     surround on both sides, and on it pale dots `dotL` across, `stepL` from middle to middle along the
//     stripe, one on the mark's own way (opposite the notch), each whole inside the two edge lines. They
//     stand through the tell, the wake, the harmless drop and the surge itself, to the mark's last tick
//     (PICK: no number of the card's strike is read; the sign of what is still to come, or runs, stands).
//   THE STRIKE is the whole footprint filled, as every cone's whose front's part the painter does not read
//     (src/contracts/world.ts, `cone.front`), and the two dotted stripes over it. THE DROP between the two
//     beats (the row says a tell again, past its `liveAt`): the wash and the two dotted stripes.
//   WHO WEARS THEM: a row of kind hazard that says the card, on a fan wider than a half turn with no hole (a
//     disk with a notch), where the one stripe has a run. Every other row, and a mark too small: as without.
//   REDUCE MOTION: the one stripe stands at the data's three steps of its run (chevronStep), at its stop at
//     release.
// To undo: this block, toll.ts, the test, and the lines of paint.ts that name the Toll.
export const TOLL_SIGNS = {
  card: 'B5',
  heading: 'B5. The Toll Returns, The Drowned Baron',
  out: 1,
  back: 2,
  fromL: 0.8,
  rowGapL: 0.24,
  dotL: 0.07,
  stepL: 0.16,
} as const;
