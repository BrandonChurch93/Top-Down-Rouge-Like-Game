// The item icons (OWED O798; pipeline/art/items.mjs inside npm run art): 54 single pictures a screen places
// by name, and the two pick-up pictures the level-up screens place (OWED O1456, the screens' ask of Dec 5,
// 2026): 56. Held here: the recipe's 56 are whole and are working picks, not approved; every original is the
// planning record's own file, byte for byte; the planning's rule clears a neighbour's paint and nothing else;
// the files are the ones the script makes; no layout draws an item larger than its file.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ITEMS, ROOT, buildItems, checkItems, isolate, readRecipe, webpSize, writeItems } from '../../../pipeline/art/items.mjs';
import { mine } from '../../../pipeline/art/pack.mjs';
import { ASKED, HOLD_FIELD, holdsOf } from '../../../src/app/doorways/picture-memory.mjs';
import { artSize } from '../../../src/ui/art-size';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


type Item = { id: string; kind: string; original: string; from: string; sha256: string; box: [number, number, number, number] | null; join: number | null; status: string; tile?: string };
type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string; hold?: string };

const WORK = join(ROOT, 'out/work/items-vitest');
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const recipe = JSON.parse(readFileSync(join(ROOT, ITEMS.recipe), 'utf8')) as { status: string; index: { path: string; sha256: string }; alpha_over: number; max: { px: number }; items: Item[] };
const pack = JSON.parse(readFileSync(join(ROOT, ITEMS.out, ITEMS.json), 'utf8')) as { packer: string; status: string; sheets: Sheet[]; frames: Record<string, { sheet: number; from: string[] }>; memoryBytes: number };
/** The most bytes read of the planning's index from the commit: a limit of the machine's memory, not an expect of the game. */
const INDEX_MAX_BYTES = 64 * 1024 * 1024;
/** The time allowed a test that cuts pictures and writes files, on a machine that also runs the whole set. */
const SLOW_MS = 120_000;
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT }).toString().trim();

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

/** A picture of w by h, clear, with painted rectangles [x, y, w, h, alpha]. */
function picture(w: number, h: number, rects: [number, number, number, number, number][]) {
  const data = new Uint8Array(w * h * 4);
  for (const [rx, ry, rw, rh, a] of rects) for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) { const i = (y * w + x) * 4; data[i] = 200; data[i + 1] = 100; data[i + 2] = 50; data[i + 3] = a; }
  return { width: w, height: h, data };
}
const alphaAt = (img: { width: number; data: Uint8Array }, x: number, y: number) => img.data[(y * img.width + x) * 4 + 3];

describe('the item icons: the recipe', () => {
  it('names 56 items once each: 18 weapons, 18 evolved, 6 fused, 12 relics, 2 pick-ups', () => {
    expect(readRecipe().faults).toEqual([]);
    expect(new Set(recipe.items.map((i) => i.id)).size).toBe(recipe.items.length);
    const kinds: Record<string, number> = {};
    for (const i of recipe.items) kinds[i.kind] = (kinds[i.kind] ?? 0) + 1;
    expect(kinds).toEqual({ 'weapon icon': 18, 'evolved icon': 18, 'fused icon': 6, 'relic icon': 12, pickup: 2 });
  });

  it('names each item by the data\'s own id: a weapon, its evolved form, a fusion, a relic (the screens\' ask, Dec 3, 2026)', () => {
    const weapons = JSON.parse(readFileSync(join(ROOT, 'src/data/weapons.json'), 'utf8')) as { weapons: Record<string, { armoury: Record<string, string> }>; fusions: Record<string, unknown> };
    const relics = JSON.parse(readFileSync(join(ROOT, 'src/data/relics.json'), 'utf8')) as { items: Record<string, unknown> };
    const ids = (kind: string) => recipe.items.filter((i) => i.kind === kind).map((i) => i.id).sort();
    expect(ids('weapon icon')).toEqual(Object.keys(weapons.weapons).sort());
    expect(ids('evolved icon')).toEqual(Object.values(weapons.weapons).map((w) => w.armoury['Evolved ID']).sort());
    expect(ids('fused icon')).toEqual(Object.keys(weapons.fusions).sort());
    expect(ids('relic icon')).toEqual(Object.keys(relics.items).sort());
    // the red control: the same reading, as a list of what is off, finds a renamed id, a dropped one and one of the wrong kind
    const own: Record<string, string[]> = {
      'weapon icon': Object.keys(weapons.weapons),
      'evolved icon': Object.values(weapons.weapons).map((w) => w.armoury['Evolved ID']),
      'fused icon': Object.keys(weapons.fusions),
      'relic icon': Object.keys(relics.items),
    };
    const off = (items: { id: string; kind: string }[]) => {
      const out: string[] = [];
      for (const [kind, want] of Object.entries(own)) {
        const have = items.filter((i) => i.kind === kind).map((i) => i.id);
        for (const id of want) if (!have.includes(id)) out.push(`${kind}: the data's ${id} has no icon`);
        for (const id of have) if (!want.includes(id)) out.push(`${kind}: ${id} is no id of the data`);
      }
      return out;
    };
    const plain = recipe.items.map((i) => ({ id: i.id, kind: i.kind }));
    expect(off(plain)).toEqual([]);
    const first = plain[0];
    const renamed = plain.map((i, n) => (n === 0 ? { ...i, id: `${i.id}-renamed` } : i));
    expect(off(renamed)).toEqual([`${first.kind}: the data's ${first.id} has no icon`, `${first.kind}: ${first.id}-renamed is no id of the data`]);
    expect(off(plain.slice(1))).toEqual([`${first.kind}: the data's ${first.id} has no icon`]);
    const relic = plain.find((i) => i.kind === 'relic icon')!;
    const moved = plain.map((i) => (i === relic ? { ...i, kind: 'fused icon' } : i));
    expect(off(moved)).toEqual([`fused icon: ${relic.id} is no id of the data`, `relic icon: the data's ${relic.id} has no icon`]);
    // and pack.json names each id's file, width and height
    for (const i of recipe.items) {
      const sheet = pack.sheets[pack.frames[`${i.id}/whole`].sheet];
      expect(sheet.file, i.id).toBe(`${i.id}.webp`);
      expect(sheet.width > 0 && sheet.height > 0, i.id).toBe(true);
    }
  });

  it('names the two pick-ups as the planning\'s index does: its id, its picture, its box, its join, its tile (OWED O1456)', () => {
    // The data holds no id for a pick-up's picture; the name a layout uses is the index's own. The index is
    // the planning record's file: read from the tree where it is written out, else from the commit.
    const at = join(ROOT, recipe.index.path);
    const bytes = existsSync(at) ? readFileSync(at) : execFileSync('git', ['show', `HEAD:${recipe.index.path}`], { cwd: ROOT, maxBuffer: INDEX_MAX_BYTES });
    expect(sha(bytes)).toBe(recipe.index.sha256);
    const index = JSON.parse(bytes.toString('utf8')) as { pieces: { id: string; kind: string; path: string; box: number[] | null; join: number | null; status: string; tile?: string }[] };
    const pickups = recipe.items.filter((i) => i.kind === 'pickup');
    expect(pickups.map((i) => i.id).sort()).toEqual(['pickup_gold', 'pickup_heal']);
    for (const it of pickups) {
      const of = index.pieces.filter((p) => p.id === it.id);
      expect(of, it.id).toHaveLength(1);
      expect({ kind: it.kind, from: it.from, box: it.box, join: it.join, status: it.status, tile: it.tile }, it.id).toEqual({ kind: of[0].kind, from: of[0].path, box: of[0].box, join: of[0].join, status: of[0].status, tile: of[0].tile });
    }
  });

  it('says of the whole and of each item that it is a working pick, not approved', () => {
    expect(recipe.status).toMatch(/working pick/);
    expect(recipe.status).toMatch(/not approved/);
    expect(recipe.items.filter((i) => i.status !== 'working pick').map((i) => i.id)).toEqual([]);
    expect(pack.status).toBe(recipe.status);
    const ledger = readFileSync(join(ROOT, 'ASSETS.md'), 'utf8').split('\n');
    const unsaid = [...new Set(recipe.items.map((i) => `${ITEMS.part}/${i.original}`))].filter((p) => !ledger.some((l) => l.startsWith(`| \`${p}\``) && l.includes('WORKING PICK, NOT APPROVED')));
    expect(unsaid).toEqual([]);
  });

  it('holds every original as the planning record\'s own file, byte for byte (git\'s own sum of each)', () => {
    const pairs = [...new Map(recipe.items.map((i) => [i.original, i.from])).entries()];
    expect(pairs).toHaveLength(33);
    // two calls of git for the 33: the sums of the copies as files, the sums of the record's own in the commit
    const copies = git('hash-object', '--', ...pairs.map(([original]) => join(ITEMS.part, original))).split('\n');
    const record = new Map(git('ls-tree', '-r', '-z', 'HEAD', '--', ...new Set(pairs.map(([, from]) => from.slice(0, from.lastIndexOf('/'))))).split('\0').filter((l) => l !== '').map((l) => { const [head, path] = l.split('\t'); return [path, head.split(' ')[2]] as [string, string]; }));
    expect(copies).toHaveLength(pairs.length);
    const moved = pairs.filter(([, from], n) => copies[n] !== record.get(from) || !/^[0-9a-f]{40,}$/.test(copies[n])).map(([original]) => original);
    expect(moved).toEqual([]);
    expect(readdirSync(join(ROOT, ITEMS.part, 'original')).sort()).toEqual(pairs.map(([o]) => o.slice('original/'.length)).sort());
  });
});

describe('the item icons: the planning\'s rule for a neighbour\'s paint', () => {
  // the icon at 10..29, a neighbour that reaches 4 px into the box from the right, a far speck inside the box
  const box: [number, number, number, number] = [8, 8, 40, 30];
  const img = picture(80, 50, [[10, 10, 20, 20, 255], [44, 12, 20, 10, 255], [12, 34, 2, 2, 255]]);

  it('keeps the paint that lies whole inside the box and clears the paint of a piece the box cuts', () => {
    const r = isolate(img, box, 0, 8);
    expect(alphaAt(r.img, 15, 15)).toBe(255);
    expect(alphaAt(r.img, 12, 34)).toBe(255);
    expect(alphaAt(r.img, 45, 15)).toBe(0); // the neighbour's paint inside the box
    expect(alphaAt(r.img, 60, 15)).toBe(0); // and outside it
    expect(r.pieces).toBe(2);
    expect(r.cleared).toBe(4 * 10);
    expect(r.kept).toBe(20 * 20 + 2 * 2);
  });

  it('changes no colour and no kept alpha: the picture is the same but for alphas made 0', () => {
    const r = isolate(img, box, 0, 8);
    let other = 0;
    for (let i = 0; i < img.data.length; i++) if (r.img.data[i] !== img.data[i] && !(i % 4 === 3 && r.img.data[i] === 0)) other += 1;
    expect(other).toBe(0);
    expect(img.data[(15 * 80 + 45) * 4 + 3]).toBe(255); // the picture given is left as it was
  });

  it('counts paint within `join` px as one piece, so a piece joined to paint outside the box goes whole', () => {
    // a mote 3 px right of the icon: its own piece at join 0, the icon's at join 2
    const near = picture(80, 50, [[10, 10, 20, 20, 255], [33, 15, 2, 2, 255]]);
    expect(isolate(near, box, 0, 8).pieces).toBe(2);
    expect(isolate(near, box, 2, 8).pieces).toBe(1);
    // the red control: the icon 3 px from a neighbour that leaves the box is lost with it at join 2
    const tied = picture(80, 50, [[10, 10, 20, 20, 255], [33, 15, 30, 2, 255]]);
    expect(isolate(tied, box, 0, 8).kept).toBe(400);
    expect(isolate(tied, box, 2, 8).kept).toBe(0);
  });

  it('reads as paint only an alpha over the recipe\'s', () => {
    const faint = picture(80, 50, [[10, 10, 20, 20, 255], [30, 12, 30, 4, recipe.alpha_over]]);
    const r = isolate(faint, box, 0, recipe.alpha_over);
    expect(r.kept).toBe(400); // the faint band joins nothing
    expect(isolate(faint, box, 0, recipe.alpha_over - 1).kept).toBe(0); // one less, and it ties the icon to paint outside
  });
});

describe('the item icons: the files of public/assets/items/', () => {
  it('are whole by the check of npm run art -- --check', () => {
    const r = checkItems();
    expect(r.faults).toEqual([]);
    expect(r.files).toBe(recipe.items.length);
  });

  // The lead's order of Dec 4, 2026, 12:57 PM MT, point 2, and the packs' builder's line of 1:16 PM MT, point 5:
  // each item's picture carries in the items' pack the word the loader needs to keep in memory only what a
  // run can show. The word is the ledger's own (`asked`), on the field the ledger reads (`hold`).
  it('carry, each on its row of the pack, the word by which a picture is held only while something that can show it stands', () => {
    expect(pack.sheets.length).toBe(recipe.items.length);
    for (const s of pack.sheets) expect((s as Record<string, unknown>)[HOLD_FIELD], s.file).toBe(ASKED);
    expect(ITEMS.hold).toBe(ASKED);
    const read = holdsOf(join(ROOT, 'public')) as Map<string, string>;
    for (const s of pack.sheets) expect(read.get(`assets/${ITEMS.folder}/${s.file}`), s.file).toBe(ASKED);
    // a row that lost its word, or carries another, is a fault of the check, never passed in silence
    const out = join(WORK, 'word');
    rmSync(out, { recursive: true, force: true });
    cpSync(join(ROOT, ITEMS.out), out, { recursive: true });
    const json = JSON.parse(readFileSync(join(out, ITEMS.json), 'utf8')) as { sheets: Record<string, unknown>[] };
    delete json.sheets[0][HOLD_FIELD];
    writeFileSync(join(out, ITEMS.json), JSON.stringify(json));
    expect(checkItems({ out }).faults.some((f: string) => f.includes(String(json.sheets[0].file)) && f.includes(HOLD_FIELD))).toBe(true);
  });

  it('are one file an item, named by its id, no longer than the recipe\'s long side and never scaled up', () => {
    expect(pack.sheets.map((s) => s.file).sort()).toEqual(recipe.items.map((i) => `${i.id}.webp`).sort());
    const size = new Map<string, [number, number]>();
    const sizeOf = (original: string): [number, number] => {
      if (!size.has(original)) { const b = readFileSync(join(ROOT, ITEMS.part, original)); size.set(original, [b.readUInt32BE(16), b.readUInt32BE(20)]); }
      return size.get(original)!;
    };
    let memory = 0;
    for (const i of recipe.items) {
      const s = pack.sheets.find((x) => x.file === `${i.id}.webp`)!;
      const [w, h] = webpSize(readFileSync(join(ROOT, ITEMS.out, s.file)), s.file);
      const [cw, ch] = i.box ? [i.box[2], i.box[3]] : sizeOf(i.original);
      const long = Math.max(cw, ch);
      const k = long > recipe.max.px ? recipe.max.px / long : 1;
      expect([i.id, w, h]).toEqual([i.id, Math.max(1, Math.round(cw * k)), Math.max(1, Math.round(ch * k))]);
      expect(Math.max(w, h)).toBeLessThanOrEqual(recipe.max.px);
      memory += w * h * 4;
    }
    expect(pack.memoryBytes).toBe(memory);
  });

  it('lie in a folder the pack leaves alone, in the shape npm run marks reads', () => {
    expect(mine(join(ROOT, ITEMS.out))).toBe(false);
    for (const i of recipe.items) {
      const f = pack.frames[`${i.id}/whole`];
      expect(pack.sheets[f.sheet].file).toBe(`${i.id}.webp`);
      expect(f.from).toEqual([`${ITEMS.part}/${i.original}`]);
    }
  });

  it('are named as faults by the check when a file, the recipe or the folder moves (the red controls)', () => {
    rmSync(WORK, { recursive: true, force: true });
    const root = join(WORK, 'root');
    mkdirSync(join(root, ITEMS.part, 'original'), { recursive: true });
    // two items of one sheet, cut by the script itself into a scratch folder
    const two = recipe.items.filter((i) => i.box !== null).slice(0, 2);
    writeFileSync(join(root, ITEMS.recipe), JSON.stringify({ ...recipe, items: two }));
    for (const o of new Set(two.map((i) => i.original))) cpSync(join(ROOT, ITEMS.part, o), join(root, ITEMS.part, o));
    const out = join(root, ITEMS.out);
    const built = buildItems(root);
    expect(built.faults).toEqual([]);
    writeItems(out, built);
    expect(checkItems({ root, out }).faults).toEqual([]);
    // the same recipe and originals give the same bytes, and they are the game's own files
    const again = buildItems(root);
    for (const [file, bytes] of built.files) {
      expect(sha(again.files.get(file)!)).toBe(sha(bytes));
      expect(sha(readFileSync(join(ROOT, ITEMS.out, file)))).toBe(sha(bytes));
    }
    // a stray file
    writeFileSync(join(out, 'stray.webp'), 'x');
    expect(checkItems({ root, out }).faults.join('\n')).toMatch(/stray\.webp is not named by pack\.json/);
    rmSync(join(out, 'stray.webp'));
    // a file changed by hand
    const file = join(out, `${two[0].id}.webp`);
    const kept = readFileSync(file);
    writeFileSync(file, Buffer.concat([kept, Buffer.from([0])]));
    expect(checkItems({ root, out }).faults.join('\n')).toMatch(/is not the file pack\.json names/);
    writeFileSync(file, kept);
    // the recipe changed after the files were made
    writeFileSync(join(root, ITEMS.recipe), JSON.stringify({ ...recipe, items: two, max: { px: 64 } }));
    const late = checkItems({ root, out }).faults.join('\n');
    expect(late).toMatch(/the recipe has changed since the files were made/);
    expect(late).toMatch(/over the recipe's 64 px/);
    // an original changed
    writeFileSync(join(root, ITEMS.recipe), JSON.stringify({ ...recipe, items: two }));
    expect(checkItems({ root, out }).faults).toEqual([]);
    const original = join(root, ITEMS.part, two[0].original);
    writeFileSync(original, Buffer.concat([readFileSync(original), Buffer.from([0])]));
    expect(checkItems({ root, out }).faults.join('\n')).toMatch(/an original is never changed/);
    expect(buildItems(root).faults.join('\n')).toMatch(/an original is never changed/);
  }, SLOW_MS);
});

/** A share of a device px: the room for a sum's rounding, no size of the game. */
const EPS_PX = 1e-6;
/** The layouts whose boxes may be larger than a scaled-down file, RULED by the lead on Dec 6, 2026, 2:17 AM MT: the chest's burst. */
const RULED_LARGER = /^chest\/chest_burst_/;
/**
 * The asks of an item whose file is its whole cut (nothing was scaled down) and whose box is larger than it:
 * drawn at the file's own size in the middle of the box by the lead's rule (told to him on Dec 6, 2026, 2:22 AM MT).
 */
const WHOLE_CUT_LARGER: readonly { id: string; layout: RegExp }[] = [
  { id: 'fireball', layout: /^fusion\/fusion_m[12]_(ipad|sideways_phone)(_t\d+)?\.json$/ },
  { id: 'pyre_nova', layout: /^buy_confirm\/found_weapon_over_loadout_upright_phone_t150\.json$/ },
  { id: 'rune_stones', layout: /^buy_confirm\/found_weapon_over_loadout_upright_phone_t150\.json$/ },
];

describe('the item icons: what the screens ask', () => {
  type Element = { box?: number[]; picture?: string; fit?: string; [k: string]: unknown };
  const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8')) as { shapes: Record<string, { px_per_pt: number }> };
  const layouts = join(ROOT, 'src/ui/layouts');
  const asked: { id: string; file: string; shape: string; w: number; h: number; fit: string | undefined }[] = [];
  const walk = (v: unknown, file: string, shape: string): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, file, shape); return; }
    if (v === null || typeof v !== 'object') return;
    const e = v as Element;
    const m = typeof e.picture === 'string' ? /^art\/cache\/([a-z0-9_]+)\.webp$/.exec(e.picture) : null;
    if (m && Array.isArray(e.box)) asked.push({ id: m[1], file, shape, w: e.box[2], h: e.box[3], fit: e.fit as string | undefined });
    for (const x of Object.values(e)) walk(x, file, shape);
  };
  for (const dir of readdirSync(layouts)) {
    if (!statSync(join(layouts, dir)).isDirectory()) continue;
    for (const f of readdirSync(join(layouts, dir))) {
      if (!f.endsWith('.json')) continue;
      const text = readFileSync(join(layouts, dir, f), 'utf8');
      if (!text.includes('art/cache/')) continue;
      const j = JSON.parse(text) as { shape?: string };
      walk(j, `${dir}/${f}`, j.shape ?? '');
    }
  }
  const ids = new Set(recipe.items.map((i) => i.id));
  const mineOnly = asked.filter((a) => ids.has(a.id));

  it('finds the layouts\' items, and each of the 56 is asked by a layout', () => {
    expect(mineOnly.length).toBeGreaterThan(recipe.items.length);
    expect([...ids].filter((id) => !mineOnly.some((a) => a.id === id))).toEqual([]);
  });

  // THE RULE OF THE DRAWING (the lead's ruling of Dec 6, 2026, 2:17 AM MT, on the red the chest's burst made of
  // this test: three rising items in boxes of 149 pt, 447 px on the upright phone, from files of 432 px): "never
  // drawn larger than its file; where a carried layout's box is larger, the picture stands at its file's size
  // in the middle of its box". `max.px` is not raised and no item is made again (the picture room). So this
  // test reads the DRAWN size, the drawer's own sum `artSize` (src/ui/art-size.ts, the one sum `art()` of
  // src/ui/paint.ts lays a picture by), and not the layout's box: it stays the guard of "never up" and is
  // green by the cap, never by a larger file.
  /** Each ask as the drawer lays it: the box in device px, the file, and the size `artSize` gives; `shrink` makes the files smaller for the control. */
  const drawn = (shrink: number, size: typeof artSize = artSize): { a: (typeof mineOnly)[number]; box: { width: number; height: number }; file: { width: number; height: number }; is: { width: number; height: number } }[] =>
    mineOnly.map((a) => {
      const s = pack.sheets.find((x) => x.file === `${a.id}.webp`)!;
      const px = rules.shapes[a.shape]?.px_per_pt ?? Number.NaN;
      const box = { width: a.w * px, height: a.h * px };
      const file = { width: s.width / shrink, height: s.height / shrink };
      return { a, box, file, is: size(box, file) };
    });
  /** Each ask the drawer would lay larger than its file. */
  const tooLarge = (shrink: number, size: typeof artSize = artSize): string[] =>
    drawn(shrink, size).filter((d) => !(d.is.width <= d.file.width + EPS_PX && d.is.height <= d.file.height + EPS_PX))
      .map((d) => `${d.a.file}: ${d.a.id} is drawn ${Math.max(d.is.width, d.is.height).toFixed(1)} px long from a file of ${Math.max(d.file.width, d.file.height)} px`);

  it('reads every ask: each is on a shape of the rules and lies whole in its box (`contain`)', () => {
    expect(mineOnly.filter((a) => rules.shapes[a.shape]?.px_per_pt === undefined || a.fit !== 'contain').map((a) => `${a.file}: ${a.id} on the shape ${JSON.stringify(a.shape)} with the fit ${JSON.stringify(a.fit)}`)).toEqual([]);
  });

  it('draws no item larger than its file, on any window, by the drawer\'s own sum', () => {
    expect(tooLarge(1)).toEqual([]);
  });

  it('lays each item whole in its box with its shape kept, and as large as the box and the file let it', () => {
    for (const d of drawn(1)) {
      const where = `${d.a.file}: ${d.a.id}`;
      expect(d.is.width, where).toBeLessThanOrEqual(d.box.width + EPS_PX);
      expect(d.is.height, where).toBeLessThanOrEqual(d.box.height + EPS_PX);
      expect(d.is.width / d.is.height, where).toBeCloseTo(d.file.width / d.file.height, 6);
      // it fills its box by one side, or stands at its file's own size
      const fills = Math.abs(d.is.width - d.box.width) <= EPS_PX || Math.abs(d.is.height - d.box.height) <= EPS_PX;
      const whole = Math.abs(d.is.width - d.file.width) <= EPS_PX && Math.abs(d.is.height - d.file.height) <= EPS_PX;
      expect(fills || whole, where).toBe(true);
    }
  });

  it('is the one sum the painter lays an item\'s picture by', () => {
    const paint = readFileSync(join(ROOT, 'src/ui/paint.ts'), 'utf8');
    expect(paint).toMatch(/import \{[^}]*\bartSize\b[^}]*\} from '\.\/art-size'/);
    const from = paint.indexOf('private art(');
    expect(from).toBeGreaterThan(0);
    const body = paint.slice(from, paint.indexOf('\n  }\n', from));
    expect(body).toContain('artSize(');
    // no sum of its own: the painter divides no side of the box by a side of the file
    expect(body).not.toMatch(/\/\s*texture\.(width|height)/);
  });

  it('would say so were there no cap (the red control: the box\'s share of the file alone, the files at half the size)', () => {
    const uncapped: typeof artSize = (box, file) => {
      const k = Math.min(box.width / file.width, box.height / file.height);
      return { width: file.width * k, height: file.height * k };
    };
    expect(tooLarge(2, uncapped).length).toBeGreaterThan(0);
    expect(tooLarge(2)).toEqual([]);
  });

  it('names every box that is larger than its file: the chest\'s burst and the fourteen whose file is its whole cut (a new one is the lead\'s to rule)', () => {
    const larger = drawn(1).filter((d) => Math.min(d.box.width / d.file.width, d.box.height / d.file.height) > 1 + EPS_PX);
    const scaledDown = (id: string): boolean => {
      const item = recipe.items.find((i) => i.id === id)!;
      return item.box === null || Math.max(item.box[2], item.box[3]) > recipe.max.px;
    };
    // a file that was scaled down holds fewer pixels than its cut: the chest's burst alone asks more of one
    expect(larger.filter((d) => scaledDown(d.a.id) && !RULED_LARGER.test(d.a.file)).map((d) => `${d.a.file}: ${d.a.id}`)).toEqual([]);
    // a file that is its whole cut is all there is: the layouts that ask more of one, MEASURED on Dec 6, 2026
    const whole = larger.filter((d) => !scaledDown(d.a.id));
    expect(whole.filter((d) => !WHOLE_CUT_LARGER.some((w) => w.id === d.a.id && w.layout.test(d.a.file))).map((d) => `${d.a.file}: ${d.a.id}`)).toEqual([]);
    for (const w of WHOLE_CUT_LARGER) expect(whole.some((d) => w.id === d.a.id && w.layout.test(d.a.file)), `${w.id}: the row is stale`).toBe(true);
  });
});
