// The dev page of the painted bodies (index.html): the scene of the build (createLevelScene of
// src/scenes/level/index.ts) on the one render path of the build (src/core/renderer.ts), shown a run of the
// real rules (createSim of src/sim/index.ts with the modules of the registry) which this page rides by inputs
// alone. Nothing here is the scene's: the scene asks `lookFor`, the painter lays frames, the scene's own sink
// draws them. The page reads no clock. On `window.bodiesDev`:
//   startRun, rideTo, show, png   the run and its picture;
//   rideToAct     on to a painted body that plays its attack card whole, as the rules say it (Enemy.act);
//   rideToFrozen  on to a painted body that the rules themselves hold frozen (Enemy.stunUntil), for the ice block;
//   ride(mode)    how the page's rider rides: 'round', 'meet' (towards an elite, so that it plays its card) or
//                 'cross' (as 'meet', and across the lane of the part named, so that its second cut is in range);
//   load()        the game's own way in: `installBodies()` names the painters and the sheets' `enter` loads the
//                 packs that the sheets' packer made of assets-src/ (here from out/work/bodies/pack/);
//   floorOn()     the game's own painted floor too (`paintFloors` of src/world/floors, read and not written here):
//                 the page leaves the ground to the scene's stand-in until this is called, so that a body's
//                 strips stand on the page's flat ground; the proofs on the level's floor call it;
//   paint(mode)   the painted bodies' lines in the register: 'off', 'on' (what the rules say today: a body
//                 moves, and flashes when hit), 'hook' (the page itself says when each body plays its
//                 card's attack, on the card's times, until R7 of kit/REQUESTS.md brings the state from the rules)
//                 or 'bare' (as 'on' with no outline pair: the frames `edge-` answer nothing; for LR323's proof);
//   flashes()     what the painters laid of the flash in the last picture under paint(mode, { flash }): made at the
//                 draw (the sink's `shapeOf`), by their stored frames, or dropped by the page (flash-still.mjs);
//   laid()        what the painters were handed in the last picture: how many look each way and whether that is
//                 the way each body moves in the rules, and whether the living were laid in the order of the ground;
//   strip(...)    one body alone on a flat ground, drawn by the same painter through a sink of the page's own:
//                 one figure a moment asked;
//   bodies        each painted body: its id, its part, its attack's card and times, its clips' lengths.
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import type { GraphicsContext } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { settingNumber } from '../../../data/index';
import { measuresTop } from '../../../scenes/level/measure';
import { makeStaticShapes } from '../../../scenes/level/shapes';
import { STRIP_SCENE, STRIP_SHAPES } from './strip-shapes';
import { CAP_ROW_NAMES, STEER_GRID, buildData, buildModules, createSim, firstRideStart, refuseReplay, viewOf } from '../../../sim/index';
import type { CapRowName, EnemyForm, InputBody, ReplayFile, Sim, State } from '../../../sim/index';
import { createLevelScene } from '../../../scenes/level/index';
import type { LevelView } from '../../../scenes/level/view';
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { paintFloors } from '../../floors/index';
import { bodyTopL } from '../top';
import type { FrameBook, FrameFacts } from '../regular';
import { catalogue, enemyAttackNumber } from '../../../data/index';
import type { EnemyAttackCard } from '../../../data/index';
import { ticksOf } from '../../../sim/contract/ticks';
import { entryMarksOf } from '../../../sim/contract/state';
import { ANY, enter, entered, frame, frameInfo, lookFor, paint as worldPaint, register, unregister } from '../../index';
import { installField, installMarks } from '../../marks/index';
import { installEffects } from '../../effects/index';
import { installRider } from '../../rider/index';
import { installBig } from '../big/index';
import { bodyDef } from '../../../sim/enemies/bodies';
import { PICKUP } from '../../../sim/field/index';
import { shapeTouches } from '../../../sim/enemies/hand';
import { attackAt, poseAt } from '../clip';
import type { ClipName, Moment } from '../clip';
import { PAINTED, bodyLines, furtherPictures, installBodies, plainLines } from '../index';
import type { BodyLine } from '../index';
import { eliteLines, frozenOf, regularBody, regularPainter, veteranBit } from '../regular';
import { bodyOfPlan, cardCooldownOrNoneS, codeMotionOfRegular, edgeAndShadow, eliteRim, iceBlock, lineNumber, paintedAs, reducedHitTint, thawTimes, FLASHING_OFF, FLASHING_REDUCED, veteranRing, THAW_OF_DEATH } from '../plan';
import { FLAG } from '../../index';
import { mixRgb } from '../colour';
import { FLASH, flashFrom, flashOf } from '../flash';
import { FROZEN_ITEM, GLASS, HOLD_END, ICE, THAW, THAWED_ITEM, frozenMark, frozenMarkOf, glassStands, holdEndAt, holdEndSee, holdEndShiftL, holdEndTimes, iceLeanOf, iceTint, iceVeil, icedBox, layIce, thawMarkOf } from '../ice';
import { sightOf } from '../sight';
import { layBlock, layCutBlock, layOffered, shapesOf } from './ice-offers';
import { wholeSink } from './whole-sink';
import { HELD_ICE, PAINTED_ICE, layHeld, layPainted, loadPaintedIce, pieceTexture, takeCluster } from './ice-painted';
import { BODIES as GIANT_LINES } from '../big/index';
import { BATTLEMENT, battlementPainter } from '../battlement';
import { LORDS as LORD_ROWS, LORD_FORM, lordBody, lordPainter } from '../lord';

/**
 * The bodies with a painter of their own that the page lays as it lays a big one (by look and form, from the
 * register's own line): the giants' painter's (../big/index.ts), the boss that flies (../battlement.ts) and the
 * lords (../lord.ts), so the outline judge and the ice read them as they read the others.
 */
const BIG_LINES: readonly BodyLine[] = ([
  ...GIANT_LINES,
  { pack: BATTLEMENT.pack, look: BATTLEMENT.id, form: BATTLEMENT.form, painter: (frames) => battlementPainter(frames) },
  // THE LORDS (../lord.ts; the lead's order for T53: "Castellan Vane ... into the judge"): each by the register's own
  // line (../index.ts, bodyLines), so the outline judge lays him as the game does, at the first tick of his first phase
  ...LORD_ROWS.map((l): BodyLine => { const body = lordBody(l.id, l.part, l.land); return { pack: l.pack, look: l.id, form: LORD_FORM, painter: (frames) => lordPainter(body, frames) }; }),
  // each drawing as a body of its form, as the register's line does (../plan.ts, paintedAs: the hit of a boss)
] as BodyLine[]).map((line): BodyLine => ({ ...line, painter: (frames) => paintedAs(line.form, line.painter(frames)) }));

/** Where still.mjs tells the packer to write; the packs the body reads: its keys and the shadow all bodies share. */
const PACK_BASE = '/out/work/bodies/pack/';
const PACKS = [...new Set([...PAINTED.map((b) => b.pack), 'common'])];
const BOAR = PAINTED[0]!;
/** The frames with no outline pair: the body bare, for LR323's proof. */
const bareFrames: FrameBook = (name) => (name.includes('/edge-') ? null : frameInfo(name));
/** The page's packs without the painted ice's pieces (../ice.ts, GLASS): a painter handed this book lays the ice of code, as the game does where its shared pack holds no piece. */
const codeFrames: FrameBook = (name) => (name.startsWith(`${GLASS.part}/`) ? null : frameInfo(name));
const isGlass = (name: string): boolean => name.startsWith(`${GLASS.part}/`);
/**
 * TAKE 3 STANDING FOR THE CLUSTERS, NOTHING CUT (./ice-painted.ts, TAKE3; IceLever.take): the page's packs, but each
 * of the three clusters of the game's lay (GLASS.behind, in their order) is told by the size of the take's piece of
 * that place, its foot's middle as the cut piece's own. A painter handed this book lays the game's own lay round
 * the take's shapes; the page's sink then draws the take's piece for the name (takeName).
 */
const takeFrames: FrameBook = (name) => {
  const n = (GLASS.behind as readonly string[]).indexOf(name.slice(GLASS.part.length + 1));
  const cut = frameInfo(name);
  if (!name.startsWith(`${GLASS.part}/`) || n < 0 || cut === null) return cut;
  const p = takeCluster(n);
  // as high as the cut piece of that name stands in the pack, its breadth by the take's own shape: the lay reads the shape alone
  return { wL: cut.hL * (p.w / p.h), hL: cut.hL, ax: cut.ax, ay: cut.ay };
};
const takeName = (name: string): string => {
  const n = (GLASS.behind as readonly string[]).indexOf(name.slice(GLASS.part.length + 1));
  return name.startsWith(`${GLASS.part}/`) && n >= 0 ? takeCluster(n).name : name;
};

/** The game's own way in: the painters named by `installBodies`, the packs entered by the sheets' `enter`. */
async function load(base: string = PACK_BASE): Promise<{ named: number; entered: string[]; pxPerL: number; flashFrames: number }> {
  // `base`: another folder of packs than still.mjs's (flash-out-still.mjs: the packs with the flash frames the
  // draw can make put back, beside the packs as the source names them)
  // THE PAINTERS OF THE LEVEL READ THE PAGE'S BOOK (pageBook, below): until the sheets' frameInfo says `baked` itself,
  // a painter named with the sheets' own book took a baked key for a plain one (seen Dec 6, 2026, 4:50 AM MT on the
  // level's stills of the baked edge's proof: an elite's rim laid as round a plain key). With the word in the sheets
  // the page's book adds nothing, and this is `installBodies()` again.
  const named = installBodies({ paint: worldPaint, frameInfo: pageBook });
  for (const name of PACKS) await enter(name, base);
  // the stand-in for the pack's word (BAKED_PARTS): each body's own part.json, as the page's server gives it
  // (and each further picture's part: a tougher form is a part of its own, FURTHER)
  for (const b of [...BODIES.map(({ part }) => ({ part })), ...FURTHER.map(({ part }) => ({ part }))]) {
    const said = await fetch(`/assets-src/${b.part}/part.json`);
    if (!said.ok) continue;
    // a tree that holds no such part (a sparse one) is answered with the page itself, which is no JSON: no word then
    let edge: string | undefined;
    try { edge = (JSON.parse(await said.text()) as { edge?: string }).edge; } catch { edge = undefined; }
    if (edge === 'baked') BAKED_PARTS.add(b.part);
  }
  // THE PACK'S OWN WORD (../../sheets/pack.ts, PackPart.edge): every part of a pack this page enters that says it, a
  // big body's too. The list above asks the part.json of this page's own bodies alone; the Ironclad Captain, baked by
  // his painter on Dec 12, 2026, is none of them, and the judge's still laid his baked key as a plain one: no frame
  // of the outline counted, the judge stopped (7:25 AM MT). A part is baked where its pack says so.
  for (const name of PACKS) {
    const said = await fetch(`${base}${name}/pack.json`);
    if (!said.ok) continue;
    const parts = ((await said.json()) as { parts?: Record<string, { edge?: string }> }).parts ?? {};
    for (const [part, p] of Object.entries(parts)) if (p.edge === 'baked') BAKED_PARTS.add(part);
  }
  const json = (await (await fetch(`${base}${BOAR.pack}/pack.json`)).json()) as { pxPerL: number; frames: Record<string, unknown> };
  // how many flash frames the draw can make this pack holds for the bodies of this page (0 since the lead's ruling of Dec 4, 2026, 11:12 PM MT)
  const flashFrames = Object.keys(json.frames).filter((n) => BODIES.some((b) => n.startsWith(`${b.part}/`)) && isFlashFrame(n) && flashFrom(n) !== null).length;
  return { named, entered: PACKS.filter((n) => entered(n)), pxPerL: json.pxPerL, flashFrames };
}

/** The page's own: how far apart two bodies of neighbouring ids begin their attack, as a share of the cycle. */
const APART = 0.381966;

/**
 * THE PAGE'S STAND-IN FOR THE PACK'S WORD of a baked edge (the lead's ruling of Dec 6, 2026, 12:49 AM MT), until the
 * sheets' frameInfo says `baked` of a frame itself (the sheets builder's agent/world-sheets-t51): the parts whose
 * part.json says `"edge": "baked"` (read at `load`), and the frame book that says it of their frames. Where the
 * sheets say the word themselves this adds nothing.
 */
const BAKED_PARTS = new Set<string>();
const pageBook: FrameBook = (name) => {
  const f: FrameFacts | null = frameInfo(name);
  return f !== null && f.baked !== true && BAKED_PARTS.has(name.slice(0, name.indexOf('/'))) ? { ...f, baked: true } : f;
};

/** One painted body as the page holds it: the game's painter, the first attack of its card, and the page's cycle. */
function pageBody(b: (typeof PAINTED)[number]) {
  const body = regularBody(b.id, b.part, b.elite === true);
  const real = regularPainter(body, pageBook);
  const bare = regularPainter(body, bareFrames);
  /** The same body with the ice of code, whatever the page's packs hold (the sheets set it beside the painted ice). */
  const code = regularPainter(body, codeFrames);
  /** The same body with the third take's pieces standing for the clusters (takeFrames): a sheet's alone, nothing cut. */
  const take = regularPainter(body, takeFrames);
  /** The same body as a veteran (LR202), for the strip of the veteran ring: no line of the register is one yet. */
  const veteran = b.elite === true ? regularPainter(regularBody(b.id, b.part, true, true), pageBook) : null;
  // the body's own first card: a regular's Hook or Cut-in, an elite's own (its role's elite card stands first)
  const hook = body.clips.attacks.values().next().value!;
  /**
   * The attack from its tell to the end of its cooldown, in ticks: the card's own times (src/data). A card with
   * no cooldown (played once in a life: the Lit Fuse) comes again on this page as soon as it has ended; the
   * page's own, so that its strips show the card, not the rules' (whose body is gone at the blast).
   */
  const cycle = hook.times.tell + hook.times.strike + hook.times.recovery + ticksOf(cardCooldownOrNoneS(hook.times.card) ?? 0);
  /** The moment the page says a body is in, where the rules do not say yet: an attack every cycle, each body apart by its id. */
  const hookMoment = (id: number, now: number): Partial<Moment> => {
    const t = (((now + id * APART * cycle) % cycle) + cycle) % cycle;
    const a = attackAt(hook, t);
    return a.state === 'move' ? {} : { state: a.state, until: now + a.left, card: hook.card };
  };
  const hooking: WorldPainter = (it, s) => real({ ...it, ...hookMoment(it.id, s.now ?? 0) } as WorldItem, s);
  return { ...b, elite: b.elite === true, body, real, bare, code, take, veteran, hook, cycle, hooking };
}
const BODIES = PAINTED.map(pageBody);
/**
 * The further pictures of the painted bodies (../index.ts, furtherPictures; a regular's tougher form, O1438), by their
 * part: each is laid by THE GAME'S OWN LINE of its look and form, handed an item of that picture (../further.ts), so
 * the outline judge reads what the level draws from the tougher tier's level on.
 */
const FURTHER = furtherPictures().map((f) => ({ ...f, real: bodyLines().find((l) => l.look === f.id && l.form === f.form)!.painter(pageBook) }));
/** A body by its part, or by its id (the regular, which stands first). */
const bodyOf = (id: string) => { const b = BODIES.find((x) => x.part === id) ?? BODIES.find((x) => x.id === id); if (!b) throw new Error(`"${id}" is no painted body: ${BODIES.map((x) => x.id).join(', ')}`); return b; };
const asked = new Map<string, number>();
/** What the painters were handed in one picture, in the order the scene handed it. */
let handed: { id: number; x: number; y: number; facing: 1 | -1; form: string; dead: boolean; look: string; deadAt: number | undefined; state: string | undefined; until: number | undefined; card: string | undefined; key: string; flash: boolean }[] = [];
const counted = (key: string, p: WorldPainter): WorldPainter => (it, s) => {
  // an asking outside the draw (the scene measures the rise of a health mark: measure.ts, drawnTopOver, the item set at
  // the field's origin for it) is neither counted nor noted: `where` says the body's place in the picture
  if (measuresTop(s)) { p(it, s); return; }
  asked.set(key, (asked.get(key) ?? 0) + 1);
  // what the scene says the body does (R7: state, until, card) and the key the painter laid for it: the first
  // picture that is the body's own (no shadow, no line of the rim, no outline pair)
  const said = it as WorldItem & { state?: string; until?: number; card?: string };
  const h = { id: it.id, x: it.x, y: it.y, facing: it.facing, form: it.form, dead: it.deadAt !== undefined, look: it.look, deadAt: it.deadAt, state: said.state, until: said.until, card: said.card, key: '', flash: (it.flags & FLAG.flash) !== 0 };
  handed.push(h);
  p(it, { ...wholeSink(s), picture: (name, ...rest) => { if (h.key === '' && name.startsWith(`${key}/`) && !name.includes('/edge-') && !name.includes('/flash-')) h.key = name.slice(key.length + 1).replace(/^(?:nohead|head)-/, ''); s.picture(name, ...rest); } });
};

/**
 * What the page may hand the painters over the scene's own sink: the window's height in device px and its cap
 * row (`heightPx`, `capRow`; the scene hands both itself since T34's main, kit/REQUESTS.md R77, so the page's
 * stills hand neither), and a word of the player's `flashing` where one is named. `veteran`: every elite's
 * item carries the veteran's bit (the first land's levels are under the plan's level of a veteran, so the
 * rules name none there). Nothing here changes the run.
 */
interface PageHands { heightPx?: number; capRow?: WorldSink['capRow']; flashing?: string; veteran?: boolean; flash?: FlashAs }
let hands: PageHands = {};
/**
 * A CONTROL OF THE FLASH MADE AT THE DRAW (../flash.ts; the contract's `shapeOf`): how the bodies' flashes
 * reach the scene's sink in the pictures that follow. `made`: as the game lays them (by `shapeOf`; the layers of
 * FLASH.stored by their stored frames); `stored`: THE WAY BEFORE THE WORD, which the painters have no more (the
 * lead's ruling of Dec 4, 2026, 11:12 PM MT: no pack holds a flash the draw can make): the page hands each made
 * shape to the sink's `picture` under its flash frame's name, with the numbers the painter gave, where the pack
 * the page was loaded with still holds that frame (flash-out-still.mjs loads such a pack), and drops it where it
 * does not; `none`: no flash laid at all (the still that says the flash is IN the other two). Each counts what
 * it passed, for `flashes()`. Absent: the sink as the scene hands it, nothing counted.
 */
type FlashAs = 'made' | 'stored' | 'none';
/** What a flash is laid for, told by its colour: the hit's white, the ice's wash, another (a rim's line round an elite, the reduced hit's tint). */
type FlashKind = 'white' | 'wash' | 'other';
/** The most places of one picture's flashes that are kept for a proof's crops: the page's own, no number of the game. */
const FLASH_PLACES = 2000;
/** No tint (the contract's `picture`: 0xffffff for none): the colour of the hit's shape before addendum 047 gave it a setting. */
const PLAIN_TINT = 0xffffff;
/** The colour a painter lays a hit's shape in (../plan.ts, reducedHitTint: the setting HitFlash_rgb, addendum 047): how the page tells a hit's shape from a line round a body. */
const hitTint = (): number => reducedHitTint().rgb;
/** Whether a shape of a flash laid in this colour is a hit's own: the pulse's colour, or no tint (a painter of the giants' painter's lays its whole shape plain until his own wiring of addendum 047). */
const isHit = (tint: number): boolean => tint === hitTint() || tint === PLAIN_TINT;
const noFlash = (): { made: number; stored: number; dropped: number; white: number; wash: number; other: number; at: { x: number; y: number; kind: FlashKind }[] } => ({ made: 0, stored: 0, dropped: 0, white: 0, wash: 0, other: 0, at: [] });
let flashLaid = noFlash();
const isFlashFrame = (name: string): boolean => name.slice(name.indexOf('/') + 1).startsWith(FLASH.prefix);
/** The flash frame's name of a plain frame: `<part>/<key>` gives `<part>/flash-<key>` (../flash.ts, flashFrom, the other way). */
const flashNameOf = (plain: string): string => { const cut = plain.indexOf('/'); return `${plain.slice(0, cut + 1)}${FLASH.prefix}${plain.slice(cut + 1)}`; };
/**
 * THE PAGE'S OWN SINKS HAVE THE WORD (the lead's ruling of Dec 4, 2026, 11:12 PM MT: "your dev pages sinks get
 * shapeOf by flashOf"). The strips and the stills of one body are drawn by sinks of this page, not by the
 * scene's; a painter lays a flash the draw can make by `shapeOf` alone, and no pack holds its frame. So:
 * `worded` gives a sink of the page the word, which hands the shape to the sink's own `picture` under its flash
 * frame's name (the page's sinks tell a rim's line, the ice's wash and a ring's line by that name and the
 * colour); and `pageFrame` answers that name with THE SHAPE MADE BY THE RULE (flashOf) of the plain frame's own
 * pixels, once a frame: white, as clear as the plain frame, tinted and laid by the sprite as a stored frame was.
 * `pageInfo`: a made flash's size and anchor are its plain frame's own (../flash.ts).
 */
const madeShapes = new Map<string, Texture>();
const madeFrom = (name: string): string | null => (isFlashFrame(name) ? flashFrom(name) : null);
function madeShape(plain: string): Texture | null {
  const kept = madeShapes.get(plain);
  if (kept) return kept;
  const t = frame(plain);
  if (!t) return null;
  const w = Math.round(t.frame.width), h = Math.round(t.frame.height);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(t.source.resource as CanvasImageSource, Math.round(t.frame.x), Math.round(t.frame.y), w, h, 0, 0, w, h);
  const d = c.getImageData(0, 0, w, h);
  d.data.set(flashOf(d.data));
  c.putImageData(d, 0, 0);
  const tex = Texture.from(canvas);
  madeShapes.set(plain, tex);
  return tex;
}
const pageFrame = (name: string): Texture | null => { const from = madeFrom(name); return frame(name) ?? (from === null ? null : madeShape(from)); };
const pageInfo: FrameBook = (name) => { const from = madeFrom(name); return frameInfo(name) ?? (from === null ? null : frameInfo(from)); };
function worded<S extends { picture: WorldSink['picture'] }>(sink: S): S & { shapeOf: NonNullable<WorldSink['shapeOf']> } {
  return { ...sink, shapeOf: (name, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => { sink.picture(flashNameOf(name), x, y, sx, sy, rot, colour, alpha, ax, ay, add); } };
}
/**
 * A TRIAL OF THE PAGE, NOTHING OF THE GAME (the lead's line of Dec 6, 2026, 1:27 AM MT: "ONE TRIAL OF A FLASH THAT
 * KEEPS THE EDGE DARK ...: the flash laid as the baked frame ADDED onto itself (blend add, once or twice)"; and the
 * same for the ice's wash, the bodies' painter's pick (a) of 6:51 AM MT). A body whose key holds its dark edge (the
 * sheets' word `baked`) is struck white ALL OVER by the white shape, edge and all, and its wash pales the edge too. Under
 * this lever the page lays, for such a body, the KEY ITSELF over itself by the blend `add` in the place of the shape: a
 * dark pixel added to itself stays dark, a lit one goes toward white. `hit`: how many times the key is added for a hit's
 * shape (the white of `on`, the capped one of `reduced` at its own opacity); `veil`: the same for the ice's wash, the key
 * in the wash's colour. 0: as built. The painters lay what they lay: the page reads the shape's name and colour.
 * SINCE THE TRIAL the veil's way 2 is BUILT (../ice.ts, iceTint: a held baked body lays no wash), so `veil` finds no wash
 * of a baked body to change and the veil's stills cannot be made again from this page; `hit` works as it did.
 */
let edgeDark: { hit: number; veil: number } = { hit: 0, veil: 0 };
function edgeDarkOn(hit: number, veil: number): { hit: number; veil: number } {
  if (![hit, veil].every((n) => Number.isInteger(n) && n >= 0) || veil >= VEIL_WAYS.length) throw new Error('the trial of the dark edge is asked by two whole counts of adds, 0 for as built');
  edgeDark = { hit, veil };
  return edgeDark;
}
/**
 * THE VEIL'S WAYS under the trial (`veil`), each the KEY in the wash's colour laid over the body in the place of the
 * body's shape in that colour: 1, added once at the wash's own opacity; 2, LAID OVER whole (what a body drawn in the
 * wash's colour as its tint would be: the colour times the key, so dark stays dark); 3, way 2 and then added at the
 * wash's own opacity; 4, way 2 and then added whole. `whole`: the lay is at the whole strength and not at the wash's.
 */
const VEIL_WAYS: readonly (readonly { add: boolean; whole: boolean }[])[] = [
  [],
  [{ add: true, whole: false }],
  [{ add: false, whole: true }],
  [{ add: false, whole: true }, { add: true, whole: false }],
  [{ add: false, whole: true }, { add: true, whole: true }],
];
/** What the page lays for a picture under the trial: null as built; else the plain key and its lays, in their order. */
function darkEdged(name: string, tint: number): { t: Texture; lays: readonly { add: boolean; whole: boolean }[] } | null {
  const from = madeFrom(name);
  if (from === null) return null;
  const lays = isHit(tint) ? Array.from({ length: edgeDark.hit }, () => ({ add: true, whole: false })) : tint === iceVeil().rgb ? VEIL_WAYS[edgeDark.veil]! : [];
  if (lays.length === 0 || frameInfo(from)?.baked !== true) return null;
  const t = frame(from);
  return t ? { t, lays } : null;
}
/** One picture of a sink of the page as a sprite of `row`, at `px` pixels a L; `add`: the contract's blend (and the trial's, darkEdged). */
function laySprite(row: Container, t: Texture, name: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number, ay: number, px: number, add?: boolean): void {
  const dark = darkEdged(name, tint);
  const u = dark?.t ?? t;
  // `whole`: at the whole strength (a held body stands whole: the trial's stills hold no fading held body)
  for (const lay of dark?.lays ?? [{ add: add === true, whole: false }]) {
    const s = new Sprite(u);
    s.anchor.set(ax, ay);
    s.position.set(x * px, y * px);
    s.scale.set((sx * px) / u.width, (sy * px) / u.height);
    s.rotation = rot;
    s.tint = tint;
    s.alpha = lay.whole ? 1 : alpha;
    if (lay.add) s.blendMode = 'add';
    row.addChild(s);
  }
}
function flashAs(sink: WorldSink, how: FlashAs): WorldSink {
  // wholeSink: the scene's measuring sink holds `add` and `picture` by its kind (./whole-sink.ts)
  const { shapeOf, ...wordless } = wholeSink(sink);
  const note = (x: number, y: number, colour: number): void => {
    const kind: FlashKind = isHit(colour) ? 'white' : colour === iceVeil().rgb ? 'wash' : 'other';
    flashLaid[kind]++;
    if (flashLaid.at.length < FLASH_PLACES) flashLaid.at.push({ x, y, kind });
  };
  const picture: WorldSink['picture'] = (name, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => {
    if (isFlashFrame(name)) {
      note(x, y, tint);
      if (how === 'none') { flashLaid.dropped++; return; }
      flashLaid.stored++;
    }
    sink.picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
  };
  if (shapeOf === undefined) return { ...wordless, picture };
  return {
    ...wordless, picture,
    shapeOf: (name, x, y, sx, sy, rot, colour, alpha, ax, ay, add) => {
      note(x, y, colour);
      if (how === 'made') { flashLaid.made++; shapeOf.call(sink, name, x, y, sx, sy, rot, colour, alpha, ax, ay, add); return; }
      const stored = flashNameOf(name);
      if (how === 'none' || frame(stored) === null) { flashLaid.dropped++; return; }
      flashLaid.stored++;
      sink.picture(stored, x, y, sx, sy, rot, colour, alpha, ax, ay, add);
    },
  };
}
/**
 * What the bodies' painters laid of the flash in the last picture, under a control of `paint` (`flash`): made at
 * the draw, by their stored frames, dropped by the page; by what each is for; and where each lies, in px from the
 * canvas' corner (a body's feet); and the rules' camera at that picture (zoomOf).
 */
function flashes(): { made: number; stored: number; dropped: number; white: number; wash: number; other: number; at: { px: number; py: number; kind: FlashKind }[]; pxPerL: number; basePxPerL: number; zoom: number } {
  const v = need().state.view, k = Math.max(width / v.w, height / v.h);
  return { ...flashLaid, at: flashLaid.at.map((f) => ({ px: width / 2 + (f.x - v.x) * k, py: height / 2 + (f.y - v.y) * k, kind: f.kind })), pxPerL: k, ...zoomOf(v) };
}
const handing = (p: WorldPainter): WorldPainter => (it, s) => {
  const { veteran, flash, ...more } = hands;
  const given = Object.keys(more).length ? { ...wholeSink(s), ...more } : s;
  const sink = flash === undefined ? given : flashAs(given, flash);
  // the ice held back (hold): a body's painter lays no shape but its ice (tests/world/bodies/frozen.test.ts), so its shapes are dropped
  p(veteran === true && it.form === 'elite' ? { ...it, flags: it.flags | FLAG.veteran } : it, iceHeld ? noIce(sink) : sink);
};

/** The game's own marks of danger and of health, as the app's `install` names them (src/world/index.ts; src/world/marks read, not written): for a still of the level that shows a mark. `field`: whether the pack held has the health mark's pictures. */
function marksOn(): { rows: number; field: boolean } { return { rows: installMarks(), field: installField() }; }

/**
 * A CONTROL OF A PROOF: the level's picture with a thing of it held back by the page, so that what the thing
 * is on the DRAWN picture can be read as the difference of two stills of the same tick. `ice`: no body's ice
 * and no ice of the scene's `frozen` item; `health`: no health mark; `danger`: no mark of a hazard, no
 * warning. An empty list sets the game's own lines back. Nothing here changes the run.
 */
const NONE: WorldPainter = () => {};
/** The ice's veil over a rimmed body's own shape (../ice.ts, iceVeil): the one picture of a body's shape in the plan's ice. */
const isVeil = (name: string, tint: number): boolean => name.includes('/flash-') && tint === iceVeil().rgb;
/**
 * THE VEIL OF A BAKED BODY (../regular.ts, ../ice.ts: iceTint): a held body whose key holds its dark edge lays no wash;
 * its own picture is drawn in the ice's colour. The page's levers that take the wash off, or lay it at a share, do the
 * same to that colour: `plainOf` is the colour a body is drawn in with no veil.
 */
const isTinted = (name: string, tint: number): boolean => tint === iceTint() && !name.includes('/flash-') && !isGlass(name) && frameInfo(name)?.baked === true;
const plainOf = (name: string, tint: number): number => (isTinted(name, tint) ? PLAIN_TINT : tint);
/** The same body laid once more, ADDED, over a danger mark (../regular.ts): a part of its veil, off wherever the veil is off. */
const isFrost = (name: string, tint: number, add?: boolean): boolean => add === true && isTinted(name, tint);
/**
 * A sink that lays nothing of the ice: no shape (a body lays shapes for its ice alone) and no veil; and where the
 * sink makes a frame's shape at the draw (the contract's `shapeOf`: the flash, ../flash.ts), no shape in the
 * veil's colour, which is the veil made at the draw.
 */
const noIce = (sink: WorldSink): WorldSink => ({
  ...sink,
  add: () => {},
  picture: (name, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { if (!isVeil(name, tint) && !isGlass(name) && !isFrost(name, tint, add)) sink.picture(name, x, y, sx, sy, rot, plainOf(name, tint), alpha, ax, ay, add); },
  ...(sink.shapeOf === undefined ? {} : { shapeOf: (name: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { if (colour !== iceVeil().rgb) sink.shapeOf!(name, x, y, sx, sy, rot, colour, alpha, ax, ay, add); } }),
});
let iceHeld = false;
let held: { kind: Parameters<typeof register>[0]; look: string; form: string; was: WorldPainter }[] = [];
function hold(what: readonly ('ice' | 'thaw' | 'health' | 'danger' | 'bodies')[]): string[] {
  for (const h of held) register(h.kind, h.look, h.form, h.was);
  held = [];
  iceHeld = what.includes('ice');
  const swap = (kind: Parameters<typeof register>[0], look: string, form: string): void => {
    const was = lookFor(kind, look, form);
    if (was === null) return;
    held.push({ kind, look, form, was });
    register(kind, look, form, NONE);
  };
  if (iceHeld) swap(FROZEN_ITEM.kind, FROZEN_ITEM.look, FROZEN_ITEM.form);
  // `thaw`: the scene's item `thawed` laid by nobody (the scene still lists it: a painter answers), so that a still shows
  // the ice of a hold gone in one picture, as the game drew a hold's end before the item was listed (kit/REQUESTS.md R211)
  if (what.includes('thaw')) swap(THAWED_ITEM.kind, THAWED_ITEM.look, THAWED_ITEM.form);
  if (what.includes('health')) swap('health', ANY, ANY);
  if (what.includes('danger')) { swap('hazard', ANY, ANY); swap('warning', ANY, ANY); }
  // `bodies`: no body of the run at all (each look and form the state holds), so that the floor under a body can be read
  if (what.includes('bodies')) for (const key of new Set(need().state.enemies.map((e) => `${e.body} ${e.form}`))) { const [look, form] = key.split(' ') as [string, string]; swap('enemy', look, form); }
  return held.map((h) => `${h.kind} ${h.look} ${h.form}`);
}

/** The game's own painted floor, as the app's `install` names it (src/world/index.ts): for the stills of a proof that stands on the level's floor. */
function floorOn(): void { paintFloors(); }
/**
 * The rest of the game's own door (src/world/index.ts, install): the painters of the effects, of the knight and of
 * the great bodies, named as the app names them, read and not written here. For a still that must show what the
 * GAME lays about a body and not the scene's stand-ins (the knight, his weapons on their shapes, the spark of a
 * hit; the scene's line from the knight to a hit is laid no more once the effects stand: effects/index.ts,
 * noTrace). Called after load(): the packs stand. Answers how many lines each named and which of the three
 * things of a hit a painter now answers for.
 */
function gameOn(): { effects: number; rider: number; big: number; painted: { rider: boolean; spark: boolean; trace: boolean } } {
  const effects = installEffects(), rider = installRider(), big = installBig();
  return { effects, rider, big, painted: { rider: lookFor('rider', '', '') !== null, spark: lookFor('spark', '', '') !== null, trace: lookFor('trace', '', '') !== null } };
}

/** 'off' takes the bodies' lines out of the register (the scene's stand-in shows); 'on' is the game's own line; 'hook' the page's; 'bare' the game's with no outline pair. */
function paint(mode: 'off' | 'on' | 'hook' | 'bare', page: PageHands = {}): void {
  hands = page;
  for (const b of BODIES) {
    for (const form of b.forms) {
      if (mode === 'off') unregister('enemy', b.id, form);
      else register('enemy', b.id, form, counted(b.part, handing(mode === 'hook' ? b.hooking : mode === 'bare' ? b.bare : b.real)));
    }
  }
  // The lords (../lord.ts): the game's own painter of each, counted so that `where` says his place and the key laid.
  for (const l of LORD_ROWS) {
    if (mode === 'off') unregister('enemy', l.id, LORD_FORM);
    else register('enemy', l.id, LORD_FORM, counted(l.part, paintedAs(LORD_FORM, lordPainter(lordBody(l.id, l.part, l.land), frameInfo))));
  }
}

/**
 * The last picture's painted bodies as the scene handed them. `right`, `left`: how many look each way.
 * `withHeading`, `against`: of the living that move sideways in the rules, how many look the way they move
 * (the scene holds a turn for some ticks, so a body that has just turned may still look the old way).
 * `orderBreaks`: how many of the living were handed after a body that stands lower on the screen (0: the
 * crowd is laid in one order by the ground's place, the lower in front). `elites`: the elites among them.
 */
function laid(): { bodies: number; dead: number; right: number; left: number; withHeading: number; against: number; still: number; orderBreaks: number; elites: number } {
  const st = need().state;
  const byId = new Map(st.enemies.map((e) => [e.id, e]));
  const out = { bodies: handed.length, dead: 0, right: 0, left: 0, withHeading: 0, against: 0, still: 0, orderBreaks: 0, elites: 0 };
  let lowest = -Infinity;
  for (const h of handed) {
    if (h.facing > 0) out.right++; else out.left++;
    if (h.form === 'elite') out.elites++;
    if (h.dead) { out.dead++; continue; }
    if (h.y < lowest) out.orderBreaks++;
    lowest = Math.max(lowest, h.y);
    const vx = byId.get(h.id)?.vel.x ?? 0;
    if (vx === 0) out.still++;
    else if (Math.sign(vx) === h.facing) out.withHeading++;
    else out.against++;
  }
  return out;
}

// ---- the run: the real rules, ridden by inputs alone ----
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
/** The page's rider: seconds for one turn of his round. His way of riding, no number of the game. */
const ROUND_S = 9;
/** The crossing rider: nearer than this to the body he takes its own bearing for the line. His way of riding, no number of the game. */
const CROSS_NEAR_L = 0.05;
/**
 * How the page's rider rides. 'round': the slow round, always (no elite of LA1.1 catches him: MEASURED on trial
 * t29b, seed 20261202, the elite Boar Raider born at tick 10800 walked after him to the run's end and never
 * began its card). 'meet': the same round until an elite of a painted body lives, then towards it while it
 * moves and still while it attacks, so that its card is played in the level; and at a fight's giant or boss
 * while no such elite lives, so that the level goes on past its ring. Both read the state alone, so a
 * run started again with the same seed and the same word is the same run.
 */
let rider: 'round' | 'meet' | 'cross' = 'round';
/**
 * 'cross': as 'meet', and with the elite of the part named he does as the card's `Rider answer` says of a pair
 * that is cut in twice (ENEMIES-behaviours.md l.141, l.147: the follow-up is skipped when the range fails at the
 * first landing, and a rider who stands is landed on): still through its tell, off along the line from it
 * through its strike, still through its recovery, so that the second cut is in range and is played; and
 * still while it moves within its card's range of him, so that it begins the card at all. MEASURED on
 * main 7fcf9876, seed 20261202: with 'meet' the elite Gargoyle Hound lands on him and plays one cut alone.
 */
let crossPart: string | null = null;
/** The forms whose fight locks a ring (the rules' own words of a body's form, EnemyForm): the meeting rider rides at them. */
const LORDS: readonly EnemyForm[] = ['giant', 'boss'];
function ride(mode: 'round' | 'meet' | 'cross', part: string | null = null): void {
  if (mode === 'cross' && part === null) throw new Error("ride('cross') needs the part of the elite that is crossed");
  rider = mode;
  crossPart = mode === 'cross' ? bodyOf(part!).part : null;
}

/** The inputs of one step: a slow round on the field; every overlay answered with its first choice. */
function inputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null) {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') {
      if (overlay.stage === 'reveal') return [{ type: 'skip' }];
      if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
      return [{ type: 'prompt', prompt: 'chestCollect' }];
    }
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    return [{ type: 'pick', position: 0 }];
  }
  // The meeting rider: towards the first living elite of a painted body while it moves, still while it attacks.
  if (rider === 'cross') {
    const b = BODIES.find((x) => x.part === crossPart)!;
    const hd = state.enemies.find((e) => !e.gone && e.body === b.id && b.forms.includes(e.form));
    if (hd) {
      const dx = state.rider.pos.x - hd.pos.x, dy = state.rider.pos.y - hd.pos.y, d = Math.hypot(dx, dy);
      const st = hd.act?.state;
      if (st === 'tell' || st === 'recover') return [{ type: 'steer', x: 0, y: 0 }];
      // While it moves within its card's own range of him he stands, so that it takes its half of his facing
      // line and its distance by itself (the card's `When`, ENEMIES-behaviours.md l.141: `Cut-in's 0.70 to
      // 1.60 L range, assigned half`); the range is read by its name from the data. MEASURED on main 470a8a74,
      // seed 20261202, wide: ridden at to the last, the elite Gargoyle Hounds of ticks 24558 and 33558 stand on
      // him (0.05 L) and begin no card before they fall; with this, the second begins its pair at tick 33655.
      if (st !== 'strike' && d <= enemyAttackNumber(b.hook.times.card as EnemyAttackCard, 'range_L')) return [{ type: 'steer', x: 0, y: 0 }];
      // through the strike: off along the line from it to him (its own bearing when it stands on him)
      const near = d > CROSS_NEAR_L;
      const ux = st === 'strike' ? (near ? dx / d : hd.act!.dir.x) : -dx / (d || 1);
      const uy = st === 'strike' ? (near ? dy / d : hd.act!.dir.y) : -dy / (d || 1);
      return [{ type: 'steer', x: Math.round(ux * STEER_GRID) + 0, y: Math.round(uy * STEER_GRID) + 0 }];
    }
  }
  if (rider === 'meet' || rider === 'cross') {
    const el = state.enemies.find((e) => !e.gone && BODIES.some((b) => b.elite && b.id === e.body && b.forms.includes(e.form)));
    if (el) {
      if (el.act && el.act.state !== 'move') return [{ type: 'steer', x: 0, y: 0 }];
      const dx = el.pos.x - state.rider.pos.x, dy = el.pos.y - state.rider.pos.y, d = Math.hypot(dx, dy) || 1;
      return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
    }
    // No painted elite lives and a fight's ring holds a giant or a boss: at it, so that the fight is won and the
    // level goes on to its later elites. MEASURED on main 470a8a74, seed 20261202, wide, the rider kept alive:
    // on the slow round the Giant Boar Raider of the first quarter is never beaten and the run stands in his
    // ring to its end (7 bodies from second 400 on, no elite Gargoyle Hound ever); ridden at, he falls at tick
    // 20058, the first elite Gargoyle Hound arrives at tick 24558 and the level is cleared at tick 42420.
    const lord = state.enemies.find((e) => !e.gone && LORDS.includes(e.form));
    if (lord) {
      const dx = lord.pos.x - state.rider.pos.x, dy = lord.pos.y - state.rider.pos.y, d = Math.hypot(dx, dy) || 1;
      return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
    }
  }
  const turn = (state.clock.tick / (ROUND_S * hz)) * 2 * Math.PI;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round(Math.cos(turn) * STEER_GRID) + 0, y: Math.round(Math.sin(turn) * STEER_GRID) + 0 }];
}

function need(): Sim {
  if (!run) throw new Error('No run is started: call bodiesDev.startRun first');
  return run;
}

/** Start a run of the real rules in this window's view. */
function startRun(row: string, seed: number, keptAlive = false, starter: string | null = null, level: string | null = null): { w: number; h: number } {
  if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
  // `starter`: another starter weapon of the plan's list, by its data id (RunStart.loadout: a rider may start
  // with any starter he owns); null: the first ride's own.
  const first = firstRideStart();
  if (starter !== null && !catalogue['Armoury and build IDs']!.order.includes(starter)) throw new Error(`"${starter}" is no weapon of the armoury`);
  // `level`: another level than the first ride's, by the rules' own name of it (RunStart.level, `LA<land>.<level>`):
  // a body the roster first sends in a later level is met there (the Ogre-Knight: index.ts, "first met at Level 2").
  if (level !== null && !/^LA\d+\.\d+$/.test(level)) throw new Error(`"${level}" is no level's name (LA<land>.<level>)`);
  const start = { ...first, ...(starter === null ? {} : { loadout: { ...first.loadout, starter } }), ...(level === null ? {} : { level: level as typeof first.level }) };
  // `keptAlive`: the contract's own switch of a test (RunStart.keptAlive, R11): the knight's health never falls
  // under 1, so the run does not end by his death; nothing else of the rules reads it. Off unless asked.
  run = createSim({ ...start, view: viewOf(width / height), ...(keptAlive ? { keptAlive: true } : {}) }, seed, row as CapRowName, buildModules());
  scene.reset();
  chains.clear();
  return { w: run.state.view.w, h: run.state.view.h };
}

/** A stored ride's inputs by the gate's tick they were taken at, and how many of its steps are played (startReplay). */
let replayInputs: Map<number, InputBody[]> | null = null;
let replayed = 0;
/** How far a window's shape may lie from a ride's own view and still be the window it was made in. The page's own, no number of the game. */
const ASPECT_SLACK = 1e-6;

/**
 * A stored ride from its start: its own start (its view, its HUD strip), its seed, its cap row, its inputs at
 * their gate ticks. The rules refuse by name a file of another data set or format before a step is made; and
 * this page refuses a window of another shape than the ride's own view: the field of view is a rule, so the
 * ride in another window is not the ride as stored.
 */
function startReplay(file: ReplayFile): { w: number; h: number; steps: number; seed: number } {
  refuseReplay(file, buildData());
  const own = file.start.view;
  if (Math.abs(own.w / own.h - width / height) > ASPECT_SLACK) throw new Error(`This ride was made in a view of ${own.w} by ${own.h} L: this window is another shape, and the ride in it is not the stored ride`);
  const byTick = new Map<number, InputBody[]>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list) list.push(input);
    else byTick.set(input.tick, [input]);
  }
  run = createSim(file.start, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit });
  replayInputs = byTick;
  replayed = 0;
  scene.reset();
  chains.clear();
  return { w: run.state.view.w, h: run.state.view.h, steps: file.steps, seed: file.seed };
}

/** Play the stored ride on until `steps` of its steps are made (the gate's ticks); the scene is ticked with every step's events. */
function replayTo(steps: number): { steps: number; tick: number; held: number; hash: string } {
  const sim = need();
  if (replayInputs === null) throw new Error('No stored ride is started: call bodiesDev.startReplay first');
  while (replayed < steps) {
    const report = sim.step(replayInputs.get(replayed) ?? []);
    replayed += 1;
    scene.tick(sim.state, report.events);
    follow(sim.state);
  }
  return { steps: replayed, tick: sim.state.clock.tick, held: sim.state.enemies.filter((e) => e.shown !== undefined && e.shown.includes('frozen')).length, hash: sim.hash() };
}

/** Ride the run to `seconds` of the rules' clock; the scene is ticked with every step's events, as the app ticks it. */
function rideTo(seconds: number): { end: string; clockS: number; tick: number; enemies: number; boars: number; boarsInView: number; painted: Record<string, { all: number; inView: number }>; heading: { right: number; left: number }; elitesInView: { id: number; body: string; x: number; y: number }[]; pxPerL: number; basePxPerL: number; zoom: number } {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  let end = 'stepCap';
  // The most steps: twice the seconds asked, overlays included.
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.clock.tick >= seconds * hz) { end = 'reached'; break; }
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
  }
  const st = sim.state, v = st.view;
  const painted: Record<string, { all: number; inView: number }> = {};
  const inView = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2;
  /** The way the painted bodies in the view move in the rules: to the right, to the left. */
  const heading = { right: 0, left: 0 };
  for (const b of BODIES) {
    const all = st.enemies.filter((e) => e.body === b.id && (e.form === 'elite') === b.elite);
    painted[b.part] = { all: all.length, inView: all.filter(inView).length };
    for (const e of all) if (inView(e)) { if (e.vel.x > 0) heading.right++; else if (e.vel.x < 0) heading.left++; }
  }
  const elitesInView = st.enemies.filter((e) => e.form === 'elite' && inView(e)).map((e) => ({ id: e.id, body: e.body, x: e.pos.x - v.x, y: e.pos.y - v.y }));
  const first = painted[BOAR.part]!;
  return { end, clockS: st.clock.tick / hz, tick: st.clock.tick, enemies: st.enemies.length, boars: first.all, boarsInView: first.inView, painted, heading, elitesInView, pxPerL: Math.max(width / v.w, height / v.h), ...zoomOf(v) };
}

/**
 * Ride on, a tick at a time, from where the run stands, until a painted body lies dying well inside the view,
 * `share` of its death clip gone (the middle key at 0.5); at most `seconds` more of the rules' clock. "Well
 * inside": within the middle seven tenths of the view and clear of the knight, who stands at the view's middle,
 * by an eighth of the view's shorter side (the page's framing, no number of the game); no picture is drawn
 * on the way until the rules' own event says a body died there. The painter must be on. Every death found on the way is counted. What was found, or null.
 */
function rideToDeath(seconds: number, share: number, part?: string): { tick: number; clockS: number; id: number; look: string; form: string; part: string; into: number; of: number; x: number; y: number; pxPerL: number; dyingInView: number; livingNear: number } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  // The body whose death is waited for: no picture is drawn until the rules say a body died in the frame.
  let waited: { id: number; until: number } | null = null;
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, v = st.view, now = st.clock.tick;
    const clear = Math.min(v.w, v.h) / 8;
    const framed = (x: number, y: number): boolean => Math.abs(x - v.x) < v.w * 0.35 && Math.abs(y - v.y) < v.h * 0.35 && Math.hypot(x - v.x, y - v.y) > clear;
    if (!waited) {
      for (const e of report.events) {
        if (e.type === 'enemyKilled' && framed(e.pos.x, e.pos.y)) { waited = { id: e.id, until: now + hz }; break; }
      }
    }
    if (!waited || st.run.overlay !== null) continue;
    if (now > waited.until) { waited = null; continue; }
    show(0);
    const h = handed.find((it) => it.id === waited!.id);
    if (!h || h.deadAt === undefined) { if (now > waited.until - hz + 1) waited = null; continue; }
    const b = BODIES.find((x) => x.id === h.look && x.forms.includes(h.form));
    if (!b || (part !== undefined && b.part !== part) || !framed(h.x, h.y)) { waited = null; continue; }
    const of = b.body.clips.death.ticks, into = now - h.deadAt;
    if (into < of * share) continue;
    if (into > of * share + 1) { waited = null; continue; }
    const livingNear = handed.filter((o) => !o.dead && Math.hypot(o.x - h.x, o.y - h.y) < 1).length;
    const dyingInView = handed.filter((o) => o.dead && Math.abs(o.x - v.x) < v.w / 2 && Math.abs(o.y - v.y) < v.h / 2).length;
    return { tick: now, clockS: now / hz, id: h.id, look: h.look, form: h.form, part: b.part, into, of, x: h.x - v.x, y: h.y - v.y, pxPerL: Math.max(width / v.w, height / v.h), dyingInView, livingNear };
  }
  return null;
}

/** One stage of an attack as the rules say it (Enemy.act, E15): its first tick, the tick it ends, and which cut of the card it is (0 the first). */
interface Stage { state: 'tell' | 'strike' | 'recover'; since: number; until: number; cut: number }
/** Every body's attack under way since its first tell, by the rules' own word; `framed`: it stood well inside the view on every tick of it. */
const chains = new Map<number, { card: string; stages: Stage[]; framed: boolean }>();

/** Read the attacks under way after a step of the rules. A new tell after a recovery of the same card is the card's next cut. */
function follow(st: State): void {
  const v = st.view;
  const live = new Set<number>();
  for (const e of st.enemies) {
    const act = e.act;
    if (!act || act.state === 'move' || e.gone) continue;
    live.add(e.id);
    let c = chains.get(e.id);
    if (!c || c.card !== act.card) { c = { card: act.card, stages: [], framed: true }; chains.set(e.id, c); }
    // an attack is played at the rider, so the middle of the view is not kept clear here (rideToDeath keeps it)
    if (!(Math.abs(e.pos.x - v.x) < v.w * 0.35 && Math.abs(e.pos.y - v.y) < v.h * 0.35)) c.framed = false;
    const last = c.stages[c.stages.length - 1];
    if (last && last.state === act.state && last.since === act.since) { last.until = act.until; continue; }
    c.stages.push({ state: act.state, since: act.since, until: act.until, cut: last ? last.cut + (act.state === 'tell' ? 1 : 0) : 0 });
  }
  for (const id of [...chains.keys()]) if (!live.has(id)) chains.delete(id);
}

/**
 * Ride on, a tick at a time, from where the run stands, until a painted body (of `part`, where one is named) has
 * played its attack card through `cuts` cuts, each a tell, a strike and a recovery, as the rules say them
 * (Enemy.act), standing well inside the view on every tick of it (rideToDeath's framing); at most `seconds`
 * more of the rules' clock. Nothing is drawn on the way. What was found, on the last tick of its last
 * recovery, or `found: null` with where the ride stopped; `seen`: how many attacks of painted bodies ended on
 * the way, by their count of cuts; `missed`: how many of the asked kind stood out of the frame or were not whole.
 */
function rideToAct(seconds: number, cuts: number, part?: string): { found: { tick: number; id: number; look: string; form: string; part: string; card: string; stages: Stage[] } | null; tick: number; end: string | null; seen: Record<string, number>; missed: { outOfFrame: number; notWhole: number } } {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  const seen: Record<string, number> = {};
  const missed = { outOfFrame: 0, notWhole: 0 };
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const now = sim.state.clock.tick;
    for (const [id, c] of chains) {
      const last = c.stages[c.stages.length - 1]!;
      if (last.state !== 'recover' || now < last.until - 1) continue;
      const e = sim.state.enemies.find((x) => x.id === id)!;
      const b = BODIES.find((x) => x.id === e.body && x.forms.includes(e.form));
      if (!b) continue;
      seen[`${b.part}: ${last.cut + 1}`] = (seen[`${b.part}: ${last.cut + 1}`] ?? 0) + 1;
      // whole: every cut a tell, a strike and a recovery, in that order
      const whole = c.stages.length === 3 * cuts && c.stages.every((g, i) => g.state === (['tell', 'strike', 'recover'] as const)[i % 3] && g.cut === Math.floor(i / 3));
      if (part !== undefined && b.part !== part) continue;
      if (!whole) { if (last.cut + 1 >= cuts) missed.notWhole++; continue; }
      if (!c.framed) { missed.outOfFrame++; continue; }
      return { found: { tick: now, id, look: e.body, form: e.form, part: b.part, card: c.card, stages: c.stages.map((g) => ({ ...g })) }, tick: now, end: null, seen, missed };
    }
  }
  return { found: null, tick: sim.state.clock.tick, end: sim.state.run.end === null ? null : String((sim.state.run.end as { kind?: unknown }).kind ?? 'ended'), seen, missed };
}

/**
 * Ride on, a tick at a time, from where the run stands, until the rules themselves hold a painted body frozen
 * (Enemy.shown holds `frozen`, E14, and Enemy.stunUntil is past the tick) well inside the view, and
 * `into` ticks of its Freeze have gone; at most `seconds` more of the rules' clock. "Well inside" and clear
 * of the knight as rideToDeath's. `want`: a body of that form alone, or (`danger`) a body with a mark of
 * danger of its own that still warns. What was found, or null.
 */
function rideToFrozen(seconds: number, into: number, part?: string, want?: 'regular' | 'elite' | 'danger'): { tick: number; clockS: number; id: number; look: string; form: string; part: string; until: number; x: number; y: number; pxPerL: number; frozenInView: number; tells: { id: number; attack: string; phase: string; liveAt: number }[] } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  const since = new Map<number, number>();
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
    const inside = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(e.pos.y - v.y) < (INSIDE * height) / k / 2;
    const frozen = st.enemies.filter((e) => e.hp > 0 && e.stunUntil > now && e.shown?.includes('frozen') === true && BODIES.some((b) => b.id === e.body && b.forms.includes(e.form)));
    for (const id of since.keys()) if (!frozen.some((e) => e.id === id)) since.delete(id);
    for (const e of frozen) {
      if (!since.has(e.id)) since.set(e.id, now);
      const b = BODIES.find((x) => x.id === e.body && x.forms.includes(e.form))!;
      if (part !== undefined && b.part !== part) continue;
      // what the proof asks of the body: its form, or a mark of danger of its own that warns still (LR80: a frozen body's marks stay as they are)
      const tells = st.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase === 'tell').map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, liveAt: h.liveAt }));
      if ((want === 'regular' || want === 'elite') && e.form !== want) continue;
      if (want === 'danger' && tells.length === 0) continue;
      // clear of the knight, who stands at the view's middle, by an eighth of the view's shorter side (as rideToDeath)
      if (now - since.get(e.id)! < into || !inside(e) || Math.hypot(e.pos.x - v.x, e.pos.y - v.y) < Math.min(v.w, v.h) * CLEAR) continue;
      return { tick: now, clockS: now / hz, id: e.id, look: e.body, form: e.form, part: b.part, until: e.stunUntil, x: e.pos.x, y: e.pos.y, pxPerL: k, frozenInView: frozen.filter(inside).length, tells };
    }
  }
  return null;
}
/**
 * Ride on, a tick at a time, until THE RULES LAND A HIT on a living body of `part` in `form` that stands well
 * inside the view and clear of the knight (rideToFrozen's framing), is not held by the ice (the hit's white
 * alone, no wash over it), and whose item the scene hands its painter WITH THE FLASH (FLAG.flash) on that very
 * tick. At most `seconds` more of the rules' clock. What was found, with the body's place in px of the window,
 * or null. The page sets no flag: the hit is the rules', the flash the scene's (flash-out-still.mjs).
 * `aloft`: the hit must fall on a Flier in its flight (flier-hit-still.mjs); `liftL`: how high over its ground
 * point the painter lays the body on that tick; `riderPx`: the knight's ground point in px of the window.
 */
function rideToHit(seconds: number, part: string, form: 'regular' | 'elite', aloft = false, weapon: string | null = null): { tick: number; clockS: number; id: number; look: string; form: string; part: string; px: number; py: number; pxPerL: number; tried: number; state: string | undefined; key: string; liftL: number; riderPx: [number, number]; weapon: string; shotLiftL: number } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  const b = bodyOf(part);
  let tried = 0;
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
    const inside = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(e.pos.y - v.y) < (INSIDE * height) / k / 2;
    for (const ev of report.events) {
      if (ev.type !== 'enemyHit' || ev.guarded === true) continue;
      // `weapon`: a hit of that weapon of the knight alone (the event's own word)
      if (weapon !== null && String(ev.weapon ?? '') !== weapon) continue;
      const e = st.enemies.find((x) => x.id === ev.id);
      if (!e || e.hp <= 0 || e.body !== b.id || e.form !== form || e.stunUntil > now) continue;
      if (!inside(e) || Math.hypot(e.pos.x - v.x, e.pos.y - v.y) < Math.min(v.w, v.h) * CLEAR) continue;
      tried++;
      show(0);
      const h = handed.find((it) => it.id === e.id);
      if (h?.flash !== true) continue;
      // `aloft`: a Flier in its flight alone (the scene says no state of an attack: the wingbeats), by the
      // word the scene handed its painter; how high the painter lays it then is its pose's own (clip.ts, flightOf)
      const lift = poseAt(b.body.clips, { id: h.id, state: h.state as 'move' | 'tell' | 'strike' | 'recover' | undefined, until: h.until, card: h.card }, now).lift ?? 0;
      if (aloft && (h.state === 'tell' || h.state === 'strike' || h.state === 'recover' || !(lift > 0))) continue;
      return { tick: now, clockS: now / hz, id: e.id, look: e.body, form: e.form, part: b.part, px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, pxPerL: k, tried, state: h.state, key: h.key, liftL: lift * b.body.drawnL, riderPx: [width / 2 + (st.rider.pos.x - v.x) * k, height / 2 + (st.rider.pos.y - v.y) * k], weapon: String(ev.weapon ?? ''), shotLiftL: settingNumber('shot_flight_height_L') };
    }
  }
  return null;
}
/**
 * Ride on, a tick at a time, until THE RULES LAND A HIT on a living body of `part` in `form` THE ICE HOLDS (Enemy.shown
 * holds `frozen` and Enemy.stunUntil is past the tick: rideToFrozen's word of a held body) well inside the view and
 * clear of the knight (rideToFrozen's framing). The picture of that tick is shown and what the scene handed the body's
 * painter is read: `flash`, whether its item came WITH THE FLASH (FLAG.flash). The ride stops at the first such hit
 * handed with the flash; where `tries` such hits came without it, at the last of them (`flash` false), and `said`
 * names each hit tried. At most `seconds` more of the rules' clock. The page sets no flag: the hit and the hold are
 * the rules', the flash the scene's. (rideToHit asks the same of a body the ice does not hold.)
 */
function rideToHeldHit(seconds: number, part: string, form: 'regular' | 'elite', tries: number): { tick: number; clockS: number; id: number; look: string; form: string; part: string; px: number; py: number; pxPerL: number; until: number; weapon: string; key: string; flash: boolean; tried: number; said: { tick: number; id: number; flash: boolean; weapon: string }[] } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  const b = bodyOf(part);
  const said: { tick: number; id: number; flash: boolean; weapon: string }[] = [];
  let last: { tick: number; clockS: number; id: number; look: string; form: string; part: string; px: number; py: number; pxPerL: number; until: number; weapon: string; key: string; flash: boolean } | null = null;
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
    const inside = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(e.pos.y - v.y) < (INSIDE * height) / k / 2;
    for (const ev of report.events) {
      if (ev.type !== 'enemyHit' || ev.guarded === true) continue;
      const e = st.enemies.find((x) => x.id === ev.id);
      if (!e || e.hp <= 0 || e.body !== b.id || e.form !== form || !(e.stunUntil > now) || e.shown?.includes('frozen') !== true) continue;
      if (!inside(e) || Math.hypot(e.pos.x - v.x, e.pos.y - v.y) < Math.min(v.w, v.h) * CLEAR) continue;
      show(0);
      const h = handed.find((it) => it.id === e.id);
      if (!h) continue;
      const weapon = String(ev.weapon ?? '');
      said.push({ tick: now, id: e.id, flash: h.flash === true, weapon });
      last = { tick: now, clockS: now / hz, id: e.id, look: e.body, form: e.form, part: b.part, px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, pxPerL: k, until: e.stunUntil, weapon, key: h.key, flash: h.flash === true };
      if (last.flash || said.length >= tries) return { ...last, tried: said.length, said };
    }
  }
  return last === null ? null : { ...last, tried: said.length, said };
}
/**
 * ROW O1007 (work/OWED.md l.2964: "No still of a body inside a ring's zoom: none of the bodies' rides catches one").
 * Ride on, a tick at a time, until A PAINTED REGULAR BODY STANDS WELL INSIDE THE VIEW WHILE THE RULES' ZOOM
 * STANDS STILL (State.view.zoom, the same for `steady` ticks), clear of the knight and of the fight's own body
 * by rideToFrozen's measure (CLEAR), and its item is handed to its painter at the picture of that tick:
 *  - 'field': no fight stands (State.boss is null): the field's own zoom (src/sim/rider/field-zoom.ts);
 *  - 'ring': a fight is in its stage 'fight' and its ring is locked: the body is not the fight's own and its
 *    circle of the rules lies whole on the ring's floor (a helper the fight called).
 * `part`: only a body of this part (the field's still asks the part the ring's still found, like for like).
 * `key`: only a body whose painter laid this key at that tick (the field's still asks the ring's own key: the same
 * frame both sides). With no `key`: only a body in its walk (a key of the clip WALKING), never one in its arrival,
 * which a helper is at the tick the fight calls it, on its arrival's mark at the ring's edge.
 * THE BODY STANDS CLEAR, in both places: no shape of a weapon of the knight (State.shapes) and no hazard's touches a
 * circle of the body's drawn length about its place, and no hit has named it in this looker's ride (a hit's
 * spark lies on a body after its tick); in a ring, no entry mark of a call stands in the state
 * (entryMarksOf: the helpers step in at the marks, by the palisade). What was found says each of these (`clear`).
 * LATELY: the painters' spark, drops and fan outlast the hit and the shape, so for the last `steady` ticks the looker remembers every
 * weapon's and hazard's shape and the place of every enemyHit and enemyKilled: a body passes only where none of those shapes touched
 * that circle and no such hit or kill fell nearer than CLEAR (`clear.lately`: how many did, none where a body is found).
 * At most `seconds` more of the rules' clock. What was found: the body's place in L and in px of the window,
 * the px a L drawn, the window's px a L with no zoom and the zoom (zoomOf), how long the zoom has stood, the
 * key its painter laid, the fight's card, its place in the level's list, its body, its ring in px and in L,
 * the window's sides in L at no zoom with the HUD's strip (State.view.base: what the rules' fit of a ring
 * reads), and how many painted regulars lie in the view; or null. The page looks: the rules are not touched, and a picture is
 * drawn only at a tick on which a body passes all of this (ring-zoom-still.mjs).
 */
function rideToZoomBody(seconds: number, place: 'field' | 'ring', steady: number, part?: string, key?: string): { tick: number; clockS: number; id: number; look: string; form: string; part: string; x: number; y: number; px: number; py: number; radiusPx: number; pxPerL: number; basePxPerL: number; zoom: number; stood: number; key: string; card: string; fight: number; lord: number; ring: { px: number; py: number; rPx: number; r: number } | null; base: { w: number; h: number; hudTop: number }; paintedInView: number; clear: { weaponShapes: number; hazards: number; hit: boolean; entryMarks: number; lately: number } } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  let zoomWas = sim.state.view.zoom, stood = 0;
  const struck = new Set<number>();
  const swept: { tick: number; shape: Parameters<typeof shapeTouches>[0] }[] = [], fell: { tick: number; pos: { x: number; y: number } }[] = [];
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const at = sim.state.clock.tick;
    for (const ev of report.events) { if (ev.type === 'enemyHit') struck.add(ev.id); if (ev.type === 'enemyHit' || ev.type === 'enemyKilled') fell.push({ tick: at, pos: ev.pos }); }
    for (const s of sim.state.shapes) swept.push({ tick: at, shape: s.shape });
    for (const s of sim.state.hazards) swept.push({ tick: at, shape: s.shape });
    while (swept.length > 0 && swept[0]!.tick <= at - steady) swept.shift();
    while (fell.length > 0 && fell[0]!.tick <= at - steady) fell.shift();
    const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h), f = st.boss;
    stood = v.zoom === zoomWas ? stood + 1 : 0;
    zoomWas = v.zoom;
    if (stood < steady) continue;
    const ring = f !== null && f.stage === 'fight' && f.ring !== null && f.ring.locked ? f.ring : null;
    if (place === 'field' ? f !== null : ring === null) continue;
    const marks = entryMarksOf(f);
    if (ring !== null && marks !== null) continue;
    const lord = f === null ? undefined : st.enemies.find((e) => e.id === f.enemyId);
    const inside = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(e.pos.y - v.y) < (INSIDE * height) / k / 2;
    const clear = (e: { pos: { x: number; y: number } }, of: { pos: { x: number; y: number } }): boolean => Math.hypot(e.pos.x - of.pos.x, e.pos.y - of.pos.y) >= Math.min(v.w, v.h) * CLEAR;
    const regulars = st.enemies.filter((e) => !e.gone && e.hp > 0 && !LORDS.includes(e.form) && e.id !== f?.enemyId && BODIES.some((b) => !b.elite && b.id === e.body && b.forms.includes(e.form)));
    for (const e of regulars) {
      const b = BODIES.find((x) => !x.elite && x.id === e.body && x.forms.includes(e.form))!;
      if (part !== undefined && b.part !== part) continue;
      const reach = Math.max(e.radius, b.body.drawnL);
      const under = st.shapes.filter((s) => shapeTouches(s.shape, e.pos, reach)).length, on = st.hazards.filter((s) => shapeTouches(s.shape, e.pos, reach)).length;
      const lately = swept.filter((s) => shapeTouches(s.shape, e.pos, reach)).length + fell.filter((h) => !clear(e, h)).length;
      if (under > 0 || on > 0 || struck.has(e.id) || lately > 0) continue;
      if (!inside(e) || !clear(e, st.rider) || (lord !== undefined && !clear(e, lord))) continue;
      if (ring !== null && Math.hypot(e.pos.x - ring.x, e.pos.y - ring.y) > ring.r - e.radius) continue;
      show(0);
      const h = handed.find((it) => it.id === e.id);
      if (!h) continue;
      if (key !== undefined ? h.key !== key : h.key.split(KEY_JOIN)[0] !== WALKING) continue;
      const px = (x: number, y: number): { px: number; py: number } => ({ px: width / 2 + (x - v.x) * k, py: height / 2 + (y - v.y) * k });
      return {
        tick: now, clockS: now / hz, id: e.id, look: e.body, form: e.form, part: b.part, x: e.pos.x, y: e.pos.y, ...px(e.pos.x, e.pos.y), radiusPx: e.radius * k, pxPerL: k, ...zoomOf(v), stood, key: h.key,
        card: f?.card ?? '', fight: f?.fight ?? -1, lord: f?.enemyId ?? -1, ring: ring === null ? null : { ...px(ring.x, ring.y), rPx: ring.r * k, r: ring.r }, base: { w: v.base.w, h: v.base.h, hudTop: v.base.hudTop }, paintedInView: regulars.filter(inside).length,
        clear: { weaponShapes: under, hazards: on, hit: struck.has(e.id), entryMarks: marks === null ? 0 : marks.marks.length, lately },
      };
    }
  }
  return null;
}
/**
 * Ride on, a tick at a time, until a painted body stands well inside the view and clear of the knight
 * (rideToFrozen's framing) as the proof asks: `elite`, an elite (who wears a health mark); `danger`, a body
 * whose place lies in a mark of danger on the ground that still warns (a hazard of the rules in its tell,
 * whoever made it), and has for `into` ticks; `line`, a body the border of such a mark crosses (its place outside
 * the mark, its own circle of the rules touching it: the mark's pale line runs by its feet). At most `seconds` more of the rules' clock. What was found, or
 * null. For the stand-in of `standIn`. `parts`: only a body of one of these parts (the baked edge's proof asks a baked one).
 */
function rideToTell(seconds: number, into: number, want: 'elite' | 'danger' | 'line', parts?: readonly string[]): { tick: number; clockS: number; id: number; look: string; form: string; part: string; x: number; y: number; pxPerL: number; tells: { id: number; attack: string; phase: string; liveAt: number; ownerId: number }[] } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = sim.state.clock.tick + seconds * hz;
  const since = new Map<number, number>();
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
    const inside = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(e.pos.y - v.y) < (INSIDE * height) / k / 2;
    const under = (e: { pos: { x: number; y: number } }) => st.hazards.filter((h) => h.phase === 'tell' && shapeTouches(h.shape, e.pos, 0));
    // `line`: the mark's border crosses the body's own circle of the rules (its place outside the mark, its circle touching it)
    const onLine = (e: { pos: { x: number; y: number }; radius: number }) => st.hazards.filter((h) => h.phase === 'tell' && shapeTouches(h.shape, e.pos, e.radius) && !shapeTouches(h.shape, e.pos, 0));
    const marks = want === 'line' ? onLine : under;
    const asked = st.enemies.filter((e) => e.hp > 0 && BODIES.some((b) => b.id === e.body && b.forms.includes(e.form) && (parts === undefined || parts.includes(b.part))) && (want === 'elite' ? e.form === 'elite' : marks(e).length > 0));
    for (const id of since.keys()) if (!asked.some((e) => e.id === id)) since.delete(id);
    for (const e of asked) {
      if (!since.has(e.id)) since.set(e.id, now);
      if (now - since.get(e.id)! < into || !inside(e) || Math.hypot(e.pos.x - v.x, e.pos.y - v.y) < Math.min(v.w, v.h) * CLEAR) continue;
      const b = BODIES.find((x) => x.id === e.body && x.forms.includes(e.form))!;
      const tells = marks(e).map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, liveAt: h.liveAt, ownerId: h.ownerId }));
      return { tick: now, clockS: now / hz, id: e.id, look: e.body, form: e.form, part: b.part, x: e.pos.x, y: e.pos.y, pxPerL: k, tells };
    }
  }
  return null;
}

/**
 * A STAND-IN OF A PROOF, said as one on every sheet that shows it: the body `id` is drawn as the rules would
 * show it frozen at this tick (Enemy.shown holds `frozen`, E14; Enemy.stunUntil past the tick), in a COPY of
 * the state that is handed to the scene for the picture alone. The run's own state is not touched: the rules
 * hold no Freeze there. `null` ends it (standIn). What a proof says of such a picture it reads from the picture.
 */
let staged: number | null = null;
/** The middle of the page's own view over a solid, in L (viewOver); null: the rules' view as it stands. */
let over: { x: number; y: number } | null = null;
/**
 * Ride on, a tick at a time, from where the run stands, until THE FIGHT'S BODY (state.boss, its `enemyId`) stands
 * in another step of its fight than it stood in (BossFight.pose, the word the scene hands a painter as the
 * item's `state`) or in another phase, then `more` ticks on while that step lasts; at most `seconds` more of the
 * rules' clock. Nothing is drawn on the way. The step and the phase reached, the fight's card and its place in the
 * level's list, the tick they began at and the tick the run stands at; null where the run ended or the time ran out. For a lord's stills in his own level
 * (lord-still.mjs): the page looks, the rules are not touched.
 */
function rideToPose(seconds: number, more: number): { pose: string; phase: number; since: number; tick: number; id: number; open: boolean; hp: number; card: string; fight: number } | null {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const said = (): string => { const f = sim.state.boss; return f ? `${f.pose ?? ''}/${f.phase ?? 1}` : ''; };
  const from = said();
  let since = -1;
  let reached: { pose: string; phase: number; id: number; open: boolean; card: string; fight: number } | null = null;
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.run.end !== null) return null;
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const f = sim.state.boss;
    if (reached === null) {
      const now = said();
      if (!f || now === from || (f.pose ?? '') === '') continue;
      since = sim.state.clock.tick;
      reached = { pose: f.pose ?? '', phase: f.phase ?? 1, id: f.enemyId, open: f.open, card: f.card, fight: f.fight };
    }
    // `more` ticks on, or sooner where the step is over before them (the still is then of the next step's first tick, and says the step asked)
    if (sim.state.clock.tick - since >= more || said() !== `${reached.pose}/${reached.phase}`) {
      const e = sim.state.enemies.find((x) => x.id === reached!.id);
      return { ...reached, open: f?.open ?? reached.open, since, tick: sim.state.clock.tick, hp: e?.hp ?? 0 };
    }
  }
  return null;
}

/**
 * THE FIGHT'S BODY AS THE RULES HOLD IT at the tick the run stands at (state.boss and its `enemyId`): the fight's
 * card and pose, the body's place in L and in px of the window's picture, its own word of where it is
 * (Enemy.pose: 'air', 'out', or none on the ground), whether a weapon reaches it, its act, and of the bag of a
 * role of the kit what a still's legend says (the attack, the dive, a crash). Read, never written: for the stills
 * of a boss that flies (battlement-still.mjs). null where no fight stands or its body is gone.
 */
function fightBody(): { tick: number; card: string; fight: number; pose: string; id: number; x: number; y: number; px: number; py: number; pxPerL: number; air: string; targetable: boolean; hp: number; act: { state: string; since: number; until: number; card: string } | null; attack: string; from: number; until: number; loop: number; dive: number; crashed: boolean } | null {
  const sim = need(), f = sim.state.boss;
  if (!f) return null;
  const e = sim.state.enemies.find((x) => x.id === f.enemyId);
  if (!e || e.gone) return null;
  const v = sim.state.view, k = Math.max(width / v.w, height / v.h);
  const bag = Object.values(f.own as Record<string, unknown>).find((o): o is Record<string, unknown> => typeof o === 'object' && o !== null && 'attack' in o && 'air' in o) ?? {};
  const act = e.act ? { state: e.act.state, since: e.act.since, until: e.act.until, card: e.act.card ?? '' } : null;
  return {
    tick: sim.state.clock.tick, card: f.card, fight: f.fight, pose: f.pose ?? '', id: e.id, x: e.pos.x, y: e.pos.y, px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, pxPerL: k,
    air: e.pose ?? '', targetable: e.targetable !== false, hp: e.hp, act,
    attack: typeof bag['attack'] === 'string' ? bag['attack'] : '', from: typeof bag['from'] === 'number' ? bag['from'] : -1, until: typeof bag['until'] === 'number' ? bag['until'] : -1, loop: typeof bag['loop'] === 'number' ? bag['loop'] : 0, dive: typeof bag['dive'] === 'number' ? bag['dive'] : 0, crashed: bag['crashed'] === true,
  };
}

/**
 * The bodies of the look `look` as the rules hold them at this tick (a sweep's flock: crow-still.mjs), each where
 * the window draws its ground point, with its act's word, the tick its flock formed and whether its ground point
 * lies in the view. Nothing of the rules is touched.
 */
function flockOf(look: string): { tick: number; pxPerL: number; bodies: { id: number; state: string; until: number; formed: number; form: string; px: number; py: number; vx: number; vy: number; radius: number; inView: boolean }[] } {
  const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
  const bodies = st.enemies.filter((e) => e.body === look && !e.gone).map((e) => ({
    id: e.id, state: e.act ? e.act.state : '', until: e.act ? e.act.until : -1, formed: e.spawnTick, form: e.form,
    px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, vx: e.vel.x, vy: e.vel.y, radius: e.radius,
    inView: Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2,
  }));
  return { tick: st.clock.tick, pxPerL: k, bodies };
}

function standIn(id: number | null): void { staged = id; }

/**
 * THE BODIES THE RULES HOLD AT THE TICK THE RUN STANDS AT (Enemy.stunUntil), each with its place on the canvas, for the
 * stills of a real Freeze of the whole screen (the lead's order of Dec 6, 2026, 8:18 AM MT: "a real level with a Freeze
 * at its fullest"): the Stillwater Phial (src/sim/field/index.ts asks every ordinary body on screen the Freeze once),
 * touched in a stored ride that the page plays (startReplay, replayTo). `baked`: its part holds its dark edge in its
 * keys, so the veil of the ice is its own picture in the ice's colour (../regular.ts). Read, nothing written.
 */
type HeldBody = { id: number; look: string; form: string; part: string | null; baked: boolean; until: number; px: number; py: number; radiusPx: number; inView: boolean };
function heldNow(): { tick: number; clockS: number; pxPerL: number; enemies: number; inView: number; phials: number; held: HeldBody[] } {
  const st = need().state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
  const inView = (e: { pos: { x: number; y: number } }): boolean => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2;
  const live = st.enemies.filter((e) => !e.gone && e.hp > 0);
  const half = stagedHalf ? halfOf(st) : null;
  const held = live.filter((e) => e.stunUntil > now || stagedAll || (half !== null && half.has(e.id))).map((e): HeldBody => {
    const b = BODIES.find((x) => x.id === e.body && x.forms.includes(e.form));
    return { id: e.id, look: e.body, form: e.form, part: b ? b.part : null, baked: b ? BAKED_PARTS.has(b.part) : false, until: e.stunUntil, px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, radiusPx: e.radius * k, inView: inView(e) };
  });
  return { tick: now, clockS: now / settingNumber('sim_step_hz'), pxPerL: k, enemies: live.length, inView: live.filter(inView).length, phials: st.field.pickups.filter((p) => p.kind === PICKUP.phial).length, held };
}
/**
 * A STAND-IN OF THE PAGE, said wherever it is used: every living body shown frozen in a COPY of the state (as standIn
 * does one), for the cost of a Freeze fuller than any stored ride gives. The run's state is not touched.
 */
let stagedAll = false;
function standInAll(on: boolean): void { stagedAll = on; }
/**
 * A STAND-IN OF THE PAGE, said wherever it is used: THE SCENE IS TOLD THE HOLD (the keeper's row O1216;
 * work/manager/BUILD-56.md l.12: "THE FRAME'S TIME HOLDS WHERE EVERY HELD BODY ON SCREEN THAWS ON ONE TICK."). The
 * scene dates a thaw by what its own `tick` saw (src/scenes/level/bodies.ts, thawAt: the first tick the word of the
 * ice is gone from a body SEEN held), and standInAll shows a picture alone. So the scene's `tick` is called once more
 * for the tick the run stands at, with the COPY in which every living body is shown frozen and with no event: the next
 * step of the ride, the stand-in lifted, is then the thaw of them all on one tick, dated by the scene itself. The
 * run's state is not touched. Answers how many bodies the copy shows held.
 */
function standInSeen(): number {
  if (!stagedAll) throw new Error('standInSeen tells the scene the hold of standInAll: call bodiesDev.standInAll(true) first');
  const copy = pictured();
  scene.tick(copy, []);
  return copy.enemies.filter((e) => !e.gone && e.hp > 0).length;
}
/**
 * A STAND-IN OF THE PAGE, said wherever it is used: A PACK HALF FROZEN (the keeper's row O1216; work/manager/BUILD-53.md
 * point 6 (d): "a pack of a level's own size, half of it frozen"): every second living body, counted in the order of the
 * rules' ids, shown frozen in a COPY of the state, so that a held body stands beside a free one. The run's state is not
 * touched. `packNow` reads every living body in view with its place on the canvas and whether the picture shows it held.
 */
const EVERY_SECOND = 2;
let stagedHalf = false;
function standInHalf(on: boolean): void { stagedHalf = on; }
function halfOf(state: State): Set<number> {
  const live = state.enemies.filter((e) => !e.gone && e.hp > 0).map((e) => e.id).sort((a, b) => a - b);
  return new Set(live.filter((_, i) => i % EVERY_SECOND === 0));
}
type PackBody = { id: number; look: string; form: string; part: string | null; baked: boolean; held: boolean; px: number; py: number; radiusPx: number };
function packNow(): { tick: number; pxPerL: number; inView: PackBody[] } {
  const st = need().state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
  const half = stagedHalf ? halfOf(st) : null;
  const inView = st.enemies.filter((e) => !e.gone && e.hp > 0 && Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).map((e): PackBody => {
    const b = BODIES.find((x) => x.id === e.body && x.forms.includes(e.form));
    return { id: e.id, look: e.body, form: e.form, part: b ? b.part : null, baked: b ? BAKED_PARTS.has(b.part) : false, held: e.stunUntil > now || stagedAll || (half !== null && half.has(e.id)), px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, radiusPx: e.radius * k };
  });
  return { tick: now, pxPerL: k, inView };
}

/**
 * THE WAYS OF THE VEIL ON A HELD BAKED BODY, for a measure of what the added lay costs and a trial beside it (the lead's
 * order of Dec 6, 2026, 8:18 AM MT). The painter of every body the run holds is wrapped by the page; the wrap hands the
 * painter a sink that is the scene's own but for `picture`:
 *   'built'  every picture goes on as the painter laid it (the game: the body in the ice's colour, and over a danger
 *            mark alone the same picture ADDED: ../regular.ts);
 *   'tint'   the painter's added picture is dropped (the colour alone on every body);
 *   'all'    THE FIFTH WAY ON EVERY HELD BAKED BODY, as it was built before its cost was measured: the painter's own
 *            added picture is dropped, and after each held baked body's picture the same picture is laid ADDED at
 *            the wash's strength clear of a mark (../ice.ts, iceVeil);
 *   'shape'  the trial: as 'all', but what is added is the frame's SHAPE in the ice's colour (the sink's `shapeOf`):
 *            the ice's colour and not the body's own; a sink that makes no shape (the scene's measuring one, which
 *            draws nothing) is handed the picture;
 *   'game'   no wrap at all: the painters as they were named.
 * The wrap's own cost is 'built' beside 'game'. Nothing of the run or of the painters is changed.
 */
type VeilWay = 'game' | 'built' | 'tint' | 'all' | 'shape';
let veilWrapped: { look: string; form: string; was: WorldPainter }[] = [];
function veilWay(way: VeilWay): { wrapped: number; frost: number } {
  for (const w of veilWrapped) register('enemy', w.look, w.form, w.was);
  veilWrapped = [];
  veilFrost = 0;
  if (way === 'game') return { wrapped: 0, frost: 0 };
  const sinks = new WeakMap<WorldSink, WorldSink>();
  const share = iceVeil(frameInfo, false).alpha;
  const of = (sink: WorldSink): WorldSink => {
    let made = sinks.get(sink);
    if (made) return made;
    made = Object.create(sink) as WorldSink;
    (made as { picture: WorldSink['picture'] }).picture = (name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot) => {
      if (isFrost(name, tint, add)) {
        if (way === 'built') { veilFrost++; sink.picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot); }
        return;
      }
      sink.picture(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot);
      if ((way === 'all' || way === 'shape') && add !== true && isTinted(name, tint)) {
        veilFrost++;
        if (way === 'shape' && sink.shapeOf) sink.shapeOf(name, x, y, sx, sy, rot, tint, alpha * share, ax, ay, true);
        else sink.picture(name, x, y, sx, sy, rot, tint, alpha * share, ax, ay, true, cutFoot);
      }
    };
    sinks.set(sink, made);
    return made;
  };
  for (const key of new Set(need().state.enemies.map((e) => `${e.body} ${e.form}`))) {
    const [look, form] = key.split(' ') as [string, string];
    const was = lookFor('enemy', look, form);
    if (was === null) continue;
    veilWrapped.push({ look, form, was });
    register('enemy', look, form, (item, sink) => was(item, of(sink)));
  }
  return { wrapped: veilWrapped.length, frost: 0 };
}
/** The added pictures of the veil laid since veilWay was last called: the painter's own ('built') or the wrap's ('all', 'shape'). */
let veilFrost = 0;

/**
 * THE SIGHT'S GLINT OFF, OR COUNTED, for a still of a tell BEFORE the glint was laid beside the same tick as the game
 * lays it now (../sight.ts; the lead's order bod166 of Dec 10, 2026, 1:40 AM MT). The painter of every body of the
 * run whose part names a sight is wrapped by the page; the wrap hands the painter a sink that is the scene's own but
 * for `add`: the glint's shapes (the effects' painter's sightGlint lays diamonds and a disc; a painted body lays no
 * other shape of those kinds) are counted, and under 'off' not laid. 'game': no wrap at all.
 * Nothing of the run or of the painters is changed.
 */
type GlintWay = 'game' | 'off' | 'count';
const GLINT_SHAPES: readonly string[] = ['diamond', 'disc'];
let glintWrapped: { look: string; form: string; was: WorldPainter }[] = [];
let glintShapes = 0;
/** The glint's shapes laid in the draw, body by body of the run (its id); the body the painter is asked for now. */
let glintOf = new Map<number, number>();
let glintNow = -1;
function glint(way: GlintWay): { wrapped: number } {
  for (const w of glintWrapped) register('enemy', w.look, w.form, w.was);
  glintWrapped = [];
  glintShapes = 0;
  glintOf = new Map();
  if (way === 'game') return { wrapped: 0 };
  // a sink of the page's own at each asking, whole (./whole-sink.ts): the scene's sink of the draw holds its fields as
  // its own, its measuring sink holds its functions by its kind and keeps its top in itself
  const of = (sink: WorldSink): WorldSink => {
    const measuring = measuresTop(sink);
    return { ...wholeSink(sink), add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
      // counted in the draw alone: the scene asks the painter outside it too, for the rise of a health mark (measuresTop)
      if (GLINT_SHAPES.includes(shape)) { if (!measuring) { glintShapes++; glintOf.set(glintNow, (glintOf.get(glintNow) ?? 0) + 1); } if (way === 'off') return; }
      sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
    } };
  };
  const sighted = new Set(BODIES.filter((b) => sightOf(b.part) !== null).map((b) => b.id));
  for (const key of new Set(need().state.enemies.map((e) => `${e.body} ${e.form}`))) {
    const [look, form] = key.split(' ') as [string, string];
    if (!sighted.has(look)) continue;
    const was = lookFor('enemy', look, form);
    if (was === null) continue;
    glintWrapped.push({ look, form, was });
    register('enemy', look, form, (item, sink) => { glintNow = item.id; was(item, of(sink)); });
  }
  return { wrapped: glintWrapped.length };
}
/** The glint's shapes handed by a wrapped painter since `glint` was last called (six a glint: ../../effects/shots.ts). */
/** The glint's shapes counted since `glint` was set: of the body `id` of the run, or of all where none is named. */
function glintSeen(id?: number): number { return id === undefined ? glintShapes : glintOf.get(id) ?? 0; }

/**
 * THE GRAPHICS CALLS OF THE PAGE'S CANVAS, counted (as the scene's own flash page counts them: src/scenes/level/dev/
 * flash.ts, read and not written): each draw call and its indices. `glCalls(true)` sets the count to nothing first.
 */
const drawn = { draws: 0, indices: 0, frost: 0 };
let glHooked = false;
function glCalls(zero = false): { draws: number; indices: number; frost: number } {
  if (!glHooked) {
    glHooked = true;
    const g = canvas.getContext('webgl2');
    if (!g) throw new Error('The page found no WebGL 2 context on its canvas');
    const de = g.drawElements.bind(g);
    g.drawElements = (m, c, t, o) => { drawn.draws++; drawn.indices += c; de(m, c, t, o); };
    const da = g.drawArrays.bind(g);
    g.drawArrays = (m, f, c) => { drawn.draws++; drawn.indices += c; da(m, f, c); };
    const dei = g.drawElementsInstanced.bind(g);
    g.drawElementsInstanced = (m, c, t, o, n) => { drawn.draws++; drawn.indices += c * n; dei(m, c, t, o, n); };
    const dai = g.drawArraysInstanced.bind(g);
    g.drawArraysInstanced = (m, f, c, n) => { drawn.draws++; drawn.indices += c * n; dai(m, f, c, n); };
  }
  const out = { draws: drawn.draws, indices: drawn.indices, frost: veilFrost };
  if (zero) { drawn.draws = 0; drawn.indices = 0; veilFrost = 0; }
  return out;
}
/** `n` pictures of the state in hand, one after another (the script times the call from outside: the page reads no clock); 0: a call that draws nothing. */
function pictures(n: number, alpha: number): number {
  for (let i = 0; i < n; i++) show(alpha);
  return n;
}
function pictured(): State {
  const state = need().state;
  if (staged === null && over === null && !stagedAll && !stagedHalf) return state;
  const copy = structuredClone(state);
  const half = stagedHalf ? halfOf(state) : null;
  if (stagedAll || half !== null) for (const e of copy.enemies) {
    if (e.gone || e.hp <= 0 || !(stagedAll || half!.has(e.id))) continue;
    e.shown = [...(e.shown ?? []).filter((w) => w !== FROZEN_ITEM.look), FROZEN_ITEM.look] as typeof e.shown;
    e.stunUntil = Math.max(e.stunUntil, copy.clock.tick + 1);
  }
  // the page's view over a solid: the copy's rectangle is moved, the rules' own is not (the scene shows a state
  // "shown by hand" at its view as it stands, src/scenes/level/model.ts cameraAt)
  if (over !== null) { copy.view.x = over.x; copy.view.y = over.y; }
  if (staged === null) return copy;
  const e = copy.enemies.find((x) => x.id === staged);
  if (!e) throw new Error(`the page staged a Freeze on body ${staged}, which the rules do not hold`);
  e.shown = [...(e.shown ?? []).filter((w) => w !== FROZEN_ITEM.look), FROZEN_ITEM.look] as typeof e.shown;
  e.stunUntil = Math.max(e.stunUntil, copy.clock.tick + 1);
  return copy;
}

/** The page's framing: the middle share of the view a body must lie in to be well inside it. No number of the game. */
const INSIDE = 0.7;
/** The page's framing: the least way from the view's middle, as a share of its shorter side. No number of the game. */
const CLEAR = 1 / 8;
/** The clip of a body in its walk, and the sign between a key's clip and its count in a part's frame names (part.json: `move-1`). */
const WALKING: ClipName = 'move';
const KEY_JOIN = '-';

/**
 * The camera as the rules hold it at this tick (State.view): the pixels a L of the window with no zoom (the view's
 * own `base`) and the rules' zoom. In a fight's ring the rules widen the view (src/sim/rider/index.ts, camera):
 * the pixels a L drawn are then the window's over the zoom, so a proof names the zoom beside the window
 * (the lead's mail of Dec 4, 2026, 1:48 AM MT).
 */
function zoomOf(v: State['view']): { basePxPerL: number; zoom: number } {
  return { basePxPerL: Math.max(width / v.base.w, height / v.base.h), zoom: v.zoom };
}

/** Where one body was handed to the painter at the last picture: its place in L and in px from the canvas' corner. */
function where(id: number): { x: number; y: number; px: number; py: number; pxPerL: number; basePxPerL: number; zoom: number; dead: boolean; facing: number; state: string | undefined; until: number | undefined; card: string | undefined; key: string; flash: boolean } | null {
  const h = handed.find((it) => it.id === id);
  if (!h) return null;
  const v = need().state.view, k = Math.max(width / v.w, height / v.h);
  return { x: h.x, y: h.y, px: width / 2 + (h.x - v.x) * k, py: height / 2 + (h.y - v.y) * k, pxPerL: k, ...zoomOf(v), dead: h.dead, facing: h.facing, state: h.state, until: h.until, card: h.card, key: h.key, flash: h.flash === true };
}

/**
 * THE LEVEL'S SOLIDS OF THE TICK THE RUN STANDS AT (state.field.solids: the rules' own list, read and not written), each
 * with its shape in L and in px from the canvas' corner as the last picture's view lays the ground. For the outline's
 * judge (assets-src/body-common/outline-judge.py): a place of the floor's still where a body's ground point would lie
 * inside a solid grown by the body's radius is a place the rules forbid (game-plan/BALANCE-feel.md l.326), and no number
 * of the judge is held against it. A solid a lord's ring cleared (`cleared`) stops no body and is said so.
 */
function solids(): { tick: number; pxPerL: number; over: { x: number; y: number } | null; rider: { px: number; py: number }; solids: { id: number; class: string; cleared: boolean; shape: NonNullable<State['field']['solids']>[number]['shape']; px: { x: number; y: number; hx: number; hy: number; r: number } }[] } {
  const st = need().state, v = over === null ? st.view : { ...st.view, x: over.x, y: over.y }, k = Math.max(width / v.w, height / v.h);
  return {
    tick: st.clock.tick, pxPerL: k, over,
    rider: { px: width / 2 + (st.rider.pos.x - v.x) * k, py: height / 2 + (st.rider.pos.y - v.y) * k },
    solids: (st.field.solids ?? []).map((o) => ({
      id: o.id, class: o.class, cleared: o.clearedAt !== undefined, shape: o.shape,
      px: { x: width / 2 + (o.shape.x - v.x) * k, y: height / 2 + (o.shape.y - v.y) * k, hx: o.shape.kind === 'capsule' ? o.shape.hx * k : 0, hy: o.shape.kind === 'capsule' ? o.shape.hy * k : 0, r: o.shape.r * k },
    })),
  };
}
/**
 * THE PAGE'S VIEW OVER A SOLID (the lead, Dec 6, 2026, 1:59 AM MT: "a still that holds a solid at the closer view"): at the
 * closer view no solid of the level stands in the window of the run's first tick (MEASURED by the judge on b3531f06), so
 * the walk round the solids had nothing to walk. This sets the PICTURE's view, same size, with its middle on the middle of
 * the level's solid of the id asked; the rules' state is read and not written (a copy is shown), the tick stays, and
 * `solids` says every place in px of that picture. null: the rules' view again. A view that would cross a wall of the
 * level (state.field.bounds), which the rules' own view may never show so, is refused.
 */
function viewOver(id: number | null): { id: number; class: string; x: number; y: number; fromRiderL: number } | null {
  if (id === null) { over = null; return null; }
  const st = need().state, v = st.view;
  const o = (st.field.solids ?? []).find((x) => x.id === id);
  if (!o) throw new Error(`the level holds no solid ${id}`);
  const b = st.field.bounds;
  if (b !== undefined && ((b.x0 !== null && o.shape.x - v.w / 2 < b.x0) || (b.x1 !== null && o.shape.x + v.w / 2 > b.x1) || (b.y0 !== null && o.shape.y - v.h / 2 < b.y0) || (b.y1 !== null && o.shape.y + v.h / 2 > b.y1))) {
    throw new Error(`a view over solid ${id} would cross a wall of the level`);
  }
  over = { x: o.shape.x, y: o.shape.y };
  return { id: o.id, class: o.class, x: o.shape.x, y: o.shape.y, fromRiderL: Math.hypot(o.shape.x - st.rider.pos.x, o.shape.y - st.rider.pos.y) };
}
/**
 * The radius in L the rules stop a ground body of the data's id and form at (the same the rules give it: bodyDef of
 * src/sim/enemies/bodies.ts for a regular, an elite and a named elite; a giant's and a boss's by the settings the
 * rules read for them, src/sim/field/solids.ts l.587). Read by name; nothing typed.
 */
function groundRadius(id: string, form: string): number {
  if (form === 'giant') return settingNumber('enemy_giant_body_radius_L');
  // a lord's body is of the scene's form `boss` and of a radius of its own (src/sim/field/solids.ts l.587: enemy_lord_body_radius_L)
  if (form === LORD_FORM && LORD_ROWS.some((l) => l.id === id)) return settingNumber('enemy_lord_body_radius_L');
  if (form === 'boss') return settingNumber('enemy_boss_body_radius_L');
  return bodyDef(buildData(), id as Parameters<typeof bodyDef>[1], form as EnemyForm).radius;
}

/** One picture on the canvas; what the scene's view counted for it. */
function show(alpha: number): { parts: number; pool: number; dynamicShapes: number; pictures: number; standIns: number } {
  handed = [];
  flashLaid = noFlash();
  scene.setDiagnostic('none');
  scene.draw(pictured(), alpha);
  stage.renderer.render(top);
  finish(stage);
  return { ...(scene as LevelView).counts(), standIns: scene.standIns().length };
}

/** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
function png(alpha: number): string {
  show(alpha);
  return canvas.toDataURL('image/png');
}

// ---- the flag of a hit, step by step (the lead's row of Dec 6, 2026, 2:14 PM MT: a boss that stands white) ----
/**
 * Play the stored ride on to `steps`, and after each step ask the scene its list (its `draw`, with no picture
 * rendered) and note what it hands the painter of `look` and `form`: '1' the item carries the flag of a hit
 * (FLAG.flash, the scene's: src/scenes/level/model.ts), '0' it does not, '-' no such item was handed (none lives, or
 * the scene lists none). The painter is the game's own and is called as ever; the note is read beside it.
 */
function flagsThrough(steps: number, look: string, form: string): { from: number; to: number; said: string } {
  need();
  if (replayInputs === null) throw new Error('No stored ride is started: call bodiesDev.startReplay first');
  const was = lookFor('enemy', look, form);
  if (was === null) throw new Error(`No painter is registered for the enemy "${look}" of form "${form}"`);
  let seen = '-';
  register('enemy', look, form, (it, s) => { seen = (it.flags & FLAG.flash) !== 0 ? '1' : '0'; was(it, s); });
  const from = replayed;
  let said = '';
  try {
    while (replayed < steps) {
      replayTo(replayed + 1);
      seen = '-';
      scene.setDiagnostic('none');
      scene.draw(pictured(), 0);
      said += seen;
    }
  } finally { register('enemy', look, form, was); }
  return { from, to: replayed, said };
}

// ---- the crowd at its fullest (the lead's row of Dec 6, 2026, 2:14 PM MT: the crowd at the size of the upright phone) ----
/**
 * Play the stored ride on to `steps` and say at which of the steps played the most living bodies stand with their
 * ground point in the view (the first such step), and how many. The rules are read; nothing is drawn.
 */
function fullestThrough(steps: number): { from: number; to: number; step: number; inView: number } {
  const sim = need();
  if (replayInputs === null) throw new Error('No stored ride is started: call bodiesDev.startReplay first');
  const from = replayed;
  let step = replayed, most = -1;
  while (replayed < steps) {
    replayTo(replayed + 1);
    const v = sim.state.view;
    const n = sim.state.enemies.filter((e) => !e.gone && e.hp > 0 && Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length;
    if (n > most) { most = n; step = replayed; }
  }
  return { from, to: replayed, step, inView: most };
}
/** The living bodies whose ground point lies in the view at the tick the run stands at, each where the window draws it. Read, nothing written. */
function crowdNow(): { tick: number; pxPerL: number; bodies: { id: number; look: string; form: string; px: number; py: number; radiusPx: number }[] } {
  const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
  const bodies = st.enemies.filter((e) => !e.gone && e.hp > 0 && Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2)
    .map((e) => ({ id: e.id, look: e.body, form: e.form, px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, radiusPx: e.radius * k }));
  return { tick: st.clock.tick, pxPerL: k, bodies };
}

/**
 * THE WAYS THE PAGE CAN LAY A BOSS'S HIT, for the sheet of that row (nothing of the game is changed: a lever of this
 * page round the painter of `look` and `form`):
 *  - 'built': the game's own. Since the lead's ruling of Dec 6, 2026, 3:36 PM MT that is the capped pulse on a
 *    body of the form boss with Flashing on (plan.ts, HIT_CAPPED_FORM, hitLookOf; index.ts, bodyLines).
 *  - 'white': the whole white shape while the scene's flag stands, as it stood before that ruling: the line's
 *    painter asked by itself, not as a body of its form (index.ts, plainLines).
 * `bossHitSaid`: what the lever saw of the scene's flag since it was set, a step a sign ('1' the flag, '0' none).
 */
type BossHit = 'built' | 'white';
let bossHitWas: { look: string; form: string; was: WorldPainter } | null = null;
let bossHitNote = '';
function bossHit(look: string, form: string, way: BossHit): { way: BossHit } {
  if (bossHitWas !== null) { register('enemy', bossHitWas.look, bossHitWas.form, bossHitWas.was); bossHitWas = null; }
  bossHitNote = '';
  const was = lookFor('enemy', look, form);
  if (was === null) throw new Error(`No painter is registered for the enemy "${look}" of form "${form}"`);
  let lays = was;
  if (way === 'white') {
    const line = plainLines().find((l) => l.look === look && l.form === form);
    if (!line) throw new Error(`The bodies name no line for the enemy "${look}" of form "${form}"`);
    // the book the page's own painters read (load, above)
    lays = line.painter(pageBook);
  }
  bossHitWas = { look, form, was };
  let at = -Infinity;
  register('enemy', look, form, (it, s) => {
    // a step is noted once, by the tick of the sink that draws; the sink the scene measures a body's top into
    // (src/scenes/level/measure.ts: asked outside the draw, at a moment that may not be the picture's) is not noted
    const now = s.now;
    if (now !== undefined && now !== at && !measuresTop(s)) {
      at = now;
      bossHitNote += (it.flags & FLAG.flash) !== 0 ? '1' : '0';
    }
    lays(it, s);
  });
  return { way };
}
function bossHitSaid(): string { return bossHitNote; }
/**
 * WHAT THE REGISTER'S OWN LINE LAYS OF A REGULAR WITH A FURTHER PICTURE, IN THE REAL LEVEL (the mapper's row O1438:
 * the tougher form in the game itself, not in the page's stills). `partsOf()` lays a note round the painter the
 * register holds for each such look as the form `regular` (../index.ts, furtherPictures): nothing of the game is
 * changed, the painter is asked as it was with a sink that writes down the part of every frame it lays. The
 * scene's sink that measures a body's top outside the draw (src/scenes/level/measure.ts) is not noted.
 * `partsSaid()`: for each look, BY THE WORD OF THE BODY EACH ITEM NAMES (Enemy.tougher of the state's body with the
 * item's id: the lead's ruling of Dec 7, 2026, 9:40 AM MT, "the ONE gate that every drawn picture agrees with the word
 * of its body"): the draws noted, how many carried which `picture` ('none': the item named none) and how many frames
 * were laid of which part; `disagree`: the draws whose picture is not the one the body's word asks (the further
 * picture under the word, none without it); `noBody`: the draws whose item names no body of the state.
 */
type WordNote = { draws: number; pictures: Record<string, number>; parts: Record<string, number> };
type PartsNote = { first: string; further: string; picture: number; plain: WordNote; tougher: WordNote; disagree: number; noBody: number };
let partsWas: { look: string; form: string; was: WorldPainter }[] = [];
let partsNote: Record<string, PartsNote> = {};
/** The first tick a ride of rideToWords saw a living body carry the word, and the living regulars without it then; null: none yet. Begun anew by partsOf(). */
let wordHeld: { tick: number; waveS: number; plainHeld: number } | null = null;
function partsOf(): { look: string; form: string; first: string; further: string }[] {
  for (const w of partsWas) register('enemy', w.look, w.form, w.was);
  partsWas = [];
  partsNote = {};
  wordHeld = null;
  return furtherPictures().map((f) => {
    const was = lookFor('enemy', f.id, f.form);
    if (was === null) throw new Error(`No painter is registered for the enemy "${f.id}" of form "${f.form}"`);
    const first = PAINTED.find((b) => b.id === f.id)!.part;
    const fresh = (): WordNote => ({ draws: 0, pictures: {}, parts: {} });
    const note: PartsNote = partsNote[f.id] = { first, further: f.part, picture: f.picture, plain: fresh(), tougher: fresh(), disagree: 0, noBody: 0 };
    partsWas.push({ look: f.id, form: f.form, was });
    // the painter keeps the words it carries for the scene
    register('enemy', f.id, f.form, Object.assign(((it, sink) => {
      if (measuresTop(sink)) { was(it, sink); return; }
      const body = need().state.enemies.find((e) => e.id === it.id && e.body === f.id);
      if (!body) { note.noBody++; was(it, sink); return; }
      const word = body.tougher === true;
      const of = word ? note.tougher : note.plain;
      of.draws++;
      if (it.picture !== (word ? f.picture : undefined)) note.disagree++;
      const named = it.picture === undefined ? 'none' : String(it.picture);
      of.pictures[named] = (of.pictures[named] ?? 0) + 1;
      const picture: WorldSink['picture'] = (frame, ...rest) => {
        const part = frame.slice(0, Math.max(0, frame.indexOf('/')));
        of.parts[part] = (of.parts[part] ?? 0) + 1;
        sink.picture(frame, ...rest);
      };
      was(it, Object.assign(Object.create(sink) as WorldSink, { picture }));
    }) as WorldPainter, was));
    return { look: f.id, form: f.form, first, further: f.part };
  });
}
function partsSaid(): Record<string, PartsNote> { return partsNote; }
/** A body a ride seeks: a look and form, and the word its body carries (Enemy.tougher: 'tougher' with it, 'plain' without). */
type Sought = { look: string; form: string; word: 'plain' | 'tougher' };
const wordOf = (e: { tougher?: true }): 'plain' | 'tougher' => (e.tougher === true ? 'tougher' : 'plain');
/**
 * Ride on, a tick at a time, from where the run stands, until a living body of one of the `sought` (look, form and
 * the body's own word) stands well inside the view (INSIDE of its width and height, as rideToFrozen's); at most to
 * `untilS` seconds of the rules' clock. Nothing is drawn on the way. With nothing sought: the ride to that second.
 * The one found, its id and the tick, or `found: null` with where the ride stopped; `held`: how many living bodies
 * of each of the sought the level then holds (none: the level has not sent it), by `<look> <word>`; `wordHeld`: the
 * first tick since partsOf() a living body carried the word, with the living regulars without it then.
 */
function rideToWords(untilS: number, sought: Sought[]): { found: (Sought & { tick: number; id: number }) | null; tick: number; waveS: number; end: string | null; held: Record<string, number>; wordHeld: typeof wordHeld } {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = untilS * hz;
  const lives = (e: { gone: boolean; hp: number }): boolean => !e.gone && e.hp > 0;
  const is = (e: State['enemies'][number], s: Sought): boolean => e.body === s.look && e.form === s.form && wordOf(e) === s.word && lives(e);
  const held = (): Record<string, number> => Object.fromEntries(sought.map((s) => [`${s.look} ${s.word}`, sim.state.enemies.filter((e) => is(e, s)).length]));
  while (sim.state.clock.tick < until && sim.state.run.end === null) {
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
    follow(sim.state);
    const st = sim.state, v = st.view;
    if (wordHeld === null && st.enemies.some((e) => e.tougher === true && lives(e))) {
      wordHeld = { tick: st.clock.tick, waveS: st.clock.wave / hz, plainHeld: st.enemies.filter((e) => e.form === 'regular' && e.tougher !== true && lives(e)).length };
    }
    for (const s of sought) {
      const e = st.enemies.find((x) => is(x, s) && Math.abs(x.pos.x - v.x) < (INSIDE * v.w) / 2 && Math.abs(x.pos.y - v.y) < (INSIDE * v.h) / 2);
      if (e) return { found: { ...s, tick: st.clock.tick, id: e.id }, tick: st.clock.tick, waveS: st.clock.wave / hz, end: null, held: held(), wordHeld };
    }
  }
  const st = sim.state;
  return { found: null, tick: st.clock.tick, waveS: st.clock.wave / hz, end: st.run.end === null ? null : String((st.run.end as { kind?: unknown }).kind ?? 'ended'), held: held(), wordHeld };
}
/** The living regulars of every look at the tick the run stands at, by the word of each body: those whose ground point lies in the view, and all the level holds. Read, nothing written. */
function wordsNow(): { tick: number; waveS: number; inView: { plain: number; tougher: number }; held: { plain: number; tougher: number } } {
  const st = need().state, v = st.view;
  const inView = { plain: 0, tougher: 0 }, held = { plain: 0, tougher: 0 };
  for (const e of st.enemies) {
    if (e.form !== 'regular' || e.gone || e.hp <= 0) continue;
    held[wordOf(e)]++;
    if (Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2) inView[wordOf(e)]++;
  }
  return { tick: st.clock.tick, waveS: st.clock.wave / settingNumber('sim_step_hz'), inView, held };
}
// ---- a tougher body under a hit, in the ice's hold and dying (the lead's order of Dec 7, 2026, 4:09 PM MT) ----
/**
 * WHAT THE REGISTER'S OWN LINE LAYS OF A REGULAR WITH A FURTHER PICTURE THROUGH ITS STATES, IN THE REAL LEVEL ("does it
 * keep its tougher look through each or fall to the first picture for a step?"). `statesOf()` lays a note round the
 * painter the register holds for each such look as the form `regular` (as partsOf: nothing of the game is changed).
 * `rideThroughStates` rides on a tick at a time and, from the first tick the level holds a body of such a look, asks
 * the scene its list on EVERY tick THREE times, under the player's Flashing on, reduced and off (the scene's own word:
 * flashingIs; no picture is kept: one is rendered every STATES_RENDER_S seconds of the rules and thrown away, see the ride). Each draw of such a body is noted by the word of its body (Enemy.tougher of the
 * state's body with the item's id; of a body the state holds no more, a dying one, the word it carried on the last
 * tick it lived, kept by this page) and by the state its item says:
 *   `flash`      the item carries the flag of a hit (FLAG.flash), the ice not holding it;
 *   `hit`        no flag, and the tick lies in its hit clip from the item's `hitAt` (the recoil after the flag, and
 *                the whole of it under Flashing off, where the scene sets no flag);
 *   `held`       the ice holds it (regular.ts, frozenOf); `heldFlash`: and its item carries the flag of a hit;
 *   `dying`      the item carries `deadAt` and its own death is not spent; `dyingHeld`: and the bit of the hold (it
 *                died inside a Freeze);
 *   `spent`      the item carries `deadAt` and its own death is spent: the tick stands at or past `deadAt` and the
 *                ticks of the death clip of its own row of the plan's table, under the bit of a hold or not. The scene
 *                lists it on (src/scenes/level/bodies.ts, deadBodyListedTicks) and its painter lays NOTHING of it
 *                (src/contracts/world.ts, WorldItem.deadAt; ../regular.ts). Named apart, so that `nothing` in any
 *                other state is a body that should have been drawn and was not (the lead's YES of Dec 7, 2026,
 *                10:36 PM MT; the mapper's row O2081). Told by the clock and the plan, not by what the painter laid;
 *   `leaving`    the item carries the flag of a body going off; `other`: none of these.
 * `wrong`: the draws whose `picture` is not the one the body's word asks, or that lay a frame or a made shape of the
 * other picture's part (a tougher body FALLEN to its first picture; a plain one risen to the further). `nothing`: the
 * draws that laid no frame of either part.
 */
type StateTag = 'flash' | 'hit' | 'held' | 'heldFlash' | 'dying' | 'dyingHeld' | 'spent' | 'leaving' | 'other';
const STATE_TAGS: readonly StateTag[] = ['flash', 'hit', 'held', 'heldFlash', 'dying', 'dyingHeld', 'spent', 'leaving', 'other'];
type FlashWord = 'on' | 'reduced' | 'off';
const FLASH_WORDS: readonly FlashWord[] = ['reduced', 'off', 'on'];
type StateNote = { draws: number; bodies: number; wrong: number; nothing: number; pictures: Record<string, number>; parts: Record<string, number>; firstTick: number | null };
type StateSeen = { id: number; look: string; word: 'plain' | 'tougher'; tag: StateTag; picture: number | undefined; x: number; y: number; into: number; of: number };
type StateBest = StateSeen & { tick: number; near: number; farL: number; px: number; py: number; radiusPx: number; pxPerL: number };
type StatesNote = { first: string; further: string; picture: number; said: Record<FlashWord, Record<'plain' | 'tougher', Record<StateTag, StateNote>>>; unknown: number; wrongAt: { tick: number; id: number; flashing: FlashWord; word: string; tag: StateTag; picture: number | undefined; parts: string[] }[]; best: Record<string, StateBest> };
let statesWas: { look: string; form: string; was: WorldPainter }[] = [];
let statesNote: Record<string, StatesNote> = {};
/** The Flashing the draw under way is made under, while a ride notes; null: the draw is not noted. */
let statesWord: FlashWord | null = null;
let statesSeen: StateSeen[] = [];
/** The word each body of such a look carried on the last tick it lived, and the first tick the ice held it. */
const statesWords = new Map<number, boolean>();
const statesRadius = new Map<number, number>();
const statesHeld = new Map<number, number>();
const statesIds = new Map<string, Set<number>>();
/** The seconds of the rules between two pictures a ride through the states renders and throws away. The page's own. */
const STATES_RENDER_S = 10;
/** How many of its draws that went wrong a look names one by one. The page's own. */
const WRONG_NAMED = 12;
function statesOf(): { look: string; form: string; first: string; further: string }[] {
  for (const w of statesWas) register('enemy', w.look, w.form, w.was);
  statesWas = [];
  statesNote = {};
  statesWords.clear();
  statesRadius.clear();
  statesHeld.clear();
  statesIds.clear();
  statesWord = null;
  return furtherPictures().map((f) => {
    const was = lookFor('enemy', f.id, f.form);
    if (was === null) throw new Error(`No painter is registered for the enemy "${f.id}" of form "${f.form}"`);
    const line = BODIES.find((b) => b.id === f.id && b.forms.includes(f.form))!;
    const first = line.part;
    const fresh = (): StateNote => ({ draws: 0, bodies: 0, wrong: 0, nothing: 0, pictures: {}, parts: {}, firstTick: null });
    const tags = (): Record<StateTag, StateNote> => Object.fromEntries(STATE_TAGS.map((t) => [t, fresh()])) as Record<StateTag, StateNote>;
    const note: StatesNote = statesNote[f.id] = { first, further: f.part, picture: f.picture, said: Object.fromEntries(FLASH_WORDS.map((w) => [w, { plain: tags(), tougher: tags() }])) as StatesNote['said'], unknown: 0, wrongAt: [], best: {} };
    statesWas.push({ look: f.id, form: f.form, was });
    register('enemy', f.id, f.form, Object.assign(((it, sink) => {
      if (measuresTop(sink)) { was(it, sink); return; }
      const now = need().state.clock.tick;
      const body = need().state.enemies.find((e) => e.id === it.id && e.body === f.id);
      const known = body ? body.tougher === true : statesWords.get(it.id);
      if (known === undefined) { if (statesWord !== null) note.unknown++; was(it, sink); return; }
      const word = known ? 'tougher' : 'plain';
      const dead = it.deadAt !== undefined, flag = (it.flags & FLAG.flash) !== 0, held = frozenOf(it);
      if (held && !statesHeld.has(it.id)) statesHeld.set(it.id, now);
      if (!held) statesHeld.delete(it.id);
      const tag: StateTag = dead ? (now - it.deadAt! >= line.body.clips.death.ticks ? 'spent' : (it.flags & FLAG.stunned) !== 0 ? 'dyingHeld' : 'dying') : held ? (flag ? 'heldFlash' : 'held') : flag ? 'flash'
        : it.hitAt !== undefined && now - it.hitAt < line.body.clips.hit.ticks ? 'hit' : (it.flags & FLAG.leaving) !== 0 ? 'leaving' : 'other';
      const into = dead ? now - it.deadAt! : held ? now - statesHeld.get(it.id)! : it.hitAt !== undefined ? now - it.hitAt : 0;
      statesSeen.push({ id: it.id, look: f.id, word, tag, picture: it.picture, x: it.x, y: it.y, into, of: dead ? line.body.clips.death.ticks : 0 });
      if (statesWord === null) { was(it, sink); return; }
      const of = note.said[statesWord][word][tag];
      of.draws++;
      if (of.firstTick === null) of.firstTick = now;
      const key = `${f.id} ${statesWord} ${word} ${tag}`;
      let ids = statesIds.get(key);
      if (!ids) { ids = new Set(); statesIds.set(key, ids); }
      ids.add(it.id);
      of.bodies = ids.size;
      const named = it.picture === undefined ? 'none' : String(it.picture);
      of.pictures[named] = (of.pictures[named] ?? 0) + 1;
      const mine = known ? f.part : first, other = known ? first : f.part;
      const laidOf = new Set<string>();
      const noted = (frame: string): void => {
        const part = frame.slice(0, Math.max(0, frame.indexOf('/')));
        of.parts[part] = (of.parts[part] ?? 0) + 1;
        laidOf.add(part);
      };
      const picture: WorldSink['picture'] = (frame, ...rest) => { noted(frame); sink.picture(frame, ...rest); };
      const over: Partial<WorldSink> = { picture };
      if (sink.shapeOf !== undefined) { const shapeOf = sink.shapeOf.bind(sink); over.shapeOf = (frame, ...rest) => { noted(frame); shapeOf(frame, ...rest); }; }
      was(it, Object.assign(Object.create(sink) as WorldSink, over));
      if (!laidOf.has(mine) && !laidOf.has(other)) of.nothing++;
      if (it.picture !== (known ? f.picture : undefined) || laidOf.has(other)) {
        of.wrong++;
        if (note.wrongAt.length < WRONG_NAMED) note.wrongAt.push({ tick: now, id: it.id, flashing: statesWord, word, tag, picture: it.picture, parts: [...laidOf].sort() });
      }
    }) as WorldPainter, was));
    return { look: f.id, form: f.form, first, further: f.part };
  });
}
function statesSaid(): Record<string, StatesNote> { return statesNote; }
/** What a ride through the states keeps a still's place of: a look, the body's word, the state, and how far into it (ticks; of a death, the share of its clip, from and to). */
type StateSought = { look: string; word: 'plain' | 'tougher'; tag: StateTag; from: number; to: number };
/**
 * Ride on to `untilS` seconds of the rules' clock, a tick at a time, noting every draw (statesOf). For each of the
 * `sought` it keeps THE BEST TICK FOR A STILL: the body well inside the view and clear of the knight (rideToFrozen's
 * framing), as far into its state as asked, with the fewest other living bodies within `nearL` of it; of equals, the
 * one farthest from the knight (the effects of his own blows lie round him and hide a body under them); of equals,
 * the first. A second ride of the same seed goes to that tick and cuts it (tougher-states.mjs): this ride cuts nothing.
 */
function rideThroughStates(untilS: number, sought: StateSought[], nearL: number): { tick: number; end: string | null; watchedFrom: number | null; watched: number } {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  const until = untilS * hz;
  const looks = new Set(Object.keys(statesNote));
  let watchedFrom: number | null = null, watched = 0;
  try {
    while (sim.state.clock.tick < until && sim.state.run.end === null) {
      const report = sim.step(inputs(sim.state, hz));
      scene.tick(sim.state, report.events);
      follow(sim.state);
      const st = sim.state, now = st.clock.tick, v = st.view, k = Math.max(width / v.w, height / v.h);
      for (const e of st.enemies) if (looks.has(e.body) && e.form === 'regular' && !e.gone && e.hp > 0) { statesWords.set(e.id, e.tougher === true); statesRadius.set(e.id, e.radius); }
      if (statesWords.size === 0) continue;
      if (watchedFrom === null) watchedFrom = now;
      watched++;
      for (const word of FLASH_WORDS) {
        flashingIs(word);
        statesWord = word;
        statesSeen = [];
        scene.setDiagnostic('none');
        scene.draw(pictured(), 0);
      }
      statesWord = null;
      // Pixi keeps the list of what a draw changed until the next picture is rendered (RenderGroup.onChildUpdate), and
      // the game renders one after every draw. A ride that only draws lets that list grow with every tick: the upright
      // phone's ride of the tougher level died of it (Dec 7, 2026, 5:21 PM MT: "RangeError: Invalid array length" under
      // LevelView.draw). So every STATES_RENDER_S seconds of the rules a picture is rendered and thrown away (once a
      // second of the rules cost the upright phone's ride more than the ride itself); the notes are the draws'.
      if (watched % (STATES_RENDER_S * hz) === 0) { stage.renderer.render(top); finish(stage); }
      // the last draw was made under Flashing on: its items are the ones a still is sought among
      for (const s of sought) {
        for (const seen of statesSeen) {
          if (seen.look !== s.look || seen.word !== s.word || seen.tag !== s.tag) continue;
          const at = seen.of > 0 ? seen.into / seen.of : seen.into;
          if (at < s.from || at > s.to) continue;
          if (!(Math.abs(seen.x - v.x) < (INSIDE * width) / k / 2 && Math.abs(seen.y - v.y) < (INSIDE * height) / k / 2)) continue;
          const farL = Math.hypot(seen.x - st.rider.pos.x, seen.y - st.rider.pos.y);
          if (Math.hypot(seen.x - v.x, seen.y - v.y) < Math.min(v.w, v.h) * CLEAR) continue;
          const near = st.enemies.filter((e) => e.id !== seen.id && !e.gone && e.hp > 0 && Math.hypot(e.pos.x - seen.x, e.pos.y - seen.y) < nearL).length;
          const key = `${s.word} ${s.tag}`;
          const note = statesNote[s.look]!;
          const was = note.best[key];
          if (was !== undefined && (was.near < near || (was.near === near && was.farL >= farL))) continue;
          const radius = statesRadius.get(seen.id) ?? 0;
          note.best[key] = { ...seen, tick: now, near, farL, px: width / 2 + (seen.x - v.x) * k, py: height / 2 + (seen.y - v.y) * k, radiusPx: radius * k, pxPerL: k };
        }
      }
    }
  } finally { statesWord = null; flashingIs('on'); }
  return { tick: sim.state.clock.tick, end: sim.state.run.end === null ? null : String((sim.state.run.end as { kind?: unknown }).kind ?? 'ended'), watchedFrom, watched };
}
/** What the scene hands of the body `id` at the tick the run stands at, under the Flashing it stands under (one list asked, nothing noted, nothing rendered); null where it hands none. */
function stateNow(id: number): StateSeen | null {
  statesSeen = [];
  scene.setDiagnostic('none');
  scene.draw(pictured(), 0);
  return statesSeen.find((s) => s.id === id) ?? null;
}
/** How many living bodies of a look the run holds at the tick it stands at, by their form (tougher-level.mjs: a level that showed no regular of him says what it held). */
function formsOf(look: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of need().state.enemies) if (e.body === look && !e.gone && e.hp > 0) out[e.form] = (out[e.form] ?? 0) + 1;
  return out;
}
/** What the rules say a body does at the tick the run stands at (Enemy.act: its card, its state and that state's ticks); null where it plays no card or is gone. */
function actOf(id: number): { tick: number; look: string; form: string; card: string; state: string; since: number; until: number } | null {
  const st = need().state, e = st.enemies.find((x) => x.id === id);
  if (!e || !e.act) return null;
  return { tick: st.clock.tick, look: e.body, form: e.form, card: e.act.card, state: e.act.state, since: e.act.since, until: e.act.until };
}
/**
 * The word of the player's Flashing, handed to the page's scene as the app hands it (src/contracts/level-scene.ts,
 * setFlashing: the scene's list and the painters' `sink.flashing`). 'on' takes the word back: the scene as the
 * page shows it elsewhere, no word handed, which every painter reads as on. Answers false where the scene has no
 * such word.
 */
function flashingIs(word: 'on' | 'reduced' | 'off'): boolean {
  if (!scene.setFlashing) return false;
  scene.setFlashing(word === 'on' ? null : word === 'reduced' ? FLASHING_REDUCED : FLASHING_OFF);
  return true;
}

/**
 * THE THAW ON A REAL RIDE (the lead's bod162, Dec 9, 2026, 9:12 PM MT; thaw-ride-still.mjs): the page's four words for
 * it. Nothing of the rules is touched; the scene's option Reduce Motion is the scene's own word (setReduceMotion).
 */
/** Reduce Motion on or off for the pictures that follow (the scene's item `thawed` wears the bit while it is on). */
function reduceMotionIs(on: boolean): boolean {
  scene.setReduceMotion(on);
  return on;
}
/** The ground point (x, y) of the rules in the picture at the tick the run stands at, in px of the window. */
function pxOf(x: number, y: number): { px: number; py: number; pxPerL: number; tick: number } {
  const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
  return { px: width / 2 + (x - v.x) * k, py: height / 2 + (y - v.y) * k, pxPerL: k, tick: st.clock.tick };
}
/** Where the living body `id` stands on the ground, in L, whether the rules hold it and whether the scene is told it is frozen; null when it does not live. */
function groundOf(id: number): { x: number; y: number; radius: number; held: boolean; frozen: boolean; inView: boolean } | null {
  const st = need().state, v = st.view;
  const e = st.enemies.find((x) => x.id === id && !x.gone && x.hp > 0);
  return e ? { x: e.pos.x, y: e.pos.y, radius: e.radius, held: e.stunUntil > st.clock.tick, frozen: e.shown !== undefined && e.shown.includes('frozen'), inView: Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2 } : null;
}
/** What the scene still draws as a stand-in of its own with the run in hand (the scene's own list, word for word). */
function standInsLeft(): readonly unknown[] {
  return scene.standIns();
}
/**
 * How many items `thawed` the scene handed its painter, and how many pictures and shapes that painter laid of them,
 * since the last asking (the first asking sets the count round the game's own painter and answers nothing counted).
 */
let thawCount: { items: number; pictures: number; shapes: number } | null = null;
function thawSeen(): { items: number; pictures: number; shapes: number } {
  if (thawCount === null) {
    const count = { items: 0, pictures: 0, shapes: 0 };
    const was = lookFor(THAWED_ITEM.kind, THAWED_ITEM.look, THAWED_ITEM.form);
    if (was === null) throw new Error('No painter answers the thaw: call bodiesDev.load first');
    register(THAWED_ITEM.kind, THAWED_ITEM.look, THAWED_ITEM.form, (item, sink) => {
      count.items++;
      was(item, {
        ...sink,
        add: (...a: Parameters<WorldSink['add']>) => { count.shapes++; sink.add(...a); },
        picture: (...a: Parameters<WorldSink['picture']>) => { count.pictures++; sink.picture(...a); },
      });
    });
    thawCount = count;
  }
  const seen = { ...thawCount };
  thawCount.items = 0; thawCount.pictures = 0; thawCount.shapes = 0;
  return seen;
}

/** Where the living body `id` of the rules stands in the picture, in px, and its radius in px; null when it does not live. */
function placeOf(id: number): { px: number; py: number; radiusPx: number; pxPerL: number; hp: number; tick: number } | null {
  const st = need().state, v = st.view, k = Math.max(width / v.w, height / v.h);
  const e = st.enemies.find((x) => x.id === id && !x.gone && x.hp > 0);
  return e ? { px: width / 2 + (e.pos.x - v.x) * k, py: height / 2 + (e.pos.y - v.y) * k, radiusPx: e.radius * k, pxPerL: k, hp: e.hp, tick: st.clock.tick } : null;
}

/** One picture of the level, and of it the box (x, y, w, h in px of the window) as a PNG data address. */
function cut(alpha: number, x: number, y: number, w: number, h: number): string {
  show(alpha);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(canvas, x, y, w, h, 0, 0, w, h);
  return c.toDataURL('image/png');
}

// ---- the strip: the body alone, through the same painter and a sink of the page's own ----
let app: Application | null = null;
const row = new Container();

/** One moment of the strip: a tick of the Hook from its tell's start, or a named moment of another clip. */
type StripMoment = ({ hook: number } | { walk: number } | { burst: number } | { idle: number } | { arrival: number } | { hit: number } | { death: number }) & {
  /** The body is frozen at this moment (the item carries `stunned`); the word of the player's `flashing` handed with it. */
  frozen?: boolean; flashing?: string;
};
/** What a strip's sink hands beside the width: the window's height and its cap row, as the scene's does (kit/REQUESTS.md R77). */
interface StripWindow { widthPx: number; heightPx?: number; capRow?: WorldSink['capRow'] }

/**
 * The lines by code of an elite laid elsewhere by the PAGE, for a proof of a rim of other widths (the lead's
 * mail of Dec 4, 2026, 3:36 AM MT, 3: `by the proof page's hand, nothing built into the game`): for each
 * line of the body from the outermost in (regular.ts, eliteLines: the rim's dark and gold; a veteran's ring's
 * dark and light before them), `own` its built reach, `in` the reach of the line inside it (it hides under
 * that line), `off` not drawn, or a reach in whole device px past the body's own dark edge. The painter is the game's own and
 * is not touched: the page's sink moves the pictures it lays.
 */
type Relay = readonly ('own' | 'in' | 'off' | number)[];
/** What a strip may be given beside its window: the lines laid elsewhere, a picture of a floor under the bodies (a PNG's data address, laid pixel for pixel about the strip's middle), and the shadow left out (for a measure of the figure's own reach: the shadow reaches past a body's side). */
interface StripMore { relay?: Relay; floor?: string; noShadow?: boolean; /** The least width of a cell in L, for a body whose strike reaches past the page's cell. */ cellWL?: number }
/**
 * The veteran's ring by the LETTER of game-plan/LEAD-RULINGS.md l.259 (`on other screens multiply by screen
 * width over 1179 and round up`), which is BUILT NOWHERE since the manager's ruling of Dec 4, 2026
 * (work/manager/BUILD-46.md, 12 (b): the ring takes the rim's own widths in every window): the page lays the
 * built ring's two lines out to the letter's widths for a proof that sets the two side by side, every number
 * from the plan's values by name. `relay`: the whole ring; `lightAlone`: its dark line hidden under the light,
 * for the measure of the light's width.
 */
function letterRing(widthPx: number): { lightPx: number; darkPx: number; relay: Relay; lightAlone: Relay } {
  const rim = eliteRim(), ring = veteranRing();
  const over = widthPx / lineNumber('veteran_ring_phone_width_px');
  const up = (px: number): number => Math.max(px, Math.ceil(px * over));
  const rimPx = rim.goldPx + rim.darkPx, lightPx = up(ring.lightPx), darkPx = up(ring.darkPx);
  return { lightPx, darkPx, relay: [rimPx + lightPx + darkPx, rimPx + lightPx, 'own', 'own'], lightAlone: ['in', rimPx + lightPx, 'own', 'own'] };
}
/** The most the rules' camera zooms out in a fight's ring in a window wider than tall (the plan's value by its name; src/sim/rider/index.ts, ringFit: the cap). */
function mostZoom(): number { return settingNumber('boss_camera_max_zoom_out'); }
/** The page's own: how near a line's built reach must lie to its stated px to be known for that line, in px. */
const RELAY_NEAR = 0.01;

function momentOf(b: (typeof BODIES)[number], m: StripMoment): { at: Partial<Moment>; now: number; flash: boolean } {
  const { hook, body } = b;
  const base = 1000 * b.cycle;
  if ('hook' in m) { const a = attackAt(hook, m.hook); return { at: a.state === 'move' ? {} : { state: a.state, until: base + m.hook + a.left, card: hook.card }, now: base + m.hook, flash: false }; }
  if ('walk' in m) return { at: {}, now: m.walk, flash: false };
  // a body that bursts (the Camp Looter's Sprint): the same walk at the burst gait's own speed of the plan
  if ('burst' in m) return { at: { speed: body.clips.burst ? body.clips.burst.speedL : 0 }, now: m.burst, flash: false };
  if ('idle' in m) return { at: { speed: 0 }, now: m.idle, flash: false };
  if ('arrival' in m) return { at: { since: base }, now: base + m.arrival, flash: false };
  if ('hit' in m) return { at: { hitAt: base }, now: base + m.hit, flash: m.hit < body.clips.motion.flashTicks };
  return { at: { deadAt: base }, now: base + m.death, flash: false };
}

/**
 * Draw the moments in a row at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's own pixels
 * show), on a ground of one colour. Gives the PNG's data address and its size. `widthPx`: the window's width
 * in device px, by which the veteran ring's lines are sized (LR202).
 */
async function strip(moments: StripMoment[], px: number, zoom: number, ground: number, facing: 1 | -1 = 1, id: string = BOAR.id, veteran = false, win: number | StripWindow = 0, more: StripMore = {}): Promise<{ url: string; width: number; height: number; frames: string[]; shapes: number; moved: number; cell: { wL: number; hL: number; footL: number }; heads: { name: string; shiftL: [number, number] }[] }> {
  const { widthPx, heightPx, capRow } = typeof win === 'number' ? { widthPx: win, heightPx: undefined, capRow: undefined } : win;
  const b = bodyOf(id);
  if (veteran && !b.veteran) throw new Error(`"${id}" is no elite: only an elite is a veteran`);
  // the lines laid elsewhere: each line's new reach in device px, from the innermost out (`in` reads the line inside)
  const relay = more.relay;
  const lines = relay ? (veteran ? eliteLines().ring : eliteLines().rim) : [];
  if (relay && (!b.elite || relay.length !== lines.length)) throw new Error(`"${id}" lays ${b.elite ? lines.length : 0} lines by code, the strip was given ${relay.length} reaches`);
  const reach: number[] = [];
  for (let i = lines.length - 1; i >= 0; i--) {
    const r = relay![i]!;
    if (r === 'in' && i === lines.length - 1) throw new Error('the innermost line has no line inside it');
    reach[i] = r === 'own' ? lines[i]!.px : r === 'in' ? reach[i + 1]! : r === 'off' ? -1 : r;
    if (r === 'in' && reach[i]! < 0) throw new Error('a line cannot hide under a line that is not drawn');
  }
  const edgeL = edgeAndShadow().darkOutsideL;
  let moved = 0;
  /** The page's own: the room a figure gets, in L (the keys' canvas is about one L wide); an elite's by how much longer it is drawn. */
  // a regular taller than the room over the feet (the Ogre-Knight, of the Heavy row): by its kept top (top.ts) and a tenth of an L
  const FOOT = 0.82, CLEAR = 0.1;
  // an elite too: the elite of a Heavy stands over the room its length's share gives it (MEASURED Dec 5, 2026: the
  // elite Ogre-Knight's head was cut by a cell of 1.29 L, his feet at 0.82 of it)
  const tall = ((bodyTopL(b.id, b.forms[0]!) ?? 0) + CLEAR) / FOOT;
  const grow = Math.max(b.elite ? b.body.drawnL / bodyOf(b.id).body.drawnL : 1, tall);
  const CELL_W = Math.max(1.1 * grow, more.cellWL ?? 0), CELL_H = 1.0 * grow;
  let shapes = 0;
  const w = Math.ceil(moments.length * CELL_W * px), h = Math.ceil(CELL_H * px);
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = ground;
  row.removeChildren().forEach((c) => c.destroy());
  if (more.floor !== undefined) {
    // the floor under the bodies: its own pixels, one for one, about the strip's middle (whole px, so nothing is blurred)
    const img = new Image();
    img.src = more.floor;
    await img.decode();
    const under = new Sprite(Texture.from(img));
    under.position.set(Math.round((w - img.width) / 2), Math.round((h - img.height) / 2));
    row.addChild(under);
  }
  const heads: { name: string; shiftL: [number, number] }[] = [];
  const frames: string[] = [];
  moments.forEach((m, i) => {
    const { at, now, flash } = momentOf(b, m);
    const sink: WorldSink & { pixelL: number; widthPx: number } = {
      now,
      ...(heightPx === undefined ? {} : { heightPx }),
      ...(capRow === undefined ? {} : { capRow }),
      ...(m.flashing === undefined ? {} : { flashing: m.flashing }),
      // the width in device px of the window this strip stands for (R47's `widthPx`, as the scene gives it): 0 where the caller names none
      widthPx,
      // the strip is drawn at `px` pixels a L, so one of its pixels is this long (R11's `pixelL`, as the scene gives it)
      pixelL: 1 / px,
      // the shapes a painted body lays, the boxes and the points of its ice block (ice.ts): a unit square about
      // its middle and a unit point along its x, as the scene's own (src/scenes/level/shapes.ts l.130, l.131)
      add: (shape, x, y, sx, sy, rot, colour, alpha) => {
        if (!STRIP_SHAPES.includes(shape)) throw new Error(`the strip draws ${STRIP_SHAPES.join(', ')} alone (./strip-shapes.ts), got "${shape}"`);
        // the glint of a sight (../sight.ts) is laid in the scene's own shapes: drawn from the scene's own contexts
        const g = STRIP_SCENE.includes(shape)
          ? new Graphics(sceneShape(shape))
          : shape === 'box'
            ? new Graphics().rect(-HALF_UNIT, -HALF_UNIT, 1, 1).fill(WHITE_FILL)
            : new Graphics().poly([HALF_UNIT, 0, -HALF_UNIT, -HALF_UNIT, -HALF_UNIT, HALF_UNIT]).fill(WHITE_FILL);
        g.position.set(x * px, y * px);
        g.scale.set(sx * px, sy * px);
        g.rotation = rot;
        g.tint = colour;
        g.alpha = alpha;
        row.addChild(g);
        shapes++;
      },
      picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add) => {
        const t = pageFrame(name);
        if (!t) return;
        if (more.noShadow === true && name.includes('shadow')) return;
        if (relay && name.includes('/flash-')) {
          // a line by code is the body's white shape laid round the body's place at the line's reach (regular.ts):
          // the page moves it along its own direction to the reach asked
          const dx = x - item.x, dy = y - item.y, len = Math.hypot(dx, dy);
          if (len > 0) {
            const built = (len - edgeL) * px;
            const i = lines.findIndex((l) => l.rgb === tint && Math.abs(l.px - built) < RELAY_NEAR);
            if (i < 0) throw new Error(`the strip knows no line by code of the colour ${tint.toString(16)} at ${built.toFixed(2)} px`);
            moved++;
            if (reach[i]! < 0) return;
            const r = edgeL + reach[i]! / px;
            x = item.x + (dx / len) * r;
            y = item.y + (dy / len) * r;
          }
        }
        laySprite(row, t, name, x, y, sx, sy, rot, tint, alpha, ax, ay, px, add);
        if (!name.includes('/edge-') && !name.includes('/flash-') && !name.includes('shadow')) frames.push(name);
        // a head on its own layer (../regular.ts, headShift): how far the painter laid it from its place in its key, in L
        // of the picture's own space, read back from the anchor it handed (the painter moves a layer by its anchor)
        if (HEAD_LAYER.test(name)) { const p = pageInfo(name); if (p) heads.push({ name, shiftL: [(p.ax - ax) * p.wL, (p.ay - ay) * p.hL] }); }
      },
    };
    const item = { kind: 'enemy', id: 0, x: (i + 0.5) * CELL_W, y: FOOT * CELL_H, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: b.id, form: b.forms[0]!, t: 0, value: 1, flags: (flash ? FLAG.flash : 0) | (m.frozen === true ? FLAG.stunned : 0), ...at } as WorldItem;
    if (m.frozen === true && !frozenOf(item)) throw new Error('the strip asked a frozen body and the painter would not hold it one');
    (veteran ? b.veteran! : b.real)(item, worded(sink));
  });
  app.renderer.render(app.stage);
  const cell = { wL: CELL_W, hL: CELL_H, footL: FOOT * CELL_H };
  if (zoom === 1) return { url: alone.toDataURL('image/png'), width: w, height: h, frames, shapes, moved, cell, heads };
  const big = document.createElement('canvas');
  big.width = w * zoom; big.height = h * zoom;
  const c = big.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(alone, 0, 0, w * zoom, h * zoom);
  return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, frames, shapes, moved, cell, heads };
}

/** The ice a still of `iceStill` wears: the game's (../ice.ts: the crystals), or a look kept for the sheets (./ice-offers.ts: offer A, the former block). */
const ICE_LAYS = { built: layIce, code: layIce, wash: layIce, over: layIce, offered: layOffered, cut: layCutBlock, block: layBlock, bare: (): void => { /* the frozen body with no ice laid: what the proof measures the ice against */ }, painted: (): void => { /* the painted piece (./ice-painted.ts): two pictures, one under the body and one over it; paintInto lays them itself, in that order */ }, held: (): void => { /* the second take (./ice-painted.ts, HELD_ICE): the cluster under the body, the game's veil over it, the panes and the row over that; paintInto lays them itself */ }, glass: (): void => { /* the second take's quieter lay (./ice-painted.ts, HELD_ICE.glass) */ } } as const;
type IceMode = keyof typeof ICE_LAYS;
/**
 * THE LEVERS OF THE ICE'S SHEETS. THE PAGE'S OWN, laid over the game's own picture (`built`) and nothing of the game.
 * `tall`, `wash` at HALF: THE SHEET OF LAYS (the lead's mail of Dec 4, 2026, 1:35 PM MT: "four columns at 100 percent: as cut; the tall
 *   cluster; the wash at half; both"). BOTH IS BUILT SINCE (the lead's pick of 2:20 PM MT; ../ice.ts: clusterOf, GLASS.wash): the game
 *   lays the tall cluster and the wash at half itself. `tall` is a word that changes nothing now, and `wash` is a share of the wash AS
 *   BUILT (of the half). The sheet of lays and the probe (ice-lays-still.mjs) were made before and cannot be made again from this page.
 * `drop`: A MEASURE'S OWN, on no sheet as a look: the pieces of the ice whose names begin so are not laid (which piece hides a mark).
 * `see`: THE PROBE (the lead's word of Dec 4, 2026, 2:20 PM MT: "the cluster more see-through (GLASS.seeBehind)"): the cluster behind
 *   the body at this share of its opacity as cut (above 0 and at most 1; no cluster at all is `drop`).
 * `thin`: the pieces whose names begin so, at this share of their opacity (0: not laid), on every body or on the bodies of `ids`
 *   alone (THE FALLBACK the lead named on Dec 4, 2026, 3:14 PM MT: "the cluster at 25 in 100 over a mark"; the probe of the row
 *   before the feet): columns of a sheet and a measure's own, NOT BUILT.
 */
/**
 * `broad` (with `take`): the take's cluster stands AS BROAD AS THE BODY'S BOX OF ICE at its own shape, so higher than the game's lay
 * stands it (upward the box is not the bound: the lead, Dec 4, 2026, 1:35 PM MT), its foot line where the game lays it.
 * `seeBehind`: the cluster at this opacity in place of ../ice.ts GLASS.seeBehind (the panes and the row as they are).
 * Both are the page's alone, for the sheet the lead asked on Dec 4, 2026, 7:53 PM MT: NOT BUILT, nothing cut.
 */
type IceLever = { tall?: boolean; wash?: number; washOnMark?: 'half'; drop?: string[]; see?: number; thin?: { pieces: string[]; see: number; ids?: number[] }[]; take?: 3; broad?: boolean; seeBehind?: number };
/** The cluster the game laid behind one body: the piece, its height and breadth in L, the ice's box's breadth and height, whether its breadth was pressed (its shape not kept). */
type TallSaid = { id: number; piece: string; highL: number; wideL: number; boxWL: number; boxHL: number; pressed: boolean };
/**
 * THE MARKS A STILL'S SINK ANSWERS OF (the lead's ruling of Dec 4, 2026, 3:14 PM MT: the cluster gives way where a mark is; ../ice.ts,
 * iceOverMark). THE PAGE'S OWN STAND-IN FOR THE SCENE'S ANSWER: a mark as painted is every pixel that the picture `with` (the floor with
 * the mark, no body) holds apart from the picture `without` (the same floor with no mark) by `least` levels of a channel or more; both
 * of the floor's own size, and the pack is laid by `more.places` on it.
 * `by`: `box` the sink has `markOver` (a box of the ground against those pixels); `places` it has the contract's `inMark` alone (a
 * place against those pixels: the fallback, 12 places a body); `none` it has neither.
 */
type IceMarks = { with: string; without: string; least: number; by: 'box' | 'places' | 'none' };
/** The page's own: a cluster is told as pressed where its breadth is under its own shape's by more than this share (a rounding is none). */
const PRESSED_BY = 1e-6;
/** The page's own: the clear room round the widest of a body's three stills, in L. */
const ICE_ROOM_L = 0.12;

/**
 * ONE FROZEN BODY at `px` pixels a L, standing still, on a floor (a PNG's data address, laid pixel for pixel
 * about the still's middle; it must cover the still), wearing the game's ice or a look of the sheets: for the
 * sheets of the lead's mails of Dec 4, 2026, 6:00 and 7:39 AM MT. The body is painted by the game's own
 * painter with the game's own ice (a regular and an elite lay it themselves; a giant, the boss and the named
 * elite tell their box and the scene's `frozen` item lays it: ../ice.ts, frozenMark): `built` is that and
 * nothing else. For another look the page's sink holds the game's shapes back, asks the box the ice was laid
 * round (../ice.ts, icedBox) and lays the look over the same box: THAT is laid by the page, not by the game.
 * `look`, `form`: a painted body's (../index.ts, PAINTED: its part or its id) or a big one's (../big/index.ts,
 * BODIES). The three modes of one body give stills of one size with the body at one place: the room is the
 * widest of them (`bare`, the frozen body with no ice, is the fourth: the proof measures the ice against it). Gives the PNG, the shapes the ice cost, and the block's box in px of the still (before its lean).
 */
async function iceStill(look: string, formAsked: string, mode: IceMode, px: number, floor: string, win: StripWindow, facing: 1 | -1 = 1, more: { count?: number; gapL?: number; painted?: boolean; norim?: boolean; places?: { x: number; y: number }[]; origin?: { x: number; y: number }; thaw?: { tick: number; reduce?: boolean; bare?: boolean }; hold?: { left: number; reduce?: boolean }; ids?: number[]; among?: { at: number; look: string; form: string }; lay?: IceLever; roomOf?: IceLever[]; noshadow?: boolean; marks?: IceMarks } = {}): Promise<{ url: string; width: number; height: number; shapes: number; frames: string[]; tall: TallSaid[]; gaveWay: number[]; markPx: number; box: { x: number; y: number; w: number; h: number }; place: { x: number; y: number }; floorAt: { x: number; y: number }; lean: number; darkPx: number; holdShiftPx: number; holdSee: number }> {
  const big = BIG_LINES.find((l) => l.look === look && l.form === formAsked);
  const smallAsked = big ? null : BODIES.find((x) => (x.part === look || x.id === look) && x.forms.includes(formAsked)) ?? null;
  if (!big && !smallAsked) throw new Error(`"${look}", "${formAsked}" is no painted body of the bodies' nor of the giants' painter`);
  const painterAsked: WorldPainter = big ? big.painter(frameInfo) : smallAsked!.real;
  /**
   * `built`: the game's own picture with the page's packs as they are: the painted ice (../ice.ts, GLASS) where the shared pack holds its
   * pieces, else the ice of code. `code`: the game's own picture with the ice of code, whatever the packs hold (the painter handed a book
   * without the pieces). `wash`: `built` without the pieces of the ice, the body under its pale wash alone (a measure's still). Every
   * other look is laid by the page over the body as the painter of `code` lays it.
   */
  const codePainterAsked: WorldPainter = big ? big.painter(codeFrames) : smallAsked!.code;
  const glassBuilt = glassStands(frameInfo);
  const builtMark = frozenMarkOf(frameInfo);
  const now = 0;
  /** `more.count` bodies side by side, `more.gapL` apart, their ids 0, 1, 2 and on (the ice leans and, painted, changes its pieces by the id): one where none is asked. The box given back is the first's. */
  const gapL = more.gapL ?? 0;
  /**
   * `more.places`: the bodies stand at these places in L from the rider instead (a pack; each looks to the rider as the scene's bodies do,
   * src/scenes/level/bodies.ts, facingAtFirst), and `more.origin` is the rider's place in px of the floor's picture: the still is then a cut
   * of that picture with the pack laid on it, and `floorAt` says where the cut lies in it.
   */
  const spots = more.places ?? Array.from({ length: more.count ?? 1 }, (_, n) => ({ x: n * gapL, y: 0 }));
  const count = spots.length;
  const packed = more.places !== undefined;
  if (packed && more.origin === undefined) throw new Error('a pack is asked with no place of the rider on the floor');
  const faceOf = (n: number): 1 | -1 => (!packed ? facing : spots[n]!.x > 0 ? -1 : 1);
  /** `more.painted`: the painted piece's room is counted in every mode's still, so that the stills of the sheet that sets it beside the game's ice are of one size. */
  const withPainted = mode === 'painted' || mode === 'held' || mode === 'glass' || more.painted === true;
  if (withPainted) { await loadPaintedIce(1); await loadPaintedIce(2); }
  /** `more.lay.take`: the third take's pieces stand for the clusters (takeFrames), nothing cut: the bodies' painter's bodies alone. */
  if ([more.lay, ...(more.roomOf ?? [])].some((l) => l?.take === 3)) {
    if (big) throw new Error("the third take is laid behind the bodies' painter's bodies alone");
    await loadPaintedIce(3);
  }
  /** The page's own, for a measure alone (`more.norim`): the same still without the elite's rim (the rim is the body's shape laid in the rim's colours: neither the veil's nor a hit's white stands in a still of a held body). */
  const isRim = (name: string, tint: number): boolean => name.includes('/flash-') && !isVeil(name, tint);
  type Call = { shape: 'box' | 'tri'; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
  /** Paint the body at (x, y) into `out`: its pictures as the painter lays them, its ice in the mode asked. */
  /** `more.among`: the body at that place of the row is another painted body of the bodies' painter (a Gargoyle Hound among five Boar Raiders). */
  const amongBody = more.among === undefined ? null : BODIES.find((b) => (b.part === more.among!.look || b.id === more.among!.look) && b.forms.includes(more.among!.form)) ?? null;
  if (more.among !== undefined && (amongBody === null || !smallAsked)) throw new Error(`"${more.among.look}", "${more.among.form}" is no painted body of the bodies' painter to stand among the row`);
  /** The levers of the sheet of lays in force (IceLever): off while the page asks the box of a body, and set by the room's own pass. */
  let lever: IceLever | undefined = more.lay;
  const tallSaid: TallSaid[] = [];
  const gaveWay: number[] = [];
  /** The marks' pixels on the floor's picture (IceMarks), and what the still's sink answers of them; set when the cut's place is known. */
  let markAt: { box: (x0: number, y0: number, x1: number, y1: number) => boolean; place: (x: number, y: number) => boolean } | null = null;
  let markPx = 0;
  let saying = false;
  /** While the room of a thaw's strip is measured: which way of the thaw is laid for the measure (with motion, then under Reduce Motion), whatever the still asks. */
  let room: { reduce: boolean } | null = null;
  const paintInto = (x: number, y: number, as: IceMode, to: { add: (c: Call) => void; picture: WorldSink['picture'] }, n = 0, thawTick: number | null = null): { box: { cx: number; cy: number; w: number; h: number }; shapes: number } => {
    /** `more.ids`: the bodies' ids, place by place (the ice changes its pieces by the id; a pack of the scene's has the rules' ids): else the place's own count. */
    const id = more.ids?.[n] ?? n;
    const facing = faceOf(n);
    /** The lever in force lays the third take's pieces for the clusters. */
    const taken = lever?.take === 3;
    const other = amongBody !== null && n === more.among!.at ? amongBody : null;
    const small = other ?? smallAsked;
    const form = other !== null ? more.among!.form : formAsked;
    const painter: WorldPainter = taken ? small!.take : other !== null ? other.real : painterAsked;
    const codePainter: WorldPainter = other !== null ? other.code : codePainterAsked;
    /**
     * THE THAW (`more.thaw`; ../ice.ts, thawMarkOf; BUILD-56 point 1), `thawTick` ticks after the hold's end (0: the thaw's own tick): the
     * body FREE, as its own painter lays a free body that walks (no `stunned`, no `deadAt`), and right after it the scene's item
     * `thawed` as ../ice.ts THAWED_ITEM words it: the place the body stood at, the place it is at, the share of the thaw's life spent.
     * THE PAGE'S OWN: the body walks on the way it looks at its own pace of the plan (its roster's gait, the setting speed_<gait>), a
     * straight line (the game moves it by its rules); the pieces stay where it stood.
     * `built`: with the page's packs as they are; `code`: with a book without the pieces of the ice. Any other mode is no thaw.
     */
    if (thawTick !== null) {
      if (as !== 'built' && as !== 'code') throw new Error(`a thaw is shown as the game lays it (built, code), not as "${as}"`);
      const stood = paintInto(x, y, as, { add: () => {}, picture: () => {} }, n);
      if (!small) throw new Error('the page shows the thaw of a body of the bodies\' painter alone');
      const nowX = x + facing * thawStepL(small.id, form === 'elite') * thawTick;
      let ice = 0;
      const free = {
        now: thawTick, widthPx: win.widthPx, pixelL: 1 / px,
        ...(win.heightPx === undefined ? {} : { heightPx: win.heightPx }),
        ...(win.capRow === undefined ? {} : { capRow: win.capRow }),
        add: (shape: string, sx0: number, sy0: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { ice++; to.add({ shape: shape as Call['shape'], x: sx0, y: sy0, sx, sy, rot, colour, alpha }); },
        picture: (name: string, x0: number, y0: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => {
          if (isVeil(name, tint) || isTinted(name, tint)) throw new Error('a thawed body is drawn free: the page found the wash of the ice on it');
          if (isGlass(name)) ice++;
          to.picture(name, x0, y0, sx, sy, rot, tint, alpha, ax, ay, add);
        },
      } as unknown as WorldSink;
      const body = { kind: 'enemy', id, x: nowX, y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: big ? big.look : small!.id, form, t: 0, value: 1, flags: 0 } as WorldItem;
      (as === 'built' ? painter : codePainter)(body, worded(free));
      if (ice !== 0) throw new Error('a free body laid ice');
      // `more.thaw.bare`: the body alone on that tick, no item of the thaw after it: what a proof measures the thaw against
      if (room !== null || more.thaw?.bare !== true) thawMarkOf(as === 'built' ? frameInfo : codeFrames)({ ...body, kind: THAWED_ITEM.kind, look: THAWED_ITEM.look, form: THAWED_ITEM.form, x, y, x2: nowX, y2: y, t: thawTick / thawTimes().ticks, flags: (room !== null ? room.reduce : more.thaw?.reduce === true) ? FLAG.reduceMotion : 0 } as WorldItem, free);
      return { box: stood.box, shapes: ice };
    }
    // the painted piece: what the body's own painter lays is held back until the cluster behind it is laid
    const held: (() => void)[] = [];
    const laterLaid = as === 'painted' || as === 'held' || as === 'glass';
    const out: typeof to = !laterLaid ? to : { add: (c) => { held.push(() => to.add(c)); }, picture: (...said) => { held.push(() => to.picture(...said)); } };
    // the second take: the body's own picture as its painter laid it (for the veil the page lays where the painter laid none)
    let own: { name: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number } | null = null;
    let veiled = false;
    // `built`: the picture in the game's own order (a rimmed body stands IN its crystal: shapes, pictures, shapes). Any other look: the
    // body with nothing of the game's ice (no shape, no veil), and the look laid over it round the same box.
    let laid = 0, clusters = 0;
    // `broad`: the breadth of this body's box of ice and its middle, asked of the game's own painter in a pass that draws nothing
    // (the cluster is laid before the body tells its box)
    let broad: { cx: number; bw: number } | null = null;
    if (as === 'built' && taken && lever?.broad === true) {
      const keep = { lever, saying };
      lever = undefined; saying = false;
      const stood = paintInto(x, y, 'built', { add: () => {}, picture: () => {} }, n);
      lever = keep.lever; saying = keep.saying;
      broad = { cx: stood.box.cx, bw: stood.box.w * (1 + 2 * ICE.pad) };
    }
    let said: TallSaid | null = null;
    const sink = {
      now, widthPx: win.widthPx, pixelL: 1 / px,
      // the marks, in the still's own pass alone (the room's passes ask nothing: every still of a sheet is of one size)
      ...(saying && markAt !== null && more.marks!.by === 'box' ? { markOver: (bx0: number, by0: number, bx1: number, by1: number): boolean => markAt!.box(bx0, by0, bx1, by1) } : {}),
      ...(saying && markAt !== null && more.marks!.by === 'places' ? { inMark: (mx: number, my: number): boolean => markAt!.place(mx, my) } : {}),
      ...(win.heightPx === undefined ? {} : { heightPx: win.heightPx }),
      ...(win.capRow === undefined ? {} : { capRow: win.capRow }),
      add: (shape: string, sx0: number, sy0: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => {
        if (shape !== 'box' && shape !== 'tri') throw new Error(`a frozen body lays boxes and points alone, got "${shape}"`);
        laid++;
        if (as === 'built' || as === 'code' || as === 'wash') out.add({ shape, x: sx0, y: sy0, sx, sy, rot, colour, alpha });
      },
      picture: (name: string, x0: number, y0: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => {
        if (more.norim === true && isRim(name, tint)) return;
        if (more.noshadow === true && name.includes('shadow')) return;
        if (as === 'wash' && isGlass(name)) return;
        if (as === 'built' && lever !== undefined) {
          if (name.startsWith(`${GLASS.part}/cluster-`)) {
            // as broad as the box at its own shape: higher by as much as it is broader, between the box's two sides
            if (broad !== null) {
              const by = broad.bw / Math.abs(sx), mirrored = sx < 0, a = ax ?? HALF_UNIT;
              sy *= by;
              sx = (mirrored ? -1 : 1) * broad.bw;
              x0 = broad.cx - broad.bw * HALF_UNIT + (mirrored ? 1 - a : a) * broad.bw;
            }
            if (lever.seeBehind !== undefined) {
              if (!(lever.seeBehind > 0) || lever.seeBehind > 1) throw new Error('the cluster is laid at an opacity above 0 and at most 1');
              alpha *= lever.seeBehind / GLASS.seeBehind;
            }
          }
          if (lever.drop !== undefined && lever.drop.some((d) => name.startsWith(`${GLASS.part}/${d}`))) return;
          // the wash at a share of its strength
          if (lever.wash !== undefined && isVeil(name, tint)) alpha *= lever.wash;
          // (a baked body's veil is its colour: the same share of the way from plain to the ice's)
          if (lever.wash !== undefined && isFrost(name, tint, add)) alpha *= lever.wash;
          else if (lever.wash !== undefined && isTinted(name, tint)) tint = mixRgb(PLAIN_TINT, tint, lever.wash);
          // a column for the eye, what the game laid before the lead's ruling of 4:12 PM MT: the wash at half, as on a body clear of
          // every mark, on a body whose cluster gave way; the cluster is laid before the body, so none counted here is one that gave way
          if (lever.washOnMark === 'half' && isVeil(name, tint) && clusters === 0) alpha *= GLASS.wash / GLASS.washOnMark;
          // the cluster at a share of its opacity
          if (lever.see !== undefined && name.startsWith(`${GLASS.part}/cluster-`)) {
            if (!(lever.see > 0) || lever.see > 1) throw new Error('the cluster is seen through at a share above 0 and at most 1 (no cluster is `drop`)');
            alpha *= lever.see;
          }
          for (const t of lever.thin ?? []) {
            if (!t.pieces.some((d) => name.startsWith(`${GLASS.part}/${d}`)) || (t.ids !== undefined && !t.ids.includes(id))) continue;
            if (!(t.see > 0)) return;
            alpha *= t.see;
          }
        }
        // the cluster the game laid behind this body, for the still's own account
        if (as === 'built' && name.startsWith(`${GLASS.part}/cluster-`)) {
          clusters++;
          if (saying) {
            const p = (taken ? takeFrames : frameInfo)(name);
            said = { id, piece: name.slice(GLASS.part.length + 1), highL: Math.abs(sy), wideL: Math.abs(sx), boxWL: 0, boxHL: 0, pressed: p !== null && Math.abs(sx) / Math.abs(sy) < (p.wL / p.hL) * (1 - PRESSED_BY) };
          }
        }
        const withVeil = as === 'built' || as === 'code' || as === 'wash' || as === 'held' || as === 'glass';
        if (isVeil(name, tint)) veiled = true;
        else if (!name.includes('/edge-') && !name.includes('/flash-') && !name.includes('shadow') && !isFrost(name, tint, add)) own = { name, x: x0, y: y0, sx, sy, rot, alpha };
        // a baked body wears its veil as its colour: it is veiled, and with no veil asked it is drawn plain (and not laid once more)
        if (isTinted(name, tint)) veiled = true;
        if (withVeil || !(isVeil(name, tint) || isFrost(name, tint, add))) out.picture(taken && as === 'built' ? takeName(name) : name, x0, y0, sx, sy, rot, withVeil ? tint : plainOf(name, tint), alpha, ax, ay, add);
      },
    } as unknown as WorldSink;
    // A LONG HOLD THAT TELLS ITS END (`more.hold`; ../ice.ts, HOLD_END; BUILD-56 point 1 (g)): the body's item says a hold as long as the
    // Stillwater Phial's (`phial_freeze_s`) with `left` ticks of it left, in the still's own pass alone: the room is the calm hold's, so
    // the stills of a strip are of one size and the body stands at one place in them.
    const told = saying && more.hold !== undefined ? { heldSince: now + more.hold.left - phialTicks(), heldUntil: now + more.hold.left } : {};
    const item = { kind: 'enemy', id, x, y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: big ? big.look : small!.id, form, t: 0, value: 1, flags: FLAG.stunned | (saying && more.hold?.reduce === true ? FLAG.reduceMotion : 0), speed: 0, ...told } as WorldItem;
    if (small && !frozenOf(item)) throw new Error('the page asked a frozen body and the painter would not hold it one');
    const asGame = as === 'built' || as === 'wash';
    (asGame ? painter : codePainter)(item, worded(sink));
    // the scene's `frozen` item right after the body (R78): the ice where the painter has told its box alone
    (asGame ? builtMark : frozenMark)({ ...item, kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as WorldItem, sink);
    const want = asGame && glassBuilt ? 0 : ICE.parts;
    if (laid !== want) throw new Error(`the game's ice is ${want} shapes here, the painter laid ${laid}`);
    // the body's box: the one the game's ice was laid round
    const box = icedBox();
    if (box === null || box.id !== id) throw new Error('the game laid no ice round the body the page asked frozen');
    if (saying && as === 'built' && glassBuilt) {
      const mine = said as TallSaid | null;
      if (mine !== null) tallSaid.push({ ...mine, boxWL: box.w * (1 + 2 * ICE.pad), boxHL: box.h * (1 + 2 * ICE.pad) });
      // a held body that wears no cluster where the page's lever dropped none: its ice gave way to a mark
      else if (clusters === 0 && !(lever?.drop ?? []).some((d) => 'cluster-'.startsWith(d))) gaveWay.push(id);
    }
    if (as === 'built' || as === 'code' || as === 'wash') return { box, shapes: asGame && glassBuilt ? GLASS.pictures : laid };
    if (as === 'painted') {
      layPainted({ ...sink, picture: to.picture } as unknown as WorldSink, box.cx, box.cy, box.w, box.h, id, box.alpha, 'behind');
      for (const lay of held) lay();
      layPainted({ ...sink, picture: to.picture } as unknown as WorldSink, box.cx, box.cy, box.w, box.h, id, box.alpha, 'before');
      return { box, shapes: PAINTED_ICE.pictures };
    }
    if (as === 'held' || as === 'glass') {
      const over = { ...sink, picture: to.picture } as unknown as WorldSink;
      let pictures = layHeld(over, box.cx, box.cy, box.w, box.h, id, box.alpha, 'behind', -1, as);
      for (const lay of held) lay();
      // the pale wash over the whole body (the code ice lays its see-through shaft over it; a rimmed body's painter lays the veil itself): the body's own shape in the veil's colour
      const body = own as { name: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number } | null;
      if (!veiled && body !== null) {
        const name = body.name.replace('/', '/flash-');
        const shape = pageInfo(name), key = frameInfo(body.name);
        if (!shape || !key) throw new Error(`the sheets hold no shape of ${body.name} for the veil`);
        const veil = iceVeil();
        to.picture(name, body.x, body.y, shape.wL * (body.sx / key.wL), shape.hL * (body.sy / key.hL), body.rot, veil.rgb, veil.alpha * body.alpha, shape.ax, shape.ay);
      }
      pictures += 1;
      pictures += layHeld(over, box.cx, box.cy, box.w, box.h, id, box.alpha, 'panes', facing === 1 ? -1 : 1, as);
      pictures += layHeld(over, box.cx, box.cy, box.w, box.h, id, box.alpha, 'before', -1, as);
      return { box, shapes: pictures };
    }
    let shapes = 0;
    ICE_LAYS[as]({ ...sink, add: (shape: string, sx0: number, sy0: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { shapes++; out.add({ shape: shape as Call['shape'], x: sx0, y: sy0, sx, sy, rot, colour, alpha }); } } as unknown as WorldSink, box.cx, box.cy, box.w, box.h, id, box.alpha);
    return { box, shapes };
  };
  // the room: the widest of the three stills about the body's place, each picture and shape by the circle round it
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const reach = (x: number, y: number, r: number): void => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  for (const as of (Object.keys(ICE_LAYS) as IceMode[]).filter((m) => (m !== 'painted' && m !== 'held' && m !== 'glass') || withPainted)) {
    for (let n = 0; n < count; n++) paintInto(spots[n]!.x, spots[n]!.y, as, {
      add: (c) => reach(c.x, c.y, Math.hypot(c.sx, c.sy) * HALF_UNIT),
      picture: (name, x, y, sx, sy, _rot, _tint, _alpha, ax = HALF_UNIT, ay = HALF_UNIT) => {
        if (name.includes('shadow')) { reach(x - (ax - HALF_UNIT) * sx, y - (ay - HALF_UNIT) * sy, Math.max(Math.abs(sx), Math.abs(sy)) * HALF_UNIT); return; }
        const w0 = Math.abs(sx), h0 = Math.abs(sy), side = Math.max(ax, 1 - ax) * w0;
        x0 = Math.min(x0, x - side); x1 = Math.max(x1, x + side); y0 = Math.min(y0, y - ay * h0); y1 = Math.max(y1, y + (1 - ay) * h0);
      },
    }, n);
  }
  // `more.roomOf`: the room of the same bodies under each of these levers too, so that the columns of a sheet are of one size
  for (const other of more.roomOf ?? []) {
    const keep = lever;
    lever = other;
    for (let n = 0; n < count; n++) paintInto(spots[n]!.x, spots[n]!.y, 'built', {
      add: (c) => reach(c.x, c.y, Math.hypot(c.sx, c.sy) * HALF_UNIT),
      picture: (name, x, y, sx, sy, _rot, _tint, _alpha, ax = HALF_UNIT, ay = HALF_UNIT) => {
        if (name.includes('shadow')) { reach(x - (ax - HALF_UNIT) * sx, y - (ay - HALF_UNIT) * sy, Math.max(Math.abs(sx), Math.abs(sy)) * HALF_UNIT); return; }
        const w0 = Math.abs(sx), h0 = Math.abs(sy), side = Math.max(ax, 1 - ax) * w0;
        x0 = Math.min(x0, x - side); x1 = Math.max(x1, x + side); y0 = Math.min(y0, y - ay * h0); y1 = Math.max(y1, y + (1 - ay) * h0);
      },
    }, n);
    lever = keep;
  }
  // a thaw: the room of the held still and of every tick of the thaw, so that the stills of a strip are of one size with the body's first place at one place
  if (more.thaw !== undefined) {
    // (a mode that is no thaw's, `bare` for the hold's last picture without its ice: the room of the thaw as built)
    // with motion AND under Reduce Motion, and the thaw laid even where the still asks the body bare: the three ways of a row are of one size (the sheet stopped on the ice of code, Dec 4, 2026, 2:51 PM MT: under Reduce Motion its crystals stand whole, higher than the foot's shards)
    // and with the painted pieces AND with the ice of code: the body bare, which is shown once, is of the size of both
    for (const of of ['built', 'code'] as const) for (const reduce of [false, true]) for (let tick = 0; tick <= thawTimes().ticks; tick++) for (let n = 0; n < count; n++) { room = { reduce }; paintInto(spots[n]!.x, spots[n]!.y, of, {
      add: (c) => reach(c.x, c.y, Math.hypot(c.sx, c.sy) * HALF_UNIT),
      picture: (_name, x, y, sx, sy, _rot, _tint, _alpha, ax = HALF_UNIT, ay = HALF_UNIT) => {
        const w0 = Math.abs(sx), h0 = Math.abs(sy), side = Math.max(ax, 1 - ax) * w0;
        x0 = Math.min(x0, x - side); x1 = Math.max(x1, x + side); y0 = Math.min(y0, y - ay * h0); y1 = Math.max(y1, y + (1 - ay) * h0);
      },
    }, n, tick); }
    room = null;
  }
  const w = Math.ceil((x1 - x0 + 2 * ICE_ROOM_L) * px), h = Math.ceil((y1 - y0 + 2 * ICE_ROOM_L) * px);
  // the body's place on a whole pixel of the still
  const at = { x: Math.round((ICE_ROOM_L - x0) * px) / px, y: Math.round((ICE_ROOM_L - y0) * px) / px };
  // a pack on a picture of the floor: the cut starts on a whole pixel of that picture, and the rider's place keeps its own share of a pixel
  const cutAt = more.origin === undefined ? null : { x: Math.round(more.origin.x - (ICE_ROOM_L - x0) * px), y: Math.round(more.origin.y - (ICE_ROOM_L - y0) * px) };
  if (cutAt !== null) { at.x = (more.origin!.x - cutAt.x) / px; at.y = (more.origin!.y - cutAt.y) / px; }
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: 0, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = 0;
  row.removeChildren().forEach((c) => c.destroy());
  const img = new Image();
  img.src = floor;
  await img.decode();
  if (img.width < w || img.height < h) throw new Error(`the floor is ${img.width}x${img.height} px, the still ${w}x${h}: the floor must cover the still`);
  const under = new Sprite(Texture.from(img));
  under.position.set(Math.round((w - img.width) / 2), Math.round((h - img.height) / 2));
  if (cutAt !== null) {
    if (cutAt.x < 0 || cutAt.y < 0 || cutAt.x + w > img.width || cutAt.y + h > img.height) throw new Error(`the pack's cut ${w}x${h} at ${cutAt.x}, ${cutAt.y} leaves the floor's picture ${img.width}x${img.height}`);
    under.position.set(-cutAt.x, -cutAt.y);
  }
  row.addChild(under);
  if (more.marks !== undefined && more.marks.by !== 'none') {
    if (cutAt === null) throw new Error('marks are answered for a pack laid on a picture of the floor (more.places, more.origin)');
    const read = async (url: string): Promise<ImageData> => {
      const m = new Image();
      m.src = url;
      await m.decode();
      if (m.width !== img.width || m.height !== img.height) throw new Error(`a picture of the marks is ${m.width}x${m.height} px, the floor ${img.width}x${img.height}`);
      const c = document.createElement('canvas');
      c.width = m.width; c.height = m.height;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(m, 0, 0);
      return g.getImageData(0, 0, m.width, m.height);
    };
    const [on, off] = [await read(more.marks.with), await read(more.marks.without)];
    const W = on.width, H = on.height, mark = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      let most = 0;
      for (let c = 0; c < CHANNELS - 1; c++) most = Math.max(most, Math.abs(on.data[i * CHANNELS + c]! - off.data[i * CHANNELS + c]!));
      if (most >= more.marks.least) { mark[i] = 1; markPx++; }
    }
    // a place in L of the still is the pixel of the floor's picture it falls in; a box is every pixel it touches
    const pxOf = (l: number, from: number): number => Math.floor(l * px + from);
    markAt = {
      place: (x, y) => { const u = pxOf(x, cutAt.x), v = pxOf(y, cutAt.y); return u >= 0 && v >= 0 && u < W && v < H && mark[v * W + u] === 1; },
      box: (bx0, by0, bx1, by1) => {
        const u0 = Math.max(0, pxOf(bx0, cutAt.x)), u1 = Math.min(W - 1, pxOf(bx1, cutAt.x)), v0 = Math.max(0, pxOf(by0, cutAt.y)), v1 = Math.min(H - 1, pxOf(by1, cutAt.y));
        for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) if (mark[v * W + u] === 1) return true;
        return false;
      },
    };
  }
  const frames: string[] = [];
  const lays = {
    add: (c: Call): void => {
      const g = c.shape === 'box'
        ? new Graphics().rect(-HALF_UNIT, -HALF_UNIT, 1, 1).fill(WHITE_FILL)
        : new Graphics().poly([HALF_UNIT, 0, -HALF_UNIT, -HALF_UNIT, -HALF_UNIT, HALF_UNIT]).fill(WHITE_FILL);
      g.position.set(c.x * px, c.y * px);
      g.scale.set(c.sx * px, c.sy * px);
      g.rotation = c.rot;
      g.tint = c.colour;
      g.alpha = c.alpha;
      row.addChild(g);
    },
    picture: ((name, x, y, sx, sy, rot, tint, alpha, ax = HALF_UNIT, ay = HALF_UNIT, add) => {
      const t = pageFrame(name) ?? pieceTexture(name);
      if (!t) return;
      laySprite(row, t, name, x, y, sx, sy, rot, tint, alpha, ax, ay, px, add);
      if (!name.includes('/edge-') && !name.includes('/flash-') && !name.includes('shadow')) frames.push(name);
    }) as WorldSink['picture'],
  };
  // `more.thaw.tick` below 0: the hold's last picture, the body held (the strip's first still)
  const thawTick = more.thaw !== undefined && more.thaw.tick >= 0 ? more.thaw.tick : null;
  saying = true;
  const first = paintInto(at.x + spots[0]!.x, at.y + spots[0]!.y, mode, lays, 0, thawTick);
  const box = first.box;
  let shapes = first.shapes;
  // the others of a row, each a whole pixel's gap on: the same body with the next id; of a pack, each at its own place
  for (let i = 1; i < count; i++) {
    const next = paintInto(at.x + (packed ? spots[i]!.x : Math.round(i * gapL * px) / px), at.y + spots[i]!.y, mode, lays, i, thawTick);
    // of a thaw the page says what the whole row or pack laid of ice, not one body's
    if (thawTick !== null) shapes += next.shapes;
  }
  app.renderer.render(app.stage);
  const pad = 1 + 2 * ICE.pad;
  // the telling of a long hold's end on this still, as the game's own code says it: how far the first body's ice stands aside, in px, and its strength
  const end = more.hold === undefined ? null : holdEndAt(now + more.hold.left - phialTicks(), now + more.hold.left, now, more.hold.reduce === true);
  return {
    holdShiftPx: holdEndShiftL(end, box.w * pad) * px, holdSee: holdEndSee(end),
    url: alone.toDataURL('image/png'), width: w, height: h, shapes, frames, tall: tallSaid, gaveWay, markPx,
    box: { x: (box.cx - (box.w * pad) / 2) * px, y: (box.cy - (box.h * pad) / 2) * px, w: box.w * pad * px, h: box.h * pad * px },
    place: { x: at.x * px, y: at.y * px },
    floorAt: cutAt ?? { x: -under.position.x, y: -under.position.y },
    // the block's lean in radians (by the body's id) and its dark line's width in px, as layIce has them: the proof holds the drawn block against its box turned by that lean
    lean: iceLeanOf(0), darkPx: Math.max(1, Math.round(iceBlock().darkL * px)),
  };
}
/**
 * THE OUTLINE'S LEVER (the lead's order of Dec 4, 2026, 2:25 PM MT, on Brandon's question of 2:20 PM MT; A DEV LEVER ALONE, NOTHING OF
 * THE GAME CHANGED): `pair` the outline pair as built (the dark edge and the pale line, the ivory companion of game-plan/BALANCE-feel.md
 * l.215, LR323); `dark` the dark edge alone, the pale line not laid; `third` the pale line at a third of its strength; `none` no outline.
 * The pair is baked into one packed frame (assets-src/<part>/derive.py: each pixel is the two colours mixed by their two coverages, its
 * alpha their sum), so the page takes a frame apart again: a pixel's share of the pale colour is its place between the two colours
 * (../plan.ts, edgeAndShadow: both read by name), the pale coverage is laid at the lever's share and the dark as it is.
 */
type OutlineHow = 'pair' | 'dark' | 'third' | 'none';
const THIRD = 1 / 3;
const PALE_SHARE: Record<OutlineHow, number> = { pair: 1, dark: 0, third: THIRD, none: 0 };
const leveredEdges = new Map<string, Texture>();
/**
 * THE TWINS OF THE BAKED PARTS (twin.mjs), for the outline's measure alone: a baked part's pack holds one frame a key,
 * its edge laid over its plain key, and the plan's measure wants the two apart (the contour is the plain key's, the ink
 * the edge's). The still-maker packs of each baked part a twin whose key and edge are two frames again, by the sheets'
 * own packer; the page reads those frames here, by name, beside the game's packs and never through the sheets (which
 * hold the game's packs alone). `outlineStill` asks a twin only where a still lays a baked body's plain key without its
 * edge, or its edge alone: the body as the game lays it is the baked frame, from the game's pack.
 */
const twins = new Map<string, { t: Texture; wL: number; hL: number; ax: number; ay: number }>();
async function loadTwins(base: string, packs: string[]): Promise<number> {
  twins.clear();
  for (const pack of packs) {
    const said = await fetch(`${base}${pack}/pack.json`);
    if (!said.ok) throw new Error(`the twins' pack "${pack}" is not at ${base}`);
    const json = (await said.json()) as { sheets: { file: string }[]; frames: Record<string, { sheet: number; x: number; y: number; w: number; h: number; wL: number; hL: number; ax: number; ay: number }> };
    const sheets: Texture[] = [];
    for (const sheet of json.sheets) {
      const img = new Image();
      img.src = `${base}${pack}/${sheet.file}`;
      await img.decode();
      sheets.push(Texture.from(img));
    }
    for (const [name, f] of Object.entries(json.frames)) twins.set(name, { t: new Texture({ source: sheets[f.sheet]!.source, frame: new Rectangle(f.x, f.y, f.w, f.h) }), wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return twins.size;
}
/** The twin's frames of a baked key: its plain key and its edge, or nothing where the frame is no baked key or no twin was loaded. */
function twinOf(name: string): { key: NonNullable<ReturnType<typeof twins.get>>; edge: NonNullable<ReturnType<typeof twins.get>> } | null {
  const slash = name.indexOf('/');
  if (slash < 0 || !BAKED_PARTS.has(name.slice(0, slash))) return null;
  const key = twins.get(name), edge = twins.get(`${name.slice(0, slash)}/edge-${name.slice(slash + 1)}`);
  return key && edge ? { key, edge } : null;
}
const BYTE = 255, CHANNELS = 4;
function leveredEdge(name: string, share: number): Texture | null {
  const t = frame(name);
  if (!t || share === 1) return t;
  const key = `${name}@${share}`;
  const made = leveredEdges.get(key);
  if (made) return made;
  const w = Math.round(t.frame.width), h = Math.round(t.frame.height);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(t.source.resource as CanvasImageSource, Math.round(t.frame.x), Math.round(t.frame.y), w, h, 0, 0, w, h);
  const d = c.getImageData(0, 0, w, h);
  const e = edgeAndShadow();
  const parts = (rgb: number): [number, number, number] => [(rgb >> 16) & BYTE, (rgb >> 8) & BYTE, rgb & BYTE];
  const dark = parts(e.darkRgb), pale = parts(e.ivoryRgb);
  const way = [pale[0] - dark[0], pale[1] - dark[1], pale[2] - dark[2]] as const;
  const far = way[0] * way[0] + way[1] * way[1] + way[2] * way[2];
  for (let i = 0; i < d.data.length; i += CHANNELS) {
    const a = d.data[i + 3]! / BYTE;
    if (a === 0) continue;
    const at = Math.min(1, Math.max(0, ((d.data[i]! - dark[0]) * way[0] + (d.data[i + 1]! - dark[1]) * way[1] + (d.data[i + 2]! - dark[2]) * way[2]) / far));
    const cd = a * (1 - at), ci = a * at * share, sum = cd + ci;
    if (sum <= 0) { d.data[i + 3] = 0; continue; }
    for (let k = 0; k < 3; k++) d.data[i + k] = Math.round((dark[k]! * cd + pale[k]! * ci) / sum);
    d.data[i + 3] = Math.round(sum * BYTE);
  }
  c.putImageData(d, 0, 0);
  const tex = Texture.from(canvas);
  leveredEdges.set(key, tex);
  return tex;
}

/**
 * THE VETERAN RING'S LEVER (the lead's order of Dec 4, 2026, 10:49 PM MT, for Brandon's eye: "A SHEET AND NOTHING BUILT ... three ways
 * side by side: (1) as built, the gold rim then the bone-white ring; (2) the second ring in the rim's own gold in place of the
 * bone-white ...; (3) the bone-white ring at half its strength. ... No code of the game moves for it"). THE PAGE'S OWN, NOT BUILT:
 * `built` the game's own lay; `gold` the ring's light line in the rim's gold (../plan.ts, eliteRim, by name); `half` the light line
 * mixed half and half with the ring's own dark line, which lies under it (a line at half its strength over its dark, as the pale
 * line's strength is a share of its coverage: assets-src/<part>/derive.py). The dark lines, the rim and every reach stay the game's.
 */
type RingHow = 'built' | 'gold' | 'half';
/** The colour the veteran ring's light line is laid in under each word of the lever. */
function ringLightAs(how: RingHow): number {
  const ring = veteranRing();
  return how === 'gold' ? eliteRim().goldRgb : how === 'half' ? mixRgb(ring.lightRgb, ring.darkRgb, HALF_UNIT) : ring.lightRgb;
}
/**
 * What a sheet of the hit's colour says, every value read by its name: the hit's shape as on lays it today (plain, no tint), the
 * two pale warm colours the plan's data holds for a line round a body (veteran_ring_light_rgb, edge_ivory_rgb; ../plan.ts), and the
 * capped shape of reduced and of a boss (../plan.ts, reducedHitTint: its colour, its share of on's, its ticks).
 */
function hitColours(): { plain: number; pulse: number; ringLight: number; edgeIvory: number; capped: { rgb: number; alpha: number; ticks: number } } {
  return { plain: PLAIN_TINT, pulse: hitTint(), ringLight: veteranRing().lightRgb, edgeIvory: edgeAndShadow().ivoryRgb, capped: reducedHitTint() };
}
/** What a sheet of the ring's lever says of the lines, every value the plan's by its name (../plan.ts): the colours, the widths in px, and the light line's colour under each word. */
function ringLines(): { rim: { goldRgb: number; darkRgb: number; goldPx: number; darkPx: number }; ring: { lightRgb: number; darkRgb: number; lightPx: number; darkPx: number; fromLevel: number }; edgeDarkRgb: number; lightAs: Record<RingHow, number> } {
  const rim = eliteRim(), ring = veteranRing();
  return {
    rim: { goldRgb: rim.goldRgb, darkRgb: rim.darkRgb, goldPx: rim.goldPx, darkPx: rim.darkPx },
    ring: { lightRgb: ring.lightRgb, darkRgb: ring.darkRgb, lightPx: ring.lightPx, darkPx: ring.darkPx, fromLevel: ring.fromLevel },
    edgeDarkRgb: edgeAndShadow().darkRgb,
    lightAs: { built: ringLightAs('built'), gold: ringLightAs('gold'), half: ringLightAs('half') },
  };
}
/**
 * What the sheet of the Rallying Roar's haste reads by name (the lead's pr289; kit/REQUESTS.md l.158, R142; game-plan/ENEMIES-bosses.md
 * l.502: "a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour)"): the rim's gold and the plan's warm pale
 * (../plan.ts, eliteRim, veteranRing), the two mixed by `share` (the sheet's own pick, handed in), the rim's two widths in px, and the
 * haste's length (`warlord.roar_haste_s`) in seconds and in ticks. NOT BUILT: the glow is a lever of this page (outlineStill, `glow`).
 */
function hasteGlow(share: number): { rgb: number; goldRgb: number; paleRgb: number; share: number; rim: { goldPx: number; darkPx: number }; hasteS: number; hasteTicks: number } {
  const rim = eliteRim(), pale = veteranRing().lightRgb, hasteS = settingNumber('warlord.roar_haste_s');
  return { rgb: mixRgb(rim.goldRgb, pale, share), goldRgb: rim.goldRgb, paleRgb: pale, share, rim: { goldPx: rim.goldPx, darkPx: rim.darkPx }, hasteS, hasteTicks: ticksOf(hasteS) };
}

/**
 * LIVING BODIES ON A FLOOR with the outline's lever: each of `bodies` (a painted body of the bodies' painter by its part or id, or a big
 * one of the giants' painter by its look; `x`, `y` in L, `facing`, its `id`) as its own painter lays it free at tick 0, in the order
 * given, at `px` pixels a L. `floor`: a PNG's data address laid about the still's middle, or the words `black`, `white` (a flat ground:
 * a proof reads a still's own coverage from the two). `parts`: which pictures are laid, `s` the contact shadow, `b` the body's own
 * (its keys, an elite's rim), `e` the outline's frames; a measure's stills lay one or two of them. The stills of one list of bodies are
 * of one size whatever the lever and the parts: the room is the list's as built. A body named `veteran` carries the veteran's bit
 * on its item, as the scene sets it from the land's level of a veteran on; `ring`: the veteran ring's lever (RingHow).
 * A body named `flash` carries the flag of a hit on its item (FLAG.flash), as the scene sets it for the hit's time. `hit`: A LEVER OF
 * THE PAGE FOR A SHEET, NOT BUILT, nothing of the game: `flashing` the player's word handed to the painters (absent: none, which is
 * on), `rgb` the colour the hit's own shape is laid in where a painter lays it plain (its white shape under on, and the capped shape
 * under reduced, which is on's colour: ../plan.ts, reducedHitTint); absent, as the painters lay it. `hitLays` counts those shapes.
 * A body's `speed` (L a second) goes onto its item as the scene says it (src/contracts/world.ts l.211: 0 where it stands); absent, the
 * item says none, as before, and a painter then lays its move (clip.ts l.216, `Absent: it walks`).
 * THREE WORDS MORE OF THE PAGE FOR A SHEET, NOT BUILT, nothing of the game (the lead's pr289 of Dec 13, 2026, 4:59 AM MT: the sheet of
 * the Rallying Roar's haste, "may be made NOW by a script; a WORKING look, shown, not approved"; kit/REQUESTS.md l.158, R142: "a soft
 * glow that breathes and not a crisp line"). A body's `glow`: under the first frame of the body's own picture the page lays that
 * frame's white shape (the shape an elite's rim is made of: ../regular.ts, RIM_ROUND) in `rgb` at `alpha`, `steps` times round in each
 * of `rounds` rounds, the k-th round `reachPx` * k / `rounds` device px out and every other round turned half a step: the shapes lie
 * over one another, more of them the nearer the body, so the strength falls outward with no blur and no filter. `glowLays` counts
 * them. A body's `roomPx`: so many device px of room more round that body's pictures, so that the stills of one list are of one size
 * whatever a glow reaches. A body's `noRim`: the page holds back the two lines of an elite's rim (a measure's still: the rim's own
 * pixels are what a still with it and one without differ by); `rimHeld` counts the shapes held back.
 */
async function outlineStill(bodies: { look: string; form: string; x: number; y: number; id?: number; facing?: 1 | -1; veteran?: boolean; flash?: boolean; speed?: number; glow?: { rgb: number; alpha: number; reachPx: number; rounds: number; steps: number }; roomPx?: number; noRim?: boolean }[], px: number, floor: string, win: StripWindow, how: OutlineHow, parts = 'sbe', ring: RingHow = 'built', hit: { flashing?: string; rgb?: number } | null = null): Promise<{ url: string; width: number; height: number; place: { x: number; y: number }; edges: number; frames: string[]; ringLays: number; hitLays: number; glowLays: number; rimHeld: number }> {
  const bit = veteranBit();
  if (bit === 0 && bodies.some((b) => b.veteran === true)) throw new Error('the world\'s flags carry no veteran bit: no item can say a veteran');
  const ringLight = veteranRing().lightRgb, ringAs = ringLightAs(ring);
  let ringLays = 0, hitLays = 0, glowLays = 0, rimHeld = 0;
  /** The body whose painter lays now, and whether its glow is laid. */
  let now = 0, glowDone = false;
  const rim = eliteRim();
  const painters = bodies.map((b) => {
    const big = BIG_LINES.find((l) => l.look === b.look && l.form === b.form);
    const small = big ? null : BODIES.find((x) => (x.part === b.look || x.id === b.look) && x.forms.includes(b.form)) ?? null;
    // a further picture, by its part: the game's line of its look, and the item says the picture
    const further = big || small ? null : FURTHER.find((x) => x.part === b.look && x.form === b.form) ?? null;
    if (further) return { painter: further.real, look: further.id, picture: further.picture as number | undefined };
    if (!big && !small) throw new Error(`"${b.look}", "${b.form}" is no painted body of the bodies' nor of the giants' painter`);
    return { painter: big ? big.painter(frameInfo) : small!.real, look: big ? big.look : small!.id, picture: undefined };
  });
  const sinkOf = (picture: WorldSink['picture'], add: (x: number, y: number, r: number) => void): WorldSink => ({
    now: 0, widthPx: win.widthPx, pixelL: 1 / px,
    ...(win.heightPx === undefined ? {} : { heightPx: win.heightPx }),
    ...(win.capRow === undefined ? {} : { capRow: win.capRow }),
    ...(hit?.flashing === undefined ? {} : { flashing: hit.flashing }),
    add: (_shape: string, x: number, y: number, sx: number, sy: number) => add(x, y, Math.hypot(sx, sy) * HALF_UNIT),
    picture,
    // the word (worded): a made flash, the lines of an elite's rim and of a veteran's ring, under its flash frame's name
    shapeOf: (name: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { picture(flashNameOf(name), x, y, sx, sy, rot, colour, alpha, ax, ay, add); },
  } as unknown as WorldSink);
  const itemOf = (n: number, ox: number, oy: number): WorldItem => {
    const b = bodies[n]!;
    return { kind: 'enemy', id: b.id ?? n, x: ox + b.x, y: oy + b.y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: b.facing ?? 1, look: painters[n]!.look, form: b.form, t: 0, value: 1, flags: (b.veteran === true ? bit : 0) | (b.flash === true ? FLAG.flash : 0), ...(b.speed === undefined ? {} : { speed: b.speed }), picture: painters[n]!.picture } as WorldItem;
  };
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const reach = (x: number, y: number, r: number): void => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (let n = 0; n < bodies.length; n++) painters[n]!.painter(itemOf(n, 0, 0), sinkOf(((_name, x, y, sx, sy, _rot, _tint, _alpha, ax = HALF_UNIT, ay = HALF_UNIT) => {
    const w0 = Math.abs(sx), h0 = Math.abs(sy), side = Math.max(ax, 1 - ax) * w0, room = (bodies[n]!.roomPx ?? 0) / px;
    x0 = Math.min(x0, x - side - room); x1 = Math.max(x1, x + side + room); y0 = Math.min(y0, y - ay * h0 - room); y1 = Math.max(y1, y + (1 - ay) * h0 + room);
  }) as WorldSink['picture'], reach));
  for (const b of bodies) if (b.glow && b.glow.reachPx > (b.roomPx ?? 0) + ICE_ROOM_L * px) throw new Error(`a glow of ${b.glow.reachPx} px reaches past the still's room: name the body's roomPx`);
  const w = Math.ceil((x1 - x0 + 2 * ICE_ROOM_L) * px), h = Math.ceil((y1 - y0 + 2 * ICE_ROOM_L) * px);
  const at = { x: Math.round((ICE_ROOM_L - x0) * px) / px, y: Math.round((ICE_ROOM_L - y0) * px) / px };
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: 0, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = floor === 'white' ? WHITE_FILL : 0;
  row.removeChildren().forEach((c) => c.destroy());
  if (floor !== 'black' && floor !== 'white') {
    const img = new Image();
    img.src = floor;
    await img.decode();
    if (img.width < w || img.height < h) throw new Error(`the floor is ${img.width}x${img.height} px, the still ${w}x${h}: the floor must cover the still`);
    const under = new Sprite(Texture.from(img));
    under.position.set(Math.round((w - img.width) / 2), Math.round((h - img.height) / 2));
    row.addChild(under);
  }
  let edges = 0;
  const frames: string[] = [];
  const share = PALE_SHARE[how];
  const lay = (t: Texture, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax: number, ay: number): void => {
    const s = new Sprite(t);
    s.anchor.set(ax, ay);
    s.position.set(x * px, y * px);
    s.scale.set((sx * px) / t.width, (sy * px) / t.height);
    s.rotation = rot;
    s.tint = tint;
    s.alpha = alpha;
    row.addChild(s);
  };
  const picture = ((name, x, y, sx, sy, rot, tint, alpha, ax = HALF_UNIT, ay = HALF_UNIT) => {
    // A BAKED KEY holds the body and its edge in one frame. With both asked and the edge as it lies, it is laid as the game
    // lays it (below) and counts as a frame of the outline. With the plain key alone or the edge alone asked (a measure's
    // stills), the twin's frame is laid at the same ground point, turned and scaled as the painter scaled the baked frame.
    const baked = twinOf(name);
    if (baked) {
      const wantBody = parts.includes('b'), wantEdge = parts.includes('e') && how !== 'none';
      if (!wantBody && !wantEdge) return;
      if (!(wantBody && wantEdge && share === 1)) {
        if (wantEdge && share !== 1) throw new Error(`"${name}": the lever of the pale line (${how}) is not built for a baked body: its edge is in its key`);
        const info = frameInfo(name);
        if (!info) throw new Error(`"${name}": the sheets hold no such frame`);
        const fx = sx / info.wL, fy = sy / info.hL;
        const one = wantBody ? baked.key : baked.edge;
        lay(one.t, x, y, fx * one.wL, fy * one.hL, rot, tint, alpha, one.ax, one.ay);
        if (wantEdge) edges++;
        if (wantBody) frames.push(name);
        return;
      }
      edges++;
    } else if (BAKED_PARTS.has(name.slice(0, Math.max(0, name.indexOf('/')))) && twins.size === 0 && !(parts.includes('b') && parts.includes('e') && how !== 'none') && !name.includes('shadow')) {
      throw new Error(`"${name}" is of a baked part and no twin is loaded: a still of its plain key or of its edge alone cannot be laid (twin.mjs, loadTwins)`);
    }
    const edge = name.includes('/edge-'), shadow = name.includes('shadow');
    if (!parts.includes(edge ? 'e' : shadow ? 's' : 'b')) return;
    if (edge && how === 'none') return;
    const t = edge ? leveredEdge(name, share) : pageFrame(name);
    if (!t) return;
    if (edge) edges++;
    // THE RING'S LEVER: the veteran ring's light line is the body's white shape laid in the ring's light colour (../regular.ts,
    // eliteLines): the page lays the same shape at the same place in the colour the lever names, and counts what it laid so
    const ringLine = name.includes('/flash-') && tint === ringLight;
    if (ringLine) ringLays++;
    // THE HIT'S LEVER: the hit's own shape is a flash frame laid in the pulse's colour (hitTint): the page lays it in the colour the lever names
    const hitShape = name.includes('/flash-') && isHit(tint);
    if (hitShape) hitLays++;
    // THE RIM HELD BACK: the two lines of an elite's rim are the body's white shape in the rim's two colours (../regular.ts, eliteLines)
    if (bodies[now]!.noRim === true && name.includes('/flash-') && (tint === rim.goldRgb || tint === rim.darkRgb)) { rimHeld++; return; }
    // THE GLOW'S LEVER: under the first frame of the body's own picture, that frame's white shape round it in rounds of growing reach
    const glow = bodies[now]!.glow;
    if (glow && !glowDone && !edge && !shadow && !name.includes('/flash-')) {
      glowDone = true;
      const shape = pageFrame(flashNameOf(name));
      if (!shape) throw new Error(`"${name}": the page makes no white shape of it: no glow can be laid`);
      for (let k = 1; k <= glow.rounds; k++) {
        const r = (glow.reachPx * k) / glow.rounds / px;
        for (let i = 0; i < glow.steps; i++) {
          const turn = ((i + (k % 2) * HALF_UNIT) / glow.steps) * 2 * Math.PI;
          lay(shape, x + Math.cos(turn) * r, y + Math.sin(turn) * r, sx, sy, rot, glow.rgb, glow.alpha, ax, ay);
          glowLays++;
        }
      }
    }
    const s = new Sprite(t);
    s.anchor.set(ax, ay);
    s.position.set(x * px, y * px);
    s.scale.set((sx * px) / t.width, (sy * px) / t.height);
    s.rotation = rot;
    s.tint = ringLine ? ringAs : hitShape && hit?.rgb !== undefined ? hit.rgb : tint;
    s.alpha = alpha;
    row.addChild(s);
    if (!edge && !shadow && !name.includes('/flash-')) frames.push(name);
  }) as WorldSink['picture'];
  for (let n = 0; n < bodies.length; n++) {
    now = n; glowDone = false;
    painters[n]!.painter(itemOf(n, at.x, at.y), sinkOf(picture, () => { throw new Error('a free body laid a shape: the outline\'s still lays pictures alone'); }));
  }
  app.renderer.render(app.stage);
  return { url: alone.toDataURL('image/png'), width: w, height: h, place: { x: at.x * px, y: at.y * px }, edges, frames, ringLays, hitLays, glowLays, rimHeld };
}
/** How far a body walks in one tick at its own pace of the plan, in L: its roster's gait (../plan.ts, bodyOfPlan) by the setting speed_<gait>. */
function thawStepL(id: string, elite: boolean): number {
  return settingNumber(`speed_${bodyOfPlan(id, elite).gait.toLowerCase()}` as Parameters<typeof settingNumber>[0]) / ticksOf(1);
}
/** What the ice costs in shapes on one body: the game's and the sheets' two other looks (the sheet says it beside the cap rows). */
/** The Stillwater Phial's hold in ticks (`phial_freeze_s`): the long hold the page shows the telling of. */
function phialTicks(): number { return ticksOf(settingNumber('phial_freeze_s')); }
function iceCost(): { shapes: Record<IceMode, number>; caps: Record<CapRowName, number>; hold: { tellTicks: number; easeTicks: number; phialTicks: number; freezeTicks: number; swings: number; reach: number; fadeFrom: number; leastShiftPx: number; shiftOfBox: number[]; see: number[] }; thaw: { breakTicks: number; fadeTicks: number; ticks: number; ofDeath: number; down: number; pictures: number; shapes: number; fadeFrom: number }; look: { clear: number; pad: number; wide: number; lit: number; away: number; rimGoldRgb: number; rimDarkRgb: number; lightRgb: number; darkRgb: number; solidRgb: number[] } } {
  return {
    // what a proof must know to measure the look on a still: the middle the shards keep clear (a share of the body's box), the ice's margin, the rim's two colours and the ice's, by their names in the plan
    look: { clear: ICE.clear, pad: ICE.pad, wide: ICE.wide, lit: ICE.lit[0], away: ICE.away[0], rimGoldRgb: eliteRim().goldRgb, rimDarkRgb: eliteRim().darkRgb, lightRgb: iceBlock().lightRgb, darkRgb: iceBlock().darkRgb,
            solidRgb: [iceBlock().rgb, mixRgb(iceBlock().rgb, iceBlock().lightRgb, ICE.pale), mixRgb(iceBlock().rgb, iceBlock().darkRgb, ICE.deep)] },
    shapes: { built: glassStands(frameInfo) ? GLASS.pictures : ICE.parts, code: ICE.parts, wash: 0, over: ICE.parts, offered: shapesOf(layOffered), cut: shapesOf(layCutBlock), block: shapesOf(layBlock), bare: 0, painted: PAINTED_ICE.pictures, held: HELD_ICE.pictures, glass: HELD_ICE.pictures },
    // the most ordinary bodies on the field at once in each cap row (the plan's values by their names): a frozen pack is at most so many blocks
    caps: { phone: settingNumber('cap_phone'), ipad: settingNumber('cap_ipad'), computer: settingNumber('cap_computer') },
    // the thaw's times in ticks (../plan.ts, thawTimes): a strip's script reads them here and types none
    thaw: { ...thawTimes(), ofDeath: THAW_OF_DEATH, down: THAW.down, pictures: THAW.pictures, shapes: THAW.shapes, fadeFrom: THAW.fadeFrom },
    // the telling of a long hold's end (../ice.ts, HOLD_END, holdEndTimes): its times in ticks and its two picks
    // tick by tick of the telling, as the game's own code says it: how far the ice stands aside, a share of its box's width (with motion),
    // and its strength under Reduce Motion; the plan's least shift a picture is seen to move by, in device px (game-plan/ENEMIES-animation.md l.70)
    hold: {
      ...holdEndTimes(), phialTicks: phialTicks(), freezeTicks: ticksOf(settingNumber('status_freeze_s')), swings: HOLD_END.swings, reach: HOLD_END.reach, fadeFrom: THAW.fadeFrom,
      leastShiftPx: codeMotionOfRegular().holdShiftPx,
      shiftOfBox: Array.from({ length: holdEndTimes().tellTicks }, (_, spent) => holdEndShiftL({ spent, share: spent / holdEndTimes().tellTicks, reduce: false }, 1)),
      see: Array.from({ length: holdEndTimes().tellTicks }, (_, spent) => holdEndSee({ spent, share: spent / holdEndTimes().tellTicks, reduce: true })),
    },
  };
}

/** The scene's own context of one of its static shapes (src/scenes/level/shapes.ts, read and not written), made once for the page. */
let sceneShapes: ReturnType<typeof makeStaticShapes> | null = null;
function sceneShape(shape: string): GraphicsContext {
  sceneShapes ??= makeStaticShapes();
  const ctx = (sceneShapes as Record<string, GraphicsContext | undefined>)[shape];
  if (ctx === undefined) throw new Error(`"${shape}" is no static shape of the scene`);
  return ctx;
}

/** The plain frame of a head on its own layer (crest.py: `<part>/head-<key>`), not its white shape nor an edge. */
const HEAD_LAYER = /^[^/]+\/head-/;
/** A unit square's half and a shape's own white, which the tint colours: the strip's drawing, no numbers of the game. */
const HALF_UNIT = 0.5, WHITE_FILL = 0xffffff;

const bodiesDev = {
  load, loadTwins, floorOn, gameOn, marksOn, hold, paint, laid, flashes, edgeDarkOn, strip, iceStill, outlineStill, hitColours, hasteGlow, solids, viewOver, groundRadius, ringLines, iceCost, loadPaintedIce, letterRing, mostZoom, startRun, formsOf, startReplay, replayTo, ride, rideTo, flockOf, rideToDeath, rideToAct, rideToFrozen, rideToTell, heldNow, standInAll, standInSeen, standInHalf, packNow, veilWay, glCalls, pictures, rideToHit, rideToHeldHit, rideToZoomBody, rideToPose, fightBody, standIn, where, show, png, flagsThrough, placeOf, cut, bossHit, bossHitSaid, flashingIs, partsOf, partsSaid, rideToWords, wordsNow, actOf, fullestThrough, crowdNow, statesOf, statesSaid, rideThroughStates, stateNow, reduceMotionIs, pxOf, groundOf, thawSeen, standInsLeft, glint, glintSeen,
  bodies: BODIES.map(({ id, part, elite, hook, cycle, body }) => ({
    id, part, elite, drawnL: body.drawnL,
    hook: { card: hook.card, tell: hook.times.tell, strike: hook.times.strike, recovery: hook.times.recovery, cycle, keys: { windup: [...hook.windup.starts], strike: [...hook.strike.starts], recovery: [...hook.recovery.starts] } },
    clips: { burst: body.clips.burst ? body.clips.burst.clip.ticks : 0, move: body.clips.move.ticks, idle: body.clips.idle.ticks, arrival: body.clips.arrival.ticks, hit: body.clips.hit.ticks, death: body.clips.death.ticks, deathStarts: [...body.clips.death.starts], moveStarts: [...body.clips.move.starts], idleStarts: [...body.clips.idle.starts], arrivalStarts: [...body.clips.arrival.starts], hitStarts: [...body.clips.hit.starts] },
  })),
  /** The body radius of a Light body in L, by its name in the data (a pack of the marks' painter stands by it: src/world/marks/dev/pack-places.ts, packRadius). */
  /** The big bodies of the giants' painter, by look and form (../big/index.ts). */
  big: BIG_LINES.map((l) => ({ look: l.look, form: l.form, pack: l.pack })),
  /** The further pictures of the painted bodies, by their part (../index.ts, furtherPictures): outlineStill lays one by its part and form. */
  further: FURTHER.map(({ id, form, picture, part }) => ({ id, form, picture, part })),
  lightRadius: (): number => settingNumber('enemy_light_body_radius_L'),
  /** A setting of the data by its name (the marks' densest pack stands by enemy_fodder_body_radius_L, enemy_sep_factor and the window's cap: src/world/marks/dev/pack-places.ts). */
  setting: (name: string): number => settingNumber(name as Parameters<typeof settingNumber>[0]),
  /** How many times each body's painter was asked since the last call of this. */
  asked(): Record<string, number> { const n = Object.fromEntries(BODIES.map((b) => [b.part, asked.get(b.part) ?? 0])); asked.clear(); return n; },
};

declare global {
  interface Window { bodiesDev: typeof bodiesDev }
}
window.bodiesDev = bodiesDev;
