// STAND-IN. Every colour, ratio and length of the stand-in art of a level's scene, in one file.
// None of these is a number of the game: they say how a stand-in looks, and they end with the stand-in
// (STAND-INS.md beside this file). Every size of a body, a reach or a hit shape comes from the state of
// the rules or from src/data/, never from here: what stands here is a share of such a size, a colour, or
// how long a mark of the scene's own stays (in seconds, turned into ticks by the contract's ticksOf).

/** The one colour laid over every stand-in in the `standins` view (the same as the test scene's). */
export const STAND_IN_FLAG_COLOUR = 0xff2bd6;

export const COLOUR = {
  ground: 0x3d5a34,
  groundTuft: [0x4a6b3c, 0x35502e, 0x587a45],
  shadow: 0x0d1408,
  // A hit's flash is no colour of this file: it is the data's (kinds.ts, hitFlashColour), on a foe's body
  // (kit/addenda/047, rule 1) and on the stand-in knight's (the mapper's row O2515; table.ts, rider).
  // The rider.
  horse: 0xefe3c4,
  horseDark: 0x8a6a45,
  knight: 0xdfe8f2,
  cape: 0x2f7dff,
  riderMark: 0xffffff,
  rim: 0x10140c,
  warning: 0xd8f0ff,
  lance: 0xe8e0c8,
  // The marks of a form.
  elite: 0xffc93a,
  namedElite: 0xffe9a0,
  giant: 0xff7a1a,
  boss: 0xb04cff,
  bossOpen: 0x5ff2ff,
  helper: 0xd8d8d8,
  event: 0xff5a5a,
  hpBack: 0x1a0d0d,
  hpFill: 0xff4040,
  stun: 0xfff36b,
  slow: 0x6bb8ff,
  /** The ice of a Freeze: pale blue-white, apart from the slow's blue. */
  ice: 0xcfeeff,
  goldCarrier: 0xffd84a,
  // Hazards: the tell and the strike, by the damage class.
  tell: { Graze: 0xffe27a, Hit: 0xffb347, Heavy: 0xff7a3d, Crushing: 0xff3b3b },
  strike: { Graze: 0xfff1b8, Hit: 0xffd08a, Heavy: 0xffa070, Crushing: 0xff6b6b },
  shot: 0xfff7d6,
  arena: 0xb04cff,
  // Things on the ground.
  // The gems by tier, small to large: cyan, violet, emerald. HIS RULING (the manager's mail BUILD-22,
  // Dec 3, 2026, 3:39 AM MT, point 2: all three tiers are PA3's, a cyan shard, a violet diamond, three
  // emerald peaks; ruled against red; the colour words of game-plan/BALANCE.md l.351 and l.353 give way).
  // The data names no colour of a gem but its edge (gem_edge_rgb): the three are the stand-in's own and
  // end with the painted gems.
  gem: [0x4fd1ff, 0x9a6bff, 0x35d07f],
  gemEdgeFallback: 0x141018,
  coin: 0xffd84a,
  pouch: 0xd9a441,
  purse: 0xfff0a0,
  food: 0xb5673a,
  bone: 0xf2ead8,
  horn: 0xe9c46a,
  keg: 0x8c2f2f,
  phial: 0x8fe8ff,
  halo: 0xffffff,
  chestElite: 0xa8743a,
  chestBoss: 0xe0b84a,
  chestWar: 0x8f2f2a,
  chestBand: 0x4a3018,
  chestLock: 0xfff4c2,
  crate: 0x8a6a42,
  crateDark: 0x5a4226,
  barrel: 0x7a5236,
  // The solid props: stone, warm and pale, apart from every body and from the crates' wood.
  solid: 0x8c8474,
  solidTop: 0xb3ab95,
  solidRim: 0x2e2a22,
  /** A gate in a wall: the opening, darker than the wall's own dark line, and the bars across it, paler than its top. */
  gateOpening: 0x16130e,
  gateBar: 0xd8d2c0,
  // Marks of the scene's own.
  weapon: [0xffffff, 0xffe08a, 0xff9d5c, 0x9ad7ff, 0xc9a7ff, 0x9dffb0],
  spark: 0xffffff,
  /** A shield spark: steel blue, apart from a hit's white and from every danger's red. */
  sparkGuard: 0x9fd0ff,
  /** A Smite's spark: pale gold, apart from a hit's white. */
  sparkSmite: 0xffe9a0,
  burst: 0xffe9c2,
  numberEdge: 0x1a1208,
  ring: { pickup: 0x9dffb0, gem: 0x4fd1ff, heal: 0x6bff8a, level: 0xffe27a, chest: 0xffc93a, revive: 0xffffff, reviveFloor: 0xffffff },
} as const;

/**
 * A gate's stand-in (table.ts, solid): how many bars stand across its opening, and the share of the step from
 * one bar to the next that a bar takes; the rest is the dark between two bars.
 */
export const GATE = {
  bars: 5,
  barShare: 0.4,
} as const;

export const ALPHA = {
  shadow: 0.35,
  untargetable: 0.45,
  /** A hit body where the flashes are reduced: its own colours, a little thinner, for the flash's time. */
  hitTint: 0.7,
  /** The ice block over a frozen body: the body is seen through it. */
  ice: 0.45,
  down: 0.4,
  tellEdge: 0.9,
  tellFill: 0.3,
  /**
   * The fill that grows as a tell runs, over the faint fill: together they weigh 0.475 on the grown part, and
   * two such washes, the most a pixel carries (mark_overlap_wash_cap), 0.724, under one strike (row O407;
   * game-plan/GAME-PLAN-settings.md l.167; tests/scenes/level/standin-tell-grow-counted.test.ts holds it by
   * the numbers themselves). Until Dec 10, 2026: 0.35 (0.545 together, two 0.793: over a strike).
   */
  tellGrow: 0.25,
  strike: 0.75,
  arena: 0.85,
  /** The ring's band at its whole strength; in the boss's warning it is drawn at the plan's share of it (kinds.ts, arenaWarningShare). */
  arenaBand: 0.6,
  halo: 0.5,
  trace: 0.6,
  tuft: 0.8,
  riderMark: 0.55,
  warningFill: 0.1,
  warningGrow: 0.14,
  warningEdge: 0.85,
} as const;

/** How long a mark of the scene's own stays, in seconds of the rules' clock. */
export const LIFE_S = {
  trace: 0.1,
  spark: 0.15,
  burst: 0.3,
  ring: 0.35,
  number: 0.75,
} as const;

/**
 * How long a solid prop that a lord's ring cleared takes to leave the picture, in ticks of the rules.
 * PICK (kit/addenda/009-a-lords-ring.md, rule 3: "a short show made by code: the Builder's pick, logged", gives
 * no length; the lead's mail of Dec 3, 2026, 3:06 AM MT: "sinks to its foot and fades over 30 ticks").
 */
export const CLEARED_SHOW_TICKS = 30;

/** The most marks of the scene's own kept at once; the oldest gives way. */
export const EFFECT_CAP = 768;

/**
 * The shake's own tolerances, none a number of the game: the share of the ceiling under which a shake has
 * ended (an exponential decay never ends by itself), and the three streams of its noise (across, down, roll).
 */
export const SHAKE = {
  endShare: 0.01,
  streamX: 1,
  streamY: 2,
  streamRoll: 3,
} as const;

/**
 * The cut's own tolerance, no number of the game: two zooms nearer than this are one zoom (the end of the ease
 * as the scene works it and as the rules reach it may differ in their last bits, and that is no step).
 */
export const CUT = {
  sameZoom: 1e-9,
} as const;

/**
 * The going's own tolerance, no number of the game: an elite whose middle is within this of his way's end is
 * at it (the end is a sum of the view's edge and his body, and its last bits are no way left to go).
 */
export const GOING = {
  slackL: 1e-9,
} as const;

/** Shares of a body's radius (from the state) or of the pickup's collect radius (from the data). */
export const RATIO = {
  /** A thing is left out of the list when it lies this many of its sizes past the view's edge. */
  cull: 3,
  shadowX: 1.15,
  shadowY: 0.5,
  shadowDrop: 0.4,
  formRing: 1.35,
  formRingOuter: 1.6,
  spike: 0.45,
  /** A solid prop: its dark rim's share of its radius, its pale top's share, how far up the top lies, its shadow's drop. */
  solidRim: 0.12,
  solidTop: 0.62,
  solidLift: 0.18,
  solidShadow: 0.22,
  /** The two points of an elite's going, ahead of him: how far, in the form ring's radius, and how large, in his own. */
  leavingNear: 1.45,
  leavingFar: 2.05,
  leavingPoint: 0.7,
  /**
   * A wind-up by code, in the body's radius: how far the body is drawn back from its place at the tell's
   * end and how far ahead of it at the strike's first moment; how much larger it stands when wound up (the
   * loaded pose swells); where the striking part's middle stands ahead of the body's middle, how long it is
   * along the aim and how wide across it when wound up.
   */
  windBack: 0.7,
  windAhead: 0.6,
  windSwell: 0.3,
  windPartAt: 1.7,
  windPartLong: 1.5,
  windPartWide: 1.1,
  hpWide: 2.4,
  hpTall: 0.28,
  /** The dark back of the health mark: how much taller than its fill, and how much wider. */
  hpBackTall: 1.5,
  hpBackWide: 1.06,
  hpLift: 2.2,
  gemByTier: [0.45, 0.62, 0.85],
  coin: 0.4,
  pouch: 0.6,
  purse: 0.8,
  pickup: 0.8,
  chest: 1.5,
  spark: 0.5,
  burstFrom: 1,
  burstTo: 2.4,
  ringFrom: 0.6,
  ringTo: 2.2,
  traceWide: 0.12,
  /** A digit's height, and the step from one digit to the next, as shares of the pickup's collect radius. */
  digit: 0.6,
  digitBig: 0.8,
  digitStep: 0.62,
  numberRise: 2,
  /** The dark rim round a body's mass, as a share of the body's radius. */
  rim: 0.2,
  /** A number over a body with a health bar clears the bar's top by this share of a digit's height. */
  numberClear: 0.75,
  /** The width of a digit's stroke, as a share of the digit's height. */
  digitStroke: 0.16,
  /** The steps a floored line's width is rounded up to, so that few shapes are made. */
  lineSteps: 32,
  /** The ground ring under the rider, as a share of the mount's half length. */
  riderMark: 1.25,
  /** A warning lane's edge line, and its chevrons' step and size, as shares of the lane's half width. */
  warningEdge: 0.12,
  chevronStep: 2.5,
  chevron: 0.5,
} as const;

/** The ground's pattern repeats at this many L. A number of the stand-in's look alone. */
export const GROUND_TILE_L = 4;

/**
 * The width of the line of each ring shape, as a share of its radius: the stand-in's look. The table reads
 * them to hold a line at the floor of the screen (kinds.ts, lineFloorPt).
 */
export const LINE_SHARE = { edge: 0.14, edgeThin: 0.05, arena: 0.015 } as const;

/**
 * The broken line of a solid's mark (kinds.ts, WARNING_SOLID): each straight side and each arc of the
 * shape's edge is laid as this many pieces, each this share of its place long, so that no line closes
 * into a loop. The stand-in's look.
 */
export const BRACKET = { pieces: 3, share: 0.5 } as const;

/** How far over a body's middle its health bar lies, for a body of the radius `r` (in L); a named elite's lies higher, over its banner. */
export function healthBarLift(named: boolean, r: number): number {
  return r * RATIO.hpLift + (named ? r : 0);
}

/** How far over a body's middle the top of its health bar is, dark edge and all (in L). */
export function healthBarTop(named: boolean, r: number): number {
  return healthBarLift(named, r) + r * RATIO.hpTall;
}
