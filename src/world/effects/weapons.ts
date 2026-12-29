// The knight's weapons on the scene's kind `shape` (kit/REQUESTS.md R24; src/contracts/world.ts,
// WorldItem.shape): the scene lists one item for each of the rules' `state.shapes`, look = the weapon's id of
// the data, form = base | evolved | fusion, and each painter of greatsword.ts, starters.ts and open.ts is named
// for its weapon here. This file is the fit between the two: it turns the item the scene gives into the item
// each painter reads (said at the painter), and lays nothing of its own.
//
// What the rules lay for each weapon is STATED by the weapons' builder (mail of Dec 3, 2026, 5:19 AM MT, from
// origin/agent/weapons 406bb517) and said at each line below. A painter sees its item and the sink's `now`
// and nothing else: no clock of the wall, no random number, no memory between two pictures (the one word
// `left` below is set and read within one call).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { EffectSettings, SettingsOf } from './steel';
import { REACH_STATE } from './reach';

// PICKS of the fit, every one a share: no length or time of the game stands here.
export const AFTER = {
  /**
   * A shape gone from the rules' list is listed on where it lay for a short time of the scene's, with `endAt`
   * (R24). Its light goes out over this share of the shape's own life (`until` less `stateSince`, the rules'
   * ticks): the afterimage of a cut is the cut itself, faded (kit/03-METHOD.md l.107), and a longer hit
   * leaves a longer one.
   */
  share: 0.5,
  /** The Fireball's ball falls onto its place from this many radii of its blast above it, where the item names no place it was thrown from. */
  fallFrom: 2,
} as const;

/** The numbers of the data the fit needs, read by name in index.ts. */
export interface ShapeFacts {
  /** The ticks a Fireball's blast hurts (`w_fireball_hit_s`): the blast's shape is listed from the cast, and its last tick less these is the tick the ball lands. */
  fireballHitTicks: number;
  /** The share of the time from the cast to the landing in which the ball is in the air (`w_fireball_lob_s` over it and `w_fireball_windup_s`). */
  fireballLobShare: number;
  /** Comet uses a fixed wind-up even when Fletching shortens the flight. */
  cometWindupTicks?: number;
  /** The ticks the Sunder's burst is shown from the tick its circle was laid (index.ts, `sunderLifeTicks`: the time a thrust hurts). */
  sunderLifeTicks: number;
  /**
   * The ticks one strike of the Blight Curse is shown from the tick its thread was laid. The rules list the
   * thread for one tick and the scene lists it on for a short time of its own with `endAt`; PICK (index.ts,
   * `curseLifeTicks`): as the Sunder's burst and the mutations' shapes of one tick, the one time of the data
   * the scene's keeping covers. The plan's time between two jumps (`w_curse_jump_gap_s`) is shorter, so a
   * thread still shows when the next one leaves and the chain reads as a chain.
   */
  curseLifeTicks: number;
}

/** The painters the fit names, as index.ts builds them over the pack's frame book and a reader of the settings. */
export interface ShapePainters {
  greatsword(settings: SettingsOf): WorldPainter;
  lance(settings: SettingsOf): WorldPainter;
  /** The Greatsword's reach, filled (reach.ts): for the item the scene lists on the ground with the state `reach`. It reads no setting. */
  greatswordReach(): WorldPainter;
  /** The Lance's held light, the pale band of its lane (reach.ts): under the thrust, live and kept. It reads no setting. */
  lanceBand(): WorldPainter;
  sunder(settings: SettingsOf): WorldPainter;
  flail(settings: SettingsOf): WorldPainter;
  arrow(): WorldPainter;
  fireballBlast(settings: SettingsOf): WorldPainter;
  fireballFlight(settings: SettingsOf): WorldPainter;
  /** Wildfire Volley's burst, the evolved Cinder Hatchets' circle of one tick (hatchets.ts, hatchetBurst). */
  hatchetBurst(settings: SettingsOf): WorldPainter;
  horn(settings: SettingsOf): WorldPainter;
  bulwark(settings: SettingsOf): WorldPainter;
  bell(settings: SettingsOf): WorldPainter;
  censer(settings: SettingsOf): WorldPainter;
  curse(settings: SettingsOf): WorldPainter;
  /** The Unbroken Charge's wave (unbroken.ts): it reads what is left of its shape's light itself. */
  unbrokenWave(settings: SettingsOf): WorldPainter;
  /** The Unbroken Charge's flash on a block (unbroken.ts): the scene's item of the state `block`. */
  unbrokenBlock(settings: SettingsOf): WorldPainter;
  /**
   * The Pyre Nova's ring of flame (pyre.ts): it reads what is left of its shape's light itself. `twice` (R192): the ring of a look the scene lists
   * twice, laid in two halves by the contract's word `over`; absent, the ring whole.
   */
  pyre(settings: SettingsOf, twice?: boolean): WorldPainter;
  /** The Rune Stones' stone in flight (stones.ts): it reads what is left of its shape itself. */
  stone(): WorldPainter;
  /** The Cinder Hatchets' hatchet in flight (hatchets.ts): it reads what is left of its shape itself. */
  hatchet(): WorldPainter;
  /** The Rime Glaive in flight (glaive.ts): it reads what is left of its shape itself. */
  glaive(): WorldPainter;
  /** The Storm Falcons' dive, its strike and the Eagles' lightning (falcons.ts): it reads what is left of its shapes itself. */
  falcon(settings: SettingsOf): WorldPainter;
  /** The Saint's Ray's beam (ray.ts): it reads what is left of its shape itself. */
  ray(settings: SettingsOf): WorldPainter;
  /** The Iron Snares' trap, its snap and the Maw's bites and pull (snares.ts): it reads what is left of its shape itself. */
  snare(settings: SettingsOf): WorldPainter;
  /** The Plague Mire's pool and the Drowned Fen's surface, their welling and their bubbles (mire.ts): it reads what is left of its shape itself. */
  mire(settings: SettingsOf): WorldPainter;
  /** The Comet Flail (comet.ts): the ball's circle is the comet's; every other circle of the look goes to `blast`, the Fireball's own painters. */
  comet(settings: SettingsOf, blast: WorldPainter): WorldPainter;
  /** The Cathedral of Dawn's smoke (cathedral.ts): the look's circle at the knight. */
  cathedralSmoke(settings: SettingsOf): WorldPainter;
  /** The Cathedral of Dawn's star (cathedral.ts): a box a beam. */
  cathedralStar(settings: SettingsOf): WorldPainter;
  /** The Wild Hunt's arrow (hunt.ts): the Longbow's arrow, its storm trace and the crackle on its shaft. */
  huntArrow(settings: SettingsOf): WorldPainter;
  /** The mark a Wild Hunt's dive lays on its foe (hunt.ts, huntMark): a ring of four arcs at his feet, paint alone, under the plan's cap of a ground effect. */
  huntMark(settings: SettingsOf): WorldPainter;
  stormwardJump(settings: SettingsOf): WorldPainter;
  /** The Frostfire Maelstrom's ice ring (maelstrom.ts): it reads what is left of its shape's light itself. */
  ice(settings: SettingsOf): WorldPainter;
  /** The Frostfire Maelstrom's shatter (maelstrom.ts, iceShatter): the Horn's shards bursting at a Frozen foe that was hit, on the scene's item. */
  shatter(settings: SettingsOf): WorldPainter;
}

/** One line of the register: a weapon's id of the data and the painter of its shapes, in every form. */
/**
 * A line of the register: the look's painter in every form, and, where a form is laid by a painter of its own
 * (`forms`, by the rules' id of the form), that one for that form (the register finds a painter by its look and
 * form before it finds the look's own: src/world/index.ts, lookFor).
 */
export interface ShapeLine { look: string; painter: WorldPainter; forms?: Readonly<Record<string, WorldPainter>> }

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * How much of a shape's light is left: 1 while the rules list it; after its last tick (`endAt`) it falls to
 * nothing over `AFTER.share` of the shape's own life, a tick at the least.
 */
export function lightLeft(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 1;
  const life = (item.until ?? item.endAt) - (item.stateSince ?? item.endAt) + 1;
  const span = Math.max(1, life * AFTER.share);
  return clamp01(1 - ((sink.now ?? item.endAt) - item.endAt) / span);
}

/** A painter of light whose shape goes out after the rules' list let it go: its brightness is the player's times what is left. */
function fading(settings: SettingsOf, make: (settings: SettingsOf) => WorldPainter): WorldPainter {
  let left = 1;
  const inner = make((sink): EffectSettings => {
    const s = settings(sink);
    return left === 1 ? s : { blood: s.blood, brightness: s.brightness * left };
  });
  return (item, sink): void => {
    left = lightLeft(item, sink);
    if (left > 0) inner(item, sink);
    left = 1;
  };
}

/**
 * The Greatsword's two items (the lead's ruling of Dec 6, 2026, 10:35 AM MT; the scene builder's mail of
 * 10:37 AM MT): the scene lists the cut's sector as ever, over the bodies, and ONCE MORE on the ground under
 * the marks with the state `reach` and every other number the same. The fill is laid for the second and the
 * cut for the first, never both for one: a cut laid for the ground's item would lie under the bodies twice.
 */
function reachOr(fill: WorldPainter, cut: WorldPainter): WorldPainter {
  return (item, sink): void => { (item.state === REACH_STATE ? fill : cut)(item, sink); };
}

/** A painter that answers one geometry only: a weapon whose rules lay another shape under the same id shows nothing wrong for it. */
function only(shape: string, painter: WorldPainter): WorldPainter {
  return (item, sink): void => { if (item.shape === shape) painter(item, sink); };
}

/**
 * The Wild Hunt's three things, each to its own painter (src/sim/weapons/the_wild_hunt.ts): a capsule is an
 * arrow; a circle is told BY THE RULES' WORD ALONE (WorldItem.what on a shape, as the Stormward's bolt below): one
 * that says no word is a falcon's dive, one that says HUNT_MARK is the mark a dive lays on its foe (hunt.ts,
 * huntMark). A word the look does not know lays nothing.
 * WHY THE WORD IS READ HERE: a mark's circle stands for the mark's whole time at the foe; handed to the dive's
 * painter it was drawn as a falcon's strike on every marked foe at every tick (tests/world/effects/hunt-mark.test.ts).
 */
function huntOf(falcon: WorldPainter, arrow: WorldPainter, mark: WorldPainter): WorldPainter {
  return (item, sink): void => {
    if (item.shape === 'capsule') arrow(item, sink);
    else if (item.shape !== 'circle') return;
    else if (item.what === undefined || (item.form === 'fusion' && item.state === 'armed' &&
      item.what.startsWith('perch '))) falcon(item, sink);
    else if (item.what === HUNT_MARK) mark(item, sink);
  };
}

/**
 * The Stormward Snares' two things, both circles of the one look (src/sim/weapons/stormward_snares.ts), each to
 * its own painter BY THE RULES' WORD ALONE (WorldItem.what on a shape: the contract's word for which of a
 * weapon's shapes it is, the lead's fx23 of Dec 9, 2026, 2:33 PM MT), "by no guess from a size or a place": a
 * circle that says no word is a snare (waiting or sprung), one that says STORMWARD_BOLT is the bolt a snap
 * calls. A word the look does not know lays nothing.
 */
function stormwardOf(snare: WorldPainter, bolt: WorldPainter, jump: WorldPainter): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    if (item.state === 'jump' || item.state === 'snap') jump(item, sink);
    else if (item.what === undefined) snare(item, sink);
    else if (item.what === STORMWARD_BOLT) bolt(item, sink);
  };
}

/**
 * The Frostfire Maelstrom's two rings, one kind of shape on the same steps (src/sim/weapons/frostfire_maelstrom.ts),
 * each to its own painter BY THE RULES' WORD ALONE (WorldItem.what, as the Stormward Snares' above): a ring that
 * says MAELSTROM_ICE is the ice ring, one that says MAELSTROM_FIRE the fire ring. A ring that says no word, or a
 * word the look does not know, lays nothing: by no guess from a size or a time. And the scene's item of a shatter,
 * to the shards' painter. No other shape is drawn.
 */
function maelstromOf(ice: WorldPainter, fire: WorldPainter, shatter: WorldPainter): WorldPainter {
  return (item, sink): void => {
    // THE SHATTER (game-plan/BALANCE-weapons.md l.1115): no shape of the rules; the scene lists one item a beat, a
    // circle of no size whose `state` is MAELSTROM_SHATTER (src/scenes/level/kinds.ts, MAELSTROM_SHATTER). A circle
    // that says another state, or none, lays nothing: the tell's rim is the scene's.
    if (item.shape === 'circle') {
      if (item.state === MAELSTROM_SHATTER) shatter(item, sink);
      return;
    }
    if (item.shape !== 'ring') return;
    if (item.what === MAELSTROM_ICE) ice(item, sink);
    else if (item.what === MAELSTROM_FIRE) fire(item, sink);
  };
}

/** The Cathedral of Dawn's two kinds of shape, each to its own painter: the circle the smoke, a box a beam (src/sim/weapons/cathedral_of_dawn.ts). */
function cathedralOf(smoke: WorldPainter, beam: WorldPainter): WorldPainter {
  return (item, sink): void => {
    if (item.shape === 'circle') smoke(item, sink);
    else if (item.shape === 'box') beam(item, sink);
  };
}

/** The phase of a shape that cannot hit yet (src/sim/contract/types.ts, WeaponShape.phase; the item's `state`). */
export const TELL = 'tell';
/** The scene's two words of the Unbroken Charge's seams, as a painter reads them in `state` (src/scenes/level/kinds.ts, CHARGE_ARMED: the rules' phase of a shape that waits; CHARGE_BLOCK: the scene's item of the shield's flash). tests/world/effects/unbroken.test.ts holds them one with the scene's. */
export const CHARGE_ARMED = 'armed';
export const CHARGE_BLOCK = 'block';

/**
 * The shape of a wind-up is not drawn at all. The rules lay the Lance's thrust and the Bulwark's wave as a
 * shape of their own while they wind up (WEAPONS 12, src/sim/weapons/knight_lance.ts and iron_bulwark.ts: the
 * lane the thrust will be, the whole circle the wave will reach, phase `tell`), and a painter of the blow
 * that took every shape of the weapon would draw the thrust and the wave before they hit.
 * PICK (the lead's order of Dec 3, 2026, 2:35 PM MT: "the shapes of a tell are drawn as a tell or not at all,
 * your pick which"): not at all. The plan gives the wind-up a time and no picture (game-plan/BALANCE-weapons.md
 * l.125, l.133), a shape on the floor before a blow lands is the language of danger (game-plan/LEAD-RULINGS.md
 * l.377, LR290 (1)), and the knight's own body winds up. To undo: take this wrapper off the line.
 */
function notTell(painter: WorldPainter): WorldPainter {
  return (item, sink): void => { if (item.state !== TELL) painter(item, sink); };
}

/** A thing of iron or wood that is where the rules say and nowhere after: not drawn once the list let it go. */
function whileListed(painter: WorldPainter): WorldPainter {
  return (item, sink): void => { if (item.endAt === undefined) painter(item, sink); };
}

/**
 * The Longbow's arrow: the rules' capsule runs from where the arrow was at the tick's start (the item's x, y)
 * to where it is (x2, y2), `flight`; the painter reads the arrow's place as x, y and where it was as x2, y2.
 */
function arrowOf(painter: WorldPainter): WorldPainter {
  return (item, sink): void => { painter({ ...item, x: item.x2, y: item.y2, x2: item.x, y2: item.y }, sink); };
}

/**
 * The Fireball: the rules lay ONE circle at the landing place, r the blast's, from the cast to the blast's
 * last tick, phase `tell` while the ball is in the air and `live` while it hurts; no shape for the ball.
 * So: in the tell the ball is drawn on its way to the place, for the last `fireballLobShare` of the tell (the
 * windup before it shows no ball); live, and after, the blast, with the share of ITS life (the item's `t` is
 * the share of the whole, cast to end).
 * Where the ball comes from: the item of a circle names one place. PICK (asked of the lead for
 * kit/REQUESTS.md, Dec 3, 2026: `x2`, `y2` of a circle = the knight's shown place): where x2, y2 is another
 * place than x, y the ball flies from there, on the lob of the painter; where it is not, the ball falls
 * straight onto its place from `AFTER.fallFrom` radii above it, nose down.
 */
function fireballOf(blast: WorldPainter, flight: WorldPainter, facts: ShapeFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    const from = item.stateSince, until = item.until;
    if (from === undefined || until === undefined) { blast(item, sink); return; }
    const landsAt = until + 1 - facts.fireballHitTicks;
    const now = sink.now ?? from;
    if (item.endAt === undefined && item.state === 'tell') {
      const air = item.look === COMET_FLAIL && facts.cometWindupTicks !== undefined
        ? landsAt - from - facts.cometWindupTicks : (landsAt - from) * facts.fireballLobShare;
      const t = air > 0 ? (now - (landsAt - air)) / air : 1;
      if (t < 0) return;
      const s = clamp01(t);
      if (item.x2 !== item.x || item.y2 !== item.y) {
        const x = item.x2 + (item.x - item.x2) * s, y = item.y2 + (item.y - item.y2) * s;
        flight({ ...item, x, y, x2: item.x2, y2: item.y2, t: s }, sink);
      } else {
        const up = AFTER.fallFrom * item.size * (1 - s) * (1 - s);
        flight({ ...item, y: item.y - up, x2: item.x, y2: item.y - up - 1, t: 1 }, sink);
      }
      return;
    }
    const life = until + 1 - landsAt;
    blast({ ...item, t: item.endAt !== undefined ? 1 : life > 0 ? clamp01((now - landsAt) / life) : 1 }, sink);
  };
}

/**
 * The Knight's Lance: a capsule is a thrust, from the knight to the lane's end, for the thrust's hit window,
 * and goes out as every light does. A circle is the Sunder's burst at the end of the evolved line: the rules
 * lay it for one tick (src/sim/weapons/knight_lance.ts l.90 to l.99) and the scene lists it on for a short
 * time of its own with `endAt`; the burst's painter reads `t` as the share of its life, which is counted here
 * from the tick the circle was laid (`stateSince`) over the life the data gives, listed or let go alike.
 */
function lanceOf(thrust: WorldPainter, burst: WorldPainter, facts: ShapeFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape === 'capsule') { thrust(item, sink); return; }
    if (item.shape !== 'circle' || !(facts.sunderLifeTicks > 0)) return;
    const laid = item.stateSince ?? item.endAt;
    if (laid === undefined) return;
    const t = ((sink.now ?? laid) - laid) / facts.sunderLifeTicks;
    if (t < 1) burst({ ...item, t: t < 0 ? 0 : t }, sink);
  };
}

/**
 * The Cinder Hatchets: a capsule is a hatchet in flight (hatchets.ts). A circle is WILDFIRE VOLLEY'S BURST, the
 * evolved form's (game-plan/BALANCE-weapons.md l.379: "each hatchet bursts at its last hit"; l.393, its radius;
 * game-plan/SOUND.md l.290, the beat `burst`): the rules lay it for one tick (src/sim/weapons/cinder_hatchets.ts,
 * burst) and the scene lists it on for its own short time with `endAt` and `keptUntil`. Until Dec 10, 2026 the
 * line laid nothing on it: a hit and its sound with nothing to see.
 * PICK (the plan names no picture and no time for it; no take): the burst is laid OF THE FIREBALL'S OWN TWO
 * PICTURES, its blast and its ring of embers, by a painter of the burst's own (hatchets.ts, hatchetBurst):
 * Wildfire is fire, the hatchet's tongue is the Fireball's ball already, and the common pack holds the frames
 * for this weapon (held-by.json, `fx-fireball`). Until the lead's fx92 the Fireball's own painter laid it.
 * PICK (its life): `t` is the ticks since the circle was laid over the ticks from there to `keptUntil`, both
 * ends counted; on its one tick of the rules, where the scene says no `keptUntil` yet, that is 0. So it lives
 * exactly as long as the scene lists it, by the item's own words: no time of the game is typed here, and it is
 * never whole on the tick it leaves. Before the tick it was laid, after `keptUntil`, and where the circle says
 * no tick it was laid: nothing. Not in the plan's list of what a danger mark holds down (l.1208).
 * Its reach (the lead's fx90) and its end and its ring (fx92) are the painter's own (hatchets.ts).
 */
function hatchetsOf(flight: WorldPainter, burst: WorldPainter): WorldPainter {
  return (item, sink): void => {
    if (item.shape === 'capsule') { flight(item, sink); return; }
    if (item.shape !== 'circle') return;
    const laid = item.stateSince;
    if (laid === undefined) return;
    const now = sink.now ?? laid;
    const last = item.keptUntil ?? laid;
    // The live circle has no keep clock yet. Hold the opening key throughout
    // that tick, including the scene's full-step draw before the keep starts.
    if (now < laid || (item.keptUntil === undefined ? now > laid + 1 : now >= last + 1)) return;
    burst({ ...item, t: item.keptUntil === undefined ? 0 : (now - laid) / (last - laid + 1) }, sink);
  };
}

/**
 * The Blight Curse: one capsule of radius 0 for each strike of a curse (a cast's first strike, each jump, each
 * return, each strike of a Pestilence burst), from where it leaves to the body struck, on the tick of the
 * strike alone (STATED by the weapons' builder, mail of Dec 3, 2026, 9:39 AM MT, from origin/agent/weapons
 * aff559d1; game-plan/BALANCE-weapons.md l.102). The vine's painter reads the two ends and `t`, and no size:
 * the thread is as wide as it was painted. `t` is counted here from the tick the thread was laid over
 * `curseLifeTicks`, listed or let go alike. A return has both ends on the one body: the painter lays the
 * strike alone, out and back.
 */
function curseOf(vine: WorldPainter, facts: ShapeFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'capsule' || !(facts.curseLifeTicks > 0)) return;
    const laid = item.stateSince ?? item.endAt;
    if (laid === undefined) return;
    const t = ((sink.now ?? laid) - laid) / facts.curseLifeTicks;
    if (t < 1) vine({ ...item, t: t < 0 ? 0 : t }, sink);
  };
}

/**
 * R88 (kit/REQUESTS.md; src/contracts/world.ts, WorldPainter.dimInMark; the lead's ruling of Dec 4, 2026, 4:46 AM
 * MT: "the scene's sink holds a listed look's pictures at effect_in_mark_alpha inside the danger marks as painted
 * (R87) and round a drawn missile, to the pixel ... you set it on the eight you paint ... Nothing of yours dims a
 * whole picture"): the looks of the weapons, of those this folder paints, that the plan names as held down inside
 * a mark (game-plan/BALANCE-weapons.md l.1208: "Greatsword (Crimson Oath circle), Knight's Lance (Sunderlance
 * line and burst), Fireball, Pyre Nova, Frost Horn, Iron Bulwark, Thunder Bell, ... Censer, ..."): seven looks,
 * eight pictures (the Lance's thrust and its Sunder burst are one look).
 * AND THE PYRE NOVA, the same line's fourth name, since Dec 6, 2026 (pyre.ts): nine looks, ten pictures.
 * AND THE UNBROKEN CHARGE (the same line: "The six fusions do the same"; the lead's ruling of Dec 5, 2026, 2:05 AM MT
 * on the look's sheet, its Q4): its thrust and its wave, one look.
 * PICK (the same line): the Greatsword is listed WHOLE, every cut and every form, where the plan's words in
 * brackets name the Crimson Oath circle alone: a painter is named a look, in every form (index.ts), and a cut's
 * arc across a mark is as bright a shape as the round. To undo: name the Greatsword's evolved form a painter of
 * its own in index.ts and say the word on that one alone.
 * AND THE RUNE STONES, which the plan's line does NOT name (it names eleven weapons and the six fusions): A WORKING
 * PICK OF THE LEAD BEYOND THE PLAN'S LIST (his ruling of Dec 7, 2026, 1:13 AM MT, on the sheet of row O1895, the
 * Bell, the Stones, the Horn and the Fireball beside a danger mark in the three palettes; the same line of the plan
 * opens with the aim: "Enemy danger marks must stay readable over every weapon effect"). To undo: take the name out.
 * THE STORM FALCONS ARE NOT IN THIS LIST (falcons.ts; the same line: "Storm Falcons (Storm Eagles' bolts)").
 * PICK (Dec 9, 2026, on the game's stills of the look over main 988badfc, assets-src/fx-falcon/proof): the plan's
 * words in brackets name the Eagles' bolts alone, and a base falcon held down over a mark is all but gone (SEEN on
 * the stills: the bird fades to a ghost). So the base form's painter says nothing and the bird crosses a mark as
 * it is; the EVOLVED form has a painter of its own that says the word (shapeLines, `forms`; FALCON_HELD_FORM), and
 * since the scene knows a painter by look and form and dims all that it lays, the Eagles' bird, trace and strike
 * are held down with their lightning. To hold the lightning alone down the scene would have to tell a painter's
 * items apart (asked of the lead for kit/REQUESTS.md). To undo: take `forms` off the line.
 * AND THE SAINT'S RAY, the same line's "Saint's Ray", since Dec 9, 2026 (ray.ts): WHOLE, both forms, as the plan's
 * words name it with nothing in brackets.
 * AND THE PLAGUE MIRE, the same line's "Plague Mire", since Dec 9, 2026 (mire.ts): WHOLE, both forms.
 * AND THE COMET FLAIL, the second of the six fusions here, since Dec 9, 2026 (comet.ts): WHOLE, the comet and
 * the fireball of each full circle.
 * AND THE CATHEDRAL OF DAWN, the third, since the same day (cathedral.ts): WHOLE, the smoke and the star's beams
 * (the smoke lies with the scene's ground looks, which the scene holds down inside a mark as they lie).
 * AND THE WILD HUNT, the fourth, since the same day (hunt.ts): WHOLE, the falcons' dives and the arrows (the base
 * Falcons' bird is not on the plan's list; the fusion's is, by "all six fusions").
 * AND THE STORMWARD SNARES, the fifth, since the same day: WHOLE, the snares and the bolt.
 * AND THE FROSTFIRE MAELSTROM, the sixth and last, since the same day (maelstrom.ts): WHOLE, the ice ring and the
 * fire ring. All six fusions of the plan's list are here.
 */
export const DIM_IN_MARK: readonly string[] = ['greatsword', 'knight_lance', 'fireball', 'pyre_nova', 'frost_horn', 'iron_bulwark', 'thunder_bell', 'censer', 'unbroken_charge', 'rune_stones', 'saints_ray', 'plague_mire', 'comet_flail', 'cathedral_of_dawn', 'the_wild_hunt', 'stormward_snares', 'frostfire_maelstrom'];

/**
 * The form of the Storm Falcons whose painter says the word of a look held down inside a danger mark and near a
 * drawn missile (game-plan/BALANCE-weapons.md l.1208: "Storm Falcons (Storm Eagles' bolts)"; the note above).
 * The id of the form is the rules' (src/sim/contract/types.ts, Slot.form).
 */
export const FALCON_HELD_FORM = 'evolved';

/** The Unbroken Charge's id of the data (the fusion's look; one of the six fusions of game-plan/BALANCE-weapons.md l.1208, so it is listed above). */
export const UNBROKEN_CHARGE = 'unbroken_charge';

/** The Cathedral of Dawn's id of the data (the fusion's look; one of the six fusions of game-plan/BALANCE-weapons.md l.1208, so it is listed above). */
export const CATHEDRAL_OF_DAWN = 'cathedral_of_dawn';

/** The Comet Flail's id of the data (the fusion's look; one of the six fusions of game-plan/BALANCE-weapons.md l.1208, so it is listed above). */
export const COMET_FLAIL = 'comet_flail';
/** The fusion of the Thunder Bell and the Iron Snares (src/sim/weapons/stormward_snares.ts): its id of the data. */
export const STORMWARD_SNARES = 'stormward_snares';
/** The word the fusion's bolt says for which of its shapes it is (stormward_snares.ts, `bolt<n>`; the weapons builder's, Dec 9, 2026, 3:20 PM MT); its snares say none. */
export const STORMWARD_BOLT = 'bolt';

/**
 * THE RULES' WORD of the Wild Hunt's mark (WorldItem.what on a circle of the_wild_hunt; src/sim/weapons/
 * shape_hits.ts, MARK, the weapons builder's mail of Dec 9, 2026, 9:03 PM MT, his 14e03ea5): typed here as the
 * Stormward's bolt is, since a painter imports nothing of src/sim's weapons; tests/world/effects/hunt-mark.test.ts
 * holds the word. hunt.ts hands it on under the same name.
 */
export const HUNT_MARK = 'mark';
/** The fusion of the Pyre Nova and the Frost Horn (src/sim/weapons/frostfire_maelstrom.ts): its id of the data. */
export const FROSTFIRE_MAELSTROM = 'frostfire_maelstrom';
/** The words the fusion's rings say for which of its rings they are (frostfire_maelstrom.ts, `what`; the weapons builder's, Dec 9, 2026). */
export const MAELSTROM_ICE = 'ice';
export const MAELSTROM_FIRE = 'fire';
/** The scene's word (`state`) on the item it lists for a shatter (src/scenes/level/kinds.ts, MAELSTROM_SHATTER; the scene builder's mail of Dec 9, 2026, 9:13 PM MT). */
export const MAELSTROM_SHATTER = 'shatter';
/** The fusion of the Storm Falcons and the Longbow (src/sim/weapons/the_wild_hunt.ts): its id of the data. */
export const THE_WILD_HUNT = 'the_wild_hunt';

/** The Unbroken Charge's two shapes, each to its painter: the thrust's capsule, the wave's circle; no other shape is drawn. */
function chargeOf(thrust: WorldPainter, wave: WorldPainter, block: WorldPainter): WorldPainter {
  return (item, sink): void => {
    // the couched lane (the rules' capsule in the phase `armed`) is no thrust: it lays nothing (unbroken.ts)
    if (item.shape === 'capsule') { if (item.state !== CHARGE_ARMED) thrust(item, sink); }
    else if (item.shape === 'circle') wave(item, sink);
    else if (item.shape === 'sector' && (item.state === CHARGE_BLOCK || item.state === CHARGE_ARMED)) block(item, sink);
  };
}

/** The painter, saying the word of a listed look (WorldPainter.dimInMark). It lays what it laid: the scene's sink does the dimming. */
export function listed(painter: WorldPainter): WorldPainter {
  return Object.assign(painter, { dimInMark: true as const });
}

/** The lines of the register: every weapon of LA1.1 that lays a shape. */
export function shapeLines(of: ShapePainters, settings: SettingsOf, facts: ShapeFacts): ShapeLine[] {
  const lines: ShapeLine[] = [
    // one sector a cut, at the knight, for the cut's hit window; the evolved third cut is a whole round
    // the same sector listed on the ground with the state `reach`: its fill, and no cut (reachOr)
    // (the shape of its tell before the hit, the cut's whole sector in the phase `tell`, is not drawn as the cut: notTell)
    { look: 'greatsword', painter: notTell(only('sector', reachOr(of.greatswordReach(), fading(settings, of.greatsword)))) },
    // a capsule a thrust; a circle the burst the evolved line ends in
    // (the shape of its wind-up is not drawn: notTell)
    // the same capsule listed on the ground with the state `reach` (the scene builder's row of Dec 6, 2026, 1:15 PM MT, agent/scene-t54
    // e4a4f23a: under the bodies and under the danger marks, every other word the first's): the pale band of its lane, held over the steps
    // the scene keeps it (reach.ts), and no thrust; for the first item the thrust and no band (reachOr)
    { look: 'knight_lance', painter: notTell(lanceOf(reachOr(of.lanceBand(), fading(settings, of.lance)), of.sunder(settings), facts)) },
    // a circle a ball, where the ball is, for as long as the weapon is carried; no shape for the chain
    { look: 'spiked_flail', painter: only('circle', whileListed(of.flail(settings))) },
    // the arrow in flight, a capsule from where it was to where it is
    { look: 'longbow', painter: only('capsule', whileListed(arrowOf(of.arrow()))) },
    { look: 'fireball', painter: fireballOf(of.fireballBlast(settings), of.fireballFlight(settings), facts) },
    // a sector at the knight, r the gust's length, for the hit window
    // (the shape of its tell before the hit, the cone in the phase `tell`, is not drawn as the gust: notTell)
    { look: 'frost_horn', painter: notTell(only('sector', fading(settings, of.horn))) },
    // the wave after a block only: a circle at the knight whose r is the wave's front on this tick
    // (the shape of its wind-up, the whole circle the wave will reach, is not drawn: notTell)
    { look: 'iron_bulwark', painter: notTell(only('circle', fading(settings, of.bulwark))) },
    // a circle at each strike, from the bolt's birth to its last live tick
    { look: 'thunder_bell', painter: only('circle', fading(settings, of.bell)) },
    // one circle at the knight for as long as the weapon is carried: its `t` stands at 1, so the smoke rests and does not pulse
    { look: 'censer', painter: only('circle', whileListed(of.censer(settings))) },
    // a thread a strike, from where the curse leaves to the body struck, on the strike's one tick
    { look: 'blight_curse', painter: curseOf(of.curse(settings), facts) },
    // THE PYRE NOVA (game-plan/BALANCE-weapons.md l.426: "A ring of flame grows from the knight and pushes."; the
    // lead's order of Dec 6, 2026, 12:30 AM MT): a ring at the knight, its band the band that hits on this tick,
    // for the ring's growth; then it goes out where it ended (pyre.ts). The rules lay no shape for its wind-up.
    // R192: the scene lists this ring twice (the contract's word `over` on the second), the far half under the bodies and the knight, the near half over them.
    { look: 'pyre_nova', painter: notTell(only('ring', of.pyre(settings, true))) },
    // THE RUNE STONES (game-plan/BALANCE-weapons.md l.703; the lead's order of Dec 6, 2026, 12:30 AM MT): a circle
    // a stone in flight, for as long as the rules list it: the stone lifted over the shadow that is its hit
    // (stones.ts). Not light, and not in the plan's list of what a danger mark holds down (l.1208).
    { look: 'rune_stones', painter: only('circle', of.stone()) },
    // THE CINDER HATCHETS (game-plan/BALANCE-weapons.md l.379; the lead's ruling of Dec 6, 2026, 4:30 AM MT): a
    // capsule a hatchet in flight, from where it was to where it is, for as long as the rules list it: the
    // hatchet born at the saddle, its tongue and its sparks, over the shadow that is its hit (hatchets.ts). A
    // circle is Wildfire Volley's burst where an evolved hatchet ends (l.379, l.393): its flame and its ring
    // riding out, of the Fireball's two pictures, for as long as the scene lists the circle (hatchetsOf).
    { look: 'cinder_hatchets', painter: hatchetsOf(of.hatchet(), of.hatchetBurst(settings)) },
    // THE RIME GLAIVE (game-plan/BALANCE-weapons.md l.527; the lead's ruling of Dec 6, 2026, 4:30 AM MT): a circle
    // the glaive in flight, out and back, over the shadow that is its hit; its trace out and its chips back where
    // the scene tells its way (glaive.ts).
    { look: 'rime_glaive', painter: only('circle', of.glaive()) },
    // THE STORM FALCONS (game-plan/BALANCE-weapons.md l.751; the lead's order of Dec 9, 2026, 3:57 AM MT): a circle
    // a dive in flight, its strike at the foe, and, evolved, the lightning's circle of one tick (falcons.ts).
    // (the dive's circle while the bird rises and the tell at the foe, both in the phase `tell`, are not drawn: notTell)
    // The evolved form is laid by a painter of its own, the same look, that says the word of a look held down
    // inside a danger mark (DIM_IN_MARK's note): two painters, since `listed` writes the word on the one it is given.
    { look: 'storm_falcons', painter: notTell(only('circle', of.falcon(settings))), forms: { [FALCON_HELD_FORM]: listed(notTell(only('circle', of.falcon(settings)))) } },
    // THE SAINT'S RAY (game-plan/BALANCE-weapons.md l.843; the lead's order of Dec 9, 2026, 3:57 AM MT): a box a
    // beam from the knight, relaid every tick of its full circle; evolved, two boxes, two beams (ray.ts).
    // (the beam where it will appear, a box in the phase `tell` through the wind-up, is not drawn: notTell)
    { look: 'saints_ray', painter: notTell(only('box', of.ray(settings))) },
    // THE IRON SNARES (game-plan/BALANCE-weapons.md l.603; the lead's order of Dec 9, 2026, 3:57 AM MT): a circle a
    // snare, waiting (a tell until it arms, armed after) and sprung; evolved, the Maw of the Pit (snares.ts).
    // PICK: NOT notTell. The circle in the phase `tell` is the trap as it lands, the weapon's own iron and no
    // shape on the floor before a blow; the painter lays the trap on it. Not in the plan's list of what a danger
    // mark holds down (l.1208); a ground effect, held under the plan's cap by its own painter (l.1211).
    { look: 'iron_snares', painter: only('circle', of.snare(settings)) },
    // THE PLAGUE MIRE (game-plan/BALANCE-weapons.md l.937; the lead's order of Dec 9, 2026, 3:57 AM MT; his ruling
    // of 9:11 AM on the join): a circle a pool, a tell while it bubbles and live while it ticks; evolved, the
    // Drowned Fen, growing with its age (mire.ts).
    // PICK: NOT notTell. The plan's own words for the tell are a look (l.141: "A pool bubbles for 0.30 s (weapon
    // colour, never enemy danger colour)"): the pool wells up and its bubbles swell. In the plan's list of what a
    // danger mark holds down (l.1208, DIM_IN_MARK); a ground effect, under the plan's cap (l.1211).
    { look: 'plague_mire', painter: only('circle', of.mire(settings)) },
    // THE UNBROKEN CHARGE (the fusion of the Lance and the Bulwark; the mapper's row O961; the lead's rulings of
    // Dec 5, 2026, 2:05 AM MT on the look's sheet): a capsule a thrust, THE LANCE'S OWN, untinted; a circle the
    // wave, its front run out by the painter with the warm ring inside it (unbroken.ts); a wind-up lays nothing.
    // The shield's flash on a block is the scene's item of the state `block` (unbroken.ts, unbrokenBlock); the
    // armed shield is a sector, never the waiting lance capsule.
    { look: UNBROKEN_CHARGE, painter: notTell(chargeOf(fading(settings, of.lance), of.unbrokenWave(settings), of.unbrokenBlock(settings))) },
    // THE COMET FLAIL (the fusion of the Flail and the Fireball; game-plan/BALANCE-weapons.md l.1134; the lead's
    // order of Dec 9, 2026, 3:57 AM MT): the ball's circle the comet on its chain with its tail (comet.ts); the
    // circle of each fireball hurled THE FIREBALL'S OWN, laid as the look `fireball` lays it (fireballOf).
    { look: COMET_FLAIL, painter: of.comet(settings, fireballOf(of.fireballBlast(settings), of.fireballFlight(settings), facts)) },
    // THE CATHEDRAL OF DAWN (the fusion of the Censer and the Saint's Ray; game-plan/BALANCE-weapons.md l.1126; the
    // lead's order of Dec 9, 2026, 3:57 AM MT): the circle at the knight the smoke, for as long as the rules list it
    // (smoke is where the rules say and nowhere after); a box a beam of the star, on its flash and for as long as
    // the scene lists it on; the beams the next flash will be, in the phase `tell`, are not drawn (notTell).
    { look: CATHEDRAL_OF_DAWN, painter: notTell(cathedralOf(whileListed(of.cathedralSmoke(settings)), of.cathedralStar(settings))) },
    // THE WILD HUNT (the fusion of the Storm Falcons and the Longbow; game-plan/BALANCE-weapons.md l.1038, l.1119;
    // the lead's order of Dec 9, 2026, 3:57 AM MT): a circle a falcon's dive, THE FALCONS' OWN, laid as the look
    // `storm_falcons` lays its base form (the falcon; the rules lay no lightning for the Hunt); a capsule an arrow,
    // from where it was to where it is, the Longbow's arrow with the storm riding on it (hunt.ts), where the rules
    // say and nowhere after. The dive's circle while the bird rises and the tell at the foe are not drawn (notTell).
    // The mark a dive lays on its foe (l.1122): the rules' circle that says the word, a ring of four arcs at his
    // feet for as long as the rules list it (hunt.ts, huntMark).
    { look: THE_WILD_HUNT, painter: notTell(huntOf(of.falcon(settings), whileListed(arrowOf(of.huntArrow(settings))), of.huntMark(settings))) },
    // THE STORMWARD SNARES (game-plan/BALANCE-weapons.md l.1106: "Keeps from the Snares: three snares in a line
    // behind the knight ... From the Bell: a bolt and Shock"): its snares are the Iron Snares' own painter (the
    // trap; its tell IS drawn, as theirs: the trap landing), its bolt the Thunder Bell's own, fading as the
    // Bell's. The scene supplies the hit points for jumps and returns, without a second sky bolt.
    { look: STORMWARD_SNARES, painter: stormwardOf(of.snare(settings), fading(settings, of.bell), of.stormwardJump(settings)) },
    // THE FROSTFIRE MAELSTROM (the fusion of the Pyre Nova and the Frost Horn; game-plan/BALANCE-weapons.md l.1112:
    // "Keeps from the Pyre: the ring round the knight ... From the Horn: Freeze outright. Each cooldown sends an
    // ice ring, then a fire ring"; the lead's order of Dec 9, 2026, 3:57 AM MT): the fire ring is the Pyre's own
    // ring, the ice ring the Horn's own frost laid round the knight (maelstrom.ts); each grows with the rules'
    // band and then goes out where it ended. The circle the rules lay before the ice ring, in the phase `tell`,
    // is not drawn by these (notTell): its rim is the scene's (reach.ts, ROUND_ABOUT_HIM). The shatter of a
    // Frozen foe (l.1115) has no shape of the rules: the scene lists an item for the rules' beat and the Horn's
    // own shards burst at the foe (maelstrom.ts, iceShatter).
    { look: FROSTFIRE_MAELSTROM, painter: notTell(maelstromOf(of.ice(settings), of.pyre(settings), of.shatter(settings))) },
  ];
  return lines.map((l) => (DIM_IN_MARK.includes(l.look) ? { ...l, painter: listed(l.painter) } : l));
}
