// KIT 118: THE SIX LAND BADGES OF THE FOUND WEAPONS, for the Land view's lane.
//
// The lead's order of Dec 8, 2026, 4:39 AM MT: "SIX LAND BADGES for the Land views lane. The kit holds two
// (icon.land_badge.flame at level 5 of Land 1 for Pyre Nova, icon.land_badge.tower at level 8 for Rune Stones). The
// plan (game-plan/GAME-PLAN-exact-rules.md l.67, read by me): a found weapon stands at the third level of LA2 through
// LA7, in this order: Iron Snares, Plague Mire, Cinder Hatchets, Rime Glaive, Saints Ray, Storm Falcons; the map marks
// the appropriate dark silhouette with a find hint. Today lands 2 to 8 draw Land 1s two badges on seals 5 and 8 ...;
// he mends the lane by the schedule and builds against THESE NAMES, ruled now: icon.land_badge.snare (LA2),
// icon.land_badge.mire (LA3), icon.land_badge.hatchet (LA4), icon.land_badge.glaive (LA5), icon.land_badge.ray (LA6),
// icon.land_badge.falcon (LA7). YOURS: the six pictures in the hand, size and weight of the two that stand (the dark
// shape of the weapon, read at the seals size in the four windows), working pictures, not approved".
//
// Held here: the six rows by the names he ruled, each a piece, a working picture, NOT APPROVED, traced to the kit's
// own badge of the flame whose coin it stands on, waited for by the Land view (whose binder lays them by code: the
// carried layouts name the two that stand and stay as they are) and let go at a land's load like the two; that each
// is the flame badge's size px for px; that each is the piece of assets-src/ui-kit/badges/ by the sha256 of that
// folder's index, with the weapon the lead named for its land; that the coin is the flame badge's own (no px past
// the field is another's) and a dark shape stands on it; that the eight badges are eight pictures, no two alike; and
// that the pack as committed holds the six as they are built.
// NOT held here, and said so: that the dark shape is the shape of the weapon's icon AS IT SHIPS TODAY. That is held
// by `python3 assets-src/ui-kit/badges/make.py --check` (the icon's sha256 and the piece px for px), which the kit's
// builder runs before every hand-in: a test of npm test that held another painter's file by sha256 would turn red
// in his round, not in the kit's.
// No size of the game is typed here: the coin's centre and field are read from the folder's index.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Row = { file: string; kind: string; size: [number, number]; frame?: { x: number; y: number; w: number; h: number }; status?: string; hold?: string; awaited_by?: string[]; asked_by?: string[]; take?: string; from?: string; bound?: string; [key: string]: unknown };
type Img = { width: number; height: number; data: Uint8Array };
type Piece = { land: string; weapon: string; icon: string; icon_sha256: string; piece: string; sha256: string; bytes: number; size: [number, number]; ink_px: number; ink_share_of_field: number; ink_past_field_px: number };
type Index = { coin: string; coin_sha256: string; size: [number, number]; centre: [number, number]; field: number; reach: number; ink: [number, number, number]; coin_glyph_share_of_field: number; pieces: Record<string, Piece> };

/** A badge's name after `icon.land_badge.`, its land and the weapon found there, in the order of the lead's order of
 * Dec 8, 2026, 4:39 AM MT (game-plan/GAME-PLAN-exact-rules.md l.67, read by him). */
const BADGES: Record<string, { land: string; weapon: string }> = {
  snare: { land: 'LA2', weapon: 'iron_snares' },
  mire: { land: 'LA3', weapon: 'plague_mire' },
  hatchet: { land: 'LA4', weapon: 'cinder_hatchets' },
  glaive: { land: 'LA5', weapon: 'rime_glaive' },
  ray: { land: 'LA6', weapon: 'saints_ray' },
  falcon: { land: 'LA7', weapon: 'storm_falcons' },
};
const NAMES = Object.keys(BADGES);
const nameOf = (badge: string): string => `icon.land_badge.${badge}`;
/** The two that stand (the record's cuts, not judged). */
const STAND = ['icon.land_badge.flame', 'icon.land_badge.tower'];
/** The one whose coin the six stand on. */
const COIN = 'icon.land_badge.flame';
const COIN_FILE = 'original/redraw/icon.land_badge.flame.png';
const INDEX = `${SRC}/badges/index.json`;
/** The screen whose binder lays them by code. */
const SCREEN = 'land_view';
const STATUS = 'not approved';
const REGISTER = 'public/assets/ui/kit/register.json';
const SHIPPED = 'public/assets/ui';
const LOSSLESS = `${SRC}/lossless/index.json`;
/** RGBA: four bytes a px. */
const BYTES = 4;
/** Of a px's form: three bytes of colour before its alpha, each of a byte's whole range. */
const COLOURS = 3;
const FULL = 255;
/** O2050: the least a pair of the six may differ by in the room of the marks, as a share of what the middle pair
 * differs by. A test's measure and a PICK of the kit's builder (rule 24), not a number of the game. */
const ALIKE = 1 / 2;

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));

/** The kit as it is cut (`lossless: false`: every picture as the PNG it is cut to). */
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; faults: string[]; files: Map<string, Uint8Array> };
const parts = made.register.parts;
const index = (): Index => {
  expect(existsSync(join(ROOT, INDEX)), INDEX).toBe(true);
  return read(INDEX) as Index;
};
const picture = (name: string): Img => {
  const row = parts[name];
  expect(row, `the register's row ${name}`).toBeDefined();
  const bytes = made.files.get(row!.file);
  expect(bytes, `the kit's file ${row!.file}`).toBeDefined();
  return decodePng(Buffer.from(bytes!), row!.file) as Img;
};

describe('the six land badges of the found weapons: snare, mire, hatchet, glaive, ray, falcon', { timeout: READS_MS }, () => {
  it('builds with no fault; each is a row of its own by the name the lead ruled, a piece, not approved, traced to the flame badge whose coin it stands on, laid by the Land view by code, let go at a land\'s load', () => {
    expect(made.faults).toEqual([]);
    for (const badge of NAMES) {
      const name = nameOf(badge);
      const row = parts[name]!;
      expect(row, `the register's row ${name}`).toBeDefined();
      expect(row.kind, name).toBe('piece');
      expect(row.status, name).toBe(STATUS);
      expect(typeof row.bound, name).toBe('string');
      expect(row.bound, name).toContain('NOT APPROVED');
      expect(row.take, name).toBe(COIN_FILE);
      expect(row.from, name).toBe(`${SRC}/${COIN_FILE}`);
      const laid = (LAID_BY_CODE as Record<string, { screens: string[] }>)[name]!;
      expect(laid, `LAID_BY_CODE: ${name}`).toBeDefined();
      expect(laid.screens, name).toEqual([SCREEN]);
      expect(row.asked_by ?? [], name).toEqual([]);
      expect(row.awaited_by ?? [], name).toEqual([SCREEN]);
      expect(Object.hasOwn(NOT_DRAWN_YET as Record<string, unknown>, name), name).toBe(false);
      // As the two that stand: of the menus, let go at a land's load.
      expect(row.hold, name).toBe(HOLDS[HOLDS.length - 1]);
    }
    for (const name of STAND) expect(parts[name]!.hold, name).toBe(HOLDS[HOLDS.length - 1]);
  });

  it('cuts each to the size of the flame badge px for px, with no well and no bleed', () => {
    const coin = parts[COIN]!;
    expect(coin, COIN).toBeDefined();
    for (const badge of NAMES) {
      const name = nameOf(badge);
      const row = parts[name]!;
      const img = picture(name);
      expect([img.width, img.height], name).toEqual(coin.size);
      expect(row.size, name).toEqual(coin.size);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w: coin.size[0], h: coin.size[1] });
      expect(row.well, name).toBeUndefined();
      expect(row.bleed, name).toBeUndefined();
    }
  });

  it('ships each as the piece of assets-src/ui-kit/badges by the sha256 of that folder\'s index, of the weapon the lead named for its land', () => {
    const idx = index();
    expect(Object.keys(idx.pieces), INDEX).toEqual(NAMES);
    expect(idx.coin, INDEX).toBe(`${SRC}/${COIN_FILE}`);
    expect(sha256(readFileSync(join(ROOT, SRC, COIN_FILE))), COIN_FILE).toBe(idx.coin_sha256);
    for (const badge of NAMES) {
      const name = nameOf(badge);
      const piece = idx.pieces[badge]!;
      expect(piece.land, name).toBe(BADGES[badge]!.land);
      expect(piece.weapon, name).toBe(BADGES[badge]!.weapon);
      expect(piece.icon, name).toBe(`public/assets/items/${BADGES[badge]!.weapon}.webp`);
      const at = join(ROOT, SRC, piece.piece);
      expect(existsSync(at), `${SRC}/${piece.piece}`).toBe(true);
      const bytes = readFileSync(at);
      expect(sha256(bytes), `${SRC}/${piece.piece}`).toBe(piece.sha256);
      expect(bytes.length, `${SRC}/${piece.piece}`).toBe(piece.bytes);
      expect(sha256(made.files.get(parts[name]!.file)!), `${name}: the PNG the kit cuts`).toBe(piece.sha256);
    }
  });

  it('stands each on the flame badge\'s own coin: no px past the field is another\'s, a dark shape stands on the field and none of it past the field', () => {
    const idx = index();
    const coin = picture(COIN);
    const [cx, cy] = idx.centre;
    for (const badge of NAMES) {
      const name = nameOf(badge);
      const img = picture(name);
      let other = 0;
      let changed = 0;
      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          const at = (y * img.width + x) * BYTES;
          let same = true;
          for (let c = 0; c < BYTES; c++) if (img.data[at + c] !== coin.data[at + c]) same = false;
          if (same) continue;
          if (Math.hypot(x - cx, y - cy) >= idx.field) other++;
          else changed++;
        }
      }
      expect(other, `${name}: px past the field that are not the flame badge's`).toBe(0);
      expect(changed, `${name}: px of the field that are not the flame badge's`).toBeGreaterThan(0);
      const piece = idx.pieces[badge]!;
      expect(piece.ink_px, `${name}: inked px`).toBeGreaterThan(0);
      expect(piece.ink_past_field_px, `${name}: inked px past the field`).toBe(0);
    }
  });

  it('holds eight badges that are eight pictures: no two of the six and the two that stand are alike', () => {
    const all = [...STAND, ...NAMES.map(nameOf)];
    const seen = new Map<string, string>();
    for (const name of all) {
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      const sum = sha256(made.files.get(row.file)!);
      expect(seen.get(sum), `${name} is the picture of ${seen.get(sum)}`).toBeUndefined();
      seen.set(sum, name);
    }
    expect(seen.size).toBe(all.length);
  });

  // KIT 139 (Dec 10, 2026; the keeper's row O2050, the lead's line of Dec 8, 2026, 6:27 AM MT: "the hatchet and the
  // glaive badges alike at a glance on the phones"; measured by the sample mapper's
  // tests/lands/look/land-badges-alike.test.ts at the px a phone draws them: the two the most alike of the 15 pairs,
  // at under half the next). Held here at the pieces' OWN px (the upright phone draws them at 74 x 75 of their 71 x 72, his figure, STATED): in
  // the room of the marks (the px at which the six are not all the same; the coin they share is left out), how far
  // each pair differs, a mean over the room as a share of a channel's whole range; no pair may differ by less than
  // `ALIKE` of what the middle pair of the fifteen differs by. PICK, mine (rule 24): the measure is the sample
  // mapper's ROOM and the share is a half; no line of the plan names either. It judges no look: two shapes may be
  // far apart by this figure and still be poor.
  it('holds no two of the six alike at a glance: in the room of the marks no pair differs by less than a half of what the middle pair differs by', () => {
    const six = NAMES.map((badge) => ({ badge, img: picture(nameOf(badge)) }));
    const first = six[0]!.img;
    const px = first.width * first.height;
    const room: number[] = [];
    for (let i = 0; i < px; i++) if (six.some(({ img }) => { for (let c = 0; c < BYTES; c++) if (img.data[i * BYTES + c] !== first.data[i * BYTES + c]) return true; return false; })) room.push(i);
    expect(room.length, 'the six part somewhere').toBeGreaterThan(0);
    const pairs: { pair: string; far: number }[] = [];
    six.forEach((a, i) => six.slice(i + 1).forEach((b) => {
      let sum = 0;
      for (const at of room) {
        const alphaA = a.img.data[at * BYTES + COLOURS]! / FULL;
        const alphaB = b.img.data[at * BYTES + COLOURS]! / FULL;
        for (let c = 0; c < COLOURS; c++) sum += Math.abs(a.img.data[at * BYTES + c]! * alphaA - b.img.data[at * BYTES + c]! * alphaB) / FULL;
      }
      pairs.push({ pair: `${a.badge}+${b.badge}`, far: sum / (room.length * COLOURS) });
    }));
    pairs.sort((p, q) => p.far - q.far);
    const middle = pairs[(pairs.length - 1) / 2]!;
    expect(pairs.length % 2, 'an odd count of pairs has a middle one').toBe(1);
    const pct = (share: number): string => `${(share * 100).toFixed(2)} %`;
    console.log(`O2050, the six at their own px (${first.width} x ${first.height}), the room of the marks ${room.length} px; every pair, the most alike first: ${pairs.map((p) => `${p.pair} ${pct(p.far)}`).join('; ')}; the middle pair ${middle.pair}`);
    const alike = pairs.filter((p) => p.far < ALIKE * middle.far).map((p) => `${p.pair}: ${pct(p.far)}, under a half of the middle pair's ${pct(middle.far)} (${middle.pair})`);
    expect(alike, 'pairs of the six alike at a glance').toEqual([]);
  });

  it('is in the pack as committed, each as it is built, a lossless WebP of the piece like the two that stand', () => {
    const shipped = (read(REGISTER) as { parts: Record<string, Row> }).parts;
    const lossless = (read(LOSSLESS) as { files: Record<string, { ships: string; from_sha256: string; sha256: string }> }).files;
    const idx = index();
    for (const badge of NAMES) {
      const name = nameOf(badge);
      const row = shipped[name]!;
      expect(row, `${REGISTER}: ${name}`).toBeDefined();
      expect(row.size, name).toEqual(parts[name]!.size);
      expect(row.hold, name).toBe(HOLDS[HOLDS.length - 1]);
      expect(row.status, name).toBe(STATUS);
      const swap = lossless[parts[name]!.file]!;
      expect(swap, `${LOSSLESS}: ${parts[name]!.file}`).toBeDefined();
      expect(swap.from_sha256, name).toBe(idx.pieces[badge]!.sha256);
      expect(row.file, name).toBe(swap.ships);
      const path = join(ROOT, SHIPPED, row.file);
      expect(existsSync(path), `${SHIPPED}/${row.file}`).toBe(true);
      expect(sha256(readFileSync(path)), `${SHIPPED}/${row.file}`).toBe(swap.sha256);
    }
  });
});
