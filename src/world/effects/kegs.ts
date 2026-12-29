// THE BOMBARDIER'S KEGS (the Powder-Badger, land 1's boss): the keg in the air, the keg set on the ground, the
// blast, and the rolling keg of a Fuse Roll. The lead's rulings of Dec 5, 2026: 8:21 AM MT ("the lob and the blast
// are built on kept pieces once the scene hands the items ... the puffs replace the flat stain"), 9:10 AM ("lob and
// blast built at T49 ON THE NEW STANDING KEG ... the fuse by code ... the splinters turned and mirrored by the
// blast's own id so that two blasts side by side are never the same picture"), 9:29 AM ("(1) YES, the take holds,
// stand-1 on the ground and in the air ... (2) YES, the rolling keg a quarter larger than the standing one ... WITH
// ONE BOUND: its drawn breadth is never broader than the breadth the rules hurt with on its way ... (3) YES, end
// on the light at the lid's upper rim and no spark over the lid").
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.375 (Card Bo1, Keg Lob, Tell): "three Landing rings (FX6-6, FX6-7) of radius 1.4 L, each where the rider
//     is at the moment of its throw ... Each fill closes inward as the keg's shadow grows in the ring".
//   l.377 (Strike): "each keg lands at the end of its fill and bursts; the whole ring hurts at once, 0.15 s.
//     Heavy. Black smoke and splinters, no fire left behind."
//   l.379: "Also to be drawn: the keg in flight, tumbling, and the blast (with the effects)."
//   l.388 (Card Bo2, Fuse Roll, Strike): "the keg rolls along the lane at Run; it hurts what it touches (Hit)
//     and bursts at the end of the lane"; l.390: "Also to be drawn: the rolling keg."
//
// THE PICTURES: the part `fx-keg` (take 2 of fx-keg, cut2.py: the keg standing, lying side on and end on; take 1,
// cut.py: the ten splinters; cut3.py: its two puffs of smoke); the fuse's spark and the blast's flash are the
// steel part's. The rings and the lane are the rules' own marks, drawn by the scene: nothing of them here.
//
// No number of the game is typed here: the ring's radius, the tell's share, the strike's time and the lane's
// breadth are handed in by whoever names the painter (index.ts reads them by name from src/data). What stands in
// KEGS is the LOOK alone: each a PICK of a sheet, marked. What moves, moves by `sink.now` and by the item's own
// share: no clock of the machine, no chance (tests/no-clock.test.ts).
import type { WorldSink } from '../../contracts/world';
import { codeMotionOfRegular, edgeAndShadow } from '../bodies/plan';
import type { FrameBook, SettingsOf } from './steel';

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const KEG_PART = 'fx-keg';
const STEEL = 'fx-steel';
const STAND = `${KEG_PART}/stand-1`;
// Keep stand-1 cut dimensions, so sheet recovery doesn't shift the lit fuse.
const LOB_CUT = { wL: .39, hL: .438233, ay: 1 };
/** The two puffs of the blast's smoke: the young one and the old one (take 1; in the part's one scale by cut3.py). */
export const KEG_PUFFS = [`${KEG_PART}/puff-1`, `${KEG_PART}/puff-2`] as const;
const PUFF_YOUNG = KEG_PUFFS[0];
const PUFF_OLD = KEG_PUFFS[1];
/** The splinters of the part (splinter-1 to splinter-10). */
export const KEG_SPLINTERS = 10;
/** The frames of a lying view (side-1 to side-3, end-1 to end-3: game-plan's boss cards, "the rolling keg (its own 3-step roll layer)"). */
export const KEG_ROLL_FRAMES = 3;

/** The look of the kegs: every line a PICK of a sheet of assets-src/fx-keg/proof (sheets 1 to 4), none a line of the plan. */
export const KEGS = {
  /** PICK K1 (l.379 "the keg in flight, tumbling"): the top of the arc over the ground, as a share of the Landing ring's radius. */
  peakOfRing: 1.6,
  /** PICK K0 (no line of the plan says where the keg leaves him): the paw that throws stands this many of a boss's body radii over his ground point (the giants painter's key lob-tell-3, by eye: STATED). */
  pawRadii: 2,
  /** PICK K2: whole turns of the tumble over one flight (a WHOLE number: the standing keg has a lid and a foot, and it lands on its foot). */
  turns: 2,
  /** PICK K3: the keg drawn this much larger at the top of its arc (nearer the eye) than on the ground. */
  nearer: 0.25,
  /** PICK K4 (l.375 "the keg's shadow grows in the ring"): the shadow lies on the ring's MIDDLE from the throw on, from this share of its whole size to the whole of it. */
  shadowFrom: 0.3,
  /** PICK K5: the shadow's paint at the throw and at the landing, as shares of the plan's own shot shadow (`shot_shadow_alpha`). */
  shadowAlphaFrom: 0.5, shadowAlphaTo: 1.6,
  /** The shadow as this many discs over each other (a soft edge), as a shot's (shots.ts). */
  shadowDiscs: 7, shadowSoft: 0.3,
  /** A standing keg's shadow: a disc of this share of its width, so flat, at its foot (sheet 3). */
  standShadow: 0.62, standFlat: 0.45,
  /** The middle of the standing keg's lid, this share of the picture's height under its top (read off the piece by eye: STATED). */
  lidAt: 0.17,
  /** The fuse and its light are sized for a keg this many times the standing keg's height (sheet 4: as sheet 3 ruled them, 9:10 AM "YES as you laid it"). */
  light: 1.35,
  /** The fuse by code: a rope stub of this share of that size, this wide, leant so far (radians). */
  stub: 0.16, stubWide: 0.05, stubLean: 0.35,
  /** THE CODE'S LIGHT at the fuse's end: a small flame of two discs, the warm one this share of that size across and so tall, the pale one inside it, the steel part's spark over it; the giants painter's own flame is of these two colours (his key lob-tell-3). Not the danger colour. */
  flameWide: 0.07, flameTall: 0.11, flameWarm: 0xf08a1c, flamePale: 0xffe9a0, flameInner: 0.5, flameSpark: 0.6,
  /** PICK K6: the light's two sizes turn about by this many ticks (a sputter). */
  flameBeat: 3, flameLow: 0.8,
  /** Under `flashing` reduced a spark or a flash is paint of this much at most, never added light; under off none is laid. */
  flashReduced: 0.2,
  /** PICK K7 (l.377 "Black smoke and splinters, no fire left behind"): the blast lives this many times the strike's own time. */
  blastLives: 5,
  /** The flash, spent with the strike: this share of the ring's breadth across. */
  flashOfRing: 1.15, flashFrom: 0.6, flashUp: 0.1,
  /** The powder's glow under the spark (KEG_FLASH `warm`): its reach (a disc's radius) this share of the flash across and never past the ring's edge, so flat, its warm disc of this much paint, its pale middle this share of it across and of this much paint. */
  flashGlow: 0.62, flashFlat: 0.8, flashWarm: 0.5, flashInner: 0.5, flashPale: 0.55,
  /** The smoke: the young puff stands in the middle and gives way to the old one; young puffs about it swell, rise and thin. */
  smokeYoung: 0.35, around: 4, aroundFrom: 0.1, aroundTo: 0.55, aroundSize: 0.55, aroundFlat: 0.6, middleFrom: 0.55, middleTo: 1.0, youngLarger: 1.3, rise: 0.3, smokeAlpha: 0.92,
  /** The splinters: each thrown its own way from the middle at the keg's OWN scale, from and to these shares of the ring's radius, with a hop of this share of it, this many turns. */
  splinterFrom: 0.12, splinterTo: 1.0, splinterNear: 0.35, splinterFlat: 0.7, hop: 0.3, splinterTurns: 0.75,
  /** RULED (9:29 AM, 2): the rolling keg this many times the standing one, bounded by the lane's breadth (kegRollScale). */
  rollLarger: 1.25,
  /** PICK K8 (l.390 "the rolling keg"): its middle stands this share of its picture's height over its ground point; its shadow this share of its width and of its height. */
  rollLift: 0.3, rollShadowWide: 0.8, rollShadowTall: 0.36,
  /** PICK K9: a lying view shows its next frame after each of this share of one turn of a keg of its own girth (judged moving, on its mark). */
  rollStepOfTurn: 1 / 8,
  /** The lid seen end on: its middle this share of the picture's height under the picture's middle, its upper rim this share over it (by eye: STATED). RULED (9:29 AM, 3): the light stands at the lid's upper rim, and no spark is laid over the lid. */
  endLid: 0.08, endRim: 0.3,
  /** The fuse's smoke behind a rolling keg: this many young puffs, each of this share of the puff's own size, this far behind (in the keg's heights), this much paint. */
  trail: 2, trailSize: 0.2, trailStep: 0.9, trailAlpha: 0.45,
} as const;

/**
 * THE BLAST'S FLASH, by whose pieces (the lead, Dec 5, 2026, 9:10 AM MT: "say at the build whether a powder flash can
 * be had from pieces you hold (no take) or stays the steel spark as a named row"). `warm`: the steel spark at the
 * flash's breadth over the code's own glow in the two colours of the fuse's light (MY PICK of the built sheet: a
 * powder's warm burst, had with no take). `steel`: the steel spark alone (the sheets' draft: a white, cold middle,
 * a blade's spark made large). `fire`: the Fireball's blast (the knight's own weapon's picture: one thing read as
 * another). The game stands on `warm`; the dev page names another for a sheet's still.
 *
 * `reduced`, HOW THE FLASH IS LAID UNDER `flashing` REDUCED (the lead's ruling of Dec 5, 2026, 12:27 PM MT on sheet 5:
 * "REDUCED stays paint of a fifth as you pick, BUT the smear goes: lay the reduced flash UNDER the smoke and the
 * splinters, or in the bursts own warm rim colour and not its pale core, so that nothing grey lies over the smoke; if
 * by your eye it still reads as dirt, then under reduced no flash at all ... Your call between the two on the sheet").
 * `under` (the game's; PICK K11 on sheet 6): BOTH of his cures at once: the flash is laid FIRST, under the smoke and
 * the splinters, and in the warm colour alone (no pale core; the spark's picture tinted the warm colour), plain paint
 * of KEGS.flashReduced at most. `over`: as it stood at 9af3c3ea (the smear), and `none`: no flash at all under
 * reduced; the dev page names those two for a sheet's still alone.
 */
export const KEG_FLASH: { by: 'warm' | 'steel' | 'fire'; reduced: 'under' | 'over' | 'none' } = { by: 'warm', reduced: 'under' };

/** A keg in the air. Places in L. */
export interface KegLob {
  readonly id: number;
  /** The ground point it left and how high over it. */
  readonly from: { readonly x: number; readonly y: number; readonly up: number };
  /** The middle of its Landing ring. */
  readonly to: { readonly x: number; readonly y: number };
  /** The ring's radius, in L. */
  readonly ringL: number;
  /** The share of the tell that is spent: 0 the throw, 1 the landing. */
  readonly share: number;
}

/** A keg set on the ground, its fuse lit (Card Bo3, the Powder Ring): where it stands. */
export interface KegSet { readonly id: number; readonly at: { readonly x: number; readonly y: number } }

/** A blast: its middle, the ring's radius, the ticks since it burst, the strike's ticks. */
export interface KegBurst {
  readonly id: number; readonly at: { readonly x: number; readonly y: number }; readonly ringL: number; readonly ago: number; readonly strikeTicks: number;
  /** The player's `vfx_brightness_pct` as a share from 0 to 1 (PICK K10 at kegBlast); absent: the whole. */
  readonly bright?: number;
}

/** The rolling keg: the front edge point of the rules' leading band, the lane's heading, how far it has rolled and the breadth the rules hurt with on its way (all in L). */
export interface KegRolling { readonly id: number; readonly front: { readonly x: number; readonly y: number }; readonly way: number; readonly rolled: number; readonly laneWideL: number }

/** The keg's middle as drawn in the air, its turn and its size. */
export function kegLobAt(k: KegLob): { x: number; y: number; height: number; rot: number; scale: number } {
  const t = clamp01(k.share);
  const arc = 4 * t * (1 - t);
  const height = k.from.up * (1 - t) + KEGS.peakOfRing * k.ringL * arc;
  const side = k.to.x >= k.from.x ? 1 : -1;
  return { x: mix(k.from.x, k.to.x, t), y: mix(k.from.y, k.to.y, t) - height, height, rot: side * KEGS.turns * TURN * t, scale: 1 + KEGS.nearer * arc };
}

export function softDisc(sink: WorldSink, x: number, y: number, w: number, h: number, colour: number, alpha: number): void {
  const each = 1 - Math.pow(1 - clamp01(alpha), 1 / KEGS.shadowDiscs);
  for (let i = 0; i < KEGS.shadowDiscs; i++) {
    const g = 1 + KEGS.shadowSoft * (0.5 - i / (KEGS.shadowDiscs - 1));
    sink.add('disc', x, y, w * g, h * g, 0, colour, each);
  }
}

/** The code's light at a fuse's end: its two sizes turn about by the tick; under `flashing` off the flame stands still and no spark is laid; `spark` false: the flame alone (the lid seen end on). */
function lit(sink: WorldSink, book: FrameBook, x: number, y: number, sized: number, spark: boolean): void {
  const beat = sink.flashing === 'off' ? 1 : Math.floor((sink.now ?? 0) / KEGS.flameBeat) % 2;
  const g = beat ? 1 : KEGS.flameLow;
  const w = sized * KEGS.flameWide * g, h = sized * KEGS.flameTall * g;
  sink.add('disc', x, y - h * 0.5, w, h, 0, KEGS.flameWarm, 1);
  sink.add('disc', x, y - h * 0.35, w * KEGS.flameInner, h * KEGS.flameInner, 0, KEGS.flamePale, 1);
  const sp = book(`${STEEL}/spark-3`);
  if (!spark || !sp || sink.flashing === 'off') return;
  const sc = (sized * KEGS.flameSpark * g) / sp.wL;
  sink.picture(`${STEEL}/spark-3`, x, y - h * 0.5, sp.wL * sc, sp.hL * sc, beat ? 0.6 : 0, WHITE, sink.flashing === 'reduced' ? KEGS.flashReduced : 1, 0.5, 0.5, sink.flashing !== 'reduced');
}

/**
 * The standing keg about its middle (it turns about it in the air): its foot, the frame's own anchor, `lift` over
 * the ground point; its fuse by code out of the lid's middle (it turns with the keg), its light at the fuse's end.
 * `alone` (a sheet's measuring still): the keg's own picture and nothing else of it.
 */
function standing(sink: WorldSink, book: FrameBook, gx: number, gy: number, lift: number, rot: number, scale: number, alone: boolean): boolean {
  const f = book(STAND) ?? LOB_CUT;
  const w = f.wL * scale, h = f.hL * scale;
  const mx = gx, my = gy - lift - (f.ay - 0.5) * h;
  const c = Math.cos(rot), s = Math.sin(rot);
  const at = (x: number, y: number): { x: number; y: number } => ({ x: mx + x * c - y * s, y: my + x * s + y * c });
  if (f === LOB_CUT) {
    const ink = edgeAndShadow().darkRgb;
    sink.add('box', mx, my, w, h, rot, ink, 1);
    sink.add('box', mx, my, w * .82, h * .86, rot, 0xb55f28, 1);
    const stave = at(-.16 * w, 0);
    sink.add('box', stave.x, stave.y, w * .18, h * .84, rot, 0xf0ae55, 1);
    for (const side of [-1, 1]) {
      const hoop = at(0, side * .28 * h);
      sink.add('box', hoop.x, hoop.y, w, h * .2, rot, ink, 1);
      sink.add('box', hoop.x, hoop.y, w * .86, h * .09, rot, 0xbac1c4, 1);
    }
  } else sink.picture(STAND, mx, my, w, h, rot, WHITE, 1, 0.5, 0.5);
  if (alone) return true;
  const sized = h * KEGS.light, len = sized * KEGS.stub;
  const ux = Math.sin(KEGS.stubLean), uy = -Math.cos(KEGS.stubLean), ly = (KEGS.lidAt - 0.5) * h;
  const mid = at((ux * len) / 2, ly + (uy * len) / 2), end = at(ux * len, ly + uy * len);
  sink.add('box', mid.x, mid.y, len, sized * KEGS.stubWide, Math.atan2(uy, ux) + rot, edgeAndShadow().darkRgb, 1);
  lit(sink, book, end.x, end.y, sized, true);
  return true;
}

/**
 * The parts of the keg in the air a call lays: both (a sheet, a test), the keg alone with its fuse and its light,
 * or its shadow alone. The scene lists the two apart (the lead's ruling of Dec 7, 2026, 4:20 PM MT: "the keg's
 * shadow an item of its own, laid under the bodies with the ring, and the keg in the air over them"): the keg's
 * item lies over every body, and a shadow laid in its call darkened a body that stood on the ring's middle.
 * Written by the scene's builder with the effects' painter's yes of 4:24 PM MT.
 */
export type KegLobPart = 'both' | 'keg' | 'shadow';

/**
 * THE KEG IN THE AIR: its shadow growing on the ring's middle, the keg tumbling on its arc, its fuse lit. `shadowAlpha`: the plan's `shot_shadow_alpha`.
 * `part`: which of it is laid (KegLobPart); both where none is named. `alone` lays no shadow, whatever the part.
 */
export function kegLob(sink: WorldSink, book: FrameBook, k: KegLob, shadowAlpha: number, alone = false, part: KegLobPart = 'both'): boolean {
  const f = book(STAND) ?? (part === 'keg' && !alone && book('body-la1-powder-badger/lob-strike-1') ? LOB_CUT : null);
  // The other lands carry their own payloads, not the Keep's painted keg.
  // Their independently listed landing shadows still grow on the locked spot.
  if (!f && part !== 'shadow') return false;
  const t = clamp01(k.share);
  const grow = mix(KEGS.shadowFrom, 1, t);
  if (!alone && part !== 'keg') {
    const width = (f?.wL ?? k.ringL * .44) * KEGS.standShadow * grow;
    softDisc(sink, k.to.x, k.to.y, width, width * KEGS.standFlat, edgeAndShadow().shadowRgb,
      shadowAlpha * mix(KEGS.shadowAlphaFrom, KEGS.shadowAlphaTo, t));
  }
  if (!f || part === 'shadow') return true;
  const at = kegLobAt(k);
  // `standing` lifts the keg's FOOT over the ground point; the arc is the keg's middle's: its foot half its height lower
  return standing(sink, book, at.x, at.y + (f.ay - 0.5) * f.hL * at.scale, 0, at.rot, at.scale, alone);
}

/** THE KEG SET ON THE GROUND: it stands in the middle of its ring, its fuse lit. */
export function kegSet(sink: WorldSink, book: FrameBook, k: KegSet, shadowAlpha: number, alone = false): boolean {
  const f = book(STAND);
  if (!f) return false;
  if (!alone) softDisc(sink, k.at.x, k.at.y, f.wL * KEGS.standShadow, f.wL * KEGS.standShadow * KEGS.standFlat, edgeAndShadow().shadowRgb, shadowAlpha * KEGS.shadowAlphaTo);
  return standing(sink, book, k.at.x, k.at.y, 0, 0, 1, alone);
}

/**
 * What a blast's own id makes of its picture (the lead, 9:10 AM: "the splinters turned and mirrored by the blast's
 * own id so that two blasts side by side are never the same picture"): the whole fan turned by the golden share of a
 * turn times the id (two ids are never turned alike within 987 of each other, and neighbours stand far apart),
 * mirrored on every second id, and begun at another splinter.
 */
export function blastSeed(id: number): { turn: number; mirror: 1 | -1; first: number } {
  const n = Math.abs(Math.trunc(id)) % 987;
  const share = (n * 0.6180339887498949) % 1;
  return { turn: TURN * share, mirror: n % 2 ? -1 : 1, first: n % KEG_SPLINTERS };
}

/** Where each splinter of a blast is thrown: its way from the middle (radians), how far of the reach it flies (a share), which way it spins and which picture it is. The same for a blast's whole life. */
export function blastSplinters(id: number): { piece: number; way: number; far: number; spin: 1 | -1 }[] {
  const seed = blastSeed(id);
  const out: { piece: number; way: number; far: number; spin: 1 | -1 }[] = [];
  for (let i = 0; i < KEG_SPLINTERS; i++) {
    const a = (TURN * (i * 3)) / KEG_SPLINTERS + 0.4;
    const far = 1 - (KEGS.splinterNear * ((i * 7) % KEG_SPLINTERS)) / KEG_SPLINTERS;
    out.push({ piece: ((i + seed.first) % KEG_SPLINTERS) + 1, way: seed.mirror * a + seed.turn, far, spin: ((i % 2 ? -1 : 1) * seed.mirror) as 1 | -1 });
  }
  return out;
}

/** The ticks a blast is drawn for, of the strike's own ticks. */
export function kegBlastLife(strikeTicks: number): number {
  return Math.max(1, strikeTicks * KEGS.blastLives);
}

/**
 * THE BLAST: a flash spent with the strike, splinters thrown out, black smoke that rises and thins; no fire left behind.
 *
 * THE PLAYER'S TWO SETTINGS (the lead, Dec 5, 2026, 12:11 PM MT: "does the kegs flash obey the Flashing setting (reduced
 * and off) and Effect brightness as the hit flashes do? If it does not, that is owed in the same sha"):
 *   `flashing` (game-plan/GAME-PLAN-settings.md l.36): off lays no flash at all; reduced lays it as plain paint of
 *     KEGS.flashReduced at most, never added light, UNDER the smoke and the splinters and in the warm colour alone
 *     (KEG_FLASH.reduced; the lead, 12:27 PM). The smoke and the splinters stand under every word of it.
 *   `vfx_brightness_pct` (l.34: "Dims player weapon, explosion and mutation layers without dimming enemy danger marks,
 *     enemy shots in flight ... pickups or the knight"; BALANCE-weapons.md l.1209: no floor). PICK K10: the blast is an
 *     explosion's layer, so EVERY piece of it, the flash, its glow, the smoke and the splinters, is multiplied by the
 *     share, as a death's pieces are (steel.ts) and the Rot's burst (mutations.ts); the keg in the air, set and rolling
 *     is an enemy's shot in flight and is never dimmed, and the ring and the lane are the rules' danger marks, the
 *     scene's. To undo for the smoke and the splinters alone: lay them with `bright` 1 here.
 * THE FLASH'S STRENGTH: whole on the strike's first tick alone; it falls by one share of the strike a tick and is gone
 * with the strike (tests/world/effects/kegs.test.ts holds it).
 */
export function kegBlast(sink: WorldSink, book: FrameBook, b: KegBurst): boolean {
  const life = kegBlastLife(b.strikeTicks);
  if (b.ago < 0 || b.ago >= life) return false;
  const t = b.ago / life, left = 1 - t;
  const R = b.ringL;
  const out = 1 - (1 - t) * (1 - t);
  const seed = blastSeed(b.id);
  const bright = b.bright === undefined ? 1 : clamp01(b.bright);
  const young = book(PUFF_YOUNG), old = book(PUFF_OLD);
  // a pack that holds nothing of the kegs: nothing is laid and the answer is false
  if (!young && !old && !book(`${KEG_PART}/splinter-1`)) return false;
  // THE FLASH, spent with the strike: over the smoke and the splinters; under `flashing` reduced UNDER them and warm alone (KEG_FLASH.reduced)
  const reduced = sink.flashing === 'reduced';
  const under = reduced && KEG_FLASH.reduced !== 'over';
  const flash = (): void => {
    if (b.ago >= b.strikeTicks || sink.flashing === 'off' || (reduced && KEG_FLASH.reduced === 'none')) return;
    const spent = b.ago / b.strikeTicks;
    const across = 2 * R * KEGS.flashOfRing * mix(KEGS.flashFrom, 1, spent);
    const alpha = (reduced ? Math.min(KEGS.flashReduced, 1 - spent) : 1 - spent) * bright;
    const fx = b.at.x, fy = b.at.y - R * KEGS.flashUp;
    const spark = book(`${STEEL}/spark-1`);
    // under reduced and laid under: the spark's picture in the warm colour, so that no pale paint stands about the smoke
    const tint = under ? KEGS.flameWarm : WHITE;
    if (KEG_FLASH.by === 'warm') {
      // the code's own flash, in the two colours of the fuse's light: paint, never added light
      // the glow's reach (a disc's radius), never past the ring's edge: its outermost, faintest disc stops on it
      const glow = Math.min(across * KEGS.flashGlow, R / (1 + KEGS.shadowSoft / 2));
      softDisc(sink, fx, fy, glow, glow * KEGS.flashFlat, KEGS.flameWarm, alpha * KEGS.flashWarm);
      if (!under) softDisc(sink, fx, fy, glow * KEGS.flashInner, glow * KEGS.flashInner * KEGS.flashFlat, KEGS.flamePale, alpha * KEGS.flashPale);
      if (spark) {
        const fs = across / spark.wL;
        sink.picture(`${STEEL}/spark-1`, fx, fy, spark.wL * fs, spark.hL * fs, seed.turn, tint, alpha, 0.5, 0.5, !reduced);
      }
    } else if (KEG_FLASH.by === 'fire') {
      const fire = book('fx-fireball/blast');
      if (fire) { const fs = across / fire.wL; sink.picture('fx-fireball/blast', fx, fy, seed.mirror * fire.wL * fs, fire.hL * fs, 0, tint, alpha, 0.5, 0.5, !reduced); }
    } else if (spark) {
      const fs = across / spark.wL;
      sink.picture(`${STEEL}/spark-1`, fx, fy, spark.wL * fs, spark.hL * fs, seed.turn, tint, alpha, 0.5, 0.5, !reduced);
    }
  };
  if (under) flash();
  const thin = clamp01(left * 1.5) * KEGS.smokeAlpha * bright;
  const up = R * KEGS.rise * out;
  // the puffs about the middle, behind the middle's own
  if (young) for (let i = 0; i < KEGS.around; i++) {
    const a = seed.mirror * ((TURN * (i + 0.5)) / KEGS.around) + seed.turn;
    const d = R * mix(KEGS.aroundFrom, KEGS.aroundTo, out);
    const s = KEGS.aroundSize * mix(0.6, 1, out);
    sink.picture(PUFF_YOUNG, b.at.x + Math.cos(a) * d, b.at.y + Math.sin(a) * d * KEGS.aroundFlat - up * 0.8, (i % 2 ? -1 : 1) * seed.mirror * young.wL * s, young.hL * s, 0, WHITE, thin * 0.85, 0.5, 0.5);
  }
  // the middle: the young puff gives way to the old one
  const s = mix(KEGS.middleFrom, KEGS.middleTo, out);
  const turnOver = clamp01((t - KEGS.smokeYoung * 0.5) / KEGS.smokeYoung);
  if (young && turnOver < 1) sink.picture(PUFF_YOUNG, b.at.x, b.at.y - up, seed.mirror * young.wL * s * KEGS.youngLarger, young.hL * s * KEGS.youngLarger, 0, WHITE, thin * (1 - turnOver), 0.5, 0.5);
  if (old && turnOver > 0) sink.picture(PUFF_OLD, b.at.x, b.at.y - up, seed.mirror * old.wL * s, old.hL * s, 0, WHITE, thin * turnOver, 0.5, 0.5);
  // the splinters: each its own way, at the keg's own scale
  const hop = R * KEGS.hop * Math.sin(Math.PI * Math.min(1, out * 1.15));
  for (const sp of blastSplinters(b.id)) {
    const name = `${KEG_PART}/splinter-${sp.piece}`;
    const p = book(name);
    if (!p) continue;
    const d = R * mix(KEGS.splinterFrom, KEGS.splinterTo * sp.far, out);
    sink.picture(name, b.at.x + Math.cos(sp.way) * d, b.at.y + Math.sin(sp.way) * d * KEGS.splinterFlat - hop, seed.mirror * p.wL, p.hL, sp.spin * TURN * KEGS.splinterTurns * out + sp.way, WHITE, clamp01(left * 2.2) * bright, 0.5, 0.5);
  }
  if (!under) flash();
  return true;
}

/**
 * Which view rolls along a way, how far the picture is turned and which of its frames stands: END ON for a way nearer
 * the screen's left and right (the lid turns like a wheel: on for right, back for left), SIDE ON for a way nearer up
 * and down (the staves come down toward the viewer for down, go up for up); between, the picture turned by what is
 * left of the way (never more than an eighth of a turn). `fuse`: 0 the lid faces the viewer; -1, 1: the end of the
 * keg the fuse stands out of, along the picture's breadth.
 */
export function kegRollView(way: number, step: number): { view: 'end' | 'side'; frame: number; rot: number; fuse: -1 | 0 | 1 } {
  const c = Math.cos(way), s = Math.sin(way);
  const end = Math.abs(c) >= Math.abs(s);
  const on = end ? c > 0 : s > 0;
  const base = end ? (c > 0 ? 0 : Math.PI) : s > 0 ? Math.PI / 2 : -Math.PI / 2;
  let rot = way - base;
  rot = Math.atan2(Math.sin(rot), Math.cos(rot));
  const n = ((step % KEG_ROLL_FRAMES) + KEG_ROLL_FRAMES) % KEG_ROLL_FRAMES;
  return { view: end ? 'end' : 'side', frame: on ? n : (KEG_ROLL_FRAMES - n) % KEG_ROLL_FRAMES, rot, fuse: end ? 0 : s > 0 ? -1 : 1 };
}

/**
 * How large the rolling keg is drawn, of its pictures' own size: a quarter larger than the standing keg, and never
 * broader across its way than the breadth the rules hurt with (the lead's bound of 9:29 AM: "if a quarter breaks
 * the bound, the bound wins"). `broadestL`: the broadest of its pictures, in L, at their own size.
 */
export function kegRollScale(broadestL: number, laneWideL: number): number {
  if (!(broadestL > 0) || !(laneWideL > 0)) return KEGS.rollLarger;
  return Math.min(KEGS.rollLarger, laneWideL / broadestL);
}

/** The broadest a lying view can stand across its way, at the pictures' own size: the larger side of either view (a view turned an eighth of a turn is no broader than its own diagonal's shadow on the lane's breadth; the larger side stands for it: STATED until a still measures it). */
export function kegRollBroadest(book: FrameBook): number {
  let broadest = 0;
  for (const view of ['side', 'end'] as const) {
    const f = book(`${KEG_PART}/${view}-1`);
    if (f) broadest = Math.max(broadest, f.wL, f.hL);
  }
  return broadest;
}

/** The rolling keg as drawn: its picture, its ground point (set back from the front edge by half its drawn length along the way), its middle, its size, its turn. */
export function kegRollAt(book: FrameBook, k: KegRolling): { name: string; view: 'end' | 'side'; fuse: -1 | 0 | 1; ground: { x: number; y: number }; x: number; y: number; wL: number; hL: number; rot: number; scale: number } | null {
  const side = book(`${KEG_PART}/side-1`);
  if (!side) return null;
  const scale = kegRollScale(kegRollBroadest(book), k.laneWideL);
  // one turn of a keg of its own girth (the side view's height is its girth)
  const turnL = Math.PI * side.hL * scale;
  const step = Math.floor(k.rolled / Math.max(1e-6, turnL * KEGS.rollStepOfTurn));
  const r = kegRollView(k.way, step);
  const name = `${KEG_PART}/${r.view}-${r.frame + 1}`;
  const f = book(name);
  if (!f) return null;
  const w = f.wL * scale, h = f.hL * scale;
  // along its way the side view is as long as it is tall (its girth), the end view as it is wide
  const back = (r.view === 'side' ? h : w) / 2;
  const ground = { x: k.front.x - Math.cos(k.way) * back, y: k.front.y - Math.sin(k.way) * back };
  return { name, view: r.view, fuse: r.fuse, ground, x: ground.x, y: ground.y - h * KEGS.rollLift, wL: w, hL: h, rot: r.rot, scale };
}

/** THE ROLLING KEG: its shadow, the fuse's smoke behind it, the keg in the view its way asks for, its fuse and light by code. */
export function kegRoll(sink: WorldSink, book: FrameBook, k: KegRolling, shadowAlpha: number, alone = false): boolean {
  const d = kegRollAt(book, k);
  if (!d) return false;
  const dark = edgeAndShadow();
  if (!alone) softDisc(sink, d.ground.x, d.ground.y, d.wL * KEGS.rollShadowWide, d.hL * KEGS.rollShadowTall, dark.shadowRgb, shadowAlpha * KEGS.shadowAlphaTo);
  const puff = book(PUFF_YOUNG);
  const dx = Math.cos(k.way), dy = Math.sin(k.way);
  if (puff && !alone) for (let i = KEGS.trail; i >= 1; i--) {
    const s = KEGS.trailSize * (0.7 + 0.3 * i);
    sink.picture(PUFF_YOUNG, d.ground.x - dx * d.hL * KEGS.trailStep * i, d.ground.y - dy * d.hL * KEGS.trailStep * i - d.hL * KEGS.rollLift * (1 + 0.5 * i), puff.wL * s, puff.hL * s, 0, WHITE, KEGS.trailAlpha / i, 0.5, 0.5);
  }
  sink.picture(d.name, d.x, d.y, d.wL, d.hL, d.rot, WHITE, 1, 0.5, 0.5);
  if (alone) return true;
  const c = Math.cos(d.rot), s = Math.sin(d.rot);
  const at = (x: number, y: number): { x: number; y: number } => ({ x: d.x + x * c - y * s, y: d.y + x * s + y * c });
  const stand = book(STAND);
  const sized = (stand ? stand.hL : d.hL / d.scale) * KEGS.light;
  // end on: the light at the lid's upper rim and no spark over the lid; side on: the stub out of the keg's end, its light at its end
  if (d.fuse === 0) { const e = at(0, (KEGS.endLid - KEGS.endRim) * d.hL); lit(sink, book, e.x, e.y, sized, false); return true; }
  const len = sized * KEGS.stub;
  const mid = at(d.fuse * (d.wL / 2 + len / 2), 0), end = at(d.fuse * (d.wL / 2 + len), 0);
  sink.add('box', mid.x, mid.y, len, sized * KEGS.stubWide, d.rot, dark.darkRgb, 1);
  lit(sink, book, end.x, end.y, sized, true);
  return true;
}

/** The scene's kind and its four looks of a keg (the scene builder's words of Dec 5, 2026, 10:12 AM MT, on the lead's ruling of 8:36 AM: "the kind is `burst` or `spark`, NEVER `shot` or `hazard`"). */
export const KEG_KIND = 'burst';
export const KEG_LOOKS = ['keg_lob', 'keg_set', 'keg_blast', 'keg_roll'] as const;
export type KegLook = (typeof KEG_LOOKS)[number];

/** What the painters need of the game's numbers, read by name from src/data by whoever names them (index.ts, kegFacts). */
export interface KegFacts {
  /** `shot_shadow_alpha`. */
  readonly shadowAlpha: number;
  /** How high over his ground point the keg leaves his paws, in L. */
  readonly pawUpL: number;
  /** The ticks of the Keg Lob's strike (Card Bo1): a blast's life is counted from them (kegBlastLife). */
  readonly strikeTicks: number;
  /** The breadth of the Fuse Roll's lane (Card Bo2), in L: the breadth the rules hurt with on its way. */
  readonly laneWideL: number;
}

/** The form of the scene's second item of a keg in the air, its shadow on the ring's middle (the scene's kegs.ts, KEG_SHADOW_FORM: the same word). */
export const KEG_SHADOW_FORM = 'shadow';

/** What the scene hands of a keg (src/contracts/world.ts, WorldItem; `flown` from the scene's T48 on). */
interface KegItem { readonly id: number; readonly x: number; readonly y: number; readonly x2: number; readonly y2: number; readonly size: number; readonly angle: number; readonly t: number; readonly flown?: number; readonly form?: string; readonly value?: number }

function release(item: KegItem, book: FrameBook, pawUpL: number): KegLob['from'] {
  const side = item.value;
  const hand = side && book('body-la1-powder-badger/lob-strike-1');
  if (!hand || !side) return { x: item.x2, y: item.y2, up: pawUpL };
  // Centre of the open palm on the follow-through, turned about the feet
  // by the same full forward lean as badgerBody on the release tick.
  const x = (.89 - hand.ax) * hand.wL, y = (.68 - hand.ay) * hand.hL;
  const lean = codeMotionOfRegular().tiltRad;
  const c = Math.cos(lean), s = Math.sin(lean);
  return { x: item.x2 + side * (x * c - y * s), y: item.y2, up: -(x * s + y * c) };
}

/**
 * THE PAINTER OF A LOOK, on the scene's item: `keg_lob`: x, y the ring's middle, x2, y2 where his body stood at the
 * lock, size the ring's radius, t the share of the tell that is spent; on the form KEG_SHADOW_FORM (the scene's
 * second item of the keg, under the bodies) its shadow alone, on any other form the keg, its fuse and its light and
 * no shadow. `keg_set`: x, y where it stands. `keg_blast`:
 * x, y the ring's middle, size its radius, t the share of the blast's life that is spent (the life: kegBlastLife of
 * the strike's ticks). `keg_roll`: x, y the front point of the rules' leading band, angle the lane's heading, `flown`
 * the L it has rolled. It reads the item and changes nothing. `alone` (a sheet's measuring still): each keg's own
 * picture and nothing else of it, and no blast.
 */
export function kegPainter(look: KegLook, book: FrameBook, facts: () => KegFacts, alone = false, settings?: SettingsOf): (item: KegItem, sink: WorldSink) => void {
  return (item, sink): void => {
    const f = facts();
    if (look === 'keg_lob') kegLob(sink, book, { id: item.id, from: release(item, book, f.pawUpL), to: { x: item.x, y: item.y }, ringL: item.size, share: item.t }, f.shadowAlpha, alone, item.form === KEG_SHADOW_FORM ? 'shadow' : 'keg');
    else if (look === 'keg_set') kegSet(sink, book, { id: item.id, at: { x: item.x, y: item.y } }, f.shadowAlpha, alone);
    else if (look === 'keg_blast') { if (!alone) kegBlast(sink, book, { id: item.id, at: { x: item.x, y: item.y }, ringL: item.size, ago: clamp01(item.t) * kegBlastLife(f.strikeTicks), strikeTicks: f.strikeTicks, ...(settings ? { bright: settings(sink).brightness } : {}) }); }
    else kegRoll(sink, book, { id: item.id, front: { x: item.x, y: item.y }, way: item.angle, rolled: item.flown ?? 0, laneWideL: f.laneWideL }, f.shadowAlpha, alone);
  };
}
