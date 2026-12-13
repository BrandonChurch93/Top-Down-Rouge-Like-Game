// THE WON MOUNT ON THE STAGE OF MOUNT WON: A WORKING SHEET LAID BY A SCRIPT AND BY NO TAKE (the mapper's row O1727,
// "the won mount's stage"; the lead's naming knp6 of Dec 12, 2026, 6:45 PM MT: "where an approved Round picture
// holds the thing it is cut and laid and nothing is painted anew; else a WORKING picture ... on a sheet in the four
// windows, shown as not approved").
// WRITTEN RED FIRST: on the tree before the record every clause here fails, since neither the record nor the sheet
// stands. The script is `assets-src/rider/won-mount/stage.py`; its record `stage.json`; the sheet's words
// `stage-sheet.json`; the sheet lies in `assets-src/rider/proof/`.
// WHAT IS HELD: the record says what it is (a working sheet, not approved, no take, nothing bound, nothing laid in a
// pack); the mount it shows is the first a lord gives, by the data; its picture is the kit's own cut, byte for byte,
// and that cut comes from an approved Round picture; in each of the four windows the mount's room and the scene's
// room are the layout's boxes in the window's pixels, and the mount and the ground are laid by the game's own two
// rules (src/ui/art-fill.ts `wholeOf`, `fillOf`); every mount a lord gives is read the same way, and the ones whose
// cut comes from no approved picture, and the lands whose painting the menus' pack lacks, are named; the sheet is
// the file the record names, under the proofs' most bytes, and its words say it is not approved and what a fresh
// eye would fault.
// WHAT IS NOT HELD: that the game lays the mount at Mount won (the binder and the kit's register are not the
// painter's: the kit offers the body for the Stable alone); how it reads to an eye (the sheet's matter, and
// Brandon's). No number of the game is typed here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read
// from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/won-mount';
const LAYOUTS = 'src/ui/layouts/mount_won';
const KIT = 'public/assets/ui/kit';
const PACK = 'public/assets/pictures';
const has = (rel: string): boolean => existsSync(join(ROOT, rel));
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The mark of an approved Round picture's file (references/approved/, the names of its files). */
const APPROVED = 'Dusk Knight - Approved - ';
/** The heads of the two elements a layout of Mount won names (src/ui/binders/mount_won.ts `ART`; src/ui/menu-pictures.ts `WON_GROUND`). */
const ART = 'mount art ';
const SCENE = 'scene: land painting ';
/** The whole of a room: a unit, the share a picture laid whole takes of the room its layout keeps when it fills it. */
const WHOLE = 1;
/** How near two shares stand when they are one (a rounding's room, of the record's own digits). */
const DIGITS = 3;

type Box = [number, number, number, number];
interface Rect { x: number; y: number; width: number; height: number }
interface Fill { cut: Rect; drawn: Rect }
/** The game's two rules of a single picture in its box (src/ui/art-fill.ts), loaded once before the clauses. */
let rule: { fillOf: (box: Rect, file: { width: number; height: number }) => Fill; wholeOf: (box: Rect, file: { width: number; height: number }) => Fill };
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/menu-pictures-fill.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  rule = (await import('../../../src/ui/art-fill')) as unknown as typeof rule;
});
interface El { name: string; box?: Box; children?: El[] }
interface Layout { shape: string; elements: El[] }
interface Rules { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }
interface Part { file: string; size: [number, number]; status: string; from: string; hold?: string }
interface Register { parts: Record<string, Part> }
interface Sheet { name: string; file: string; width: number; height: number; sha256: string }
interface Tables { tables: { mounts: { order: string[]; rows: Record<string, { lands?: string[] }> } } }
interface Laid { layout: string; windowPx: [number, number]; pxPerPt: number; roomPx: Box; drawnPx: Box; shareOfRoom: number }
interface Window extends Laid { scenePx: Box; ground: { cutPx: Box; drawnPx: Box; scale: number } }
interface Record_ {
  row: string; status: string; takes: number; bound: string; pack: string;
  mount: { id: string; row: string; file: string; sha256: string; px: [number, number]; from: string; registerStatus: string };
  ground: { land: string; row: string; file: string; sha256: string; px: [number, number] };
  windows: Record<string, Window>;
  everyMount: Record<string, { land: string; row: string; px: [number, number]; from: string; windows: Record<string, Laid> }>;
  notFromAnApprovedPicture: string[];
  landsThePackLacks: string[];
  sheet: { file: string; bytes: number; sha256: string };
}
interface Words { title: string; file: string; says: string; faults: string }

const flat = (els: El[]): El[] => els.flatMap((el) => [el, ...flat(el.children ?? [])]);
const tables = json<Tables>('src/data/tables.json').tables.mounts;
/** The mounts a lord gives, in the Stable's order, each with its lord's land (the data's own rows). */
const WON = tables.order.filter((id) => (tables.rows[id]?.lands ?? []).length > 0);
const landOf = (id: string): string => (tables.rows[id]?.lands ?? [])[0] ?? '';
const rules = json<Rules>('src/data/ui/rules.json').shapes;
const FAMILIES = Object.keys(rules).sort();
const register = json<Register>(`${KIT}/register.json`).parts;
const pack = json<{ sheets: Sheet[] }>(`${PACK}/pack.json`).sheets;
/** The layouts of Mount won at the plain text size that are composed for a mount, by the mount and the window. */
const files = readdirSync(join(ROOT, LAYOUTS)).filter((f) => f.endsWith('.json')).sort();
function layoutOf(mount: string, family: string): { rel: string; art: El; scene: El } {
  for (const f of files) {
    if (!f.endsWith(`_${family}.json`)) continue;
    const els = flat(json<Layout>(`${LAYOUTS}/${f}`).elements);
    const art = els.find((el) => el.name === ART + mount);
    const scene = els.find((el) => el.name.startsWith(SCENE));
    if (art !== undefined && scene !== undefined) return { rel: `${LAYOUTS}/${f}`, art, scene };
  }
  throw new Error(`no layout of Mount won holds ${mount} for ${family}`);
}
const px = (box: Box, by: number): Box => [box[0] * by, box[1] * by, box[2] * by, box[3] * by];
const rect = (b: Box): Rect => ({ x: b[0], y: b[1], width: b[2], height: b[3] });
const boxOf = (r: Rect): Box => [r.x, r.y, r.width, r.height];
const near = (a: Box, b: Box): void => a.forEach((v, i) => expect(v).toBeCloseTo(b[i] ?? NaN, DIGITS));
/** The share of its room a picture laid whole takes: its drawn width over the width it would have if it filled the room with its shape kept. */
function share(room: Box, file: [number, number], drawn: Box): number {
  const fit = Math.min(room[2] / file[0], room[3] / file[1]);
  return drawn[2] / (file[0] * fit);
}
/** A mount laid in a window's room by the game's own rule, checked against what the record holds. */
function holds(laid: Laid, mount: string, family: string, file: [number, number]): void {
  const { rel, art } = layoutOf(mount, family);
  const shape = rules[family];
  expect(laid.layout).toBe(rel);
  expect(laid.pxPerPt).toBe(shape?.px_per_pt);
  expect(laid.windowPx).toEqual((shape?.pt ?? []).map((v) => v * (shape?.px_per_pt ?? NaN)));
  const room = px(art.box as Box, laid.pxPerPt);
  near(laid.roomPx, room);
  const drawn = boxOf(rule.wholeOf(rect(room), { width: file[0], height: file[1] }).drawn);
  near(laid.drawnPx, drawn);
  expect(laid.shareOfRoom).toBeCloseTo(share(room, file, drawn), DIGITS);
}

const record = (): Record_ => json<Record_>(`${AT}/stage.json`);

describe('the won mount on the stage of Mount won, a working sheet by a script (row O1727)', () => {
  it('the record says what it is: a working sheet, not approved, by no take, bound nowhere and laid in no pack', () => {
    expect(has(`${AT}/stage.json`)).toBe(true);
    const r = record();
    expect(r.row).toBe('O1727');
    expect(r.status).toMatch(/working/i);
    expect(r.status).toMatch(/not approved/i);
    expect(r.takes).toBe(0);
    expect(r.bound).toMatch(/nowhere/i);
    expect(r.pack).toMatch(/none/i);
  });

  it('the mount it shows is the first a lord gives, by the data, and its picture is the kit\'s own cut byte for byte', () => {
    const r = record();
    expect(r.mount.id).toBe(WON[0]);
    const part = register[r.mount.row];
    expect(r.mount.row).toBe(`picture.${r.mount.id}`);
    expect(part).toBeDefined();
    expect(r.mount.file).toBe(`public/assets/ui/${part?.file}`);
    expect(r.mount.sha256).toBe(sha(r.mount.file));
    expect(r.mount.px).toEqual(part?.size);
    expect(r.mount.registerStatus).toBe(part?.status);
  });

  it('that cut comes from an approved Round picture, by the kit\'s own word of where it is from', () => {
    const r = record();
    expect(r.mount.from).toBe(register[r.mount.row]?.from);
    expect(r.mount.from.split('/').pop()?.startsWith(APPROVED)).toBe(true);
  });

  it('in each of the four windows the mount stands in the layout\'s room, laid whole by the game\'s own rule', () => {
    const r = record();
    expect(Object.keys(r.windows).sort()).toEqual(FAMILIES);
    for (const family of FAMILIES) holds(r.windows[family] as Window, r.mount.id, family, r.mount.px);
  });

  it('the ground under it is the painting of its lord\'s land from the menus\' pack, filling the layout\'s scene by the game\'s own rule', () => {
    const r = record();
    expect(r.ground.land).toBe(landOf(r.mount.id));
    const row = pack.find((s) => s.name === r.ground.row);
    expect(r.ground.row).toBe(`picture.${r.ground.land}`);
    expect(row).toBeDefined();
    expect(r.ground.file).toBe(`${PACK}/${row?.file}`);
    expect(r.ground.sha256).toBe(sha(r.ground.file));
    expect(r.ground.sha256).toBe(row?.sha256);
    expect(r.ground.px).toEqual([row?.width, row?.height]);
    for (const family of FAMILIES) {
      const w = r.windows[family] as Window;
      const { scene } = layoutOf(r.mount.id, family);
      expect(scene.name).toBe(SCENE + r.ground.land);
      const room = px(scene.box as Box, w.pxPerPt);
      near(w.scenePx, room);
      const fill = rule.fillOf(rect(room), { width: r.ground.px[0], height: r.ground.px[1] });
      near(w.ground.cutPx, boxOf(fill.cut));
      near(w.ground.drawnPx, boxOf(fill.drawn));
      expect(w.ground.scale).toBeCloseTo(fill.drawn.width / fill.cut.width, DIGITS);
    }
  });

  it('every mount a lord gives is read the same way, each by the kit\'s cut and its own layouts', () => {
    const r = record();
    expect(Object.keys(r.everyMount)).toEqual(WON);
    for (const id of WON) {
      const m = r.everyMount[id];
      const part = register[`picture.${id}`];
      expect(m?.row).toBe(`picture.${id}`);
      expect(m?.px).toEqual(part?.size);
      expect(m?.from).toBe(part?.from);
      expect(m?.land).toBe(landOf(id));
      expect(Object.keys(m?.windows ?? {}).sort()).toEqual(FAMILIES);
      for (const family of FAMILIES) holds(m?.windows[family] as Laid, id, family, m?.px as [number, number]);
    }
  });

  it('the mounts whose cut comes from no approved picture, and the lands whose painting the pack lacks, are named', () => {
    const r = record();
    const notApproved = WON.filter((id) => !(register[`picture.${id}`]?.from ?? '').split('/').pop()?.startsWith(APPROVED));
    expect(r.notFromAnApprovedPicture).toEqual(notApproved);
    const held = new Set(pack.map((s) => s.name));
    const lacks = [...new Set(WON.map(landOf))].filter((land) => !held.has(`picture.${land}`)).sort();
    expect(r.landsThePackLacks).toEqual(lacks);
  });

  it('the sheet is the file the record names, under the proofs\' most bytes, and its words say it is not approved and what a fresh eye would fault', () => {
    const r = record();
    const words = json<Words>(`${AT}/stage-sheet.json`);
    const rel = join(AT, r.sheet.file);
    expect(has(rel)).toBe(true);
    expect(read(rel).length).toBe(r.sheet.bytes);
    expect(sha(rel)).toBe(r.sheet.sha256);
    expect(r.sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(r.sheet.file.startsWith(`../proof/Dusk Knight - ${words.file} - `)).toBe(true);
    expect(r.sheet.file.endsWith('.jpg')).toBe(true);
    expect(words.file).toMatch(/not approved/i);
    expect(words.title).toMatch(/NOT APPROVED/);
    expect(words.faults.length).toBeGreaterThan(0);
  });

  // WANTED, NOT SO TODAY (row O1727; waits on the reveal paintings, which have no approved reference, and so on
  // Brandon's word): the kit's cut holds fewer pixels than the room the layouts keep, and the game draws no picture
  // larger than its file, so the mount stands small in its room. A row of tests/tools/skips.list.ts names this place.
  it.fails('WANTED, NOT SO TODAY (O1727; waits on the reveal paintings): every mount a lord gives fills the room its layouts keep for it, in every window', () => {
    const r = record();
    for (const id of WON) for (const family of FAMILIES) expect(r.everyMount[id]?.windows[family]?.shareOfRoom).toBeCloseTo(WHOLE, DIGITS);
  });
});
