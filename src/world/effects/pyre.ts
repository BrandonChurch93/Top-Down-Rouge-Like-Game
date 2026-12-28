/**
 * THE PYRE NOVA'S RING OF FLAME (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet first with your
 * faults and pick, then built red first"; the sheet: assets-src/fx-pyre/proof, mailed Dec 6, 2026, 1:34 AM MT).
 *
 * The plan: game-plan/GAME-PLAN-catalogue.md l.21: "An expanding ring of orange fire."
 * game-plan/BALANCE-weapons.md l.426: "A ring of flame grows from the knight and pushes. Pyre of Kings sends
 * two rings and the second leaves Burn." l.130: "The ring grows from 0.5 L to its last radius between 0.25 and
 * 0.85 s". The sound's words for it (game-plan/sound/cues.tsv l.40): "a widening dry roar of flame that thins
 * and dies as it spreads".
 *
 * The item the scene hands (src/scenes/level/model.ts, shapeInto, a ring): x, y = the knight; size = the band's
 * outer radius on this tick; size2 = its inner radius; t = the share of the ring's growth. It carries no word
 * of which ring of an attack it is: the evolved second ring is painted as the first until it does (asked of
 * the lead for kit/REQUESTS.md on Dec 6, 2026, 1:34 AM MT).
 *
 * NO TAKE. The ring is `fx-trail/front`: a second cut of the fire trail's kept picture (assets-src/fx-trail,
 * cut_front.py), the band's white-hot seam and ONE side of its flame, laid as chords with the seam near the
 * inner edge of the band that hits and the flame toward the way the ring travels (THE LEAD'S CURE (d), Dec 6,
 * 2026, 1:53 AM MT: "the approved picture's flame leans OUTWARD, the way the ring travels, with its bright seam
 * toward the inner side; a band with its seam down the middle and tongues both sides reads as a wheel, not as
 * a wave going out"; the plan's own words for the picture, references/drafts/round-3/prompts/WE3_t1.txt: "Its
 * gold-white inner seam stays close to the ground"). Every second chord end for end, as paint and as light.
 * The cures of the sheet's faults:
 *  1. NO CHORD IS SQUEEZED PAST THE PICK (the sheet's fault 2, "stretched or smeared surface": the draft's 32
 *     chords, each as long as its side, stood as bristles in the first third of the growth). A chord's paint
 *     is never shorter than `squeeze.from` of the picture's own length at the height laid: on a small ring the
 *     chords lie over each other, which paint may. Its light is laid at the side's own length and the
 *     feather of its two ends longer: light laid twice at a joint stood as a bead on every joint, and the
 *     halves of two feathered ends add up to one light. And the paint is as much longer than its side as closes
 *     the wedge between two chords out in the flame. The count doubles where the chords of the last count
 *     would be longer than whole. TRIED AND SET ASIDE on the stills of the build: 16 chords on the small ring
 *     (the seam stood as a polygon and the flame as a cog).
 *  2. THE THINNING STOPS AT THE BAND'S WIDTH (fault 4, "one thing reads as another": on the last steps the
 *     draft painted 22 px of a band of 53 px that still hit): on every step the flame's body reaches from the
 *     band's inner edge to its outer edge, and its tongue tips past it.
 *  3. THE CHORDS ARE OF FOUR HEIGHTS IN TURN AND THEIR ENDS ARE FEATHERED (fault 3 and the lead's "even
 *     scallop"; the second sheet's fault 3, a straight line in the flame at every joint): the flame's edge
 *     is tongues, not a rail, and no cut end of the picture stands in it.
 *  4. THE BIRTH: while the ring is smaller than its own flame is high the chords would stand as a fan over
 *     the knight; the Fireball's ring of embers stands for the ring until then.
 * And the ring does not vanish on the step the rules let it go (fault 5, "flicker or pop"): it stays where it
 * ended and goes out evenly over the time the scene lists it on, read from the item (`keptUntil`,
 * kit/REQUESTS.md R94): on the last tick it is listed it still shows, a step from nothing.
 * TRIED AND SET ASIDE on the first stills of the build: the Fireball's embers as a wake behind the ring. At the
 * last radius they are magnified past their own size and read as pools of burning ground inside the ring
 * (kit/FAULTS.md: "one thing reads as another", "blurry where it should be sharp"); the first ring leaves
 * nothing on the ground by the plan's words.
 *
 * Reads the item and the sink's step; changes nothing; no clock of the wall, no dice.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { flareShare, paintUnder } from './flare';
import { TRAIL_PART } from './mutations';
import { FIREBALL_PART } from './open';
import type { FrameBook, SettingsOf } from './steel';
import { lightLeft } from './weapons';

/** The weapon's id of the data (src/data, weapons). */
export const PYRE_LOOK = 'pyre_nova';
const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** PICKS of the look: shares and counts of the picture, none a size or a time of the game. */
export const PYRE = {
  /** The counts of chords a ring can be laid in, each twice the one before: even, so that every second chord is end for end and the fire runs on. */
  counts: [32, 64],
  /**
   * `from`: a chord's paint is never shorter than this share of the picture's own length at the height laid.
   * PICK, from the first sheet's stills: the draft's chords at 0.43 of their length read as flame, at 0.28
   * they stood as bristles. The next count comes in while its chords would be between `from` and `whole`.
   */
  squeeze: { from: 0.4, whole: 0.5 },
  /** A chord's paint is this many times as long as the side of the ring's own polygon, at the least: the ends lie over each other. */
  over: 1.06,
  /** And as much longer again as closes the wedge between two chords this share of the way from the seam to the flame's tips. */
  closed: 0.7,
  /**
   * The chords' heights, in turn round the ring: the flame's edge is tongues, not a rail, and the same lumps do
   * not come round on every second chord (the second sheet's fault 3). The highest is the whole of `tall`, so
   * that no chord is squeezed past the pick; the lowest is held by the test: its
   * flame's body still reaches the outer edge of the band that hits.
   */
  heights: [0.94, 0.85, 1, 0.89],
  /**
   * The share of the picture's length feathered at each end (assets-src/fx-trail/cut_front.py, FEATHER; held
   * to pieces/front.json by the test): a chord is laid so much longer that the halves of two ends meet on the joint.
   */
  feather: 16 / 255,
  /** Of the ring's strength, the share laid as paint and the share laid as light. */
  body: 0.8,
  glow: 0.55,
  /** The seam lies this share of the band that hits from the band's inner edge: the picture's soft foot under the seam reaches the edge. */
  seam: 0.12,
  /**
   * The picture is laid this many times as high as the trail's own band is for the band that hits: the one
   * side of flame fills the band and its tips lick past the outer edge, the way the ring travels.
   */
  tall: 1.7,
  /**
   * "thins and dies as it spreads" (cues.tsv l.40): the ring burns whole until `from` of its growth and on its
   * last step is `to` of its own height and `strength` of its own strength. `to` is held by
   * tests/world/effects/pyre.test.ts: on the last step the flame's BODY (the rows of the picture at least half
   * painted, MEASURED on the piece by assets-src/fx-trail/cut_front.py) still reaches the outer edge of the band
   * that hits, on the lower chords too. At 0.8, on the first stills of (d), tongue tips alone stood on the band's
   * outer quarter; at 0.9 the body MEASURED on the still ended 6 px inside the edge. The ring dies by its strength.
   */
  thin: { from: 0.7, to: 0.95, strength: 0.6 },
  /** The ring turns by this share of one chord's angle over its growth: the fire's lumps do not ride straight out. */
  turn: 0.5,
  /** The chords come in while the seam's radius is between these shares of the flame's own height over the seam; before, the embers. */
  birth: { from: 0.6, whole: 1 },
  /**
   * The Fireball's ring of embers (assets-src/fx-fireball, `embers`). `midOfPart`: where the middle of its
   * paint lies as a share of its part's own radius, MEASURED on the piece by assets-src/fx-pyre/embers_read.py
   * (embers-ring.json; held to it by the test). At the birth it is laid with the middle of its paint on the
   * middle of the band that hits.
   */
  embers: { midOfPart: 0.86 },
} as const;

/**
 * What is left of a ring's light: 1 while the rules list it. Once they let it go it falls evenly to nothing over
 * the time the scene lists it on, whichever length that is (src/contracts/world.ts, `keptUntil`: "a painter
 * reads a kept shape's life from the item and knows no length of the scene's"): a step down on the first kept
 * tick, a step from nothing on the last. A scene that names no `keptUntil`: the weapons' common (weapons.ts,
 * lightLeft). MEASURED on the first stills of the build: by lightLeft alone the ring stood at two thirds of its
 * light on the last tick the scene listed it, and popped.
 */
export function ringLeft(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 1;
  if (item.keptUntil === undefined) return lightLeft(item, sink);
  const now = sink.now ?? item.endAt;
  if (now > item.keptUntil) return 0;
  return clamp01(1 - (now - item.endAt) / (item.keptUntil - item.endAt + 1));
}

/**
 * WHICH OF THE SCENE'S TWO LISTINGS AN ITEM IS (kit/REQUESTS.md R192, my request of Dec 6, 2026, 4:04 AM MT;
 * src/contracts/world.ts, WorldItem.over, the contract builder's 88cec705 and the scene builder's 5606db2d of
 * Dec 11, 2026: "The FIRST listing lies under the bodies and the knight and says no word; the SECOND lies over
 * them ... and on it, and on it alone, `over` is true"). Read through a narrow type until the contract's rev
 * that holds the word stands under this tree; then `item.over` says the same. Never written here.
 */
export function isOver(item: WorldItem): boolean {
  return (item as { readonly over?: true | undefined }).over === true;
}

/**
 * The painter of the ring. `bandL`: the L one width of the trail's band stands for in its picture
 * (index.ts, trailBandL: the trail's own part.json). `embersPartL`: the radius the Fireball's part is cut for
 * (its part's setting, read by name by whoever names this painter).
 *
 * SceneModel now lists a live ring once under the danger marks, including
 * the kept fade. Paint both sides there. Only unphased two-pass callers
 * still use the `twice` (R192) split described below. On the item WITHOUT the
 * word (under the bodies and the knight): the FAR half, the chords that stand up the screen from the ring's
 * middle or across its row, and the embers of the birth. On the item WITH the word (over them): the NEAR half,
 * the chords that lie wholly at or down the screen from the middle. So the knight and a body stand IN the ring: the far flame behind
 * them, the near flame before their feet. MY PICKS (a gap of the plan inside this file; the lead's rule 24):
 *  - a chord goes whole to one item: no picture is cut, and the two items together lay each picture of the
 *    whole ring once (tests/world/effects/pyre.test.ts holds it);
 *  - the near half is the chords whose WHOLE seam lies at or down the screen from the ring's middle. A chord
 *    that straddles the middle's row, at the two sides of the ring, stays under the bodies as before. REVISED
 *    Dec 11, 2026 by the first pictures of the two halves in the game (assets-src/fx-pyre/proof,
 *    pyre-twice-measures.json): by the seam's middle alone such a chord went to the near half, reached up over
 *    the row by half its length (26 px at the most on the computer) and lay over the legs of a body standing
 *    BEHIND the row, while the chord beside it lay under the same body;
 *  - the embers of the birth, one picture about the knight, go under him: over him they stood as a blot on the
 *    knight for the first steps of every ring.
 * Not `twice` (the default): the ring whole on whatever item it is handed, the word unread: a shape the scene
 * lists once (the Maelstrom's fire ring, maelstrom.ts) is the ring as it was. THE SCENE'S LISTING DECIDES
 * WHICH: the line of the look `pyre_nova` alone is `twice` (weapons.ts), as the scene lists that ring alone
 * twice (src/scenes/level/kinds.ts at 5606db2d). The two revs land together: with the scene's alone the whole
 * ring stood twice, with this alone the near half stood nowhere.
 */
export function pyreRing(book: FrameBook, settings: SettingsOf, bandL: number, embersPartL: number, twice = false): WorldPainter {
  const FRONT = `${TRAIL_PART}/front`, EMBERS = `${FIREBALL_PART}/embers`;
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'ring') return;
    const split = twice && item.state !== 'live';
    const near = split && isOver(item);
    const outer = item.size, inner = item.size2 ?? 0, band = outer - inner;
    if (!(band > 0) || !(bandL > 0)) return;
    const f = book(FRONT);
    if (!f) return;
    const left = ringLeft(item, sink);
    if (!(left > 0)) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    const t = clamp01(item.t);
    const late = clamp01((t - PYRE.thin.from) / (1 - PYRE.thin.from));
    // the ring's strength on this step: whole, thinned as it spreads, and what is left of its light once the rules let it go
    const strength = (1 - late * (1 - PYRE.thin.strength)) * left * bright;
    // the picture as laid for the band that hits: its height, its own length at that height, and how far its flame reaches over the seam
    const scale = (band / bandL) * PYRE.tall * (1 - late * (1 - PYRE.thin.to));
    const high = f.hL * scale, own = f.wL * scale, reach = f.ay * high;
    const seam = inner + PYRE.seam * band;
    // the birth: while the ring is smaller than its flame is high the embers stand for it, the middle of their paint on the middle of the band
    const born = clamp01((seam / reach - PYRE.birth.from) / (PYRE.birth.whole - PYRE.birth.from));
    const e = embersPartL > 0 ? book(EMBERS) : null;
    const lightShare = flareShare(sink);
    if (e && born < 1 && !near) {
      const k = (outer + inner) / 2 / (PYRE.embers.midOfPart * embersPartL), a = (1 - born) * strength;
      sink.picture(EMBERS, item.x, item.y, e.wL * k, e.hL * k, 0, WHITE, paintUnder(a * PYRE.body, a * PYRE.glow, lightShare), e.ax, e.ay, false);
      // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
      if (lightShare > 0) sink.picture(EMBERS, item.x, item.y, e.wL * k, e.hL * k, 0, WHITE, a * PYRE.glow * lightShare, e.ax, e.ay, true);
    }
    if (!(born > 0)) return;
    // a chord's paint over its side: the ends lie over each other, and the wedge between two chords is closed out in the flame
    const whole = 1 / (1 - PYRE.feather);
    const over = PYRE.over * (1 + (PYRE.closed * reach) / seam) * whole;
    const least = own * PYRE.squeeze.from;
    const sideOf = (n: number): number => 2 * seam * Math.tan(Math.PI / n);
    // how much of the ring each count carries: the first all of it, the next as its chords come to be whole; a count goes out as the next comes in
    const up = PYRE.counts.map((n, c) => (c === 0 ? 1 : clamp01(((sideOf(n) * over) / own - PYRE.squeeze.from) / (PYRE.squeeze.whole - PYRE.squeeze.from))));
    for (let c = 0; c < PYRE.counts.length; c++) {
      const share = (up[c] ?? 0) - (up[c + 1] ?? 0);
      if (!(share > 0)) continue;
      const n = PYRE.counts[c]!;
      const side = sideOf(n), long = Math.max(side * over, least);
      const turn = (PYRE.turn * t * TURN) / n;
      const alpha = share * born * strength;
      for (let i = 0; i < n; i++) {
        const th = turn + (i * TURN) / n;
        const x = item.x + Math.cos(th) * seam, y = item.y + Math.sin(th) * seam;
        // R192: the near half on the item over the bodies, the others on the item under them (y grows down the screen: src/contracts/world.ts l.103).
        // A chord is of the near half where its WHOLE seam lies at or down the screen from the ring's middle: the seam runs along the ring, so it reaches
        // up the screen from its own middle by half its length times the cosine of its place.
        if (split && (Math.sin(th) * seam >= (long / 2) * Math.abs(Math.cos(th))) !== near) continue;
        const odd = i % 2 !== 0;
        const flip = odd ? -1 : 1, tall = high * PYRE.heights[i % PYRE.heights.length]!;
        // the picture's length along the ring, its upper side (the flame) away from the knight
        sink.picture(FRONT, x, y, flip * long, tall, th + Math.PI / 2, WHITE, paintUnder(alpha * PYRE.body, alpha * PYRE.glow, lightShare), f.ax, f.ay, false);
        // the light: the halves of two feathered ends meet on the joint and add up to one whole light along it
        // (not laid under `flashing` reduced or off: flare.ts; the paint above closes the ring by itself, its ends over each other)
        // (with `on` at its share, the paint above raised by what it gave up: flare.ts, FLARE)
        if (lightShare > 0) sink.picture(FRONT, x, y, flip * side * whole, tall, th + Math.PI / 2, WHITE, alpha * PYRE.glow * lightShare, f.ax, f.ay, true);
      }
    }
  };
}
