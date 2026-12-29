// The loader: a pack's JSON and its sheets into textures, a frame a texture by its name.
// PixiJS is asked for only here and only inside `loadPack`, when a page with a document calls it: the
// tests and the bots import src/world/ and load no picture and no drawing code (kit/05-ARCHITECTURE.md).
import type { Texture } from 'pixi.js';
import { onLoopback } from '../../loopback';
import { keepOutfitSource } from '../rider/outfit-source';
import { overSide } from './pack';
import { expandFrames } from './frame-tuples.mjs';
import type { PackJson } from './pack';
import packsJson from './packs.json';

declare const __OPENING_SHOTS__: readonly { frame: string; sha256: string; data: string }[];

/**
 * A count of the files asked of the net and of those that have answered (come, or failed): whole numbers
 * that only grow, `come` never above `asked`. The loader writes it, the door's `coming` reads it for the one
 * who draws a bar of a level's wait. No clock and no byte is read: a file is one, whatever its size.
 */
export interface Tally { asked: number; come: number; bytes?: Bytes }
/**
 * THE BYTES OF A COUNT (the lead's order of Dec 6, 2026, 7:54 AM MT: "the bar is fed by BYTES: your manifest of
 * a land's packs names each file's bytes ..., the loader reports bytes received, and the bar may not read full
 * before the last byte"). A count that holds this is told, beside its files, the bytes the pack's own list
 * names of every sheet it asks for (`asked`) and how many of them have come (`come`): a sheet's bytes come
 * piece by piece where the file was asked for ahead of its load (fetchOnce reads that answer as it comes), and
 * whole when the sheet has answered its load. Whole numbers that only grow, `come` never above `asked`.
 * `blind`: how many of the count's files have bytes no one knows: a list that has yet to answer (its sheets
 * are not known), and a sheet whose list names no bytes; while it is over 0 the two sums say nothing whole.
 * The list's own bytes (pack.json) are in neither sum: the host sends it compressed and with no length
 * (MEASURED by the lead on the play copy, 7:54 AM), so its bytes on the line are known to no one beforehand.
 * A count without this (`{ asked, come }` alone) is counted by files as before.
 */
export interface Bytes { asked: number; come: number; blind: number }
/** A count that asks for the bytes too. */
export const countBytes = (): Tally => ({ asked: 0, come: 0, bytes: { asked: 0, come: 0, blind: 0 } });

/** An answer read ahead of its load: the bytes that have come of it, and who is told as more come. */
interface Flow { got: number; readonly tell: Set<() => void> }
/** The files asked for ahead of their load (fetchOnce), by the address: one that did not come is not here. */
const flows = new Map<string, Flow>();
// A single handoff with the Title manifest, not a URL cache. A fresh
// manifest (including Retry) never inherits bytes from an earlier load.
type Handoff = Map<string, Promise<Blob | null>>;
const handoffs = new WeakMap<PackJson, Handoff>();
/** The bytes that have come of a file asked for ahead of its load (`warm`, `ahead`): 0 where it was not asked for so, or did not come. */
export const cameAhead = (url: string): number => flows.get(url)?.got ?? 0;

/**
 * THE UNPACKED PICTURE OF A SHEET IS LET GO ONCE THE SHEET IS ON THE CARD, AND WHEN THE SHEET IS PARTED WITH
 * (the lead's ruling of Dec 6, 2026, 9:00 PM MT, on the prober's finding of 8:56 PM: "each sheet closed once
 * it is on the card and at part, and the forced-loss test must still pass with the pictures loaded again from
 * their files"). The engine's loader makes a bitmap of a sheet's file, sends it to the card at the sheet's
 * first use and keeps it for as long as the sheet stands: a second copy of every sheet, four bytes a pixel,
 * beside the card's (STATED by the prober, his scratch, LA1.1 on the iPad: 11 bitmaps, 83,152,016 B). READ in
 * pixi.js 8.23.0: `Assets.unload` destroys the picture and closes nothing (loadTextures.unload), so a parted
 * sheet's bitmap lay until the browser collected it.
 * WHAT STANDS IN ITS PLACE: one blank bitmap of one pixel, the same for every sheet, never closed. The engine
 * reads a picture's own bitmap again only when it sends the picture to a card anew: after a lost context. A
 * closed bitmap there is a fault of the card (MEASURED, Chromium 156.0.8078.48: texImage2D and texSubImage2D
 * of a closed bitmap write INVALID_VALUE and a warning, nothing is thrown); the blank is none (MEASURED, the
 * same run: no error), the sheet is empty on the new card until `again` has brought its picture back.
 * PICK (the ruling names no stand-in): the blank, over the closed bitmap left where it was; easiest to undo:
 * `carded` closes and writes nothing to the source.
 * No number of the game is here: one pixel is the smallest bitmap there is.
 */
interface Unpacked { close(): void }

/**
 * THE LOADS THAT HOLD A SHEET OF THE ENGINE'S LOADER, COUNTED BY THE SHEET'S ADDRESS. The engine keeps ONE
 * answer an address (READ in pixi.js 8.23.0, assets/loader/Loader.mjs: `load` answers a second asking of an
 * address with the promise of the first; `unload` waits for that promise, forgets it and hands the texture to
 * its parser, which destroys it with its source). Two loads of one pack at once therefore hold the SAME
 * textures: a level left while its land came and a level of the same land entered before the first answered
 * (src/world/index.ts, `enter`: the load that was left is released when it comes). Uncounted, the load let go
 * unloaded every sheet by its address and the land that stood after it drew from destroyed pictures
 * (tests/world/sheets/two-loads.test.ts, red before this count). So a sheet is the engine's to let go only
 * when the last load that holds it lets it go; a load before that parts with its own frames and no more. A
 * load counts from its asking (a sheet on its way is held) and counts no more when the sheet did not come.
 * A sheet decoded from kept bytes is one loader's own and is not counted.
 */
const holders = new Map<string, number>();
// Pixi's shared loads expose no progress. Keep their generous backstop;
// for our own fetches count only silence, not time spent receiving bytes.
const UNMETERED_MS = 120_000;
export const QUIET_MS = 30_000;

// One Back action can own a whole land of fetches, Pixi loads and decodes.
// Share only its notification; each wait still owns its timer and cleanup.
const waitsBySignal = new WeakMap<AbortSignal, Set<() => void>>();
function cancelWaits(this: AbortSignal): void {
  const waits = waitsBySignal.get(this);
  waitsBySignal.delete(this);
  waits?.forEach(stop => stop());
}

function bounded<T>(request: Promise<T>, stop: () => void, deadline?: () => number, signal?: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const clear = (): void => {
      clearTimeout(timer);
      const waits = signal && waitsBySignal.get(signal);
      if (signal && waits?.delete(lost) && !waits.size) {
        waitsBySignal.delete(signal);
        signal.removeEventListener('abort', cancelWaits);
      }
      globalThis.removeEventListener?.('offline', lost);
    };
    const lost = (): void => {
      clear();
      reject(signal?.aborted ? signal.reason : new Error('Asset download interrupted.'));
      stop();
    };
    const check = (): void => {
      const left = deadline ? deadline() - performance.now() : 0;
      if (left > 0) timer = setTimeout(check, Math.ceil(left));
      else lost();
    };
    let timer = setTimeout(check, deadline ? QUIET_MS : UNMETERED_MS);
    globalThis.addEventListener?.('offline', lost);
    if (signal?.aborted) lost();
    else if (signal) {
      let waits = waitsBySignal.get(signal);
      if (!waits) {
        waitsBySignal.set(signal, waits = new Set());
        signal.addEventListener('abort', cancelWaits, { once: true });
      }
      waits.add(lost);
    }
    void request.then((value) => { clear(); resolve(value); }, (error) => { clear(); reject(error); });
  });
}

function download<T>(url: string, read: (response: Response) => Promise<T>, progress?: (n: number) => void, controller = new AbortController(), signal?: AbortSignal): Promise<T> {
  if (signal?.aborted) return Promise.reject(signal.reason);
  let until = performance.now() + QUIET_MS;
  const options: RequestInit = { signal: controller.signal };
  if (import.meta.env?.LOCAL_PLAY && url.endsWith('/pack.json') && !onLoopback()) options.priority = 'high';
  const request = fetch(url, options).then(answer => {
    if (!answer.ok || !answer.body?.pipeThrough || typeof TransformStream === 'undefined') {
      until = performance.now() + UNMETERED_MS;
      return read(answer);
    }
    until = performance.now() + QUIET_MS;
    const body = answer.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, out) {
        if (chunk.byteLength) until = performance.now() + QUIET_MS;
        progress?.(chunk.byteLength);
        out.enqueue(chunk);
      },
    }));
    return read(new Response(body, { headers: answer.headers, status: answer.status }));
  });
  return bounded(request, () => controller.abort(), () => until, signal);
}

// An abandoned list can still be in the browser's fetch cache on Resume.
function landList<T>(url: string, read: (response: Response) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { src, retry } = sheetAttempt(url);
  signal?.addEventListener('abort', retry, { once: true });
  return download(src, read, undefined, undefined, signal).finally(() => signal?.removeEventListener('abort', retry));
}

// Pixi owns the fetch and shares its promise by URL. A timed-out attempt needs a
// distinct successor: unloading the pending URL would itself wait for the download.
const retries = new Map<string, number>();
// A fresh URL that got a sheet onto the card must also bring it back.
// A late failure cannot advance a different attempt's cache key.
function sheetAttempt(url: string) {
  const attempt = retries.get(url) ?? 0;
  const src = attempt ? `${url}?retry=${attempt}` : url;
  const retry = (): void => {
    if ((retries.get(url) ?? 0) === attempt) retries.set(url, attempt + 1);
  };
  return { attempt, src, retry };
}
const holdSheet = (url: string): void => { holders.set(url, (holders.get(url) ?? 0) + 1); };
/** One load lets a sheet go: true where no other holds it (the sheet is the engine's to unload). */
const letSheet = (url: string): boolean => {
  const left = (holders.get(url) ?? 1) - 1;
  if (left > 0) { holders.set(url, left); return false; }
  holders.delete(url);
  return true;
};

let blankAsked: Promise<Unpacked | null> | null = null;
let blank: Unpacked | null = null;
/** The blank is made once, at the first pack's load; none where the browser makes no bitmap (Node, a browser of before), and nothing is let go early there. */
const askBlank = (): void => {
  if (blankAsked !== null) return;
  blankAsked = typeof createImageBitmap === 'function' && typeof ImageData === 'function'
    ? createImageBitmap(new ImageData(1, 1)).then((made) => (blank = made), () => null)
    : Promise.resolve(null);
};
/** A sheet's bitmap is closed; the blank never, and nothing that cannot be closed (an image element, where the browser makes no bitmap). */
const shut = (picture: unknown): void => {
  if (picture === null || picture === undefined || picture === blank) return;
  const close = (picture as Partial<Unpacked>).close;
  if (typeof close === 'function') close.call(picture);
};

export interface LoadedPack {
  readonly json: PackJson;
  /** The textures of the frames whose sheets stand, by name (`<part>/<frame>`): a group's enter with `add` and leave with `drop`. */
  readonly textures: ReadonlyMap<string, Texture>;
  /** The sheets that stand, in the pack's order: what goes to the card (the door's `sheets`). Empty once released. */
  readonly sheets: readonly Texture[];
  /** The groups asked for at the load whose sheets did not come, a line each (`<group>: <why>`): the pack stands without them. */
  readonly failed: readonly string[];
  /** Whether a group's sheets stand. */
  has(group: string): boolean;
  /**
   * Load one more group's sheets. Answers true once they stand (at once where they do); false where `drop`
   * or `release` came before the load ended. Rejects where a sheet did not load: nothing of the group stands then.
   * A group whose files are kept (`keep`) is decoded from them: the net is asked for nothing; where its
   * keeping is on its way the load waits for it.
   * `tally` counts the group's sheets that are asked for, each as it answers; where the group is on its way
   * for another asking, the sheets of it that have not answered yet.
   */
  add(group: string, tally?: Tally | null): Promise<boolean>;
  /** Let one group's sheets go; the pack stays. Safe for a group that does not stand. The group's kept bytes stay (`keep`). */
  drop(group: string): void;
  /**
   * KEEP A GROUP'S FILES AS THEY CAME, PACKED, AND DECODE NOTHING (the lead's ruling of Dec 7, 2026, 9:35 PM MT,
   * (b) (ii): "the files of the lords group are FETCHED at the levels start as today and only DECODED when
   * asked, so that nothing goes over the network in mid ride"). Each sheet file of the group is asked of the
   * net once and held as its bytes (a Blob): plain memory of the file's own size, no picture, nothing for the
   * card. From then on `add(group)` reuses those bytes, replacing only files the bitmap decoder found
   * unreadable. `drop` keeps the files, and `again` reads them too. Answers true once every file is
   * held (at once where they are); false where `forget` or `release` came first. Rejects where a file did not
   * come: nothing of the group is held then, and the call may be made again. Twice at once is one fetch.
   * `tally` counts the files asked for, each as it answers, and their bytes whole at the answer.
   */
  keep(group: string, tally?: Tally | null): Promise<boolean>;
  /** Whether every file of a group is held as bytes (`keep`). */
  keeps(group: string): boolean;
  /** Let a group's kept bytes go and keep them no more; its sheets that stand stay. Safe for a group that keeps none. */
  forget(group: string): void;
  /** The sheets of one group that stand, in the pack's order: empty where the group does not stand. */
  of(group: string): readonly Texture[];
  /**
   * THE SHEET IS ON THE CARD: ITS UNPACKED PICTURE IS LET GO (`unpacked`, above). Told by the one who sent it
   * (the door's `carded`), after the sending. Nothing for a sheet that is not this pack's, that does not stand,
   * whose picture is let go already, or where the browser makes no bitmap.
   */
  carded(sheet: Texture): void;
  /**
   * THE CARD WAS LOST AND IS BACK: every sheet that stands and whose picture was let go is loaded again from
   * its file and given to the engine anew. Answers once each holds its picture (at once where none was let
   * go); rejects where a file did not come, and that sheet stays as it was (ask again). The sender sends the
   * sheets after it and tells `carded` anew. Asked twice at once it is one load.
   * With a retry callback, repair only failed slots and report each one as it returns.
   * Visibility changes only when a slot first fails or becomes drawable again.
   */
  again(retryMissing?: (sheet: Texture) => void, visibility?: (slot: number, missing: ReadonlySet<number>) => void): Promise<void>;
  /** Milliseconds are not measured here (no clock in src/): pipeline/art/measure.mjs times a load from outside. */
  release(): void;
}

/** Where the packs lie beside the page: public/assets/ of the repo, assets/ of the built site (Vite's base is './'). */
export const ASSETS = './assets/';

/**
 * The packs that lie in public/assets/, as `npm run art` listed them (packs.json beside this file; the check
 * holds the list to the folder). The app's door asks for a pack of this list alone: a land with no pack costs
 * no request, and no page logs a file that is not there.
 */
export const PACKS: readonly string[] = packsJson.packs;

/** True where a page can load pictures: a document and a fetch. False under Node (tests, bots). */
export function canLoad(): boolean {
  return typeof document !== 'undefined' && typeof fetch === 'function';
}

/** The device's largest picture, once asked: a number, null where it could not be asked, undefined before the asking. */
let side: number | null | undefined;

/**
 * The largest side of a picture this device draws, in pixels: WebGL's MAX_TEXTURE_SIZE, asked once, of a
 * WebGL 2 context of its own on a canvas that is never shown, and that context is let go at once. The plan
 * cuts a sheet to 4096 px a side at most (game-plan/STORES.md l.175) and names WebGL 2 as the base (l.174);
 * WebGL 2 itself promises 2048 and no more, so the device is asked and not trusted. Null where the page gives
 * no such context (and under Node): then no pack is refused here, and the game's own stage says what is wrong.
 */
export function deviceSide(): number | null {
  if (side !== undefined) return side;
  side = null;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return side;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      const most: unknown = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (typeof most === 'number' && most > 0) side = most;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    side = null;
  }
  return side;
}

/**
 * A test's and a dev page's: hold the device to a largest side (the proof that a pack over it is refused on a
 * machine that draws more). `null`: the device is asked again at the next load. No part of the game calls it.
 */
export function holdSide(px: number | null): void {
  side = px === null ? undefined : px;
}

/**
 * What PixiJS is told of a sheet's edges by the word `repeat` of pack.json: `true` repeats along both axes
 * (a tile that joins itself), `'x'` or `'y'` along that one and holds the other at its edge (a run that
 * repeats along its length and is held at its long sides). No word, `false`, or a word this loader does not
 * know: nothing is said, and the sheet is loaded as before.
 */
export function addressOf(repeat: unknown): { addressMode: 'repeat' } | { addressModeU: 'repeat' | 'clamp-to-edge'; addressModeV: 'repeat' | 'clamp-to-edge' } | Record<string, never> {
  if (repeat === true) return { addressMode: 'repeat' };
  if (repeat === 'x') return { addressModeU: 'repeat', addressModeV: 'clamp-to-edge' };
  if (repeat === 'y') return { addressModeU: 'clamp-to-edge', addressModeV: 'repeat' };
  return {};
}

/**
 * Load `<base><pack>/pack.json` and its sheets. A sheet is one texture source, filtered linear,
 * with no mipmaps (PACK.md, The texture: the pack is cut for the sharpest window and the camera never shows a
 * frame under about two thirds of its pixels). A frame is a sub-rect of its sheet with the pack's anchor as
 * its `defaultAnchor`; no trim and no turn is set (the frame as packed is "the whole frame" of the seam).
 * `mipmaps` is for the measure of PACK.md (mipmaps on against off); the game loads without.
 * A sheet that pack.json names `repeat` (one tile that joins itself, PACK.md, A part's folder) is given the
 * address mode `repeat`, so that a drawer may lay it as one repeating picture; a sheet named `repeat` "x" or
 * "y" repeats along that axis alone (addressOf); every other sheet is loaded as before.
 * A pack with a sheet over the device's largest picture (deviceSide) is refused by name before a sheet is
 * asked for: a texture over that side is not drawn, or is drawn black, and says nothing; the door keeps the
 * fault and the scene its stand-ins.
 * THE GROUPS (PACK.md, The groups). `pick` is asked with the pack's JSON for the groups to load beside the
 * base (the sheets that name no group); with no `pick`, or where it answers null, every sheet is loaded, as
 * before the groups. A sheet of the base that does not load fails the pack; a group whose sheet does not load
 * is left out and named in `failed`, and the pack stands without it.
 * `tally` (the door's `coming`): pack.json is one file asked, and each sheet one as it is asked for; a sheet
 * has come when it answered, loaded or not. pack.json is counted as come in the same step its sheets are
 * asked for (or where the pack fails before any is), so that no reader sees a load whole that has yet to ask
 * for its sheets.
 * THE KEPT GROUPS (the lead's ruling of Dec 7, 2026, 9:35 PM MT, (b); LoadedPack.keep). `keep` is asked with
 * the pack's JSON for the groups whose files the loader holds packed: each is fetched with the load, counted
 * in `tally`, and decoded from its bytes where `pick` names it too; one that `pick` does not name is held and
 * NOT decoded, until `add`. A kept group whose file does not come is named in `failed`. With no `keep`, or
 * where it answers null, nothing is kept and every sheet is loaded by the engine's loader, as before.
 */
export function loadPack(pack: string, base: string = ASSETS, mipmaps = false, pick: ((json: PackJson) => readonly string[] | null) | null = null, tally: Tally | null = null, keep: ((json: PackJson) => readonly string[] | null) | null = null, manifest?: Promise<PackJson | null>, starter = false, signal?: AbortSignal): Promise<LoadedPack> {
  if (!canLoad()) return Promise.reject(new Error('loadPack needs a page: under Node no picture is loaded.'));
  if (tally) { tally.asked += 1; if (tally.bytes) tally.bytes.blind += 1; }
  let said = false;
  const listed = (): void => { if (tally && !said) { said = true; tally.come += 1; if (tally.bytes) tally.bytes.blind -= 1; } };
  return bringPack(pack, base, mipmaps, pick, tally, listed, keep, manifest, starter, signal).finally(listed);
}

export const EARNED_MOUNTS = 'ride-mounts';
export const KEEP_RUNS = 'keep-courtyard-runs';
export const FIELD_ANIMATIONS: readonly string[] = ['field-phases', 'field-strides', 'field-strikes', 'field-boss-open'];

// Only split complete animation sheets. The field part itself (including
// its portraits and look bindings) stays resident even while a cut loads.
function fieldAnimations(source: PackJson): PackJson {
  if (!/^la[2-8]$/.test(source.pack)) return source;
  const field = 'field-' + source.pack;
  const grouped = new Set(Object.values(source.groups ?? {}).flatMap(g => g.sheets));
  const groups = { ...source.groups };
  const frames = Object.entries(source.frames);
  const sheets = source.sheets.map((sheet, slot) => {
    if (sheet.group !== undefined || grouped.has(slot)) return sheet;
    const group = FIELD_ANIMATIONS.find(name => sheet.file === field + name.slice('field'.length) + '.webp');
    if (!group || groups[group]) return sheet;
    let found = false;
    for (const [key, frame] of frames) {
      if (frame.sheet !== slot) continue;
      // Both crops live on the tell they were cut from.
      if (key === 'field-la3/queen_peat' || key === 'field-la7/lob-cap') continue;
      if (!key.startsWith(field + '/enemy_' + source.pack + '_') ||
          !/_(phase[23]|tell|stride|fall|strike|open)$/.test(key)) return sheet;
      found = true;
    }
    if (!found) return sheet;
    groups[group] = { parts: [], sheets: [slot], memoryBytes: sheet.width * sheet.height * 4 };
    return { ...sheet, group };
  });
  return { ...source, groups, sheets };
}

// Perimeter art is independent of the fresh Keep enemy staging.
const perimeterStrip = /^run_(?:top|low|left|right)(?:_foot)?$/;
const openFields = [
  { level: 'LA1.1', pack: 'la1', freshOnly: false, run: /^run_(?:top|low|left|right)_[0-3](?:_foot)?$/ },
  { level: 'LA2.1', pack: 'la2', freshOnly: false, run: perimeterStrip },
  { level: 'LA4.1', pack: 'la4', freshOnly: false, run: perimeterStrip },
  { level: 'LA5.1', pack: 'la5', freshOnly: false, run: perimeterStrip },
  { level: 'LA6.1', pack: 'la6', freshOnly: false, run: perimeterStrip },
  { level: 'LA7.1', pack: 'la7', freshOnly: false, run: perimeterStrip },
  { level: 'LA8.1', pack: 'la8', freshOnly: false, run: perimeterStrip },
  { level: 'LA3.1', pack: 'la3', freshOnly: false, run: perimeterStrip, bridgeDeck: 'floor-la3/deck' },
];
export function omitWallRuns(level: string | null, fresh = true): boolean {
  return openFields.some(field => field.level === level && (fresh || !field.freshOnly));
}

// A run can be a standalone repeating strip or share an atlas. Keep every
// mixed sheet in base, including anything that also carries a gate or rim.
export function openingKeep(source: PackJson): PackJson {
  const field = openFields.find(entry => entry.pack === source.pack);
  if (!field || !source.groups || source.groups[KEEP_RUNS]) return source;
  const prefix = 'walls-' + field.pack + '/';
  const candidates = new Set<number>();
  const required = new Set<number>();
  for (const [name, frame] of Object.entries(source.frames)) {
    const run = name.startsWith(prefix) && field.run.test(name.slice(prefix.length));
    (run || name === field.bridgeDeck ? candidates : required).add(frame.sheet);
  }
  for (const group of Object.values(source.groups)) for (const i of group.sheets) required.add(i);
  const indices = new Set<number>();
  let memoryBytes = 0;
  for (const i of candidates) {
    const sheet = source.sheets[i];
    if (!sheet || sheet.group !== undefined || required.has(i)) continue;
    indices.add(i);
    memoryBytes += sheet.width * sheet.height * 4;
  }
  if (!indices.size) return source;
  return { ...source, sheets: source.sheets.map((s, i) => indices.has(i) ? { ...s, group: KEEP_RUNS } : s),
    groups: { ...source.groups, [KEEP_RUNS]: { parts: [], sheets: [...indices], memoryBytes } } };
}

// A standalone file in the shipped pack. Fail closed if a future pack
// shares this sheet with any starter art or splits a part across sheets.
function starterPack(source: PackJson): PackJson {
  const index = source.sheets.findIndex(s => s.file === 'ride-mounts.webp');
  const sheet = source.sheets[index];
  if (!sheet || sheet.group || source.groups?.[EARNED_MOUNTS]) return source;
  const parts = new Set<string>();
  for (const [key, frame] of Object.entries(source.frames)) {
    if (key.startsWith('ride-mount_') !== (frame.sheet === index)) return source;
    if (frame.sheet === index) parts.add(key.split('/')[0]!);
  }
  if (!parts.size) return source;
  return { ...source, sheets: source.sheets.map((s, i) => i === index ? { ...s, group: EARNED_MOUNTS } : s),
    groups: { ...source.groups, [EARNED_MOUNTS]: { parts: [...parts], sheets: [index], memoryBytes: sheet.width * sheet.height * 4 } } };
}

function fieldView(source: PackJson): PackJson {
  // The Courtier's open arch uses the flowering braid between the two
  // gateposts, never the closed gate. Share its sheet and release cycle.
  const gate = source.frames['walls-la7/gate'];
  const glove = source.frames['field-la7/enemy_la7_spore_duchess_tell'];
  const withCuts: PackJson = source.pack === 'la7' ? { ...source, frames: {
    ...source.frames,
    ...(gate?.w === 384 && gate.h === 138 ? {
      'walls-la7/braid': { ...gate, x: gate.x + 104, y: gate.y + 21, w: 179, h: 34,
        wL: gate.wL * 179 / gate.w, hL: gate.hL * 34 / gate.h },
    } : {}),
    // Only the bonnet above the Duchess's fingers, not the glove below it.
    ...(glove?.w === 265 && glove.h === 320 ? {
      'field-la7/lob-cap': { ...glove, x: glove.x + 223, w: 28, h: 18, ax: .5, ay: .56,
        wL: glove.wL * 28 / glove.w, hL: glove.hL * 18 / glove.h },
    } : {}),
  } } : source;
  return fieldAnimations(withCuts);
}

/** The load itself (loadPack's words). `listed` is called in the step the pack's first sheets are asked for. */
async function bringPack(pack: string, base: string, mipmaps: boolean, pick: ((json: PackJson) => readonly string[] | null) | null, tally: Tally | null, listed: () => void, keep: ((json: PackJson) => readonly string[] | null) | null, manifest?: Promise<PackJson | null>, starter = false, signal?: AbortSignal): Promise<LoadedPack> {
  const dir = `${base}${pack}/`;
  signal?.throwIfAborted();
  const warmList = manifest && await (signal ? bounded(manifest, sheetAttempt(dir + 'pack.json').retry, undefined, signal) : manifest);
  signal?.throwIfAborted();
  const source = warmList ?? await landList(`${dir}pack.json`, (answer): Promise<PackJson> => {
    if (!answer.ok) throw new Error(`The pack ${dir}pack.json did not load (${answer.status}). Run: npm run art`);
    return answer.json().then(expandFrames).catch(() => { throw new Error(`The pack ${dir}pack.json did not load (no pack lies there). Run: npm run art`); });
  }, signal);
  signal?.throwIfAborted();
  const field = fieldView(source);
  const json = !starter ? field : source.pack === 'common' ? starterPack(source) : openingKeep(field);
  const most = deviceSide();
  const over = most === null ? null : overSide(json, most);
  if (over) throw new Error(`The pack ${pack} was not loaded: its sheet ${over.file} is ${over.width} by ${over.height} px, and this device draws no picture over ${most} px a side (WebGL MAX_TEXTURE_SIZE).`);
  const { Assets, Rectangle, Texture: Tex } = await import('pixi.js');
  signal?.throwIfAborted();
  const urls = json.sheets.map((s) => `${dir}${s.file}`);
  // PixiJS keeps the first `data` it was given for a name: the measure's load with mipmaps goes under a name of its own.
  // A dropped flight may return after the same slot has retried at a
  // different URL. Release the Pixi entry that supplied this texture.
  const sources = new WeakMap<Texture, string>();
  const alias = (src: string): string => mipmaps ? `${src}#mipmaps` : src;
  /** The sheets by their place in the pack; null where a sheet does not stand. */
  const slots: (Texture | null)[] = json.sheets.map(() => null);
  const textures = new Map<string, Texture>();
  const whole: Texture[] = [];
  /** The places whose unpacked picture was let go (`carded`): the card holds the sheet, the source the blank. */
  const closed = new Set<number>();
  // A successful upload also leaves a closed slot. Reconnecting must not
  // download those healthy sheets or replace their GPU copies with blanks.
  const failedRestore = new Set<number>();
  /** The sheets loading again after a lost card (`again`), by place: asked twice is one load. */
  const returning = new Map<number, Promise<void>>();
  askBlank();
  /** A sheet is let go by the engine's loader, and its bitmap closed after it (the loader closes none). */
  const unload = (i: number, sheet: Texture | null): void => {
    // A cancelled add never owned the slot. Even the same Pixi texture
    // can be shared with a newer add, so only part() clears its return.
    const picture: unknown = sheet === null || (slots[i] === sheet && closed.has(i)) ? null : sheet.source.resource;
    // a sheet decoded from kept bytes is no one's but this loader's: it is destroyed with its source, and its bitmap closed
    if (sheet !== null && own.has(sheet)) { own.delete(sheet); sheet.destroy(true); shut(picture); return; }
    // another load holds the same sheet of the engine's loader (`holders`): it stays, picture and all
    const src = sheet && sources.get(sheet);
    if (!src || !letSheet(src)) return;
    const over = (): void => shut(picture);
    void Promise.resolve(Assets.unload(alias(src))).then(over, over);
  };
  let released = false;
  /** The groups whose files are kept packed (`keep`), the bytes held by the sheet's place, and the keepings on their way. */
  const keepers = new Set<string>();
  // Keep the retry tied to the URL that supplied these bytes, even if a
  // different load has already repaired the same file since then.
  type KeptFile = { bytes: Blob; retry?: () => void };
  const packed = new Map<number, KeptFile>();
  // A first-hand projectile can fire before its deferred sheet arrives.
  // Carry the tiny approved cuts with the loader; decode only when asked.
  // A repacked sheet must use its own file, never these old coordinates.
  if (starter && pack === 'common' && typeof createImageBitmap === 'function' &&
      typeof __OPENING_SHOTS__ !== 'undefined') {
    for (const shot of __OPENING_SHOTS__) {
      const i = json.frames[shot.frame]?.sheet;
      if (i === undefined || json.sheets[i]?.sha256 !== shot.sha256) continue;
      const bytes = Uint8Array.from(atob(shot.data), c => c.charCodeAt(0));
      packed.set(i, { bytes: new Blob([bytes], { type: 'image/webp' }) });
    }
  }
  // Keep the opening rider and first regular foe's existing downloads
  // for offline restoration only when their textures are adopted.
  const openingBytes = new WeakMap<Texture, Blob>();
  const keeping = new Map<string, Promise<boolean>>();
  let cancelMountKeep: (() => void) | undefined;
  /** The sheets this loader decoded from kept bytes: not the engine's loader's to let go. */
  const own = new Set<Texture>();
  /**
   * A sheet from its kept bytes, as the engine's loader makes one of a file (READ in pixi.js 8.23.0,
   * loadTextures: a bitmap of the file's Blob, an ImageSource of it with `premultiply-alpha-on-upload`, a
   * Texture of that source), with this pack's own words (linear, the mipmaps asked for, the sheet's `repeat`).
   */
  const decode = async (i: number, bytes: Blob, unreadable?: () => void): Promise<Texture> => {
    const { ImageSource } = await import('pixi.js');
    const pending = createImageBitmap(bytes);
    // Download time does not count against decoding. A late bitmap belongs
    // to this attempt alone, not the retry now occupying the same slot.
    const until = performance.now() + QUIET_MS;
    const picture = await bounded(pending, () => {
      void pending.then(shut, () => {});
    }, () => until, signal).catch((error: unknown) => {
      // A timeout, offline event or temporary allocation failure is not
      // evidence of bad bytes. Let the next attempt reuse those offline.
      if (error instanceof DOMException && (error.name === 'InvalidStateError' || error.name === 'EncodingError'))
        unreadable?.();
      throw error;
    });
    const source = new ImageSource({ resource: picture, alphaMode: 'premultiply-alpha-on-upload', scaleMode: 'linear', autoGenerateMipmaps: mipmaps, ...addressOf(json.sheets[i]!.repeat) });
    source.label = urls[i]!;
    const sheet = new Tex({ source, label: urls[i]! });
    const rider = pack === 'common' && json.sheets[i]!.group === undefined &&
      (i === json.frames['rider/knight']?.sheet || i === json.frames['rider/knight-greatsword']?.sheet);
    const raider = starter && pack === 'la1' && json.sheets[i]!.group === 'body-la1-boar-raider';
    if (rider || raider) openingBytes.set(sheet, bytes);
    own.add(sheet);
    return sheet;
  };
  /** The counts that wait for a sheet on its way, by the sheet's place, each with the bytes of the sheet it has been told of: each is told once that the sheet has answered. */
  const flight = new Map<number, Map<Tally, number>>();
  /** The bytes the list names of a sheet; null where it names none (a list made by another hand). */
  const sizeOf = (i: number): number | null => { const b: unknown = json.sheets[i]!.bytes; return typeof b === 'number' && Number.isInteger(b) && b > 0 ? b : null; };
  /** The counts that wait for a sheet are told what has come of it ahead of its load: never over the list's bytes, never less than they were told. */
  const told = (i: number): void => {
    const waits = flight.get(i);
    const size = sizeOf(i);
    if (!waits || size === null) return;
    const now = Math.min(cameAhead(urls[i]!), size);
    for (const [count, given] of waits) if (count.bytes && now > given) { count.bytes.come += now - given; waits.set(count, now); }
  };
  /** A count joins a sheet that is on its way: one file more asked, and its bytes. Nothing where the sheet is not on its way, or the count waits for it already. */
  const join = (i: number, count: Tally | null): void => {
    const waits = flight.get(i);
    if (!count || !waits || waits.has(count)) return;
    waits.set(count, 0);
    count.asked += 1;
    if (!count.bytes) return;
    const size = sizeOf(i);
    if (size === null) { count.bytes.blind += 1; return; }
    count.bytes.asked += size;
    told(i);
  };
  const answered = (i: number): void => {
    const waits = flight.get(i);
    if (!waits) return;
    flight.delete(i);
    const size = sizeOf(i);
    for (const [count, given] of waits) {
      count.come += 1;
      // the sheet has answered: what of its bytes the count was not yet told of has come
      if (count.bytes && size !== null) count.bytes.come += size - given;
    }
  };
  const handoff = handoffs.get(source);
  handoffs.delete(source);
  // Watch silence, not elapsed time, including the required knight sheets
  // on both the initial load and the automatic retry. Optional effects
  // still retry through the normal loader on the first live step.
  const watchStarter = starter && import.meta.env?.LOCAL_PLAY &&
    !onLoopback() && typeof createImageBitmap === 'function';
  const openingLand = watchStarter && openFields.some(field => field.pack === pack);
  // The opening land already stands when a later courtyard first needs
  // its perimeter. Back must retire that add, not the entire land.
  let walls: AbortController | undefined;
  const sheetOf = (i: number): Promise<Texture> => {
    const url = urls[i]!;
    const { attempt, src, retry } = sheetAttempt(url);
    const group = json.sheets[i]!.group;
    const common = watchStarter && pack === 'common' &&
      (group === undefined || (!attempt && group.startsWith('fx-') && first.includes(group)));
    // Ride can overtake the title warm. Join it before starting a cold
    // request, but never reuse an interrupted or truncated response.
    const warm = !attempt && handoff?.get(url);
    if (warm) {
      handoff?.delete(url);
      return (signal ? bounded(warm, retry, undefined, signal) : warm).then(bytes => {
        signal?.throwIfAborted();
        if (!bytes || bytes.size !== sizeOf(i)) {
          retry();
          return sheetOf(i);
        }
        return decode(i, bytes).catch(error => { retry(); throw error; });
      });
    }
    if (common || (openingLand && (group === undefined || first.includes(group)))) {
      return download(src, answer => {
        if (!answer.ok) throw new Error(`The sheet ${url} did not load (${answer.status}).`);
        return answer.blob();
      }, undefined, undefined, signal).then(bytes => decode(i, bytes)).catch(error => { retry(); throw error; });
    }
    const pending = Assets.load<Texture>({ alias: alias(src), src, data: { scaleMode: 'linear', autoGenerateMipmaps: mipmaps, ...addressOf(json.sheets[i]!.repeat) } });
    let interrupted = false;
    const run = bounded(pending, () => {
      interrupted = true;
      retry();
    }, undefined, group === KEEP_RUNS && walls ? walls.signal : signal);
    // held from the asking; a sheet that does not come is held by this load no more (`holders`)
    holdSheet(src);
    void run.then(sheet => { sources.set(sheet, src); }, () => {
      // A same-size local repair within one second can retain the bad
      // sheet's validator. Retry a failed decode at a fresh URL too.
      if (interrupted || import.meta.env?.LOCAL_PLAY) retry();
      if (!letSheet(src) || !interrupted) return;
      void pending.then((sheet) => {
        const picture = sheet.source.resource;
        const close = (): void => shut(picture);
        void Assets.unload(alias(src)).then(close, close);
      }, () => {});
    });
    return run;
  };
  /** Load the sheets at these places and make the textures of their frames; rejects, with nothing kept, where one does not load. */
  const bring = async (at: readonly number[], kept: () => boolean, count: Tally | null = null): Promise<boolean> => {
    const got = await Promise.allSettled(at.map((i) => {
      // kept bytes: no file is asked of the net and none is counted (its fetch was, at `keep`)
      const file = packed.get(i);
      if (file && typeof createImageBitmap === 'function') return decode(i, file.bytes, () => {
        if (!kept() || packed.get(i) !== file) return;
        packed.delete(i);
        file.retry?.();
      });
      const run = sheetOf(i);
      // the same sheet on its way for an asking of before is one file: its counts wait together
      if (!flight.has(i)) flight.set(i, new Map());
      const waits = flight.get(i);
      join(i, count);
      // a file asked for ahead of this load that is still coming tells the counts as its bytes come
      const ahead = flows.get(urls[i]!);
      const tell = (): void => told(i);
      ahead?.tell.add(tell);
      const over = (): void => {
        ahead?.tell.delete(tell);
        if (flight.get(i) === waits) answered(i);
      };
      void run.then(over, over);
      return run;
    }));
    const bad = got.find((g) => g.status === 'rejected');
    if (bad || !kept()) {
      got.forEach((g, k) => { if (g.status === 'fulfilled') unload(at[k]!, g.value); });
      if (bad) throw (bad as PromiseRejectedResult).reason instanceof Error ? (bad as PromiseRejectedResult).reason : new Error(String((bad as PromiseRejectedResult).reason));
      return false;
    }
    at.forEach((i, k) => {
      const sheet = (got[k] as PromiseFulfilledResult<Texture>).value;
      // A sheet is never let go while it stands: the engine lets the card's copy of a picture go when nothing
      // drew it for a minute of the machine's clock and sends it anew at its next use, a picture seconds long in
      // mid play (PACK.md, The lay). A picture of an image answers true whatever `data` asks, so the word is set here,
      // on the source itself; `drop` and `release` below let the sheet go.
      sheet.source.autoGarbageCollect = false;
      slots[i] = sheet;
      const bytes = openingBytes.get(sheet);
      if (bytes) {
        packed.set(i, { bytes });
        openingBytes.delete(sheet);
      }
    });
    const mine = new Set(at);
    for (const [name, f] of Object.entries(json.frames)) {
      if (!mine.has(f.sheet)) continue;
      const frame = new Tex({ source: slots[f.sheet]!.source, frame: new Rectangle(f.x, f.y, f.w, f.h), defaultAnchor: { x: f.ax, y: f.ay }, label: name });
      keepOutfitSource(name, frame, f);
      textures.set(name, frame);
    }
    whole.length = 0;
    for (const s of slots) if (s) whole.push(s);
    return true;
  };
  /** Let the sheets at these places go, with the textures of their frames. */
  const part = (at: readonly number[]): void => {
    const mine = new Set(at.filter((i) => slots[i] !== null));
    for (const [name, f] of Object.entries(json.frames)) {
      if (!mine.has(f.sheet)) continue;
      textures.get(name)?.destroy(false);
      textures.delete(name);
    }
    for (const i of mine) {
      const sheet = slots[i]!;
      unload(i, sheet);
      slots[i] = null;
      closed.delete(i);
      failedRestore.delete(i);
      returning.delete(i);
    }
    whole.length = 0;
    for (const s of slots) if (s) whole.push(s);
  };
  for (const [name, f] of Object.entries(json.frames)) {
    if (!json.sheets[f.sheet]) throw new Error(`The pack ${pack} names sheet ${f.sheet} for the frame ${name} and holds ${json.sheets.length}.`);
  }
  const placesOf = (group: string | undefined): number[] => json.sheets.flatMap((s, i) => (s.group === group ? [i] : []));
  const groups = [...new Set(json.sheets.flatMap((s) => (s.group === undefined ? [] : [s.group])))];
  const asked = pick?.(json) ?? null;
  const wanted = new Set<string>(asked === null ? groups : asked.filter((g) => groups.includes(g)));
  if (starter && json !== source && source.pack === 'common') wanted.delete(EARNED_MOUNTS);
  /** The groups that stand, and the ones on their way: `add` twice is one load. */
  const here = new Set<string>();
  const coming = new Map<string, Promise<boolean>>();
  const failed: string[] = [];
  /** One sheet's file as its bytes, counted as one file asked and come, its bytes whole at the answer (a file that failed has answered). */
  const bytesOf = (i: number, count: Tally | null): Promise<KeptFile> => {
    const size = sizeOf(i);
    if (count) { count.asked += 1; if (count.bytes) { if (size === null) count.bytes.blind += 1; else count.bytes.asked += size; } }
    const over = (): void => { if (count) { count.come += 1; if (count.bytes && size !== null) count.bytes.come += size; } };
    const { src, retry } = sheetAttempt(urls[i]!);
    const mount = pack === 'common' && json.sheets[i]!.group === EARNED_MOUNTS && !here.has(EARNED_MOUNTS);
    const controller = mount ? new AbortController() : undefined;
    if (controller) cancelMountKeep = () => { retry(); controller.abort(); };
    const run = download(src, async (answer) => {
      if (!answer.ok) throw new Error(`The sheet ${urls[i]!} did not come to be kept (${answer.status}).`);
      return { bytes: await answer.blob(), retry };
    }, undefined, controller, signal);
    // A cached error response can outlive the repair. Change only the
    // failed file's key, just as for unreadable bytes at decode time.
    void run.then(over, () => { retry(); over(); });
    return run;
  };
  const keepBytes = (group: string, count: Tally | null = null): Promise<boolean> => {
    if (released || !groups.includes(group)) return Promise.resolve(false);
    keepers.add(group);
    const at = placesOf(group);
    if (at.every((i) => packed.has(i))) return Promise.resolve(true);
    let run = keeping.get(group);
    if (!run) {
      const mine: Promise<boolean> = Promise.all(at.map((i) => (packed.has(i) ? Promise.resolve(packed.get(i)!) : bytesOf(i, count)))).then((got) => {
        // forgotten, or the pack released, while they came: these bytes are no one's
        if (keeping.get(group) !== mine) return false;
        keeping.delete(group);
        if (group === EARNED_MOUNTS) cancelMountKeep = undefined;
        at.forEach((i, k) => packed.set(i, got[k]!));
        return true;
      }, (e: unknown) => {
        // A retired press must not run common-entry failure cleanup on its successor.
        if (keeping.get(group) !== mine && group === EARNED_MOUNTS) return false;
        if (keeping.get(group) === mine) keeping.delete(group);
        if (group === EARNED_MOUNTS) cancelMountKeep = undefined;
        throw e;
      });
      keeping.set(group, run = mine);
    }
    return run;
  };
  const add = (group: string, count: Tally | null = null): Promise<boolean> => {
    if (released || !groups.includes(group)) return Promise.resolve(false);
    if (here.has(group)) return Promise.resolve(true);
    let run = coming.get(group);
    // on its way for another asking: its sheets that have not answered are this asking's too
    if (run) for (const i of placesOf(group)) join(i, count);
    if (!run) {
      wanted.add(group);
      const courtyard = group === KEEP_RUNS && !signal ? (walls = new AbortController()) : undefined;
      // a kept group waits for its bytes (held already: at once), and is decoded from them
      // (a group that is not kept is asked of the engine's loader in this very step, as before the keeping)
      const go = (): Promise<boolean> => bring(placesOf(group), () => !released && wanted.has(group) && coming.get(group) === mine, count);
      const mine: Promise<boolean> = (keepers.has(group) ? keepBytes(group, count).then(go) : go()).then((stood) => {
        if (courtyard?.signal.aborted) return false;
        if (courtyard) walls = undefined;
        if (coming.get(group) === mine) coming.delete(group);
        if (stood) here.add(group);
        return stood;
      }, (e: unknown) => {
        if (courtyard?.signal.aborted) return false;
        if (courtyard) walls = undefined;
        if (coming.get(group) === mine) coming.delete(group);
        throw e;
      });
      coming.set(group, run = mine);
    }
    return run;
  };
  // The base and the groups asked for go out together; the base's failing is the pack's.
  const first = [...wanted];
  // the kept groups are named before any is asked for: one that is loaded too is decoded from its bytes
  const kept = (keep?.(json) ?? []).filter((g) => groups.includes(g));
  for (const g of kept) keepers.add(g);
  const fails = (g: string) => (e: unknown): boolean => { failed.push(`${g}: ${e instanceof Error ? e.message : String(e)}`); return false; };
  const runs = [
    bring(placesOf(undefined), () => !released, tally),
    ...first.map((g) => add(g, tally).catch(fails(g))),
    // kept and not loaded: fetched with the load, held packed, decoded by no one until `add`
    ...kept.filter((g) => !wanted.has(g)).map((g) => keepBytes(g, tally).catch(fails(g))),
  ];
  // every sheet of this load is asked for: its list has come
  handoff?.clear();
  listed();
  try {
    await Promise.all(runs);
    signal?.throwIfAborted();
  } catch (e) {
    released = true;
    part(json.sheets.map((_, i) => i));
    throw e;
  }
  // Handed to the standing pack. Live groups now belong to its own lifecycle.
  signal = undefined;
  return {
    json,
    textures,
    sheets: whole,
    failed,
    has: (group) => here.has(group),
    add,
    drop(group) {
      wanted.delete(group);
      coming.delete(group);
      if (group === KEEP_RUNS && walls) {
        // Finish the old meter before a same-frame retry joins these slots.
        for (const i of placesOf(group)) answered(i);
        walls.abort();
        walls = undefined;
      }
      if (!here.delete(group)) return;
      part(placesOf(group));
    },
    keep: keepBytes,
    keeps: (group) => { const at = placesOf(group); return at.length > 0 && at.every((i) => packed.has(i)); },
    forget(group) {
      keepers.delete(group);
      keeping.delete(group);
      if (group === EARNED_MOUNTS && cancelMountKeep) {
        const cancel = cancelMountKeep;
        cancelMountKeep = undefined;
        cancel();
      }
      for (const i of placesOf(group)) packed.delete(i);
    },
    of: (group) => placesOf(group).flatMap((i) => (slots[i] ? [slots[i]] : [])),
    release() {
      if (released) return;
      released = true;
      walls?.abort();
      here.clear();
      coming.clear();
      keepers.clear();
      keeping.clear();
      packed.clear();
      part(json.sheets.map((_, i) => i));
    },
    carded(sheet) {
      const i = slots.indexOf(sheet);
      if (i < 0 || closed.has(i) || blank === null) return;
      const picture: unknown = sheet.source.resource;
      if (typeof (picture as Partial<Unpacked> | null)?.close !== 'function') return;
      sheet.source.resource = blank;
      closed.add(i);
      shut(picture);
    },
    again(retryMissing, visibility) {
      const due = retryMissing ? failedRestore : closed;
      return Promise.allSettled([...due].map((i) => {
        const on = returning.get(i);
        if (on) return on;
        const sheet = slots[i]!;
        // a sheet whose file is kept comes again from its bytes: the net is asked for nothing
        const kept = packed.get(i)?.bytes;
        const { src, retry } = sheetAttempt(urls[i]!);
        let downloaded = false;
        const file = kept ? Promise.resolve(kept) : download(src, (answer) => {
          if (!answer.ok) throw new Error(`The sheet ${src} did not load again (${answer.status}).`);
          return answer.blob();
        });
        const mine: Promise<void> = file.then(async (bytes) => {
          downloaded = !kept;
          // The download has finished, but a decoder interrupted by context
          // loss may never answer. Retry only that sheet from the same bytes.
          const pending = createImageBitmap(bytes);
          const until = performance.now() + QUIET_MS;
          try {
            return await bounded(pending, () => {
              void pending.then(shut, () => {});
            }, () => until);
          } catch (error) {
            if (returning.get(i) !== mine || slots[i] !== sheet) throw error;
            // Bypass a wedged bitmap decoder. Pixi also accepts an image
            // element; release it via the same carded/unload path.
            const image = new Image();
            const close = () => image.removeAttribute('src');
            const url = URL.createObjectURL(bytes);
            try {
              image.src = url;
              const deadline = performance.now() + QUIET_MS;
              await bounded(image.decode(), close, () => deadline);
              return Object.assign(image, { close });
            } finally { URL.revokeObjectURL(url); }
          }
        }).then((picture) => {
          // parted with, or asked anew, while it came: this picture is no one's
          if (returning.get(i) !== mine || slots[i] !== sheet) { shut(picture); return; }
          returning.delete(i);
          closed.delete(i);
          sheet.source.resource = picture;
          // the engine's own word for a picture changed by another hand: a card that holds the sheet takes it anew
          sheet.source.update();
          if (failedRestore.delete(i)) visibility?.(i, failedRestore);
          retryMissing?.(sheet);
        }, (e: unknown) => {
          if (returning.get(i) === mine) {
            returning.delete(i);
            // Unreadable 200 responses can stick in the browser cache.
            // Don't rotate on an offline request or a kept bitmap failure.
            if (downloaded) retry();
            if (!failedRestore.has(i)) {
              failedRestore.add(i);
              visibility?.(i, failedRestore);
            }
          }
          throw e;
        });
        returning.set(i, mine);
        return mine;
      })).then(results => {
        // A fast failure must not send the other sheets to the GPU before
        // their replacement bitmaps arrive.
        for (const result of results) if (result.status === 'rejected') throw result.reason;
      });
    },
  };
}

/**
 * Ask for a file without decoding. Only the opening player's handoff retains the compressed answer;
 * otherwise the browser's own store holds the bytes.
 * `once` is the asker's memory of the files asked for this way: a file in it is not asked for again; a file
 * that did not come leaves it, and may be asked for anew. Never throws.
 * The answer is read piece by piece: the bytes that have come are counted (cameAhead),
 * for the count of the load that follows (Bytes).
 */
function fetchOnce(url: string, once: Set<string> | null, handoff?: Handoff, signal?: AbortSignal): void {
  if (once?.has(url)) return;
  once?.add(url);
  const flow: Flow = { got: 0, tell: new Set() };
  flows.set(url, flow);
  const more = (n: number): void => { if (n > 0) { flow.got += n; for (const tell of [...flow.tell]) tell(); } };
  const lost = (): void => {
    if (flows.get(url) === flow) { once?.delete(url); flows.delete(url); }
    flow.tell.clear();
  };
  try {
    if (handoff) {
      handoff.set(url, download(url, answer => {
        if (!answer.ok) throw new Error(`${url} did not come (${answer.status})`);
        return answer.blob();
      }, more, undefined, signal).then(blob => {
        more(blob.size - flow.got);
        flow.tell.clear();
        return blob;
      }, () => { lost(); return null; }));
      return;
    }
    void download(url, async (answer) => {
      if (!answer.ok) throw new Error(`${url} did not come (${answer.status})`);
      // read as it comes and kept nowhere: the browser's own store holds the file, the door counts its bytes
      const reader = answer.body?.getReader();
      if (!reader) { more((await answer.arrayBuffer()).byteLength); return; }
      for (;;) {
        const piece = await reader.read();
        if (piece.done) return;
        more(piece.value.byteLength);
      }
    }, undefined, undefined, signal).then(() => { flow.tell.clear(); }, lost);
  } catch { lost(); }
}

/**
 * Ask the net for the sheet files of some groups of a pack and keep nothing: no picture is decoded and no
 * texture made, the browser's own store holds the bytes for the load that follows (the door's `ahead`).
 * Nothing is thrown and nothing is answered: a file that does not come is asked for again by that load.
 * `once`: the door's memory of the files asked for ahead of their load (fetchOnce); without it every call asks.
 */
export function fetchAhead(pack: string, json: PackJson, groups: readonly string[], base: string = ASSETS, once: Set<string> | null = null): void {
  if (!canLoad()) return;
  for (const s of json.sheets) {
    if (s.group === undefined || !groups.includes(s.group)) continue;
    fetchOnce(`${base}${pack}/${s.file}`, once);
  }
}

/**
 * THE WARMING (the lead's YES of Dec 5, 2026, 9:10 PM MT; the door's `warm`): ask the net for a pack's
 * pack.json and for the sheets a load with this `pick` would ask for (the base and the picked groups; every
 * sheet where `pick` answers null). No picture is decoded, no texture is made. With passBytes the load
 * takes compressed answers directly from this manifest; elsewhere it relies on the browser's store.
 * `lists` is the asker's memory of the packs' lists it asked for, by the pack's folder: a second warming of
 * the same pack (another level of the land) asks for no pack.json again; a list that did not come leaves it.
 * `once` as in fetchAhead. A pack this device would refuse (deviceSide) is not warmed. Nothing is thrown,
 * nothing is answered, no fault is written: what does not come is asked for by the load itself.
 */
export function warmPack(pack: string, pick: (json: PackJson) => readonly string[] | null, base: string, once: Set<string>, lists: Map<string, Promise<PackJson | null>>, passBytes = false, firstKeep = false, signal?: AbortSignal): void {
  if (!canLoad()) return;
  const dir = `${base}${pack}/`;
  let list = lists.get(dir);
  if (!list) {
    let asked: Promise<PackJson | null>;
    try {
      asked = landList(`${dir}pack.json`, async (answer) => (answer.ok ? expandFrames(await answer.json()) : null), signal)
        .then((json) => (json !== null && typeof json === 'object' && Array.isArray(json.sheets) ? json : null), () => null);
    } catch { return; }
    list = asked;
    lists.set(dir, asked);
    void asked.then((json) => { if (json === null && lists.get(dir) === asked) lists.delete(dir); });
  }
  void list.then((json) => {
    if (signal?.aborted || json === null || lists.get(dir) !== list) return;
    const most = deviceSide();
    if (most !== null && overSide(json, most)) return;
    // Keep the original manifest as the compressed-byte handoff key.
    const field = fieldView(json);
    const view = firstKeep ? openingKeep(field) : field;
    const groups = pick(view);
    const direct = passBytes && typeof createImageBitmap === 'function' && typeof TransformStream === 'function';
    const handoff: Handoff | undefined = direct ? handoffs.get(json) ?? new Map() : undefined;
    if (handoff) handoffs.set(json, handoff);
    for (const s of view.sheets) {
      if (s.group !== undefined && groups !== null && !groups.includes(s.group)) continue;
      fetchOnce(`${dir}${s.file}`, once, handoff, signal);
    }
  }).catch(() => undefined);
}
