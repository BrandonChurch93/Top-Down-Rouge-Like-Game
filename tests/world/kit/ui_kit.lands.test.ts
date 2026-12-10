// KIT 134, O2616 (the keeper's row, work/OWED.md: "NO PAINTING OF A LAND AT THE SIZE THE FILES NAME ... STANDS ON
// THE SITE"; the lead's yes of Dec 10, 2026, 7:54 AM MT, kt38: "YES to your order (a) then (b): you build the
// seven lands only on a checkout that holds KIT 132"): THE PAINTINGS OF THE LANDS THE MENUS' PACK DOES NOT HOLD.
//
// SEEN: the menus' pack (public/assets/pictures/pack.json) holds one land, `picture.LA1`. The binder of the saved
// run puts the saved run's own land into the picture of the Resume card and of the panel of the saved run
// (src/ui/binders/resume_panel.ts `showLand`: "The land's picture on the panel and on the card: the picture of the
// saved run's land"), and the page reads the row `picture.<the land's code>` from the menus' pack and then from
// the kit's register (src/ui/menu-pictures.ts `rowAddress`). With a run saved in any land but the first no pack
// held the row, so the card stood a bare plate.
//
// HELD HERE: every land of the data has its picture in one of the two packs and in one alone; each of the kit's
// is the approved key picture of its land whole, at its own size, from a byte copy of references/approved/ held
// to that folder's list of hashes, a piece held with the menus; it is waited for by the screens whose carried
// files lay the saved run's land, no more and no fewer; the page answers its file at every such place of every
// carried file once the binder has named the land; the folder holds what its script writes and nothing else.
// No code, size or name of a land is typed: the lands are the data's, the sizes the pictures' own.
// NOT HELD HERE: a look. The copy is lossy (assets-src/ui-kit/lands/make.py, `QUALITY`); nobody has judged it in
// its place. And the Land view's ground of a land past the first: no code names that land's picture there yet.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAID_BY_CODE, LAYOUTS, ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { pictureOf } from '../../../src/ui/binders/resume_panel';
import { addressOf } from '../../../src/ui/kit-register';
import type { KitRegister } from '../../../src/ui/kit-register';
import { menuPicture, readSheets } from '../../../src/ui/menu-pictures';

type Row = { file: string; size: [number, number]; kind: string; status?: string; hold?: string; bound?: string; take?: string; take_from?: string; take_sha256?: string; awaited_by?: string[]; asked_by?: string[]; copy_of?: string };
type Element = { name?: string; picture?: string; crop?: number[]; children?: Element[] };
type Land = { take: string; take_from: string; take_sha256: string; size: [number, number]; bytes: number; sha256: string };

/** The limit of a test of this file, in ms of the runner's clock (no number of the game): each reads the built kit, the carried files or a picture's head. */
const READS_MS = 60_000;

/** The folder of the lands' copies and its record, written by its script. */
const DIR = 'lands';
const RECORD = 'lands.json';
const SCRIPT = 'make.py';
/** The head of a row's name for a picture laid whole (src/ui/menu-pictures.ts `WHOLE_ROW`). */
const WHOLE = 'picture.';
/** The kind of each, the hold of the menus' pictures, and the word of a copy nobody has judged in its place. */
const KIND = 'piece';
const HOLD = 'menus';
const STATUS = 'not approved';
const SHIPS_AS = '.webp';
/** The approved pictures' folder and its list of hashes. */
const APPROVED = 'references/approved/';
const MANIFEST = 'references/approved/MANIFEST.sha256';
/** The menus' pack, and the folder the site is built from. */
const MENUS_PACK = 'public/assets/pictures/pack.json';
const SITE = 'public';
/**
 * The place of the saved run's land, by the names the carried files give it (src/ui/binders/resume_panel.ts
 * `LAND_PICTURE`: "/^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$/"; src/ui/menu-pictures.ts `CARD`
 * and `TILE`), and the planning's cache a carried file names a picture in (src/ui/menu-pictures.ts `COMPOSED_AT`).
 */
const CARD = /^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$/;
const CACHE = 'art/cache/';

const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { lossless: false }) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row | undefined> }).rows;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, { piece?: string; take?: string; take_from?: string; status?: string } | undefined> }).rows;
const sheets = readSheets(JSON.parse(readFileSync(join(ROOT, MENUS_PACK), 'utf8')));
const laid = LAID_BY_CODE as Record<string, { screens: string[] } | undefined>;
const dir = join(ROOT, SRC, DIR);
const said = (): Record<string, Land> => (JSON.parse(readFileSync(join(dir, RECORD), 'utf8')) as { lands: Record<string, Land> }).lands;

/** The lands of the data whose picture the menus' pack does not hold: the kit's to hold. */
const codes = levels.map((l) => l.code).filter((code): code is string => typeof code === 'string');
const owed = codes.filter((code) => !sheets.some((s) => s.name === `${WHOLE}${code}`));

/** Every node of every carried file, with its screen (the file's folder) and its file. */
function elements(): [string, string, Element][] {
  const out: [string, string, Element][] = [];
  const walk = (screen: string, file: string, e: Element): void => { out.push([screen, file, e]); for (const c of e.children ?? []) walk(screen, file, c); };
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json')) {
      for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')) as { elements?: Element[] }).elements ?? []) walk(d.name, f, e);
    }
  }
  return out;
}
/** The places of the saved run's land: the nodes the binder renames, that lay a picture of the planning's cache whole. */
const places = elements().filter(([, , e]) => typeof e.name === 'string' && CARD.test(e.name) && typeof e.picture === 'string' && e.picture.startsWith(CACHE) && e.crop === undefined);
const waiting = [...new Set(places.map(([screen]) => screen))].sort();

describe('the paintings of the lands the menus\' pack does not hold (O2616)', { timeout: READS_MS }, () => {
  it('holds a picture of every land of the data in one pack and in one alone: the menus\' pack or the kit', () => {
    expect(made.faults).toEqual([]);
    expect(codes.length).toBeGreaterThan(0);
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(codes.length);
    for (const code of codes) {
      const name = `${WHOLE}${code}`;
      expect(sheets.some((s) => s.name === name) !== (parts[name] !== undefined), `${name}: in the menus' pack ${sheets.some((s) => s.name === name)}, in the kit ${parts[name] !== undefined}`).toBe(true);
    }
  });

  it('ships each as the approved key picture of its land whole, at its own size: a piece held with the menus, from a byte copy of the approved picture held to that folder\'s list of hashes', () => {
    const approved = new Map(readFileSync(join(ROOT, MANIFEST), 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => { const at = l.indexOf(' '); return [l.slice(at).trim().replace(/^\*/, ''), l.slice(0, at)] as [string, string]; }));
    const lands = existsSync(join(dir, RECORD)) ? said() : {};
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      const row = parts[name];
      expect(row, name).toBeDefined();
      expect(row!.kind, name).toBe(KIND);
      expect(row!.status, name).toBe(STATUS);
      expect(row!.hold, name).toBe(HOLD);
      expect(row!.file.endsWith(SHIPS_AS), name).toBe(true);
      expect(typeof row!.bound, name).toBe('string');
      expect(row!.copy_of, name).toBeUndefined();
      // The take: a file of the kit, the approved picture of this land byte for byte.
      const kept = record[name]!;
      expect(row!.take, name).toBe(kept.take);
      expect(kept.take_from, name).toBe(`${APPROVED}${basename(kept.take!)}`);
      expect(basename(kept.take!), name).toContain(` ${code} `);
      const take = readFileSync(join(ROOT, SRC, kept.take!));
      expect(sha(take), name).toBe(kept.take_sha256);
      expect(approved.get(basename(kept.take!)), name).toBe(kept.take_sha256);
      // The copy: the script's file as it lies in the folder, of the take's own size.
      const piece = `${DIR}/${name}${SHIPS_AS}`;
      expect(binds[name]!.piece, name).toBe(piece);
      const copy = readFileSync(join(ROOT, SRC, piece));
      expect(sha(made.files.get(row!.file)!), name).toBe(sha(copy));
      expect(row!.size, name).toEqual(sizeOf(take, kept.take));
      expect(sizeOf(copy, piece), name).toEqual(row!.size);
      // The folder's record says the same of it.
      const land = lands[`${name}${SHIPS_AS}`];
      expect(land, name).toBeDefined();
      expect([land!.take, land!.take_from, land!.take_sha256], name).toEqual([kept.take, kept.take_from, kept.take_sha256]);
      expect([land!.size, land!.bytes, land!.sha256], name).toEqual([row!.size, copy.length, sha(copy)]);
    }
  });

  it('is waited for by the screens whose carried files lay the saved run\'s land, no more and no fewer', () => {
    expect(waiting.length).toBeGreaterThan(0);
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      expect([...(laid[name]?.screens ?? [])].sort(), name).toEqual(waiting);
      expect([...(parts[name]?.awaited_by ?? parts[name]?.asked_by ?? [])].sort(), name).toEqual(waiting);
    }
  });

  it('is answered by the page at every place of the saved run\'s land in every carried file, once the binder has named the land: the file of the row, a file of the site', () => {
    const committed = JSON.parse(readFileSync(join(ROOT, SITE, 'assets/ui/kit/register.json'), 'utf8')) as KitRegister;
    expect(places.length).toBeGreaterThan(0);
    let told = 0;
    for (const code of owed) {
      const name = `${WHOLE}${code}`;
      for (const [screen, file, e] of places) {
        // What the binder does to the node (src/ui/binders/resume_panel.ts `showLand`): the land's code in the name and in the picture.
        const m = CARD.exec(e.name!)!;
        const shown = { name: `${m[1]}${code}${m[3]}`, picture: pictureOf(e.picture!, code) };
        const answer = menuPicture(shown, committed, sheets, screen);
        expect(answer?.row, `${screen}/${file}: ${shown.name}`).toBe(name);
        expect(answer?.address ?? null, `${screen}/${file}: ${shown.name}: no pack holds the row, the place stays its plate`).not.toBeNull();
        expect(answer!.address, `${screen}/${file}: ${shown.name}`).toBe(addressOf(parts[name]!.file));
        expect(existsSync(join(ROOT, SITE, answer!.address!)), `${screen}/${file}: ${answer!.address}`).toBe(true);
        told += 1;
      }
    }
    expect(told).toBe(owed.length * places.length);
  });

  it('holds in the folder what the script writes and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual([RECORD, SCRIPT, ...owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`)].sort());
    expect(Object.keys(said()).sort()).toEqual(owed.map((code) => `${WHOLE}${code}${SHIPS_AS}`).sort());
  });

  const pillow = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds every copy what its take gives now, where python3 with Pillow answers', () => {
    const ran = spawnSync('python3', [join(dir, SCRIPT), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).not.toContain('WRONG');
  });
});
