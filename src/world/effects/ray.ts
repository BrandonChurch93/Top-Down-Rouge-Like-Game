/**
 * THE SAINT'S RAY'S BEAM (game-plan/GAME-PLAN-catalogue.md l.27: "A thin gold-white beam that sweeps outward.",
 * the picture WE5-2; l.193, the Eye of Dawn; game-plan/BALANCE-weapons.md l.843 to l.886, Weapon 16: "A beam
 * that starts on the facing and sweeps a full circle clockwise round the rider, then rests. Eye of Dawn has two
 * beams opposite each other, each turning a full circle."; `w_ray_width_L`, "Area scales it and the length";
 * l.139, its timing; game-plan/SOUND.md l.324 to l.327, W050 to W053: "A narrow beam of light kindling", "the
 * beam goes out"). THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "THE LOOKS OF THE WEAPONS THAT HAVE NO LINE ...
 * one weapon at a time, base and evolved together: the Storm Falcons, the Saints Ray ... Each new look goes on
 * the list of looks that wait on my look".
 *
 * THE ITEMS the scene hands (src/contracts/world.ts, kind shape, a box; src/scenes/level/model.ts, shapeInto:
 * x, y the box's MIDDLE, x2, y2 the middle of its far short side, so the knight's end is twice the middle less
 * the far end; size its HALF width; angle its long way; stateSince, until the rules' ticks; endAt, keptUntil on
 * a shape the rules let go), of the rules' two shapes (src/sim/weapons/saints_ray.ts):
 *   - `beam<b>@<from>`: the box of the beam from the knight, live for the ticks of its full circle and relaid
 *     every tick where the beam stands at the end of that tick's turn; evolved, two of them, opposite;
 *   - `tell<b>@<from>`: the beam where it will appear, in the phase `tell`, through the wind-up.
 *
 * WHAT IS LAID. A TELL: NOTHING (weapons.ts, notTell: a shape on the floor before a blow lands is danger's
 * language, LEAD-RULINGS l.377). THE BEAM: the live tick's opening strip, crossing wedge and closing strip.
 * Only the last has the pale core and painted glint. All three move together with the knight.
 *
 * THE COLOURS are the weapon's own icon's, MEASURED by script (assets-src/fx-ray/measure.py, no take, no picture
 * cut): the middle colour of the brooch's gold paint and of its pale paint. A painted four-point light rides
 * the core like the crossing light in FX5-3. This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { eased } from './hatchets';
import type { FrameBook, SettingsOf } from './steel';

export const RAY_LOOK = 'saints_ray';
export const RAY_GLINT = 'fx-steel/glint';

/**
 * The beam's two colours, MEASURED on the icon (assets-src/fx-ray/colours.json; held to it by
 * tests/world/effects/ray.test.ts): `gold` the middle colour of its gold paint, `pale` of its pale paint.
 */
export const RAY_COLOURS = { gold: 0xe29d48, pale: 0xfdfcf1 } as const;

/**
 * THE PICKS of the look (none a number of the game: the beam's length, its width, its turn and its times are
 * the item's own, which the rules made of the data).
 */
export const RAY = {
  /**
   * The gold glow, layer by layer from the widest: `wide` a share of the box that hits (the first is the box's
   * own width: what glows is what hits), `alpha` the layer's strength. Laid over each other they are strongest
   * on the beam's own line. The widest alone, out at the box's edge, is no fainter than the plan's most of a
   * ground look (weapon_ground_alpha_max; tests/world/effects/ray.test.ts holds it by name): WHAT IS SEEN IS
   * WHAT HITS. At 0.2 the eye read the beam half as wide as its box (my fault 5 of rev 1, Dec 9, 2026).
   */
  glow: [{ wide: 1, alpha: 0.36 }, { wide: 0.62, alpha: 0.44 }, { wide: 0.38, alpha: 0.6 }],
  /** The pale core ("thin", catalogue l.27): a share of the box's width, laid last. */
  core: { wide: 0.18, alpha: 0.95 },
  /** The share of the beam's length, from the knight, over which every layer rises out of nothing: the knight is not painted over. */
  root: 0.18,
  /** The share of the beam's length, at its far end, over which every layer falls to nothing: no cut end in the air. */
  tip: 0.1,
  /**
   * Kindle the core, not the contact width: even tick one can hit at the edge.
   */
  kindle: { ofTurn: 0.04, from: 0.35 },
} as const;

const TURN = Math.PI * 2;
/**
 * The way the beam turns: clockwise as the player sees it, which on a ground whose y grows down is the way the
 * angle grows (src/sim/contract/ground.ts, CLOCKWISE; the rules lay each tick's box that much further on).
 */
const CLOCKWISE = 1;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The painter of the beam: one box of the rules, one beam. It reads the item and the sink and nothing else.
 * `settings`: the player's settings an effect answers to (the beam is light and nothing else: every part of it
 * is laid at the player's Effect brightness, BALANCE-weapons.md l.1209).
 */
export function saintsRay(book: FrameBook, settings: SettingsOf): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.x2 === undefined || item.y2 === undefined || item.endAt !== undefined || item.state === 'tell') return;
    const from = item.stateSince, until = item.until;
    if (from === undefined || until === undefined || until < from) return;
    const now = sink.now ?? from;
    // Full interpolation reaches until + 1 on the last live hit. A retained
    // box on the following tick is already excluded by endAt above.
    if (now < from || now > until + 1) return;
    const half = item.size ?? 0;
    // the knight's end of the box, and the box's whole length along its way
    const rx = 2 * item.x - item.x2, ry = 2 * item.y - item.y2;
    const length = Math.hypot(item.x2 - rx, item.y2 - ry);
    if (!(half > 0) || !(length > 0)) return;
    const way = item.angle ?? Math.atan2(item.y2 - ry, item.x2 - rx);
    const c = Math.cos(way), s = Math.sin(way);
    // The ticks of the full circle are the box's own life; the turn that is done counts the tick it appeared
    // on (the rules list the beam where it stands at the END of the tick's turn).
    const life = until - from + 1;
    const done = clamp01((now - from + 1) / life);
    const lit = RAY.kindle.from + (1 - RAY.kindle.from) * eased(RAY.kindle.ofTurn > 0 ? done / RAY.kindle.ofTurn : 1);
    const brightness = settings(sink).brightness;
    if (!(brightness > 0)) return;
    const strength = brightness * lit;

    // saints_ray.ts tests both strips and the wedge between them from
    // THIS root, even across shot-stopping solids. Never trail a prior
    // position or borrow the rider's new facing after the cast locked.
    const turn = CLOCKWISE * TURN / life;
    const before = way - turn;
    sink.add('box', rx + Math.cos(before)*length/2, ry + Math.sin(before)*length/2,
      length, 2*half, before, RAY_COLOURS.gold, .29*brightness);
    sink.add('sector', rx, ry, length, length, way - turn/2, RAY_COLOURS.pale, .14*brightness, turn/2, 0);

    // THE BEAM: the gold layers from the widest, then the pale core; each rises from the knight, runs whole, and falls to the tip.
    const rise = length * RAY.root, fall = length * RAY.tip, body = length - rise - fall;
    const lay = (wide: number, alpha: number, colour: number): void => {
      const w = 2 * half * wide, a = alpha * (wide === 1 ? brightness : strength);
      if (!(w > 0) || !(a > 0)) return;
      const on = (mid: number): [number, number] => [rx + c * mid, ry + s * mid];
      const [ax, ay] = on(rise / 2), [bx, by] = on(rise + body / 2), [tx, ty] = on(length - fall / 2);
      sink.add('fade', ax, ay, -rise, w, way, colour, a);
      sink.add('box', bx, by, body, w, way, colour, a);
      sink.add('fade', tx, ty, fall, w, way, colour, a);
    };
    for (const g of RAY.glow) lay(g.wide, g.alpha, RAY_COLOURS.gold);
    lay(RAY.core.wide, RAY.core.alpha, RAY_COLOURS.pale);
    // Cross the beam just before the tip fades. Keep both arms inside even a short strike;
    // the coded core remains readable while the common sheet is absent.
    const glint = book(RAY_GLINT);
    if (!glint) return;
    const width = 2 * half * lit;
    const spanL = Math.min(body, width * 1.6);
    const at = length - spanL / 2 - Math.min(fall, width * .08);
    sink.picture(RAY_GLINT, rx + c * at, ry + s * at, spanL, width, way,
      RAY_COLOURS.pale, Math.min(1, strength), 0.5, 0.5);
  };
}
