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
import { groupsOf, levelAfter } from './sheets/levels';
import type { Shown } from './sheets/levels';
import { ASSETS, PACKS, cameAhead, canLoad, countBytes, fetchAhead, loadPack, warmPack, type LoadedPack, type Tally } from './sheets/load';
import { installBig } from './bodies/big/index';
import { installBodies } from './bodies/index';
import { installEffects } from './effects/index';
import { paintFloors } from './floors/index';
import { installField, installMarks } from './marks/index';
import { installRider } from './rider/index';
import { drop, dropGroup, framesOfGroup, groupOfLine, heldBy, hold, holdGroup, lookPainter } from './sheets/pack';

export { frameInfo, lay, scaleFor } from './sheets/pack';
export type { FrameInfo, PackJson, PackLook } from './sheets/pack';
import type { PackJson } from './sheets/pack';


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
  let found: WorldPainter | null = null;
  if (lines !== 0) {
    const looks = painters.get(kind);
    if (looks) {
      const own = looks.get(look);
      const any = looks.get(ANY);
      found = own?.get(form) ?? own?.get(ANY) ?? any?.get(form) ?? any?.get(ANY) ?? null;
    }
  }
  // a thing with no painter whose line waits for its group's sheets: this asking is its sight (`sight`)
  if (found === null && owedLines !== 0) sight(kind, look, form);
  return found;
};

interface Line { kind: WorldKind; look: string; form: string; painter: WorldPainter }
/** A pack that stands: its loader's answer, the lines of its base in the register, and its groups' lines by group, standing or not. */
interface Standing { loaded: LoadedPack; lines: Line[]; groups: Map<string, Line[]> }
/** The painters named for a pack by code, whether the pack stands or not. */
const waiting = new Map<string, Line[]>();
/** The packs whose textures stand, and the lines each one put into the register. */
const standing = new Map<string, Standing>();
/** The packs on their way: `enter` twice is one load. */
const coming = new Map<string, Promise<boolean>>();
/** The count of each pack's load that is on its way: a later asking of the same pack reads from it what is still to come (the door's `coming`). */
const loading = new Map<string, Tally>();
const textures = new Map<string, Texture>();

/**
 * A group of a pack that stands whose own sheets do not (PACK.md, The groups): its lines are out of the
 * register and the scene lays its stand-ins. `seen` counts the askings of `lookFor` that found one of its
 * lines waiting since the group was last asked for; at `wait` of them it is asked for again.
 */
interface Owed { pack: string; group: string; seen: number; wait: number; coming: boolean }
const owed = new Map<WorldKind, Map<string, Map<string, Owed>>>();
let owedLines = 0;
/**
 * THE SLOWING CLOCK of a group that did not come (the lead's condition 3 of Dec 5, 2026, 2:05 AM MT: "a pack
 * that does not come is the stand-in and asked again on a slowing clock, never every picture"). src/ holds
 * no clock, so the clock is the sight of the body itself: the group is asked again after this many askings
 * of `lookFor` that found its line waiting, and after twice as many each time it fails again.
 * PICK (no line of the plan or the kit names it; it is no number of the game: nothing of the rules reads it).
 * One body on the screen is asked for a few times a picture, so a lone body asks again after seconds and a
 * crowd after a share of a second, then half as often each time. To undo: a tick of the rules given to the door.
 */
export const ASK_AGAIN_AFTER = 1024;
/** The groups asked for at a first sight because their level's list did not name them, oldest first (`<pack>/<group>`): a count for the hand-in, and for a test. */
const late: string[] = [];
/** Where the door writes a load that failed (install's list). */
let fault: (line: string) => void = () => undefined;

/** The groups asked for at the first sight of a body the level's list did not name, oldest first. */
export function askedLate(): readonly string[] {
  return late;
}

function owe(o: Owed, l: Line): void {
  let looks = owed.get(l.kind);
  if (!looks) owed.set(l.kind, looks = new Map());
  let forms = looks.get(l.look);
  if (!forms) looks.set(l.look, forms = new Map());
  if (!forms.has(l.form)) owedLines++;
  forms.set(l.form, o);
}
function owesNot(l: Line): void {
  if (owed.get(l.kind)?.get(l.look)?.delete(l.form)) owedLines--;
}

/** What a line is owed by, where it waits. */
function owedOf(l: Line | undefined): Owed | undefined {
  return l === undefined ? undefined : owed.get(l.kind)?.get(l.look)?.get(l.form);
}

/** The lines of a group whose sheets do not stand are owed; `wait`: 0 asks at the first sight. */
function park(pack: string, group: string, lines: readonly Line[], wait: number): void {
  const o: Owed = { pack, group, seen: 0, wait, coming: false };
  for (const l of lines) owe(o, l);
}

/** A group's sheets came: its frames are held, its lines stand. */
function arrive(here: Standing, group: string): void {
  holdGroup(here.loaded.json, group);
  for (const [name, t] of here.loaded.textures) if (!textures.has(name)) textures.set(name, t);
  for (const l of here.groups.get(group) ?? []) { owesNot(l); register(l.kind, l.look, l.form, l.painter); }
}

/** A group's sheets leave a pack that stays: its frames are let go, its lines wait for a first sight. */
function depart(pack: string, here: Standing, group: string): void {
  if (!here.loaded.has(group)) return;
  const lines = here.groups.get(group) ?? [];
  for (const l of lines) unregister(l.kind, l.look, l.form);
  dropGroup(here.loaded.json, group);
  for (const name of framesOfGroup(here.loaded.json, group)) textures.delete(name);
  here.loaded.drop(group);
  park(pack, group, lines, 0);
}

/** Ask for a group that waits; where it does not come, the wait doubles. */
function ask(o: Owed): void {
  const here = standing.get(o.pack);
  if (!here || o.coming) return;
  o.coming = true;
  o.seen = 0;
  here.loaded.add(o.group).then((stood) => {
    o.coming = false;
    if (stood && standing.get(o.pack) === here) arrive(here, o.group);
  }, (e: unknown) => {
    o.coming = false;
    o.wait = o.wait === 0 ? ASK_AGAIN_AFTER : o.wait * 2;
    fault(`${o.pack}/${o.group}: ${e instanceof Error ? e.message : String(e)}`);
  });
}

/**
 * A thing was asked for and has no painter. Where its line waits for a group of a pack that stands, the
 * asking is counted, and at the group's wait the group is asked for: at once for a body its level's list did
 * not name (the stand-in shows until the sheet is decoded, and the group is counted in `askedLate`), on the
 * slowing clock for a group that failed. Costs two lookups where a line is owed and nothing where none is.
 */
function sight(kind: WorldKind, look: string, form: string): void {
  const forms = owed.get(kind)?.get(look);
  const o = forms?.get(form) ?? forms?.get(ANY);
  if (!o || o.coming) return;
  o.seen += 1;
  if (o.seen <= o.wait) return;
  if (o.wait === 0) late.push(`${o.pack}/${o.group}`);
  ask(o);
}

function stand(pack: string, loaded: LoadedPack): void {
  // a loader's answer of before the groups (a test's double) has every sheet: every group stands
  const has = (group: string): boolean => (typeof loaded.has === 'function' ? loaded.has(group) : true);
  const groups = Object.keys(loaded.json.groups ?? {});
  hold(loaded.json, groups.filter(has));
  for (const [name, t] of loaded.textures) textures.set(name, t);
  // a look the pack holds back (pipeline/art/held.json) gets no painter: the scene's stand-in shows
  const all: Line[] = (waiting.get(pack) ?? []).filter((l) => !heldBy(loaded.json, l.kind, l.look, l.form));
  const named = new Set(all.map((l) => `${l.kind} ${l.look} ${l.form}`));
  // a manifest's look with no painter named by code gets the plain one
  for (const look of loaded.json.looks) {
    if (named.has(`${look.kind} ${look.look} ${look.form}`)) continue;
    all.push({ kind: look.kind, look: look.look, form: look.form, painter: lookPainter(look, loaded.json.parts[look.part]) });
  }
  const here: Standing = { loaded, lines: [], groups: new Map(groups.map((g) => [g, []])) };
  for (const l of all) (here.groups.get(groupOfLine(loaded.json, l.kind, l.look, l.form) ?? '') ?? here.lines).push(l);
  for (const l of here.lines) register(l.kind, l.look, l.form, l.painter);
  const failed = new Set((loaded.failed ?? []).map((line) => line.slice(0, line.indexOf(':'))));
  for (const [group, lines] of here.groups) {
    if (has(group)) for (const l of lines) register(l.kind, l.look, l.form, l.painter);
    // a group the level's list named that did not come waits on the slowing clock; one the list did not name, for a first sight
    else park(pack, group, lines, failed.has(group) ? ASK_AGAIN_AFTER : 0);
  }
  for (const line of loaded.failed ?? []) fault(`${pack}/${line}`);
  standing.set(pack, here);
}

/**
 * Name the painter of a kind, a look and a form whose frames lie in `pack`. The line enters the register when
 * the pack's textures stand (the sheets of its group, where its look lies in one) and leaves it with them.
 * Named again, the newer painter stands.
 */
export function paint(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void {
  const list = waiting.get(pack) ?? [];
  const line = { kind, look, form, painter };
  const at = list.findIndex((l) => l.kind === kind && l.look === look && l.form === form);
  if (at >= 0) list[at] = line; else list.push(line);
  waiting.set(pack, list);
  const here = standing.get(pack);
  if (here && !heldBy(here.loaded.json, kind, look, form)) {
    const group = groupOfLine(here.loaded.json, kind, look, form);
    const lines = (group === null ? undefined : here.groups.get(group)) ?? here.lines;
    const i = lines.findIndex((l) => l.kind === kind && l.look === look && l.form === form);
    const before = i >= 0 ? lines[i] : undefined;
    if (i >= 0) lines[i] = line; else lines.push(line);
    if (lines === here.lines || typeof here.loaded.has !== 'function' || here.loaded.has(group!)) register(kind, look, form, painter);
    // its group waits: the line is owed beside the group's others, on the group's own wait
    else owe(owedOf(before) ?? owedOf(lines.find((l) => l !== line)) ?? { pack, group: group!, seen: 0, wait: 0, coming: false }, line);
  }
}

/**
 * Load a pack (`<base><pack>/pack.json` and its sheets) and put its painters into the register. Answers true
 * once they stand; false under Node, where nothing is loaded, and where `leave` came before the load ended.
 * A pack that does not load throws: the stand-ins go on showing.
 * `level` (PACK.md, The groups): the level the pack is entered for. Its base is loaded with the groups that
 * level's bodies lie in (src/world/sheets/levels.ts) and no other; a pack that stands is brought to that
 * level's groups (the groups of the level before that this one does not show are let go, the ones it adds
 * are loaded), and where they are the same nothing is asked for. With no level every sheet of the pack is
 * loaded, as before the groups.
 * `shown`: the bodies the caller says the level can show (src/world/sheets/levels.ts, Shown); their groups
 * are joined to the level's own. Absent or empty, the level's own alone.
 * `tally` counts the files this asking asks of the net, each as it answers (src/world/sheets/load.ts, Tally).
 * A load on its way for another asking is not counted in it: the door reads that load's own count (`loading`).
 */
export function enter(pack: string, base: string = ASSETS, mipmaps = false, level: string | null = null, shown: readonly Shown[] | null = null, tally: Tally | null = null): Promise<boolean> {
  const here = standing.get(pack);
  if (here) return level === null ? Promise.resolve(true) : bring(pack, here, level, shown, tally);
  if (!canLoad()) return Promise.resolve(false);
  let run = coming.get(pack);
  if (!run) {
    const count: Tally = tally ?? countBytes();
    const over = (): void => { if (loading.get(pack) === count) loading.delete(pack); };
    run = loadPack(pack, base, mipmaps, level === null ? null : (json) => groupsOf(json, level, shown), count).then((loaded) => {
      over();
      if (coming.get(pack) !== run) { loaded.release(); return false; }
      coming.delete(pack);
      stand(pack, loaded);
      return true;
    }, (e: unknown) => { over(); if (coming.get(pack) === run) coming.delete(pack); throw e; });
    coming.set(pack, run);
    loading.set(pack, count);
    return run;
  }
  // a load on its way for another asking: when it stands, the pack is brought to this level's groups
  return level === null ? run : run.then((stood) => { const now = standing.get(pack); return stood && now ? bring(pack, now, level, shown, tally) : stood; });
}

/** Bring a pack that stands to a level's groups. True once the ones that could be loaded stand; a group that does not come is the stand-in (`sight`). */
function bring(pack: string, here: Standing, level: string, shown: readonly Shown[] | null = null, tally: Tally | null = null): Promise<boolean> {
  if (typeof here.loaded.has !== 'function') return Promise.resolve(true);
  const want = groupsOf(here.loaded.json, level, shown) ?? [...here.groups.keys()];
  for (const group of here.groups.keys()) if (!want.includes(group)) depart(pack, here, group);
  const lacking = want.filter((g) => here.groups.has(g) && !here.loaded.has(g));
  if (lacking.length === 0) return Promise.resolve(true);
  return Promise.all(lacking.map((group) => here.loaded.add(group, tally).then((stood) => {
    if (stood && standing.get(pack) === here) arrive(here, group);
  }, (e: unknown) => {
    // named by the list and not come: the slowing clock asks again
    const o = owedOf(here.groups.get(group)?.[0]);
    if (o && o.wait === 0) o.wait = ASK_AGAIN_AFTER;
    fault(`${pack}/${group}: ${e instanceof Error ? e.message : String(e)}`);
  }))).then(() => standing.get(pack) === here);
}

/** Release a pack: its painters leave the register (the stand-ins show again), its textures are freed. */
export function leave(pack: string): void {
  coming.delete(pack);
  loading.delete(pack);
  const here = standing.get(pack);
  if (!here) return;
  standing.delete(pack);
  for (const l of here.lines) unregister(l.kind, l.look, l.form);
  for (const [group, lines] of here.groups) {
    const stood = typeof here.loaded.has !== 'function' || here.loaded.has(group);
    for (const l of lines) { if (stood) unregister(l.kind, l.look, l.form); owesNot(l); }
  }
  for (const name of Object.keys(here.loaded.json.frames)) textures.delete(name);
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
  /**
   * The shared pack's first asking: true once it stands, false where there is none, where it did not come, and
   * under Node. Never rejects. A READ OF IT ASKS for the shared pack where no one has (`install` asks nothing
   * itself, see `common`): the one who awaits it after `install` waits as before the word. One promise.
   */
  readonly ready: Promise<boolean>;
  /**
   * THE WORD FOR THE SHARED PACK (the lead's ruling of Dec 6, 2026, 12:49 AM MT; agreed with the apps builder
   * by mail, 12:48 to 12:52 AM): ask for the shared pack now. `install` asks nothing of the net: the page's
   * entry calls this when the Title stands, so the Title does not wait for pictures it does not draw
   * (MEASURED: 3.8 MB of the first load). True once it stands; false where the door's list holds none, where
   * it did not come (the fault is named once in `faults()`; the next call asks anew) and under Node. Never
   * throws, never rejects. One asking however often it is called: a load on its way is joined, a pack that
   * stands answers true at once. A level's `enter` asks for it where no one has, waits for it and counts its
   * files in `coming`; `warm` and `ahead` leave it alone, as before.
   */
  common?(): Promise<boolean>;
  /**
   * Load the land of a level (`LA1.1`, or the land's code). Answers true once its pictures stand and the scene
   * draws them; false where the land has no pack (no file is asked for then), where the load failed, and under
   * Node: the scene then draws its stand-ins. Never rejects. Twice is one load.
   * A LEVEL LOADS ITS OWN GROUPS (PACK.md, The groups): the land's base and the groups of the bodies that
   * level shows; the land's code alone loads the land whole. The same level again asks for nothing. A group
   * that does not come is no failed land: the answer is true, its bodies are stand-ins, `faults` names it, and
   * it is asked again on a slowing clock while its bodies are in sight.
   * `shown` (the scene's builder's seam of Dec 5, 2026: the scene's `levelLooks(level)`): the bodies the level
   * can show, each by the look, the form and the picture its item will say (absent: the first). Their groups
   * are joined to the level's own, so that a body of an event, a helper or a body a rule births stands at the
   * level's start. The list takes nothing away; without it the level's own groups are loaded, as before.
   */
  enter(level: string, shown?: readonly Shown[]): Promise<boolean>;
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
  /**
   * THE SHEET IS ON THE CARD (the lead's ruling of Dec 6, 2026, 9:00 PM MT: "each sheet closed once it is on
   * the card and at part"): told by the one who holds the renderer, for a sheet `sheets(level)` named, AFTER
   * it was sent. The door lets the sheet's unpacked picture go (src/world/sheets/load.ts `Unpacked`): the card
   * holds the sheet, the page no second copy of it. A sheet that is not told stays as it was, whole: a page
   * that never tells (the bodies' dev pages) loses nothing. THE DRIVEN DRIVE IS NEVER TOLD (the lead's ruling
   * of Dec 6, 2026, 9:51 PM MT): its bitmaps stay, and a recording is the same, byte for byte and with no
   * wait, whether or not its card was lost; the played game alone tells.
   * FROM THE TELLING ON the sheet cannot be sent to a card again until `again()` has answered.
   * Nothing for a sheet that does not stand; never throws.
   */
  carded(sheet: Texture): void;
  /**
   * THE CARD WAS LOST AND IS BACK ("the forced-loss test must still pass with the pictures loaded again from
   * their files"): every sheet that stands and was told `carded` is loaded again from its file. Answers true
   * once each holds its picture again (at once where none was told); false where a file did not come, with a
   * line in `faults()`: those sheets are empty on the card, and the call may be made again. THE ONE WHO HOLDS
   * THE RENDERER calls it at the return, waits for it before the world is drawn for a player, then sends the
   * sheets (`sheets(level)`) and tells `carded` anew. Until it answers a told sheet is drawn empty, and no
   * fault is thrown. Never rejects.
   */
  again(): Promise<boolean>;
  /** The packs of a level that are on the door's list and do not stand, the shared pack's first: empty where all its pictures stand. */
  missing(level: string): readonly string[];
  /**
   * The level that follows `level` in its own land is made ready on the net and no further (the lead's
   * condition 2 of Dec 5, 2026, 2:05 AM MT: "next level's packs fetched not decoded while the present level is
   * played"). `level` is the level being played, after its `enter` answered: the door names what follows it
   * (nothing after a land's last) and asks for the files of that level's groups that do not stand. No picture
   * is decoded, no texture is made and nothing is for the card; the decode stays at that level's own `enter`.
   * Answers nothing, never throws, writes no fault. Once a level is enough: a file asked for ahead is not asked for
   * again by `ahead` or `warm`, unless it did not come.
   */
  ahead?(level: string): void;
  /**
   * How far the files of the present `enter(level)` have come (the apps builder's word of Dec 5, 2026, 9:08 PM
   * MT; the lead's YES of 9:10 PM): `asked`, the files that enter asks of the net: each pack.json and each
   * sheet of the base and of the groups it loads, the shared pack's too where it did not stand when the enter
   * began; `come`, how many of them have answered (a file that failed has answered). Whole numbers; `come`
   * is never above `asked`, and neither is ever smaller than it was within one enter. `asked` GROWS in the
   * step a pack.json answers, for the sheets are not known before it: draw the share no smaller than it was drawn.
   * An enter that joins a load on its way counts what of that load had not answered when it began.
   * {0, 0} under Node, where the enter asked for nothing (the same level again, a land with no pack), for a
   * level that is not the one entered last, and after `leave`. A file is one, whatever its size; no clock is read.
   * THE BYTES (the lead's order of Dec 6, 2026, 7:54 AM MT; src/world/sheets/load.ts, Bytes): `askedBytes`, the
   * bytes the packs' own lists name of the sheets the enter asks for; `comeBytes`, how many of them have come.
   * A sheet's bytes come piece by piece, as the net brings them, where the level was warmed (`warm`, `ahead`:
   * the door reads those answers itself); a sheet no one asked for ahead is told by the engine's loader only
   * when it has answered, and its bytes come whole then. Whole numbers, `comeBytes` never above `askedBytes`,
   * neither smaller than it was within one enter; `askedBytes` grows as `asked` does. BOTH NULL while a list
   * of the enter has yet to answer (its sheets are not known) and where a list names no bytes of a sheet (a
   * list of another hand): hold the bar by the files then. A list's own bytes are in neither.
   * EVERY BYTE MAY HAVE COME WHILE A FILE HAS YET TO ANSWER (the pictures are decoded after their last byte,
   * and a file asked for ahead long ago may have left the browser's store): the load is whole when `come` is
   * `asked`, not before; a bar is full then alone.
   * FROM THE WARMING ON: after `warm(level)` and before that level's `enter`, `asked` and `come` are 0 and the
   * two sums say the bytes of the sheets the warming asked for and what has come of them (null until the
   * warming's list answers); the enter then counts anew from what has come (null until its own list answers,
   * and where a file's line fell ahead of the load, less than was said: draw no share smaller than was drawn).
   * 0 of 0 where the enter asked for nothing; null and null for a level neither entered last nor warmed last.
   */
  coming?(level: string): { asked: number; come: number; askedBytes: number | null; comeBytes: number | null };
  /**
   * THE WARMING (the lead's YES of Dec 5, 2026, 9:10 PM MT): for the one who knows a level before it is
   * entered (the Title, before RIDE is pressed). The land's pack.json and the sheets `enter(level, shown)`
   * would load are asked of the net and left to the browser: no picture is decoded, no texture is made,
   * nothing is for the card and nothing of the door's answers changes; the level's own `enter` asks for the
   * same files and the browser's store answers. A pack that stands is asked for the level's groups that do not
   * stand alone; a pack whose load is on its way, a land with no pack and the shared pack are left alone.
   * No file is asked for twice by `warm` and `ahead` together, unless it did not come; the pack's list is
   * kept until the land is entered, and no longer. Answers nothing, never throws, writes no fault. Nothing under Node.
   */
  warm?(level: string, shown?: readonly Shown[]): void;
}

/**
 * The one call of the app (R8), at boot, before the first level is shown: names the painters of the floor, of
 * the bodies and the giants, of the effects, of the rider and of the marks on the ground. It asks nothing of the net: the shared pack is asked for by `common()`, by a read of `ready`, or by the first `enter`. Then `enter(level)` at a level's start, awaited before the scene is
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
  fault = (line) => { if (!failed.includes(line)) failed.push(line); };
  const quiet = (pack: string, level: string | null = null, shown: readonly Shown[] | null = null, tally: Tally | null = null): Promise<boolean> =>
    !packs.includes(pack) ? Promise.resolve(false) : enter(pack, base, false, level, shown, tally).catch((e: unknown) => {
      // named once: the shared pack is asked for anew at each level's start while it does not stand
      const line = `${pack}: ${e instanceof Error ? e.message : String(e)}`;
      if (!failed.includes(line)) failed.push(line);
      return false;
    });
  /** The packs a level draws from: the shared one, then its land's (once where the level names the shared pack). */
  const of = (level: string): readonly string[] => { const land = packOf(level); return land === SHARED ? [SHARED] : [SHARED, land]; };
  /** A count of an enter, with the files of it that had answered and the bytes of it that had come when that enter began. */
  interface Part { tally: Tally; from: number; fromBytes: number }
  /** The counts of the level entered last: each with what of it had answered when that enter began (`coming`). */
  let asking: { level: string; parts: Part[] } | null = null;
  /** A count for this enter's asking of a pack; a load of the pack on its way from before is read from where it stands now. */
  const countOf = (pack: string, parts: Part[]): Tally | null => {
    if (!packs.includes(pack)) return null;
    const on = coming.has(pack) ? loading.get(pack) : undefined;
    if (on) parts.push({ tally: on, from: on.come, fromBytes: on.bytes?.come ?? 0 });
    const mine: Tally = countBytes();
    parts.push({ tally: mine, from: 0, fromBytes: 0 });
    return mine;
  };
  /** The files asked of the net ahead of their load (`warm`, `ahead`), and the packs' lists `warm` asked for, by the pack's folder. */
  const fetched = new Set<string>();
  const lists = new Map<string, Promise<PackJson | null>>();
  /** The level warmed last and not entered since: the sheets its warming asked for (null until its list answers), and the most bytes said of them. */
  interface Warmed { level: string; files: { url: string; bytes: number | null }[] | null; said: number }
  let warmed: Warmed | null = null;
  /** The first asking of the shared pack (`ready`), and whether the field's numbers are named. */
  let first: Promise<boolean> | null = null;
  let field = false;
  /**
   * Ask for the shared pack: a load on its way is joined and a pack that stands answers true, so it is one
   * asking however often it is called; one that did not come is asked for anew. `install` asks nothing itself.
   */
  const shared = (tally: Tally | null = null): Promise<boolean> => {
    const asked = quiet(SHARED, null, null, tally).then((stood) => {
      // the field's painted numbers (the marks' painter, kit/REQUESTS.md R40): named once the shared pack stands,
      // and only where it holds the kit's digits; else the scene's stand-in digits show
      if (stood && !field) { field = true; installField(); }
      return stood;
    });
    first ??= asked;
    return asked;
  };
  return {
    get ready() { return first ?? shared(); },
    common: () => shared(),
    enter: (level, shown) => {
      const land = packOf(level);
      const parts: Part[] = [];
      asking = { level, parts };
      // the enter's own count says the bytes from here on
      warmed = null;
      // the land's own load asks for its list now: the warming's is let go
      lists.delete(`${base}${land}/`);
      const common = entered(SHARED) ? true : shared(countOf(SHARED, parts));
      return Promise.all([common, quiet(land, land === SHARED ? null : level, shown ?? null, land === SHARED ? null : countOf(land, parts))]).then(([, stood]) => stood);
    },
    leave: (level) => {
      const pack = packOf(level);
      if (asking !== null && packOf(asking.level) === pack) asking = null;
      if (warmed !== null && packOf(warmed.level) === pack) warmed = null;
      if (pack !== SHARED) leave(pack);
    },
    faults: () => failed,
    sheets: (level) => of(level).flatMap((pack) => standing.get(pack)?.loaded.sheets ?? []),
    carded: (sheet) => { for (const here of standing.values()) if (typeof here.loaded.carded === 'function') here.loaded.carded(sheet); },
    again: () => Promise.allSettled([...standing.values()].map((here) => (typeof here.loaded.again === 'function' ? here.loaded.again() : Promise.resolve()))).then((got) => {
      for (const g of got) {
        if (g.status !== 'rejected') continue;
        const line = g.reason instanceof Error ? g.reason.message : String(g.reason);
        if (!failed.includes(line)) failed.push(line);
      }
      return got.every((g) => g.status === 'fulfilled');
    }),
    missing: (level) => of(level).filter((pack) => packs.includes(pack) && !entered(pack)),
    ahead: (level) => {
      const pack = packOf(level);
      const here = standing.get(pack);
      const next = levelAfter(level);
      if (!here || next === null || typeof here.loaded.has !== 'function') return;
      const want = groupsOf(here.loaded.json, next);
      if (want !== null) fetchAhead(pack, here.loaded.json, want.filter((g) => !here.loaded.has(g)), base, fetched);
    },
    coming: (level) => {
      if (asking !== null && asking.level === level) {
        let asked = 0;
        let come = 0;
        let askedBytes = 0;
        let comeBytes = 0;
        let blind = false;
        for (const p of asking.parts) {
          asked += p.tally.asked - p.from;
          come += p.tally.come - p.from;
          const b = p.tally.bytes;
          if (!b || b.blind > 0) { blind = true; continue; }
          askedBytes += b.asked - p.fromBytes;
          comeBytes += b.come - p.fromBytes;
        }
        return blind ? { asked, come, askedBytes: null, comeBytes: null } : { asked, come, askedBytes, comeBytes };
      }
      // warmed and not yet entered: the bytes of the files the warming asked for, as they come
      if (warmed !== null && warmed.level === level && warmed.files !== null && warmed.files.every((f) => f.bytes !== null)) {
        let askedBytes = 0;
        let now = 0;
        for (const f of warmed.files) { askedBytes += f.bytes!; now += Math.min(cameAhead(f.url), f.bytes!); }
        warmed.said = Math.max(warmed.said, now);
        return { asked: 0, come: 0, askedBytes, comeBytes: warmed.said };
      }
      return { asked: 0, come: 0, askedBytes: null, comeBytes: null };
    },
    warm: (level, shown) => {
      const pack = packOf(level);
      if (pack === SHARED || !packs.includes(pack) || !canLoad() || coming.has(pack)) return;
      const here = standing.get(pack);
      const mine: Warmed = { level, files: null, said: 0 };
      // the sheets this warming asks for, with the bytes their list names (null where it names none)
      const note = (json: PackJson, of: (group: string | undefined) => boolean): void => {
        mine.files = json.sheets.filter((s) => of(s.group)).map((s) => ({ url: `${base}${pack}/${s.file}`, bytes: typeof (s.bytes as unknown) === 'number' && Number.isInteger(s.bytes) && s.bytes > 0 ? s.bytes : null }));
      };
      if (!here) {
        warmed = mine;
        warmPack(pack, (json) => { const groups = groupsOf(json, level, shown ?? null); note(json, (g) => g === undefined || groups === null || groups.includes(g)); return groups; }, base, fetched, lists);
        return;
      }
      if (typeof here.loaded.has !== 'function') return;
      const want = groupsOf(here.loaded.json, level, shown ?? null);
      if (want === null) return;
      const lacking = want.filter((g) => !here.loaded.has(g));
      warmed = mine;
      note(here.loaded.json, (g) => g !== undefined && lacking.includes(g));
      fetchAhead(pack, here.loaded.json, lacking, base, fetched);
    },
  };
}
