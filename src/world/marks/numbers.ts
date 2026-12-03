// The numbers and the colours of the marks on the ground (Q6; work/SAMPLE-MAP.md 3.2, P7). Every number of
// the game is read here by its name from src/data. The numbers of the paint that src/data does not name yet
// stand below once each, as a PICK with the plan's file and line: they are asked of the lead for the data
// (kit/REQUESTS.md) and this file is the only place to change when they arrive.
import { planTable, proseNumber, settingFlag, settingNumber, settingWord } from '../../data/index';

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
  /** `front_surround_L` and its floor in points. */
  readonly surroundL: number;
  readonly surroundPt: number;
  /** `cone_front_inset_L`, and the Cone's arc: the angle left at each side, in radians. */
  readonly coneInsetL: number;
  readonly coneSideRad: number;
  /** `Highlight enemy attacks` as the plan starts it; on, the wash below already holds what it adds. */
  readonly highlight: boolean;
  /** The wash at the tell's first frame and what it climbs by to release, as shares. */
  readonly washFrom: number;
  readonly washClimb: number;
  /** The strength of `Core stroke` in the filled part of a front. */
  readonly coreStrength: number;
  /** The boss's ring: the band's width outside the wall, and its share of strength in the warning. */
  readonly arenaBandL: number;
  readonly arenaWarningShare: number;
}

// PICK (GAME-PLAN-settings.md l.118: "a translucent `MarkFill` (25% climbing to 35% at release)";
// ENEMIES-animation.md l.80: the climb is linear with the tell's progress): the two shares of the wash.
const WASH_FROM = 0.25;
const WASH_CLIMB = 0.1;
// PICK (GAME-PLAN-settings.md l.44: Highlight enemy attacks "widens every danger mark dark outer rim by
// +1.0 pt" and "raises `MarkFill` opacity by +10 percentage points"): the two things the switch adds.
const HIGHLIGHT_DARK_PT = 1;
const HIGHLIGHT_WASH = 0.1;
// PICK (GAME-PLAN-settings.md l.137 and l.144: "`Core stroke` at 0.82 strength" is the filled part of a front).
const CORE_STRENGTH = 0.82;
// PICK (BALANCE-feel.md l.160, the row `Danger mark dark outer border`: "0.06 L (min `2.0 pt`)"): the dark
// edge in L; its floor in points is the setting `danger_border_min_pt`.
const DARK_L = 0.06;
// PICK (GAME-PLAN-settings.md l.144: "the pale edge and the front are half the dark edge's width and never
// under 1.0 pt").
const PALE_SHARE = 0.5;
const PALE_MIN_PT = 1;
// PICK (GAME-PLAN-settings.md l.144: `front_surround_L` is "never under 2 px", which is 2/3 pt on the 3x
// display the line is written for, "96.4 device px/L (1.00x, 3x display)").
const SURROUND_MIN_PT = 2 / 3;
// PICK (GAME-PLAN-settings.md l.135: the Cone's arc spans "the card's angle less 1.5 degrees at each side").
const CONE_SIDE_DEG = 1.5;

let made: PaintNumbers | null = null;

/** The numbers of the paint: read once from src/data. */
export function paintNumbers(): PaintNumbers {
  if (made) return made;
  const highlight = settingFlag('highlight_enemy_attacks');
  made = {
    palette: dangerPalette(settingWord('danger_mark_palette')),
    outsetL: settingNumber('mark_paint_outset_L'),
    darkL: DARK_L,
    darkPt: settingNumber('danger_border_min_pt'),
    highlightDarkPt: HIGHLIGHT_DARK_PT,
    paleShare: PALE_SHARE,
    palePt: PALE_MIN_PT,
    surroundL: settingNumber('front_surround_L'),
    surroundPt: SURROUND_MIN_PT,
    coneInsetL: settingNumber('cone_front_inset_L'),
    coneSideRad: (CONE_SIDE_DEG * Math.PI) / 180,
    highlight,
    washFrom: WASH_FROM + (highlight ? HIGHLIGHT_WASH : 0),
    washClimb: WASH_CLIMB,
    coreStrength: CORE_STRENGTH,
    arenaBandL: proseNumber('boss_arena_band_L'),
    arenaWarningShare: proseNumber('boss_arena_warning_band_strength_share'),
  };
  return made;
}

// The laws of the fronts: where a front stands at a share p of its tell (0 at the first frame, 1 at release).

// PICK (GAME-PLAN-settings.md l.135: a Disk's fill has the radius "(0.17 + 1.10 x progress) / 1.35 of the
// painted radius").
const DISK = { from: 0.17, run: 1.1, of: 1.35 } as const;
// PICK (GAME-PLAN-settings.md l.135: a Cone's arc has the radius "(0.25 + 0.46 x progress) / 0.71 of the
// distance from the apex to its stopping place").
const CONE = { from: 0.25, run: 0.46, of: 0.71 } as const;
// PICK (GAME-PLAN-settings.md l.136: a shockwave's radial fill is the fixture's of mark_paint.py, function
// `fixture`, "r = 1.18 + 4.64 * f" on a card of 6 L, "the same share of the painted footprint's ... radius
// as the fixture's is of the card's").
const SHOCK = { from: 1.18, run: 4.64, of: 6, hole: 1 } as const;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A Disk's fill: its radius as a share of the painted radius. */
export function diskShare(p: number): number { return (DISK.from + DISK.run * clamp01(p)) / DISK.of; }
/** A Cone's arc: its radius as a share of the way from the apex to its stopping place. */
export function coneShare(p: number): number { return (CONE.from + CONE.run * clamp01(p)) / CONE.of; }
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
// inner"; mark_paint.py, PALETTES `neutral`): the two colours of a cue that hurts nobody, and the material
// of the ring's band and wall (mark_paint.py, fixture FX9-1: `#62584D` in the warning, `#6E644F` after).
// PICK (GAME-PLAN-settings.md l.120; research/round6/tools/mark_paint.py l.66 and l.339): colours of paint
// that no table of src/data carries.
export const NEUTRAL = { outer: 0x30343c, inner: 0xdedfdd, bandWarning: 0x62584d, band: 0x6e644f } as const;

// PICK (mark_paint.py, fixture FX9-4, "for a in (8, 128, 248): s.arc(.35, a, a + 70, 18)"): a neutral
// circle is three arcs of 70 degrees, a third of a turn apart, 18 px wide at the plate's scale, which is
// three widths of the dark edge (6 px there); a cue's arcs start 8 degrees on.
export const CUE = { arcs: 3, arcDeg: 70, firstDeg: 8, widthInDarks: 3 } as const;

// PICK (mark_paint.py, fixture FX9-1: inward ticks "range(0, 360, 12 if stage > 0 else 20)" from 0.10 L to
// 0.32 L outside the wall, 4 px wide: two thirds of the dark edge): the ticks of the ring's band.
export const ARENA_TICKS = { stepDegWarning: 20, stepDeg: 12, fromL: 0.1, toL: 0.32, widthInDarks: 2 / 3 } as const;
