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
 * language, LEAD-RULINGS l.377). THE BEAM: inside the rules' box and nowhere else, a gold glow as wide as the
 * box that hits, in layers that narrow to a thin pale core; every layer rises out of nothing at the knight (he
 * is not painted over) and falls to nothing at the tip. BEHIND IT: a faint gold light on the ground the beam has
 * crossed, back against its turn, never wider than it has turned. IT KINDLES on its first ticks (thin and
 * faint, then whole) and GOES OUT, closing, over the time the scene lists it on after the rules let it go.
 *
 * THE COLOURS are the weapon's own icon's, MEASURED by script (assets-src/fx-ray/measure.py, no take, no picture
 * cut): the middle colour of the brooch's gold paint and of its pale paint. The beam is laid by code alone: no
 * frame of a pack, no added light. This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { SettingsOf } from './steel';

export const RAY_LOOK = 'saints_ray';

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
   * on the beam's own line.
   */
  glow: [{ wide: 1, alpha: 0.16 }, { wide: 0.66, alpha: 0.22 }, { wide: 0.4, alpha: 0.34 }],
  /** The pale core ("thin", catalogue l.27): a share of the box's width, laid last. */
  core: { wide: 0.2, alpha: 0.95 },
  /** The share of the beam's length, from the knight, over which every layer rises out of nothing: the knight is not painted over. */
  root: 0.12,
  /** The share of the beam's length, at its far end, over which every layer falls to nothing: no cut end in the air. */
  tip: 0.1,
  /**
   * The kindling (SOUND.md l.324): over `ofTurn` of its circle the beam grows from `from` of its width and of
   * its strength to the whole of both. Going out it closes down to the same share of its width.
   */
  kindle: { ofTurn: 0.04, from: 0.35 },
  /**
   * The light behind the beam: `steps` sectors from the beam back against its turn, the widest `ofTurn` of a
   * circle and never wider than the beam has turned, each at `alpha`: laid over each other they are strongest
   * at the beam and stay under the plan's cap of a ground look (BALANCE-weapons.md l.1211).
   */
  after: { steps: 3, ofTurn: 1 / 16, alpha: 0.07 },
} as const;

/** The painter of the beam. NOT BUILT YET: the tests of tests/world/effects/ray.test.ts are written first. */
export function saintsRay(_settings: SettingsOf): WorldPainter {
  return (_item: WorldItem, _sink: WorldSink): void => undefined;
}
