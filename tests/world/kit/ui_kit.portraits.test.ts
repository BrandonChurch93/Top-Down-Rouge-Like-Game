// KIT 39, O1502: THE PICTURES OF THE RIDER'S AND THE MOUNTS' PLACES BEFORE A RIDE.
// The lead's ruling of Dec 5, 2026, 9:19 AM MT: "on the Loadout ... the riders tile and the nine mounts tiles
// hold no picture, in the Stable the mounts well is an empty purple square ... YOURS: O1502, THE PORTRAITS of the
// riders tile and the nine mounts tiles (eight approved ids; the White Hart MO15-1 a working picture) ... Cuts of
// approved pictures as working pictures, no take without my word". This file holds the rows of those places
// (pipeline/art/ui_kit.mjs PLACED): each a piece held with the menus, a working picture; a body as the planning's
// record boxes it; a portrait a square of its body, pixel for pixel, with the head in its middle and nothing of
// the head in its outer tenth. It types no number of a picture: every size, box and head is read from the kit's
// own files (assets-src/ui-kit/portraits/) and from the carried layouts.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAYOUTS, PICTURED, PLACED, ROOT, SRC, build, placedAt } from '../../../pipeline/art/ui_kit.mjs';

type Row = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; bound?: string; take?: string; take_from?: string; take_sha256?: string; head?: number[]; awaited_by?: string[]; asked_by?: string[]; copy_of?: string };
type Element = { name?: string; picture?: string; crop?: number[]; fit?: string; box?: number[]; children?: Element[] };
type Mark = { picture: string; crop?: boolean; named?: string[]; on?: string[] };
type Body = { box: number[] | null; body_is?: string; take: string; take_from: string; working?: boolean; name: string };
type Portrait = { of: string; body: [number, number]; at: [number, number]; side: number; head: [number, number, number, number]; crops: number; tiles_on: string[]; take: string; take_sha256: string };
type Picture = { width: number; height: number; data: Uint8Array };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit and decodes pictures. */
const READS_MS = 60_000;

/** The folder of the bodies and the portraits as cut, its two records. */
const DIR = 'portraits';
const BODIES = 'bodies.json';
const PORTRAITS = 'portraits.json';
/** The names: a body whole, a head portrait. */
const WHOLE = 'picture.';
const HEAD = 'portrait.';
/** The word every working picture is registered by, the kind of each, and the hold the screens' builder asked (his mail of Dec 5, 2026, 9:25 AM MT: "kind piece ..., hold menus"). */
const STATUS = 'not approved';
const KIND = 'piece';
const HOLD = 'menus';
/** The approved pictures' folder and its list of hashes; the words by which a row says its picture is none of them. */
const APPROVED = 'references/approved/';
const MANIFEST = 'references/approved/MANIFEST.sha256';
const WORKING = 'not an approved picture';
/** The places of a box's left, top, width and height. */
const LEFT = 0;
const TOP = 1;
const WIDTH = 2;
const HEIGHT = 3;
const CHANNELS = 4;
const ALPHA = 3;
/** How far a middle may lie from a middle, in px of the picture: the rounding of a half and of a share. */
const ROUNDING = 1;

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const placed = PLACED as Record<string, Mark>;
const dir = join(ROOT, SRC, DIR);
const bodies = (JSON.parse(readFileSync(join(dir, BODIES), 'utf8')) as { bodies: Record<string, Body> }).bodies;
const index = JSON.parse(readFileSync(join(dir, PORTRAITS), 'utf8')) as { outer: number; portraits: Record<string, Portrait> };
/** The kit's own record of each row (assets-src/ui-kit/kit.json): where its take comes from and the take's hash. */
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row> }).rows;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { piece?: string }> }).rows;
const picture = (bytes: Uint8Array): Picture => decodePng(bytes) as Picture;

/** Every node of every carried layout, with its screen (the layout's folder). */
function elements(): [string, Element][] {
  const out: [string, Element][] = [];
  const walk = (screen: string, e: Element): void => { out.push([screen, e]); for (const c of e.children ?? []) walk(screen, c); };
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(d.name, e);
    }
  }
  return out;
}
const nodes = elements();
const idOf = (e: Element): string | undefined => (typeof e.picture === 'string' ? (PICTURED as RegExp).exec(e.picture)?.[1] : undefined);

describe('the pictures of the rider\'s and the mounts\' places before a ride (O1502)', { timeout: READS_MS }, () => {
  it('builds with no fault and holds a row of every name: a piece, a working picture, held with the menus, made from a take the kit holds, and waited for by the screens that lay its place', () => {
    expect(made.faults).toEqual([]);
    expect(Object.keys(placed).length).toBeGreaterThan(0);
    for (const [name, mark] of Object.entries(placed)) {
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect(row!.kind, name).toBe(KIND);
      expect(row!.status, name).toBe(STATUS);
      expect(row!.hold, name).toBe(HOLD);
      expect(typeof row!.bound, name).toBe('string');
      expect(row!.copy_of, name).toBeUndefined();
      // The screens that wait for it are the screens whose layouts lay its place, no more and no fewer.
      const screens = [...new Set(nodes.filter(([screen, e]) => (placedAt as (e: Element, m: Mark, s: string) => boolean)(e, mark, screen)).map(([screen]) => screen))].sort();
      expect(screens.length, name).toBeGreaterThan(0);
      expect([...(row!.awaited_by ?? row!.asked_by ?? [])].sort(), name).toEqual(screens);
      // Its take is a file of the kit, held to the row's hash.
      expect(row!.take, name).toBe(record[name]!.take);
      expect(sha(readFileSync(join(ROOT, SRC, row!.take!))), name).toBe(record[name]!.take_sha256);
    }
  });

  it('names every picture of the planning\'s cache that a carried layout lays with a crop, and every body the Stable lays whole: no place of them is left without a name, and none has two', () => {
    const ids = new Set(Object.values(placed).map((m) => m.picture));
    for (const [screen, e] of nodes) {
      const id = idOf(e);
      if (id === undefined) continue;
      const names = Object.entries(placed).filter(([, mark]) => (placedAt as (e: Element, m: Mark, s: string) => boolean)(e, mark, screen)).map(([name]) => name);
      expect(names.length, `${screen}: ${e.name}`).toBeLessThanOrEqual(1);
      // A crop of a rider's or a mount's picture is its portrait's place, on whatever screen.
      if (ids.has(id) && Array.isArray(e.crop)) expect(names, `${screen}: ${e.name}`).toEqual([`${HEAD}${id}`]);
    }
    // Every id has its portrait; every id but the rider's has its body (the rider's is the kit's own piece, below).
    for (const id of ids) expect(parts[`${HEAD}${id}`], id).toBeDefined();
    for (const [id, body] of Object.entries(bodies)) expect(parts[`${WHOLE}${id}`] !== undefined, id).toBe(body.body_is === undefined);
    expect([...ids].sort()).toEqual(Object.keys(bodies).sort());
  });

  it('ships each body as portraits/make.py cut it, of the size the planning\'s record boxes it by (one the record gives no box, no larger than the largest of those), and each from the picture its record names: an approved one by the approved list\'s own hash, the one that is none saying so', () => {
    const approved = new Map(readFileSync(join(ROOT, MANIFEST), 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => { const at = l.indexOf(' '); return [l.slice(at).trim().replace(/^\*/, ''), l.slice(0, at)] as [string, string]; }));
    const boxed = Object.values(bodies).filter((x) => x.box !== null && x.body_is === undefined).map((x) => x.box!);
    const fit = [Math.max(...boxed.map((x) => x[WIDTH]!)), Math.max(...boxed.map((x) => x[HEIGHT]!))];
    let working = 0;
    for (const [id, body] of Object.entries(bodies)) {
      for (const row of (body.body_is === undefined ? [`${WHOLE}${id}`, `${HEAD}${id}`] : [`${HEAD}${id}`]).map((name) => ({ ...record[name]!, bound: parts[name]!.bound }))) {
        expect(row.take, id).toBe(body.take);
        expect(row.take_from, id).toBe(body.take_from);
        if (body.take_from.startsWith(APPROVED)) expect(approved.get(body.take_from.slice(APPROVED.length)), id).toBe(row.take_sha256);
        else { expect(body.working, id).toBe(true); expect(row.bound!, id).toContain(WORKING); }
      }
      if (body.working === true) working += 1;
      if (body.body_is !== undefined) continue;
      const row = parts[`${WHOLE}${id}`]!;
      const cut = readFileSync(join(dir, `${WHOLE}${id}.png`));
      expect(sha(made.files.get(row.file)!), id).toBe(sha(cut));
      const p = picture(cut);
      expect(row.size, id).toEqual([p.width, p.height]);
      if (body.box !== null) expect(row.size, id).toEqual([body.box[WIDTH], body.box[HEIGHT]]);
      // A body of a picture of one figure (no box) lies within the largest body of a sheet: none is loaded larger than the well draws a body.
      else { expect(row.size[0], id).toBeLessThanOrEqual(fit[0]!); expect(row.size[1], id).toBeLessThanOrEqual(fit[1]!); expect(Math.max(row.size[0] / fit[0]!, row.size[1] / fit[1]!), id).toBe(1); }
    }
    // (One picture of the ten is not approved: the White Hart. The clause holds something.)
    expect(working).toBeGreaterThan(0);
    expect(working).toBeLessThan(Object.keys(bodies).length);
  });

  it('ships each portrait as a square of its body, pixel for pixel and clear where the square passes the body\'s edge, with the head in its middle and nothing of the head in its outer tenth', () => {
    const outer = index.outer;
    expect(outer).toBeGreaterThan(0);
    expect(outer).toBeLessThan(1 / 2);
    for (const id of Object.keys(bodies)) {
      const name = `${HEAD}${id}`;
      const row = parts[name]!;
      const said = index.portraits[`${name}.png`]!;
      expect(said, name).toBeDefined();
      const cut = readFileSync(join(dir, `${name}.png`));
      expect(sha(made.files.get(row.file)!), name).toBe(sha(cut));
      const p = picture(cut);
      expect([p.width, p.height], name).toEqual([said.side, said.side]);
      expect(row.size, name).toEqual([said.side, said.side]);
      // The head: the row's word is the record's, inside the square, in its middle, no part of it in the outer tenth.
      expect(row.head, name).toEqual(said.head);
      const [hx, hy, hw, hh] = said.head;
      expect(Math.abs(hx + hw / 2 - said.side / 2), name).toBeLessThanOrEqual(ROUNDING);
      expect(Math.abs(hy + hh / 2 - said.side / 2), name).toBeLessThanOrEqual(ROUNDING);
      for (const [from, long] of [[hx, hw], [hy, hh]] as [number, number][]) {
        expect(from, name).toBeGreaterThanOrEqual(Math.floor(said.side * outer) - ROUNDING);
        expect(from + long, name).toBeLessThanOrEqual(Math.ceil(said.side * (1 - outer)) + ROUNDING);
      }
      // The pixels: the body's own where the square lies on the body, clear past its edge. The body is the kit's file `of`, a path from the portraits' folder.
      const body = picture(readFileSync(join(dir, said.of)));
      expect([body.width, body.height], name).toEqual(said.body);
      let unlike = 0;
      let drawn = 0;
      for (let y = 0; y < p.height; y += 1) {
        for (let x = 0; x < p.width; x += 1) {
          const bx = x + said.at[LEFT];
          const by = y + said.at[TOP];
          const at = (y * p.width + x) * CHANNELS;
          if (bx < 0 || by < 0 || bx >= body.width || by >= body.height) { if (p.data[at + ALPHA] !== 0) unlike += 1; continue; }
          const of = (by * body.width + bx) * CHANNELS;
          if (p.data[at + ALPHA] !== 0) drawn += 1;
          if (p.data[at + ALPHA] !== body.data[of + ALPHA]) unlike += 1;
          else if (p.data[at + ALPHA] !== 0) for (let c = 0; c < ALPHA; c += 1) if (p.data[at + c] !== body.data[of + c]) { unlike += 1; break; }
        }
      }
      expect(unlike, name).toBe(0);
      expect(drawn, name).toBeGreaterThan(0);
    }
  });

  it('reads the head from the carried layouts as they stand: the record counts every crop the layouts give a picture, on the screens that lay its tiles', () => {
    for (const id of Object.keys(bodies)) {
      const said = index.portraits[`${HEAD}${id}.png`]!;
      const crops = nodes.filter(([, e]) => idOf(e) === id && Array.isArray(e.crop));
      expect(said.crops, id).toBe(new Set(crops.map(([, e]) => `${e.picture} ${e.crop!.join(' ')}`)).size);
      expect(said.tiles_on, id).toEqual([...new Set(crops.map(([screen]) => screen))].sort());
    }
  });

  it('gives the rider\'s body no row: from KIT 122 the Title\'s rider is the knight painter\'s picture, so the cut of the approved rider ships in no part, stands in the kit\'s folder as the record boxes it, and the rider\'s portrait is a square of it', () => {
    const riders = Object.entries(bodies).filter(([, body]) => body.body_is !== undefined);
    expect(riders.length).toBeGreaterThan(0);
    for (const [id, body] of riders) {
      expect(parts[`${WHOLE}${id}`], id).toBeUndefined();
      expect(Object.entries(binds).filter(([, b]) => b.piece === body.body_is).map(([name]) => name), id).toEqual([]);
      const held = picture(readFileSync(join(ROOT, SRC, body.body_is!)));
      expect([held.width, held.height], id).toEqual([body.box![WIDTH], body.box![HEIGHT]]);
      expect(join(DIR, index.portraits[`${HEAD}${id}.png`]!.of), id).toBe(body.body_is);
      expect(record[`${HEAD}${id}`]!.take_sha256, id).toBe(sha(readFileSync(join(ROOT, SRC, body.take))));
    }
  });
});
