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
import type { RunStart, State } from '../sim/contract/index';
import { poolOf } from '../sim/cards/hand';
import { fusionParents } from '../sim/cards/pool';
// The words first: a painter's file is read while this one is still being read (each of them imports this
// file, and this file imports each of them), so a word a painter uses as its file is read (`ANY` in a table
// of rows) must already stand. `ANY` and `FLAG` lie in ./sheets/words, which imports nothing of the painters,
// and are given on here, before the first painter's import (tests/world/sheets/door.test.ts holds it so).
export { ANY, FLAG } from './sheets/words';
import { ANY } from './sheets/words';
import { groupsOf, levelAfter, stagesOf } from './sheets/levels';
import type { Shown, Stages } from './sheets/levels';
import { ticksOf } from '../sim/contract/ticks';
import { ASSETS, EARNED_MOUNTS, FIELD_ANIMATIONS, KEEP_RUNS, PACKS, cameAhead, canLoad, countBytes, fetchAhead, loadPack, omitWallRuns, warmPack, type LoadedPack, type Tally } from './sheets/load';
import {
  installBig, BADGER_PART, CAPTAIN_PART, FOX_PART, GIANT_BOAR_PART, GIANT_HOUND_PART, GIANT_RAMMER_PART,
  HOUNDMASTER_PART, OGRE_PART, QUARRELMASTER_PART, STANDARD_PART, WARCHIEF_PART,
} from './bodies/big/index';
import { VANE_PART } from './bodies/lord';
import { installBodies, keepEliteFallback } from './bodies/index';
import battlement from './bodies/battlement.json';
import { keepBadgerFallback } from './bodies/keep-badger';
import { keepBattlementFallback } from './bodies/keep-battlement';
import { keepCaptainFallback } from './bodies/keep-captain';
import { keepFoxFallback } from './bodies/keep-fox';
import { keepGiantPainter } from './bodies/keep-giant';
import { keepHoundFallback } from './bodies/keep-hound';
import { keepHoundmasterFallback } from './bodies/keep-houndmaster';
import { keepOgreFallback } from './bodies/keep-ogre';
import { keepQuarrelmasterFallback } from './bodies/keep-quarrelmaster';
import { keepStandardFallback } from './bodies/keep-standard';
import { keepVaneFallback } from './bodies/keep-vane';
import { keepWarchiefFallback } from './bodies/keep-warchief';
import { fieldPainter } from './bodies/field-motion';
import { evolvedLook, installEffects } from './effects/index';
import { paintFloors } from './floors/index';
import { installField, installMarks } from './marks/index';
import { installRider } from './rider/index';
import { paintAcidBackwash } from './acid-backwash';
import { paintBankBell } from './bank-bells';
import { paintBellside } from './bellside';
import { chimeShatter } from './bodies/elite-la8';
import { flatRoots } from './marks/flat-roots';
import { jawGrit } from './marks/strike-crypt';
import { CHARIOT_RAILS, paintChariotRails } from './chariot-rails';
import { paintCommittedLanding } from './committed-landing';
import { GREED_TURN, paintGreedTurn } from './greed-turn';
import { HERALD_STILTS, paintHeraldStilts } from './herald-stilts';
import { HOST_SQUARE, paintHostSquare } from './host-square';
import { SPORE_BUD, paintSporeBud } from './spore-buds';
import { drop, dropGroup, frameInfo, framesOfGroup, groupOfLine, heldBy, hold, holdGroup, lookPainter, showSheet } from './sheets/pack';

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

/**
 * THE LOOKS WATCHED (the stages of a level, below): while a staged level waits to let the bodies of its
 * fights that are over go, every asking for one of their looks is counted here, painted or not. Null at every
 * other time: one comparison an asking, and nothing more.
 */
let watched: ReadonlySet<string> | null = null;
let watchedAsked = 0;

function giantBase(look: string): string {
  return look.replace(/^(enemy_la[2-8]_)giant_/, '$1');
}

/** The painter of a thing, the most exact line first: (look, form), (look, ANY), (ANY, form), (ANY, ANY). Null where none. */
export const lookFor: LookFor = (kind, look, form) => {
  if (watched !== null && watched.has(look)) watchedAsked += 1;
  let found: WorldPainter | null = null;
  if (lines !== 0) {
    const looks = painters.get(kind);
    if (looks) {
      const own = looks.get(look);
      const any = looks.get(ANY);
      // Only the picture changes id: scene items, ownership and streaming keep the family id.
      const evolved = kind === 'shape' && form === 'evolved' ? evolvedLook(look) : undefined;
      const named = evolved ? looks.get(evolved)?.get(form) : undefined;
      found = named ?? own?.get(form) ?? own?.get(ANY) ?? any?.get(form) ?? any?.get(ANY) ?? null;
    }
  }
  // a thing with no painter whose line waits for its group's sheets: this asking is its sight (`sight`)
  if (found === null && owedLines !== 0) sight(kind, look, form);
  // Prefer the full family animation to the small backup, and never let
  // either prevent sight() from requesting the enemy's dedicated sheets.
  if (found === null && kind === 'enemy') {
    if (look.startsWith('enemy_la1_')) {
      if (form === 'part') return keepStandardFallback(look, form);
      if (form === 'namedElite') return keepCaptainFallback(look, form) ?? keepHoundmasterFallback(look, form);
      if (form === 'boss') return keepOgreFallback(look, form) ?? keepQuarrelmasterFallback(look, form)
        ?? keepFoxFallback(look, form) ?? keepBadgerFallback(look, form)
        ?? keepBattlementFallback(look, form) ?? keepWarchiefFallback(look, form)
        ?? keepVaneFallback(look, form);
      if (form === 'giant') found = keepGiantPainter(look, form);
      if (form === 'elite') found = keepEliteFallback(look);
      return found ?? keepHoundFallback(look, form);
    }
    // Borrow only the matching field cuts. Keep the giant's own identity for
    // motion, facing, stream retries and the handoff to the dedicated group.
    return fieldPainter(form === 'giant' ? giantBase(look) : look);
  }
  return found;
};

interface Line { kind: WorldKind; look: string; form: string; painter: WorldPainter }
/** A pack that stands: its loader's answer, the lines of its base in the register, and its groups' lines by group, standing or not. */
interface Standing { loaded: LoadedPack; lines: Line[]; groups: Map<string, Line[]>; opening?: Opening; live?: LiveSheets; wanted?: readonly string[] }
// Ask for these as soon as the rider and base effects stand. Each painter
// can already show the attack, so a slow sheet needn't delay control.
const STARTER_FX = new Set([
  'fx-cathedral', 'fx-comet', 'fx-curse', 'fx-flail',
  'fx-horn', 'fx-lance', 'fx-longbow', 'fx-sunder',
]);
// Only effects exclusive to found weapons (and their fusions) outside
// the fresh LA1.1 pool. Don't infer this from a missing starter alone:
// e.g. Frost Horn can be the first card, Cathedral smoke paints Keep kegs.
const LATER_FX = new Set([
  'fx-mire', 'fx-eagle', 'fx-eaglebolt', 'fx-falcon', 'fx-glaive',
  'fx-hatchet', 'fx-maw', 'fx-snare', 'fx-stone',
]);
// Only these deferred groups may be omitted. The pack names their users;
// the same card pool as the hand decides which ones can appear this ride.
type CommonNeed = (group: string, json: PackJson) => 'required' | 'live' | 'skip';
const allCommon: CommonNeed = () => 'required';
const deferCommon: CommonNeed = () => 'skip';
function commonFor(start?: RunStart): CommonNeed {
  if (!start) return allCommon;
  const pool = new Set(poolOf({ meta: { start } } as State));
  const earned = start.loadout.mount !== 'mount_destrier';
  const reachable = (weapon: string): boolean => {
    if (pool.has(weapon)) return true;
    const parents = fusionParents(weapon);
    return parents.length > 0 && parents.every(parent => pool.has(parent));
  };
  return (group, json) => {
    if (group === EARNED_MOUNTS) return earned ? 'required' : 'skip';
    const weapons = json.groups?.[group]?.weapons;
    if (!weapons?.length) return 'required';
    return weapons.some(reachable) ? 'live' : 'skip';
  };
}
const KEEP_RESCUE = 'keep-rescue';
const KEEP_COMMAND = 'keep-command';
const COMMAND_BODIES = new Set<string>([
  HOUNDMASTER_PART, QUARRELMASTER_PART, FOX_PART, BADGER_PART, battlement.part, WARCHIEF_PART,
]);
// These bodies can fight on a compact sheet or their regular's animation.
// The destructible standard is a separate target from the carried banner.
const BACKED_KEEP = new Set([
  ...COMMAND_BODIES, CAPTAIN_PART, OGRE_PART, GIANT_BOAR_PART, GIANT_HOUND_PART, GIANT_RAMMER_PART,
  'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite',
  'body-la1-brigand-crossbowman-elite', 'body-la1-ogre-knight-elite',
]);
// LA1.1 starts with Boar Raiders alone. Stream the Pack Flanker for
// the 1:00 lesson before the first 1:30 elite, then the later fights.
// Never hold back an unknown group or wait until a timer to start fetching.
const LATER_KEEP = [
  'body-la1-gargoyle-hound',
  'body-la1-ironclad-captain', 'body-la1-boar-raider-elite',
  'body-la1-giant-boar-raider', 'body-la1-gargoyle-hound-elite', 'body-la1-siege-breaker-ogre',
];
interface LiveSheets { fresh: Set<Texture>; tick: number; retries: Map<Owed, number> }
interface Opening extends LiveSheets { renew: boolean }
// The field painter picks these by frame, not by a look that can trigger sight().
const FIELD_POSES = new Set(['field-tough', 'field-veteran', 'field-dread', 'lord-finale']);
// Scheduled giants may not be seen for minutes. Repair a failed request
// during the approach instead of waiting for the fight to start.
function retryOnField(here: Standing, group: string): boolean {
  return FIELD_POSES.has(group) || here.groups.get(group)?.some(l => l.kind === 'enemy' && l.form === 'giant') === true;
}
function firstCuts(json: PackJson, group: string, keys: readonly string[]): boolean {
  return keys.every(key => {
    const frame = json.frames[`first-la1/${group}/${key}`];
    const sheet = frame && json.sheets[frame.sheet];
    return !!sheet && sheet.group === undefined;
  });
}
function hasStandard(json: PackJson): boolean {
  return firstCuts(json, STANDARD_PART, ['stand-1', 'dreadstand-1', 'lie-1', 'dreadlie-1']);
}
function residentField(json: PackJson, look: string): boolean {
  const frame = json.frames[`field-${json.pack}/${look}`];
  const sheet = frame && json.sheets[frame.sheet];
  return !!sheet && sheet.group === undefined && frame.w > 0 && frame.h > 0;
}
// Ranks and lord finales replace poses, not roster entries. Only stream a
// whole group when every body it paints already stands on the base sheet.
function fieldPoses(json: PackJson, group: string, part: string): boolean {
  const field = 'field-' + json.pack;
  const finale = group === 'lord-finale';
  const expected = finale ? 'finale-' + json.pack : field + group.slice('field'.length);
  if (part !== expected || json.looks.some(row => row.part === part)) return false;
  const slots = json.groups?.[group]?.sheets;
  if (!slots?.length || !slots.every(i => json.sheets[i]?.group === group) ||
      json.sheets.some((s, i) => s.group === group && !slots.includes(i))) return false;
  const names = framesOfGroup(json, group);
  return names.length > 0 && names.every(name => {
    if (group === 'field-dread' && /^field-la3-dread\/ferry_shelf_(top|mid|low)$/.test(name))
      return json.pack === 'la3' && residentField(json, 'ferry_jar');
    const opening = finale && name.startsWith(field + '/');
    const prefix = (opening ? field : part) + '/';
    if (!name.startsWith(prefix + 'enemy_' + json.pack + '_')) return false;
    const pose = name.slice(prefix.length);
    if (finale) {
      const suffix = opening ? /(?:_phase[23])?_open$/ : /_k[1-6]$/;
      return suffix.test(pose) && residentField(json, pose.replace(suffix, ''));
    }
    return residentField(json, pose.replace(/_(stride|tell|strike|open|fall)$/, ''));
  });
}
function fieldStream(json: PackJson, group: string): boolean {
  const parts = json.groups?.[group]?.parts;
  if (!/^la[2-8]$/.test(json.pack) || parts?.length !== 1) return false;
  if (FIELD_POSES.has(group)) return fieldPoses(json, group, parts[0]!);
  if (parts[0] !== group) return false;
  const rows = json.looks.filter(row => row.part === group);
  return rows.length > 0 && rows.every(({ kind, form, look }) => {
    if (kind !== 'enemy' || form !== 'giant' || !look.startsWith(`enemy_${json.pack}_giant_`)) return false;
    return residentField(json, giantBase(look));
  });
}
function liveBody(json: PackJson, level: string, group: string): boolean {
  if (json.pack !== 'la1') return fieldStream(json, group);
  // Vane's level keeps its own two-stage load and release order.
  return level === 'LA1.1' ? LATER_KEEP.includes(group) : /^LA1\.[2-9]$/.test(level) &&
    (BACKED_KEEP.has(group) || (group === STANDARD_PART && hasStandard(json)));
}
function openingGroups(json: PackJson, level: string, groups: string[] | null): string[] | null {
  return groups?.filter(g => !liveBody(json, level, g)) ?? null;
}
function streamBodies(here: Standing, level: string, groups: readonly string[], fresh = false): void {
  if (typeof here.loaded.has !== 'function') return;
  const request = (group: string): void => {
    if (here.groups.has(group) && !here.loaded.has(group)) queueLive(here, group, true);
  };
  if (groups.some(g => COMMAND_BODIES.has(g))) request(KEEP_COMMAND);
  // Only the new-save lesson waits until the first step, then streams in order.
  if (!fresh) for (const group of groups) if (liveBody(here.loaded.json, level, group)) request(group);
}
/** The painters named for a pack by code, whether the pack stands or not. */
const waiting = new Map<string, Line[]>();
/** The packs whose textures stand, and the lines each one put into the register. */
const standing = new Map<string, Standing>();
/** A second enter joins this flight, including its byte count. Only explicit Back cancels it. */
const coming = new Map<string, { run: Promise<boolean>; count: Tally; controller: AbortController }>();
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
  for (const [name, t] of here.loaded.textures) if (!textures.has(name) && frameInfo(name)) textures.set(name, t);
  for (const l of here.groups.get(group) ?? []) { owesNot(l); register(l.kind, l.look, l.form, l.painter); }
  // a staged group that stands newly: its sheets are owed to the card (`tend` gives them back)
  const st = stagingOf(here);
  if (here.opening && LATER_KEEP.includes(group))
    for (const sheet of here.loaded.of(group)) here.opening.fresh.add(sheet);
  if (st !== null && (st.plan.early.includes(group) || st.plan.late.includes(group)) && typeof here.loaded.of === 'function') for (const sheet of here.loaded.of(group)) st.fresh.add(sheet);
}

/** Keep the sheet allocated for repair, but don't let a blank win over a visible fallback. */
function restoreVisibility(here: Standing, slot: number, missing: ReadonlySet<number>): void {
  const { loaded } = here;
  const { json } = loaded;
  const group = json.sheets[slot]!.group;
  if (group && !loaded.has(group)) return;
  const visible = !missing.has(slot);
  for (const name of showSheet(json, slot, visible)) {
    const texture = loaded.textures.get(name);
    if (visible && texture) textures.set(name, texture);
    else textures.delete(name);
  }
  // During a partial restore Vane's fallback can pick a surviving native
  // pose or the correct phase's resident art, rather than a different guard.
  if (!group) return;
  const ready = !json.groups![group]!.sheets.some(i => missing.has(i))
    || (group === WARCHIEF_PART && frameInfo(`${group}/rest-1`) !== null);
  for (const l of here.groups.get(group) ?? []) {
    if (l.kind !== 'enemy') continue;
    if (ready) register(l.kind, l.look, l.form, l.painter);
    else unregister(l.kind, l.look, l.form);
  }
}

/** A group's sheets leave a pack that stays: its frames are let go, its lines wait for a first sight. */
function depart(pack: string, here: Standing, group: string): void {
  const pending = liveLine(here, group);
  if (pending) here.live?.retries.delete(pending);
  if (!here.loaded.has(group)) {
    if (pending || retryOnField(here, group)) here.loaded.drop(group);
    if (pending) park(pack, group, here.groups.get(group) ?? [], 0);
    return;
  }
  if (here.live?.fresh.size) for (const sheet of here.loaded.of(group)) here.live.fresh.delete(sheet);
  const lines = here.groups.get(group) ?? [];
  for (const l of lines) unregister(l.kind, l.look, l.form);
  dropGroup(here.loaded.json, group);
  for (const name of framesOfGroup(here.loaded.json, group)) textures.delete(name);
  here.loaded.drop(group);
  park(pack, group, lines, 0);
}

/** Ask for a group that waits; where it does not come, the wait doubles. */
function ask(o: Owed, live?: LiveSheets): Promise<void> | void {
  const here = standing.get(o.pack);
  if (!here || o.coming) return;
  o.coming = true;
  o.seen = 0;
  return here.loaded.add(o.group).then((stood) => {
    o.coming = false;
    here.opening?.retries.delete(o);
    if (live && !live.retries.delete(o)) return;
    if (stood && standing.get(o.pack) === here) {
      arrive(here, o.group);
      if (live) for (const sheet of here.loaded.of(o.group)) live.fresh.add(sheet);
    }
  }, (e: unknown) => {
    o.coming = false;
    if (live) {
      if (standing.get(o.pack) !== here || !live.retries.has(o)) return;
      // A failed decode of the first ride's warm bytes needs a fresh file.
      here.loaded.forget(o.group);
    }
    // A failed Title preload or scheduled field group retries on the first step.
    // A miss once play has begun uses the same backoff as the other FX.
    const preloadMiss = live?.tick === 0 && (STARTER_FX.has(o.group) || fieldStream(here.loaded.json, o.group));
    if (!preloadMiss) o.wait = o.wait === 0 ? ASK_AGAIN_AFTER : o.wait * 2;
    // Visibility is a bad retry clock for off-screen arrivals. Retry on
    // the live field, even if the next enemy hasn't been drawn once.
    const opening = live ?? here.opening;
    if (opening && (live || LATER_KEEP.includes(o.group))) {
      o.wait = Math.min(o.wait, ASK_AGAIN_AFTER * 8);
      opening.retries.set(o, opening.tick + ticksOf(o.wait / ASK_AGAIN_AFTER));
    }
    fault(`${o.pack}/${o.group}: ${e instanceof Error ? e.message : String(e)}`);
  });
}

// Keep one entry through the press, begin, and any live retry. The base
// pose or effect stays visible without holding control for another request.
function liveLine(here: Standing, group: string): Owed | undefined {
  if (here.live) for (const o of here.live.retries.keys()) if (o.group === group) return o;
}

function queueLive(here: Standing, group: string, startNow: boolean): void {
  if (liveLine(here, group)) return;
  const live = here.live ??= { fresh: new Set(), tick: 0, retries: new Map() };
  const o = { pack: here.loaded.json.pack, group, seen: 0, wait: 0, coming: false };
  live.retries.set(o, 0);
  if (startNow) void ask(o, live);
}

function tendLive(here: Standing, live: LiveSheets, tick: number): void {
  // A pack can survive a restart; its retry deadlines must not stay
  // relative to the end of the previous ride.
  if (live === here.live && tick < live.tick) {
    for (const line of live.retries.keys()) live.retries.set(line, 0);
    live.tick = 0;
  }
  if (tick <= live.tick) return;
  if (here.opening && live === here.opening && live.tick === 0) void streamOpening(here, here.opening);
  live.tick = tick;
  for (const [line, due] of live.retries) {
    if (tick < due || line.coming) continue;
    if (here.loaded.has(line.group)) live.retries.delete(line);
    else void ask(line, live === here.live ? live : undefined);
    break;
  }
}

// A single background request at a time. A jump to an unqueued foe
// still takes the normal immediate sight path, even if the Captain stalls.
async function streamOpening(here: Standing, opening: Opening): Promise<void> {
  const retry: Owed[] = [];
  for (const group of LATER_KEEP) {
    if (standing.get('la1') !== here || here.opening !== opening) return;
    if (here.loaded.has(group)) continue;
    const line = owedOf(here.groups.get(group)?.[0]);
    if (!line) continue;
    await ask(line);
    if (line.wait > 0) retry.push(line);
  }
  // Retry a transient miss before first sight. If still offline, let
  // sight retry immediately on appearance, then back off as usual.
  for (const line of retry) {
    if (standing.get('la1') !== here || here.opening !== opening) return;
    if (here.loaded.has(line.group)) continue;
    await ask(line);
    line.seen = line.wait;
  }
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
  const here = standing.get(o.pack);
  if (here && liveLine(here, o.group)) return;
  if (stagings.get(o.pack)?.keeping.has(o.group)) return;
  if (here?.opening?.tick === 0 && LATER_KEEP.includes(o.group)) return;
  o.seen += 1;
  if (o.seen <= o.wait) return;
  if (o.wait === 0) late.push(`${o.pack}/${o.group}`);
  // NO PICTURE EVER MISSING (the lead's row (e) of Dec 7, 2026, 11:33 PM MT): a body of a staged group that
  // is asked for while its group is not there is asked for at once, and its sheets are sent as soon as they
  // stand, whatever the field does
  const st = here ? stagingOf(here) : null;
  if (st !== null && (st.plan.early.includes(o.group) || st.plan.late.includes(o.group))) st.atOnce = true;
  ask(o);
}

// ---------------------------------------------------------------------------------------------------
// THE STAGES OF A LEVEL (the lead's rulings of Dec 7, 2026: 9:35 PM MT, (b), "STAGED LOADING: YES as the
// direction, in your narrow form, on LA1.10 alone"; 11:33 PM, the form and the test rows (a) to (f); 11:40 PM,
// the contract and the last resort; 11:43 PM, the way back). A staged level (src/world/sheets/levels.ts,
// `stagesOf`) never holds the bodies of its middle fights and the body of its last fight on the card
// together: no two fights stand at once (game-plan/ENEMIES-bosses.md l.117; GAME-PLAN-exact-rules.md l.81).
//   THE FIRST STAGE   from the level's start: every group of the level but the last fight's (`late`), whose
//                     files are fetched with the level and kept packed (LoadedPack.keep), decoded by no one.
//   THE TURN          once every fight before the last is over (the state's `fightsDone`), at the first
//                     picture where the scene asked for no look of the middle fights for a whole picture
//                     (their deaths are drawn out) AND the run stands under a screen that takes no step (a
//                     hand, a chest, a prompt, the Pause): the middle fights' groups (`early`) leave the card
//                     and the last fight's group is decoded from its kept bytes. NO CARD WORK ON A RUNNING FIELD.
//   THE LAST STAGE    the last fight's sheets are given back to be sent, all in one picture, at the first
//                     picture where such a screen STANDS AT REST (a hand whose input has opened, the
//                     Treasure show past its reveal, a prompt at once: the page's word, the third thing of
//                     `tend`; the lead's ruling of Dec 8, 2026, 2:35 AM MT, (2)): the long picture then
//                     falls in no film of the screen. A screen that fell before it rested sent nothing.
//                     PICK (the same ruling: "the sending waits until the screen stands at rest"): the
//                     sheets go in the picture AFTER the first one at rest, a prompt's too, so that the
//                     picture which stands on the glass through the long one is the screen at rest.
//   THE LAST RESORT   where no such screen stood: one warning's length before the last fight's hour the
//                     middle groups leave and the decode begins (the one piece of card work on a running
//                     field); the sheets are given back ONE A PICTURE once they are decoded, inside the
//                     warning's length (the lead's ruling of Dec 8, 2026, 2:35 AM MT, (3)); what is not
//                     yet sent at the picture of the warning's first step is sent in that picture, before
//                     the scene draws it (game-plan/ENEMIES-lords.md l.26: the lord stands at the gate
//                     from the warning's first step). No work of it is done while the Pause stands (the
//                     wave clock stands there too): it goes on at the Resume.
//   THE NET           a look of a staged group that is asked for while its group is not there is asked for
//                     at once (`sight`) and sent as soon as it stands: NO PICTURE EVER MISSING.
//   THE WAY BACK      a ride of the level begun anew (Retry, Restart) after the turn: the last fight's sheets
//                     leave and the middle groups are decoded from their kept bytes, at the door's `enter`
//                     (awaited before the ride's first step) or, where the page did not enter again, at the
//                     ride's first `tend`.
// The stage is read from the state alone (`fightsDone`, `boss`, `clock.wave`, `run.overlay`, `run.pause`):
// the door keeps no memory of events, so a ride taken up again lands in its stage. The door sends nothing
// itself: `tend` gives the sheets back to the one who holds the renderer. A level entered with no ride (the
// driven drive, a dev page, a test of before) is loaded whole and has no stages.

/** The stages of the pack that stands for a staged level. */
interface Staging {
  readonly level: string;
  readonly plan: Stages;
  readonly here: Standing;
  /** Background files shared by the press and begin; not yet ready for decoding. */
  readonly keeping: Set<string>;
  /** The turn has begun: the last fight's group is asked for, or is to be once the early ones have left. */
  last: boolean;
  /** The early groups that stand and are to leave once no look of theirs is asked for. */
  readonly leaving: Set<string>;
  /** The last fight's group was asked for since the turn began. */
  lateAsked: boolean;
  /** The early looks are watched since a `tend` (a whole picture lies between two). */
  watching: boolean;
  /** The sheets of staged groups that stand newly and were not yet given back to be sent. */
  readonly fresh: Set<Texture>;
  /** What is fresh is due at the next `tend` whatever the field does: an `enter` brought it, or a sight asked for it. */
  atOnce: boolean;
  /** The picture before this one stood under a screen the page called at rest: that picture was drawn and shown. */
  rested: boolean;
}
const stagings = new Map<string, Staging>();
const NO_SHEETS: readonly Texture[] = [];
/**
 * THE LEAVING ON A RUNNING FIELD (the last resort alone; the lead's order of Dec 7, 2026, 11:40 PM MT, (4):
 * "measure it one sheet a picture against all in one, the longest picture of each, take the way with the
 * shorter longest picture"): true, every early group leaves in one picture; false, one group a picture.
 * Under a standing screen all leave in one picture: no step is taken there, so none is late.
 */
let leaveAllAtOnce = true;
/** A dev page's and a test's: set the way of the last resort's leaving (`leaveAllAtOnce`). No part of the game calls it. */
export function holdLeaving(allAtOnce: boolean): void {
  leaveAllAtOnce = allAtOnce;
}

function stagingOf(here: Standing): Staging | null {
  for (const st of stagings.values()) if (st.here === here) return st;
  return null;
}

/** Whether a state stands in a staged level's last stage: every fight before the last is over. */
function afterOf(plan: Stages, state: Pick<State, 'fightsDone'>): boolean {
  for (let i = 0; i < plan.last; i += 1) if (!state.fightsDone.includes(i)) return false;
  return true;
}

/** The looks of the early groups' lines are watched from now (`watched`), or no more. */
function watch(st: Staging, on: boolean): void {
  st.watching = on;
  if (!on) { watched = null; return; }
  const looks = new Set<string>();
  for (const group of st.leaving) for (const l of st.here.groups.get(group) ?? []) looks.add(l.look);
  watched = looks;
  watchedAsked = 0;
}

/** Ask for a staged group that does not stand, by its lines' own asking where it has lines (the slowing clock and the fault are `ask`'s). */
function fetchGroup(pack: string, here: Standing, group: string): void {
  // streamStage owns an outstanding download. Let its completion check
  // the current fight before starting a decode, even across a quick Retry.
  if (here.loaded.has(group) || stagings.get(pack)?.keeping.has(group)) return;
  const o = owedOf(here.groups.get(group)?.[0]);
  if (o) { ask(o); return; }
  here.loaded.add(group).then((stood) => { if (stood && standing.get(pack) === here) arrive(here, group); }, (e: unknown) => {
    fault(`${pack}/${group}: ${e instanceof Error ? e.message : String(e)}`);
  });
}

const VANE_CUTS = [
  'p1-guard-1', 'p2-guard-1', 'p3-guard-1', 'death-6',
  ...['p1-v1', 'p1-v2', 'p2-v2', 'p2-v3', 'p2-v6', 'p3-v2', 'p3-v4', 'p3-v5']
    .flatMap(card => [card + '-tell-3', card + '-strike-1']),
];

// The press doesn't know the save's phase yet. Only let it skip Vane's
// full sheets when every phase can fight on art in the base download.
function backgroundStage(json: PackJson, plan: Stages, after: boolean, group: string): boolean {
  if (json.pack !== 'la1') return false;
  if (plan.late.includes(group)) return group === VANE_PART && firstCuts(json, group, VANE_CUTS);
  if (!plan.early.includes(group)) return false;
  if (after) return true;
  if (group === STANDARD_PART) return hasStandard(json);
  if (group === WARCHIEF_PART)
    return !!json.groups?.[KEEP_COMMAND] && !!json.frames['command-la1/' + group + '/rest-1'];
  return group === OGRE_PART && !!json.frames['first-la1/' + group + '/rest-1'];
}

function streamStage(pack: string, st: Staging): void {
  const { here, plan, keeping } = st;
  const { loaded } = here;
  if (typeof loaded.keep !== 'function') return;
  for (const group of [...plan.early, ...plan.late]) {
    if (keeping.has(group) || !backgroundStage(loaded.json, plan, st.last, group)) continue;
    const late = plan.late.includes(group);
    const needed = () => late ? st.last && st.lateAsked : !st.last && st.leaving.has(group);
    if (loaded.keeps(group) && (!needed() || loaded.has(group))) continue;
    keeping.add(group);
    // Press, Resume and Retry share the download. Re-read the stage when
    // it answers so the wrong fight never reaches the card.
    void loaded.keep(group).then(kept => {
      keeping.delete(group);
      if (!kept || standing.get(pack) !== here || stagings.get(pack) !== st ||
          !needed() || loaded.has(group)) return;
      if (!late) st.atOnce = true;
      fetchGroup(pack, here, group);
    }, (e: unknown) => {
      keeping.delete(group);
      if (stagings.get(pack) === st) fault(`${pack}/${group}: ${e instanceof Error ? e.message : String(e)}`);
    });
  }
}

/** The early groups that stand leave the card: all of them, or the first alone. */
function leaveEarly(pack: string, st: Staging, all: boolean): void {
  for (const group of [...st.leaving]) {
    sendOff(pack, st, group);
    st.leaving.delete(group);
    if (!all) break;
  }
  if (st.leaving.size === 0) watch(st, false);
}

/** A staged group leaves the card, or its load on its way is called off (the loader lets go what comes for a group no one wants). */
function sendOff(pack: string, st: Staging, group: string): void {
  if (!st.here.loaded.has(group)) { st.here.loaded.drop(group); return; }
  for (const sheet of st.here.loaded.of(group)) st.fresh.delete(sheet);
  depart(pack, st.here, group);
}

/** THE WAY BACK: a pack that stands in or toward the last stage is brought to the first; what stands newly is due at once. */
function toFirst(pack: string, st: Staging): void {
  st.last = false;
  st.lateAsked = false;
  watch(st, false);
  for (const group of st.plan.late) sendOff(pack, st, group);
  st.leaving.clear();
  for (const group of st.plan.early) { st.leaving.add(group); fetchGroup(pack, st.here, group); }
  st.atOnce = true;
}

/** Whether a staged group that was asked for (`ask`: a sight, the turn, the way back) is still on its way. */
function onItsWay(st: Staging): boolean {
  for (const groups of [st.plan.early, st.plan.late]) for (const group of groups) if (owedOf(st.here.groups.get(group)?.[0])?.coming === true) return true;
  return false;
}

/**
 * ONE PICTURE OF A STAGED LEVEL (the door's `tend`): the stage is read from the state, the work that is due
 * is done where the rules of the stages allow it, and the sheets that are due on the card now are given back.
 */
function tendStage(pack: string, st: Staging, state: State, atRest: boolean): readonly Texture[] {
  const after = afterOf(st.plan, state);
  // a ride begun anew that the page did not enter the door for again
  if (!after && st.last) toFirst(pack, st);
  // A STANDING SCREEN is a hand, a chest or a prompt (`run.overlay`), the screens under which the page's stall
  // rule tells nothing (src/app/core.ts, `standsUnder`). NOT THE PAUSE. PICK (the lead's order of Dec 7, 2026,
  // 11:40 PM MT, (3): "does the 0.50 s stall rule raise the Pause over it or after it ... Nothing is bent before
  // my word"; game-plan/BALANCE-feel.md l.412, the stall): the picture after a long one is a stalled frame, and
  // under a Pause that stands the page tells the rules so all the same; a Resume pressed during the long picture
  // is then taken back by it (STATED by tests/world/sheets/dev/staged-probe.mjs, case=pause). So no work of the
  // stages is done under the Pause: a ride that meets no hand, chest or prompt goes by the last resort.
  const stands = state.run.overlay !== null;
  const lordHere = state.boss !== null && state.boss.fight === st.plan.last;
  // THE LAST RESORT'S HOUR: the lord at the gate, or one warning's length before his hour. Under a Pause that
  // stands (and no screen under it) no work of it is done: the wave clock stands there, so the warning's length
  // is whole at the Resume; the lord at the gate waits for no one.
  const resort = after && (lordHere || ((stands || state.run.pause === null) && state.clock.wave >= ticksOf(st.plan.atS) - ticksOf(st.plan.leadS)));
  if (after) {
    // an early group that came back at a sight of its body (a death that was out of the window when its
    // group left: the net) is to leave again
    for (const group of st.plan.early) if (!st.leaving.has(group) && st.here.loaded.has(group)) { st.leaving.add(group); if (st.watching) watch(st, false); }
    // quiet: a whole picture lies behind in which no look of the early groups was asked for
    let quiet = st.leaving.size === 0;
    if (st.leaving.size > 0) {
      if (!st.watching) watch(st, true);
      else { quiet = watchedAsked === 0; watchedAsked = 0; }
    }
    if (!st.last && ((stands && quiet) || resort)) st.last = true;
    if (st.last) {
      if (st.leaving.size > 0 && quiet && (stands || resort)) leaveEarly(pack, st, stands || leaveAllAtOnce);
      // the decode begins when the early groups have left; the lord at the gate waits for no one
      if (!st.lateAsked && (st.leaving.size === 0 || lordHere)) { st.lateAsked = true; for (const group of st.plan.late) fetchGroup(pack, st.here, group); }
      // A failed reward decode must not leave Vane waiting for 1024
      // sightings during his fight. Retry the first failure when due,
      // even if it arrives mid-entrance. ask doubles wait on another
      // failure, returning persistent faults to normal sight backoff.
      else if (resort && st.lateAsked) {
        for (const group of st.plan.late) {
          const pending = owedOf(st.here.groups.get(group)?.[0]);
          if (pending?.wait === ASK_AGAIN_AFTER && !pending.coming) ask(pending);
        }
      }
    }
  }
  // THE PICTURE AFTER THE FIRST AT REST. What stands on the glass through a long picture is the picture before
  // it. Sent in the first picture the page calls at rest, the sheets held the LAST FRAME OF THE SCREEN'S FILM
  // there (STATED by the probe's strip: a hand's third card half faded in for 0.8 s). So the first picture at
  // rest is drawn and shown, and the sheets go in the next one: the screen that stands still is the rested one.
  const shown = st.rested;
  st.rested = stands && atRest;
  if (st.fresh.size === 0) {
    // THE WORD "DUE AT ONCE" IS FOR WHAT WAS BROUGHT. Where nothing is fresh and no staged group is on its way
    // (a way back that found the middle groups standing, a sight whose sheets did not come), the word is taken
    // back: left standing, it sent the last fight's sheets in the first picture they stood in, under a screen
    // that had not come to rest (tests/world/sheets/staged.test.ts, the word "due at once").
    if (st.atOnce && !onItsWay(st)) st.atOnce = false;
    return NO_SHEETS;
  }
  // ALL IN ONE PICTURE: under a screen that stands at rest and was shown so (no step is taken there and no film
  // of it runs), for the lord at the gate, and for what an `enter` or a sight brought (the net: no picture missing)
  if (st.atOnce || lordHere || (stands && atRest && shown)) {
    const due = [...st.fresh];
    st.fresh.clear();
    st.atOnce = false;
    return due;
  }
  // THE LAST RESORT ON A RUNNING FIELD: one sheet a picture, so that no one picture carries them all
  if (resort && !stands) {
    for (const sheet of st.fresh) { st.fresh.delete(sheet); return [sheet]; }
  }
  return NO_SHEETS;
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
  // Only failed requests, never intentionally deferred or locked art.
  for (const group of failed) {
    const repair = pack === SHARED ? group.startsWith('fx-') && !LATER_FX.has(group) : retryOnField(here, group);
    if (repair) queueLive(here, group, false);
  }
  for (const [group, lines] of here.groups) {
    if (has(group)) for (const l of lines) register(l.kind, l.look, l.form, l.painter);
    // a group the level's list named that did not come waits on the slowing clock; one the list did not name, for a first sight
    else park(pack, group, lines, failed.has(group) ? ASK_AGAIN_AFTER : 0);
  }
  for (const line of loaded.failed ?? []) fault(`${pack}/${line}`);
  standing.set(pack, here);
  // One optional sheet per Keep visit, outside the Ride tally and the
  // first-step Hound queue. Only arrive() makes its frames drawable.
  if (pack === 'la1' && here.groups.has(KEEP_RESCUE) && !has(KEEP_RESCUE))
    queueLive(here, KEEP_RESCUE, true);
  // The primary field already holds each enemy's painting and look.
  // These extra poses have no roster lines; request them once per land.
  if (/^la[2-8]$/.test(pack)) for (const group of FIELD_ANIMATIONS) {
    if (here.groups.has(group) && !has(group)) queueLive(here, group, true);
  }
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
 * `ride` (THE STAGES OF A LEVEL, above): absent, the level is loaded whole, as before the stages. `null`, a
 * ride that has not begun: a staged level is loaded in its first stage. A state: in the stage that state
 * stands in. A level that is not staged is loaded the same whatever is handed.
 */
export function enter(pack: string, base: string = ASSETS, mipmaps = false, level: string | null = null, shown: readonly Shown[] | null = null, tally: Tally | null = null, ride?: State | null, manifest?: Promise<PackJson | null>, opening = false, preload?: AbortController): Promise<boolean> {
  const here = standing.get(pack);
  if (here) return level === null ? Promise.resolve(true) : bring(pack, here, level, shown, tally, ride);
  if (!canLoad()) return Promise.resolve(false);
  let run = coming.get(pack)?.run;
  if (!run) {
    const count: Tally = tally ?? countBytes();
    const controller = preload ?? new AbortController();
    // the stages of the level in this pack, where it has any and a ride is handed; `after`: the ride stands in the last
    const planOf = (json: PackJson): Stages | null => (level === null || ride === undefined ? null : stagesOf(json, level, shown));
    const after = (plan: Stages): boolean => ride !== undefined && ride !== null && afterOf(plan, ride);
    let staged: Stages | null = null;
    let selected: string[] | null = null;
    const fresh = opening && pack === 'la1' && level === 'LA1.1' && ride === null;
    const starterPick = (json: PackJson) => Object.keys(json.groups ?? {}).filter(group =>
      !LATER_FX.has(group) && !STARTER_FX.has(group));
    const pick = level === null ? (opening && pack === SHARED ? starterPick : null) : (json: PackJson): readonly string[] | null => {
      const all = groupsOf(json, level, shown);
      selected = all;
      const plan = staged = planOf(json);
      if (all === null || plan === null) return openingGroups(json, level, all);
      const out = after(plan) ? plan.early : plan.late;
      selected = all.filter((g) => !out.includes(g));
      return selected.filter(g => !backgroundStage(json, plan, after(plan), g));
    };
    const keep = (json: PackJson): readonly string[] | null => {
      const plan = staged ?? planOf(json);
      return plan === null ? null : [...plan.early, ...plan.late].filter(g => !backgroundStage(json, plan, after(plan), g));
    };
    run = loadPack(pack, base, mipmaps, pick, count, keep, manifest, omitWallRuns(level, fresh) || (pack === SHARED && opening), controller.signal).then((loaded) => {
      if (coming.get(pack)?.run !== run) { loaded.release(); return false; }
      coming.delete(pack);
      stand(pack, loaded);
      const now = standing.get(pack);
      if (now && level && selected) streamBodies(now, level, selected, fresh);
      if (opening && pack === SHARED && now && typeof loaded.has === 'function') {
        for (const group of STARTER_FX)
          if (now.groups.has(group) && !loaded.has(group)) queueLive(now, group, true);
      }
      if (fresh && now && typeof loaded.has === 'function') {
        now.opening = { renew: true, fresh: new Set(), tick: 0, retries: new Map() };
      }
      if (staged !== null && level !== null && now) streamStage(pack, stage(pack, level, staged, now, after(staged)));
      return true;
    }, (e: unknown) => {
      if (coming.get(pack)?.run === run) coming.delete(pack);
      if (controller.signal.aborted) return false;
      throw e;
    });
    coming.set(pack, { run, count, controller });
    return run;
  }
  // a load on its way for another asking: when it stands, the pack is brought to this level's groups
  return level === null ? run : run.then((stood) => { const now = standing.get(pack); return stood && now ? bring(pack, now, level, shown, tally, ride) : stood; });
}

/** The stages of a pack that stands for a staged level begin: in the last stage where the ride stands there, else in the first. */
function stage(pack: string, level: string, plan: Stages, here: Standing, after: boolean): Staging {
  const before = stagings.get(pack);
  if (before) watch(before, false);
  const st: Staging = { level, plan, here, keeping: new Set(), last: after, leaving: new Set(after ? [] : plan.early), lateAsked: after, watching: false, fresh: new Set(), atOnce: false, rested: false };
  stagings.set(pack, st);
  return st;
}

/** Bring a pack that stands to a level's groups. True once the ones that could be loaded stand; a group that does not come is the stand-in (`sight`). */
function bring(pack: string, here: Standing, level: string, shown: readonly Shown[] | null = null, tally: Tally | null = null, ride?: State | null): Promise<boolean> {
  if (typeof here.loaded.has !== 'function') return Promise.resolve(true);
  // Only the matching press → begin pair can skip the second wait.
  // Restart, a later state and a different level join any in-flight loads.
  if (here.opening?.renew && level === 'LA1.1' && ride?.clock.tick === 0 && ride.meta.start.firstRun) {
    here.opening.renew = false;
    return Promise.resolve(true);
  }
  const all = groupsOf(here.loaded.json, level, shown) ?? [...here.groups.keys()];
  if (here.opening) {
    delete here.opening;
    for (const group of LATER_KEEP)
      if (!all.includes(group) && !here.loaded.has(group)) here.loaded.drop(group);
  }
  // THE STAGES: the level's stage for this ride (`enter`'s words); a level entered with no ride, or not staged, is whole
  const plan = ride === undefined ? null : stagesOf(here.loaded.json, level, shown);
  const after = plan !== null && ride !== undefined && ride !== null && afterOf(plan, ride);
  let st = stagings.get(pack) ?? null;
  if (plan === null) {
    if (st !== null) { watch(st, false); stagings.delete(pack); st = null; }
    // no stage, no kept bytes
    if (typeof here.loaded.forget === 'function') for (const group of here.groups.keys()) here.loaded.forget(group);
  } else if (st === null || st.here !== here || st.level !== level) {
    st = stage(pack, level, plan, here, after);
  } else {
    // the same staged level again (a ride begun anew): brought to the stage its state stands in, here, before its first step
    watch(st, false);
    st.last = after;
    st.lateAsked = after;
  }
  const out = plan === null ? [] : after ? plan.early : plan.late;
  const want = all.filter((g) => g !== KEEP_RESCUE && g !== KEEP_COMMAND && !out.includes(g));
  // This is base geometry, not a body with a stand-in. A reused opening
  // pack must restore it before any different level can start.
  if (!omitWallRuns(level) && here.groups.has(KEEP_RUNS) && !want.includes(KEEP_RUNS)) want.push(KEEP_RUNS);
  here.wanted = want;
  const command = want.some(g => COMMAND_BODIES.has(g));
  for (const group of here.groups.keys()) {
    if (group === KEEP_RESCUE || (group === KEEP_COMMAND && command) || FIELD_ANIMATIONS.includes(group)) continue;
    // A staged fight decodes its own kept bytes. Don't let a stalled
    // live request from the previous level hold the next ride open.
    if (plan) {
      const pending = liveLine(here, group);
      if (pending?.coming && !here.loaded.has(group) && plan.early.includes(group)) here.loaded.drop(group);
      if (pending) here.live?.retries.delete(pending);
    }
    if (want.includes(group)) continue;
    if (st !== null && out.includes(group)) sendOff(pack, st, group);
    else depart(pack, here, group);
  }
  streamBodies(here, level, want);
  if (st !== null && plan !== null) {
    st.leaving.clear();
    if (!after) for (const group of plan.early) st.leaving.add(group);
    streamStage(pack, st);
  }
  // WHAT THIS ENTER BRINGS is due on the card at the first `tend` after its answer, before the ride's first step
  // is drawn: the word is said at the answer. Where the enter brought nothing (the played game's own order, null
  // at the press and the ride's state at the beginning; a Retry before the turn) that `tend` takes it back
  // (`tendStage`): the word would stand through the ride and send the last fight's sheets before their screen rests.
  const mine = st;
  const brought = (): void => { if (mine !== null) mine.atOnce = true; };
  const named = (group: string) => (e: unknown): void => { fault(`${pack}/${group}: ${e instanceof Error ? e.message : String(e)}`); };
  const deferred = (g: string) => plan !== null && backgroundStage(here.loaded.json, plan, after, g);
  const keeps = plan === null || typeof here.loaded.keep !== 'function' ? [] : [...plan.early, ...plan.late]
    .filter(g => !deferred(g) && here.groups.has(g) && !here.loaded.keeps(g))
    .map(group => here.loaded.keep(group, tally).then(() => undefined, named(group)));
  const lacking = want.filter(g => !deferred(g) && here.groups.has(g) && !here.loaded.has(g) && !liveLine(here, g));
  if (lacking.length === 0 && keeps.length === 0) { brought(); return Promise.resolve(true); }
  return Promise.all([...keeps, ...lacking.map((group) => here.loaded.add(group, tally).then((stood) => {
    if (stood && standing.get(pack) === here) arrive(here, group);
  }, (e: unknown) => {
    if (group === KEEP_RUNS) throw e;
    if (retryOnField(here, group)) {
      if (standing.get(pack) !== here || !here.wanted?.includes(group)) return;
      queueLive(here, group, false);
    }
    // named by the list and not come: the slowing clock asks again
    const o = owedOf(here.groups.get(group)?.[0]);
    if (o && o.wait === 0) o.wait = ASK_AGAIN_AFTER;
    named(group)(e);
  }))]).then(() => { brought(); return standing.get(pack) === here; });
}

/** Release a pack: its painters leave the register (the stand-ins show again), its textures are freed. */
export function leave(pack: string): void {
  coming.delete(pack);
  const st = stagings.get(pack);
  if (st) { watch(st, false); stagings.delete(pack); }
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
  common?(starter?: boolean, start?: RunStart): Promise<boolean>;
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
   * `ride` (THE STAGES OF A LEVEL; the contract of the call, agreed with the lead Dec 7, 2026, 11:40 PM and
   * 11:43 PM MT): handed by THE PLAYED GAME ALONE, at every beginning of a ride (a new level, and the same
   * level again: Retry, Restart): the ride's own state, and `null` at the press, where no state stands yet;
   * the answer is waited for before the ride's first step, AND THE PAGE'S CLOCK BEGINS ANEW AT THE ANSWER
   * (the picture the answer's sheets are sent in is a first picture of src/app/frame-clock.ts: drawn with no
   * step, the card waited for; STATED by tests/world/sheets/dev/staged-probe.mjs case=retry: where the answer
   * came between two pictures and the clock ran on, the sending fell on a stepped picture and the stall rule
   * raised the Pause). A staged level (LA1.10) is then loaded in the
   * stage that state stands in, and the same level again is brought to it: nothing is asked where it stands
   * already. THE DRIVEN DRIVE HANDS NOTHING: with no third thing every level is loaded whole, as before, and
   * a recording is the same byte for byte. For a level that is not staged the third thing changes nothing.
   */
  enter(level: string, shown?: readonly Shown[], ride?: State | null, opening?: boolean, start?: RunStart): Promise<boolean>;
  /** Back during a press: detach the unfinished requests, never the standing land or its textures. */
  cancelPending?(level: string): void;
  /**
   * ONCE A PICTURE (THE STAGES OF A LEVEL; the contract of the call). Called by the one who holds the
   * renderer, in the played game alone, for EVERY picture of a ride whose land has entered and whose card is
   * there, also while a hand, a chest, a prompt or the Pause stands (those are the pictures the work is done
   * in): AFTER the picture's steps and BEFORE the scene is drawn. Handed: the ride's level and the rules' own
   * state, to read; the door reads `fightsDone`, `boss`, `clock.wave`, `run.overlay` and `run.pause` and
   * decides the moment itself. `atRest` (the lead's ruling of Dec 8, 2026, 2:35 AM MT, (2)): THE PAGE'S WORD
   * THAT THE SCREEN OF `run.overlay` STANDS AT REST in this picture: a Level Up hand whose input has opened
   * (its entrance, its choice and its swap are over: the page counts that film, the state does not hold it), the
   * Treasure show past its reveal, a prompt at once. Under a screen that does not rest the door sends nothing,
   * so that the long picture of the sending falls in no film; it sends in the picture AFTER the first one at
   * rest, which is thus drawn and shown before the long one; a page that hands nothing has not said so, and
   * the sheets then go by the last resort. False and absent are the same; it means nothing where no screen
   * stands. GIVEN BACK: the sheets that stand newly and are due on the card NOW, on almost
   * every picture none: the caller sends each in that same picture, in this order, and tells `carded` for
   * each one sent, as for `sheets(level)`; it keeps none for a later picture and leaves none out.
   * The door never throws here, writes nothing into the state, reads no clock and no chance, sends nothing
   * itself, and costs a few reads where nothing is due. A level without stages, a level entered with no ride,
   * a level that is not the one entered, and Node: none, ever.
   */
  tend?(level: string, state: State, atRest?: boolean): readonly Texture[];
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
  again(retryMissing?: (sheet: Texture) => void): Promise<boolean>;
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
   * would load are asked of the net: no picture is decoded and no texture is made. In local play, a land's
   * opening ride can take the compressed sheets straight from that manifest. Other loads use the browser
   * cache. A pack that stands is asked for the level's groups that do not
   * stand alone; a pack whose load is on its way, a land with no pack and the shared pack are left alone.
   * No file is asked for twice by `warm` and `ahead` together, unless it did not come; the pack's list is
   * kept until entry or, in local play, a change of land. Answers nothing, never throws, writes no fault. Nothing under Node.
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
  register('ring', HOST_SQUARE, '', paintHostSquare);
  register('ring', CHARIOT_RAILS, '', paintChariotRails);
  register('prop', SPORE_BUD, '', paintSporeBud);
  register('prop', HERALD_STILTS, '', paintHeraldStilts);
  register('prop', GREED_TURN, '', paintGreedTurn);
  register('burst', 'bellside', '', paintBellside);
  register('burst', 'chime.shatter', '', chimeShatter);
  register('burst', 'warden.flatRoots', '', flatRoots);
  register('burst', 'pharaoh.jawGrit', '', jawGrit);
  paint('la3', 'prop', 'bank-bell', ANY, paintBankBell);
  paint('la3', 'prop', 'acid-backwash', ANY, paintAcidBackwash);
  paint('la3', 'prop', 'committed-landing', ANY, paintCommittedLanding);
  const failed: string[] = [];
  fault = (line) => { if (!failed.includes(line)) failed.push(line); };
  const quiet = (pack: string, level: string | null = null, shown: readonly Shown[] | null = null, tally: Tally | null = null, ride?: State | null, manifest?: Promise<PackJson | null>, opening = false, preload?: AbortController): Promise<boolean> =>
    !packs.includes(pack) ? Promise.resolve(false) : enter(pack, base, false, level, shown, tally, ride, manifest, opening, preload).catch((e: unknown) => {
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
    const on = coming.get(pack)?.count;
    if (on) parts.push({ tally: on, from: on.come, fromBytes: on.bytes?.come ?? 0 });
    const mine: Tally = countBytes();
    parts.push({ tally: mine, from: 0, fromBytes: 0 });
    return mine;
  };
  /** The files asked of the net ahead of their load (`warm`, `ahead`), and the packs' lists `warm` asked for, by the pack's folder. */
  const fetched = new Set<string>();
  const lists = new Map<string, Promise<PackJson | null>>();
  const preloads = new Map<string, AbortController>();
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
  const shared = (tally: Tally | null = null, starter = false): Promise<boolean> => {
    const asked = quiet(SHARED, null, null, tally, undefined, undefined, starter).then((stood) => {
      // the field's painted numbers (the marks' painter, kit/REQUESTS.md R40): named once the shared pack stands,
      // and only where it holds the kit's digits; else the scene's stand-in digits show
      if (stood && !field) { field = true; installField(); }
      return stood;
    });
    first ??= asked;
    return asked;
  };
  // Common outlives the land. A new press (including an imported save)
  // must join the held-back sheets even if common itself already stands.
  let currentNeed = allCommon;
  const selectCommon = (need: CommonNeed): void => {
    currentNeed = need;
    const here = standing.get(SHARED);
    if (!here?.live) return;
    // Cancel a superseded loan, not the retries for ordinary starter FX.
    for (const line of here.live.retries.keys()) {
      if (!LATER_FX.has(line.group) || need(line.group, here.loaded.json) === 'live') continue;
      here.live.retries.delete(line);
      if (line.coming && !here.loaded.has(line.group)) here.loaded.drop(line.group);
    }
  };
  const pendingCommon = (need: CommonNeed): string[] => {
    const here = standing.get(SHARED);
    if (!here) return [];
    return [EARNED_MOUNTS, ...LATER_FX].filter(group =>
      here.groups.has(group) && !here.loaded.has(group) && need(group, here.loaded.json) === 'required');
  };
  // Multiple normal presses may share a flight. Back is the boundary after
  // which an old continuation must not start or forget a successor's files.
  let cancellations = 0;
  const completeCommon = async (parts: Part[], need: CommonNeed, turn: number): Promise<boolean> => {
    if (turn !== cancellations) return false;
    const here = standing.get(SHARED);
    if (!here) return true;
    // Start these alongside the land, never on the ride's critical path.
    // An earlier press can still be awaiting the same shared manifest.
    if (need === currentNeed) for (const group of LATER_FX) {
      if (here.groups.has(group) && !here.loaded.has(group) && need(group, here.loaded.json) === 'live')
        queueLive(here, group, true);
    }
    const loaded = await Promise.all(pendingCommon(need).map(async group => {
      try {
        const count = countOf(SHARED, parts);
        // A cold earned ride missed the Destrier's after-control warm.
        // Decode its one download from kept bytes so a reset works offline.
        if (group === EARNED_MOUNTS && need !== allCommon && typeof createImageBitmap === 'function') {
          if (!await here.loaded.keep(group, count) || turn !== cancellations || standing.get(SHARED) !== here) return false;
        }
        if (!await here.loaded.add(group, count) || turn !== cancellations || standing.get(SHARED) !== here) return false;
        arrive(here, group);
        return true;
      } catch (e) {
        if (turn !== cancellations || standing.get(SHARED) !== here) return false;
        here.loaded.forget(group);
        fault(`${SHARED}/${group}: ${e instanceof Error ? e.message : String(e)}`);
        return false;
      }
    }));
    return loaded.every(Boolean);
  };
  return {
    get ready() { return first ?? shared(); },
    // A common-only retry keeps the land on screen and needs the same
    // groups as the press. A Title preload has no start to complete yet.
    common: (starter, start) => {
      if (!start || starter) return shared(null, starter);
      const turn = cancellations;
      const need = commonFor(start);
      selectCommon(need);
      return shared(null, true).then(ok => ok && completeCommon([], need, turn));
    },
    enter: (level, shown, ride, opening, start) => {
      const land = packOf(level);
      const turn = cancellations;
      const parts: Part[] = [];
      asking = { level, parts };
      // the enter's own count says the bytes from here on
      warmed = null;
      // Only the selected land can use its preload. Release the other
      // manifests and their compressed sheets; retries need a fresh list.
      const dir = `${base}${land}/`;
      const manifest = import.meta.env?.LOCAL_PLAY ? lists.get(dir) : undefined;
      const preload = preloads.get(dir);
      if (import.meta.env?.LOCAL_PLAY) { lists.clear(); preloads.clear(); }
      else { lists.delete(dir); preloads.delete(dir); }
      const starter = level === 'LA1.1' && ((opening && ride === null) ||
        (standing.get(land)?.opening?.renew && ride?.clock.tick === 0 &&
          ride.meta.start.firstRun && ride.meta.start.loadout.mount === 'mount_destrier' &&
          ride.meta.start.loadout.starter === 'greatsword' && ride.meta.start.loan === null && !ride.meta.start.poolUnlocks.length));
      // Only the latest press owns live effects and the missing-pack check.
      const need = starter ? deferCommon : commonFor(ride?.meta?.start ?? start);
      selectCommon(need);
      const common = entered(SHARED) ? Promise.resolve(true) : shared(countOf(SHARED, parts), need !== allCommon);
      const ready = common.then(() => starter || completeCommon(parts, need, turn));
      const field = quiet(land, land === SHARED ? null : level, shown ?? null, land === SHARED ? null : countOf(land, parts), ride, manifest, opening, preload);
      return Promise.all([ready, field]).then(([held, stood]) => turn === cancellations && held && stood);
    },
    cancelPending: (level) => {
      if (asking?.level !== level) return;
      cancellations++;
      asking = null;
      if (warmed?.level === level) warmed = null;
      const dir = `${base}${packOf(level)}/`;
      lists.delete(dir);
      preloads.get(dir)?.abort();
      preloads.delete(dir);
      for (const pack of of(level)) {
        const pending = coming.get(pack);
        if (!pending || standing.has(pack)) continue;
        // Detach before abort: a same-frame re-press must start fresh.
        coming.delete(pack);
        if (pack === SHARED) first = null;
        pending.controller.abort();
      }
      // A courtyard opened from the first field adds its perimeter to
      // a standing land. Back must retire that flight, not the floor.
      const land = standing.get(packOf(level));
      if (land?.groups.has(KEEP_RUNS) && !omitWallRuns(level) && !land.loaded.has(KEEP_RUNS))
        land.loaded.drop(KEEP_RUNS);
      const here = standing.get(SHARED);
      if (here && pendingCommon(currentNeed).includes(EARNED_MOUNTS) && !here.loaded.keeps(EARNED_MOUNTS))
        here.loaded.forget(EARNED_MOUNTS);
    },
    leave: (level) => {
      const pack = packOf(level);
      if (asking !== null && packOf(asking.level) === pack) {
        asking = null;
        selectCommon(allCommon);
      }
      if (warmed !== null && packOf(warmed.level) === pack) warmed = null;
      if (pack !== SHARED) leave(pack);
    },
    faults: () => failed,
    sheets: (level) => of(level).flatMap((pack) => standing.get(pack)?.loaded.sheets ?? []),
    tend: (level, state, atRest) => {
      const pack = packOf(level);
      const here = standing.get(pack);
      if (here?.opening) tendLive(here, here.opening, state.clock.tick);
      const common = standing.get(SHARED);
      if (common?.live) tendLive(common, common.live, state.clock.tick);
      if (here?.live && here !== common) tendLive(here, here.live, state.clock.tick);
      const fresh = common?.live?.fresh.size ? common.live.fresh :
        here?.live?.fresh.size ? here.live.fresh : here?.opening?.fresh;
      if (fresh?.size) {
        const sheet = fresh.values().next().value!;
        fresh.delete(sheet);
        return [sheet];
      }
      const st = stagings.get(pack);
      return !st || st.level !== level || standing.get(pack) !== st.here ? NO_SHEETS : tendStage(pack, st, state, atRest === true);
    },
    carded: (sheet) => {
      standing.get('la1')?.opening?.fresh.delete(sheet);
      // a sheet that is on the card is owed to it no more (a sending of every sheet that stands: the land's lay, a card that came back)
      for (const st of stagings.values()) st.fresh.delete(sheet);
      for (const here of standing.values()) {
        here.live?.fresh.delete(sheet);
        if (typeof here.loaded.carded === 'function') here.loaded.carded(sheet);
      }
    },
    again: (retryMissing) => Promise.allSettled([...standing].map(([pack, here]) =>
      typeof here.loaded.again === 'function' ? here.loaded.again(retryMissing, (slot, missing) => {
        if (standing.get(pack) === here) restoreVisibility(here, slot, missing);
      }) : Promise.resolve()
    )).then((got) => {
      for (const g of got) {
        if (g.status !== 'rejected') continue;
        const line = g.reason instanceof Error ? g.reason.message : String(g.reason);
        if (!failed.includes(line)) failed.push(line);
      }
      return got.every((g) => g.status === 'fulfilled');
    }),
    missing: (level) => of(level).filter((pack) => {
      if (!packs.includes(pack)) return false;
      const here = standing.get(pack);
      if (!here) return true;
      if (pack === SHARED) return pendingCommon(currentNeed).length > 0;
      return !omitWallRuns(level) && here.groups.has(KEEP_RUNS) && !here.loaded.has(KEEP_RUNS);
    }),
    ahead: (level) => {
      // Only after the first step. Keep compressed for the next ride,
      // without allocating another texture on the Destrier field.
      const sharedPack = standing.get(SHARED);
      if (sharedPack && currentNeed === deferCommon) {
        const pending = pendingCommon(allCommon);
        if (typeof createImageBitmap === 'function') {
          for (const group of pending) void sharedPack.loaded.keep(group).catch(() => {});
        } else fetchAhead(SHARED, sharedPack.loaded.json, pending, base, fetched);
      }
      const pack = packOf(level);
      const here = standing.get(pack);
      const next = levelAfter(level);
      if (!here || next === null || typeof here.loaded.has !== 'function') return;
      const want = openingGroups(here.loaded.json, next, groupsOf(here.loaded.json, next));
      if (want !== null) fetchAhead(pack, here.loaded.json, want.filter((g) => !here.loaded.has(g) && !(here.opening && LATER_KEEP.includes(g))), base, fetched);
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
      const folder = `${base}${pack}/`;
      if (import.meta.env?.LOCAL_PLAY) {
        // Drop a superseded selection even if its list is still in flight.
        for (const dir of preloads.keys()) if (dir !== folder) { lists.delete(dir); preloads.delete(dir); }
      }
      const here = standing.get(pack);
      const mine: Warmed = { level, files: null, said: 0 };
      // the sheets this warming asks for, with the bytes their list names (null where it names none)
      const note = (json: PackJson, of: (group: string | undefined) => boolean): void => {
        mine.files = json.sheets.filter((s) => of(s.group)).map((s) => ({ url: `${base}${pack}/${s.file}`, bytes: typeof (s.bytes as unknown) === 'number' && Number.isInteger(s.bytes) && s.bytes > 0 ? s.bytes : null }));
      };
      if (!here) {
        warmed = mine;
        const opening = omitWallRuns(level);
        const controller = preloads.get(folder) ?? new AbortController();
        preloads.set(folder, controller);
        warmPack(pack, (json) => { const groups = openingGroups(json, level, groupsOf(json, level, shown ?? null)); note(json, (g) => g === undefined || groups === null || groups.includes(g)); return groups; }, base, fetched, lists,
          !!import.meta.env?.LOCAL_PLAY && opening, opening, controller.signal);
        return;
      }
      if (typeof here.loaded.has !== 'function') return;
      const want = openingGroups(here.loaded.json, level, groupsOf(here.loaded.json, level, shown ?? null));
      if (want === null) return;
      const lacking = want.filter((g) => !here.loaded.has(g));
      warmed = mine;
      note(here.loaded.json, (g) => g !== undefined && lacking.includes(g));
      fetchAhead(pack, here.loaded.json, lacking, base, fetched);
    },
  };
}
