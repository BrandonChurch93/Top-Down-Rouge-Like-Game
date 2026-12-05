// The register of the painted world: who paints which thing of a level's scene (src/contracts/world.ts).
// Empty until a group of src/world/ registers a painter: `lookFor` answers null and the scene lays its
// stand-in. The scene reads this file and nothing else of src/world/.
//
// The sheets (src/world/sheets/, PACK.md of pipeline/art/): `enter(pack)` loads a pack that `npm run art`
// made and `leave(pack)` releases it (kit/05-ARCHITECTURE.md: a land's sheets are loaded when the land is
// entered and released when it is left). Whoever shows the scene calls them (the app, the capture, a dev page);
// the scene's draw never waits, and the tests and the bots never call them: under Node no picture is loaded.
// A painter that draws frames is named with `paint(pack, ...)`: its line stands in the register only while its
// pack's textures stand, so a thing is never left undrawn for a sheet that is not there; until then, and after
// `leave`, `lookFor` answers null and the scene lays its stand-in.
//
// The app's one door is `install()` (kit/REQUESTS.md, R8): it names every painter of src/world/ and gives the
// land's `enter` and `leave`. Nothing else of this folder is called by the app.
import type { Texture } from 'pixi.js';
import type { LookFor, WorldKind, WorldPainter } from '../contracts/world';
import type { State } from '../sim/contract/index';
// The words first: a painter's file is read while this one is still being read (each of them imports this
// file, and this file imports each of them), so a word a painter uses as its file is read (`ANY` in a table
// of rows) must already stand. `ANY` and `FLAG` lie in ./sheets/words, which imports nothing of the painters,
// and are given on here, before the first painter's import (tests/world/sheets/door.test.ts holds it so).
export { ANY, FLAG } from './sheets/words';
import { ANY } from './sheets/words';
import { ASSETS, PACKS, canLoad, loadPack, type LoadedPack } from './sheets/load';
import { installBig } from './bodies/big/index';
import { installBodies } from './bodies/index';
import { installEffects } from './effects/index';
import { paintFloors } from './floors/index';
import { installField, installMarks } from './marks/index';
import { installRider } from './rider/index';
import { drop, heldBy, hold, lookPainter } from './sheets/pack';

export { frameInfo, lay, scaleFor } from './sheets/pack';
export type { FrameInfo, PackJson, PackLook } from './sheets/pack';


const painters = new Map<string, Map<string, Map<string, WorldPainter>>>();
let lines = 0;

/** Name the painter of a kind, a look and a form (`ANY` for every look or every form). A second naming replaces the first. */
export function register(kind: WorldKind, look: string, form: string, painter: WorldPainter): void {
  let looks = painters.get(kind);
  if (!looks) painters.set(kind, looks = new Map());
  let forms = looks.get(look);
  if (!forms) looks.set(look, forms = new Map());
  if (!forms.has(form)) lines++;
  forms.set(form, painter);
}

/** Take a line back (a test, a dev page). */
export function unregister(kind: WorldKind, look: string, form: string): void {
  if (painters.get(kind)?.get(look)?.delete(form)) lines--;
}

/** The painter of a thing, the most exact line first: (look, form), (look, ANY), (ANY, form), (ANY, ANY). Null where none. */
export const lookFor: LookFor = (kind, look, form) => {
  if (lines === 0) return null;
  const looks = painters.get(kind);
  if (!looks) return null;
  const own = looks.get(look);
  const any = looks.get(ANY);
  return own?.get(form) ?? own?.get(ANY) ?? any?.get(form) ?? any?.get(ANY) ?? null;
};

interface Line { kind: WorldKind; look: string; form: string; painter: WorldPainter }
/** The painters named for a pack by code, whether the pack stands or not. */
const waiting = new Map<string, Line[]>();
/** The packs whose textures stand, and the lines each one put into the register. */
const standing = new Map<string, { loaded: LoadedPack; lines: Line[] }>();
/** The packs on their way: `enter` twice is one load. */
const coming = new Map<string, Promise<boolean>>();
const textures = new Map<string, Texture>();

function stand(pack: string, loaded: LoadedPack): void {
  hold(loaded.json);
  for (const [name, t] of loaded.textures) textures.set(name, t);
  // a look the pack holds back (pipeline/art/held.json) gets no painter: the scene's stand-in shows
  const lines: Line[] = (waiting.get(pack) ?? []).filter((l) => !heldBy(loaded.json, l.kind, l.look, l.form));
  const named = new Set(lines.map((l) => `${l.kind} ${l.look} ${l.form}`));
  // a manifest's look with no painter named by code gets the plain one
  for (const look of loaded.json.looks) {
    if (named.has(`${look.kind} ${look.look} ${look.form}`)) continue;
    lines.push({ kind: look.kind, look: look.look, form: look.form, painter: lookPainter(look, loaded.json.parts[look.part]) });
  }
  for (const l of lines) register(l.kind, l.look, l.form, l.painter);
  standing.set(pack, { loaded, lines });
}

/**
 * Name the painter of a kind, a look and a form whose frames lie in `pack`. The line enters the register when
 * the pack's textures stand and leaves it with them. Named again, the newer painter stands.
 */
export function paint(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void {
  const list = waiting.get(pack) ?? [];
  const line = { kind, look, form, painter };
  const at = list.findIndex((l) => l.kind === kind && l.look === look && l.form === form);
  if (at >= 0) list[at] = line; else list.push(line);
  waiting.set(pack, list);
  const here = standing.get(pack);
  if (here && !heldBy(here.loaded.json, kind, look, form)) {
    const i = here.lines.findIndex((l) => l.kind === kind && l.look === look && l.form === form);
    if (i >= 0) here.lines[i] = line; else here.lines.push(line);
    register(kind, look, form, painter);
  }
}

/**
 * Load a pack (`<base><pack>/pack.json` and its sheets) and put its painters into the register. Answers true
 * once they stand; false under Node, where nothing is loaded, and where `leave` came before the load ended.
 * A pack that does not load throws: the stand-ins go on showing.
 */
export function enter(pack: string, base: string = ASSETS, mipmaps = false): Promise<boolean> {
  if (standing.has(pack)) return Promise.resolve(true);
  if (!canLoad()) return Promise.resolve(false);
  let run = coming.get(pack);
  if (!run) {
    run = loadPack(pack, base, mipmaps).then((loaded) => {
      if (coming.get(pack) !== run) { loaded.release(); return false; }
      coming.delete(pack);
      stand(pack, loaded);
      return true;
    }, (e: unknown) => { if (coming.get(pack) === run) coming.delete(pack); throw e; });
    coming.set(pack, run);
  }
  return run;
}

/** Release a pack: its painters leave the register (the stand-ins show again), its textures are freed. */
export function leave(pack: string): void {
  coming.delete(pack);
  const here = standing.get(pack);
  if (!here) return;
  standing.delete(pack);
  for (const l of here.lines) unregister(l.kind, l.look, l.form);
  for (const name of here.loaded.textures.keys()) textures.delete(name);
  drop(here.loaded.json);
  here.loaded.release();
}

/** Whether a pack's textures stand. */
export function entered(pack: string): boolean {
  return standing.has(pack);
}

/** The texture of a frame by its name (`<part>/<frame>`). Null where no pack entered holds it. */
export function frame(name: string): Texture | null {
  return textures.get(name) ?? null;
}

/** A drawn prop that sounds, where it stands: `key` is the cue's id of src/data/sound.json, `x`, `y` its place on the state's ground in L, `r` half its drawn size in L (absent: a point). */
export interface PropPlace { key: string; x: number; y: number; r?: number }

/** Where the sounding props near a view stand: a pure reading of the rules' view, no clock and no memory. */
export type PropFeed = (view: State['view']) => readonly PropPlace[];

const feeds = new Map<string, PropFeed>();
const NO_PROPS: readonly PropPlace[] = Object.freeze([]);

/**
 * Name the one who knows where the sounding props of a pack stand: the painter that lays them. Like a
 * painter of `paint`, it is asked only while its pack's textures stand, so no prop sounds that is not drawn.
 * Named again, the newer one stands; null takes it back.
 */
export function feedProps(pack: string, feed: PropFeed | null): void {
  if (feed) feeds.set(pack, feed); else feeds.delete(pack);
}

/**
 * The drawn props that sound, near a view (the scene asks once a tick of the rules, with the rules' view,
 * and says itself which are in view). Empty where no pack with a feed stands, and under Node.
 */
export function propsInView(view: State['view']): readonly PropPlace[] {
  let all: readonly PropPlace[] = NO_PROPS;
  for (const [pack, feed] of feeds) {
    if (!standing.has(pack)) continue;
    const got = feed(view);
    if (got.length) all = all.length ? [...all, ...got] : got;
  }
  return all;
}

/** The pack every land shares (assets-src/body-common/part.json names it): loaded at `install`, never left. */
export const SHARED = 'common';

/** The pack of a level or of a land: the land's code in small letters (`LA1.1`, `LA1` and `la1` all give `la1`). */
export function packOf(level: string): string {
  const dot = level.indexOf('.');
  return (dot < 0 ? level : level.slice(0, dot)).toLowerCase();
}

/** What `install` gives the app. */
export interface WorldDoor {
  /** The shared pack's load: true once it stands, false where there is none (and under Node). Never rejects. */
  readonly ready: Promise<boolean>;
  /**
   * Load the land of a level (`LA1.1`, or the land's code). Answers true once its pictures stand and the scene
   * draws them; false where the land has no pack (no file is asked for then), where the load failed, and under
   * Node: the scene then draws its stand-ins. Never rejects. Twice is one load.
   */
  enter(level: string): Promise<boolean>;
  /** Release the land of a level: its textures are freed, the stand-ins show again. Safe where nothing was entered. */
  leave(level: string): void;
  /** The loads that failed, one line each (`<pack>: <why>`), oldest first: empty where every pack asked for stands. */
  faults(): readonly string[];
  /**
   * The sheets of a level that stand, the shared pack's first: for the one who holds the renderer to send to
   * the card after `enter(level)` and before the land's first step, so that no sheet goes there in mid play
   * (pipeline/art/PACK.md, The lay). Empty under Node and before a pack stands. The door sends nothing itself.
   */
  sheets(level: string): readonly Texture[];
  /** The packs of a level that are on the door's list and do not stand, the shared pack's first: empty where all its pictures stand. */
  missing(level: string): readonly string[];
}

/**
 * The one call of the app (R8), at boot, before the first level is shown: names the painters of the floor, of
 * the bodies and the giants, of the effects, of the rider and of the marks on the ground, and loads the shared pack. Then `enter(level)` at a level's start, awaited before the scene is
 * shown, and `leave(level)` at its end. With no pack on disk nothing is registered and the game plays on its
 * stand-ins. Called twice it names the same lines again and loads nothing twice. `packs` is the list of the
 * packs that lie at `base` (the game's: what `npm run art` wrote); a pack that is not on it is never asked for.
 */
export function install(base: string = ASSETS, packs: readonly string[] = PACKS): WorldDoor {
  paintFloors();
  installBodies();
  installEffects();
  installRider();
  installBig();
  installMarks();
  const failed: string[] = [];
  const quiet = (pack: string): Promise<boolean> =>
    !packs.includes(pack) ? Promise.resolve(false) : enter(pack, base).catch((e: unknown) => {
      // named once: the shared pack is asked for anew at each level's start while it does not stand
      const line = `${pack}: ${e instanceof Error ? e.message : String(e)}`;
      if (!failed.includes(line)) failed.push(line);
      return false;
    });
  /** The packs a level draws from: the shared one, then its land's (once where the level names the shared pack). */
  const of = (level: string): readonly string[] => { const land = packOf(level); return land === SHARED ? [SHARED] : [SHARED, land]; };
  const ready = quiet(SHARED);
  // the field's painted numbers (the marks' painter, kit/REQUESTS.md R40): named once the shared pack stands,
  // and only where it holds the kit's digits; else the scene's stand-in digits show
  void ready.then((stood) => { if (stood) installField(); });
  return {
    ready,
    enter: (level) => Promise.all([entered(SHARED) ? true : quiet(SHARED), quiet(packOf(level))]).then(([, land]) => land),
    leave: (level) => { const pack = packOf(level); if (pack !== SHARED) leave(pack); },
    faults: () => failed,
    sheets: (level) => of(level).flatMap((pack) => standing.get(pack)?.loaded.sheets ?? []),
    missing: (level) => of(level).filter((pack) => packs.includes(pack) && !entered(pack)),
  };
}
