// O2616 IN PART, THE OTHER HALF, A MEASURE AND NO CURE (the kit's builder's row, asked by him on Dec 10, 2026,
// 1:19 PM MT, after tests/lands/look/land-card-pictures-px.test.ts named these places NOT MEASURED): "the land
// pictures under their other names in codex_bestiary, land_rules, land_view, mount_won and world_map. Same
// measure, same print: for each name, the file it reads and its held px, the drawn px (largest and least) in the
// four judged windows at Text 100, 125, 150, the fit, what cover cuts away, and the count drawn larger than cut.
// Say for each screen whether it is composed at all on main 57b00891 or only named in a layout (mount_won waits
// on O2591; world_map's paintings are the lead's word, measure only, I make none). No threshold, no file of
// mine touched."
//
// WHAT IS MEASURED, AND ON WHICH TREE. THE PLACES are every element of a carried file that names a picture of a
// land (`art/cache/<the land's code of the data>...`) and is NOT the saved run's card (that file's `PLACE`, said
// again here as `CARD`): the two files between them walk every such element of the carried layouts. Each is
// grouped by its name with what changes from file to file taken out (the land's code, a counted number, the
// name of the foe or of the land before the words every such name ends with).
// THE BOX of a place is what the game's composer lays for it in its family's judged window at the file's own
// Text size, where it lays one thing; where it lays NOTHING for the element (said per screen and name in the
// print: that is "only named in a layout" on this tree) the box is the file's own, its width and height times
// the window's px for each point. That the two are one where both are had is held below.
// THE FILE IT READS. Over main NONE: the composer laid a plain plate for a picture and told no file of it
// (src/ui/compose.ts, "a picture is a plain plate"), and this file held that no thing laid for a place bore an
// `art`. MENDED (Dec 10, 2026, 5:53 PM MT, the keeper of the look sample, in his own file, at the join the
// lead's sm52 ordered: the scaffold's builder's 137d0104 under this line): over the app's builder's line the
// rule of addresses (src/ui/menu-pictures.ts, asked by src/ui/item-art.ts `artLaid`) tells a file for some of
// these places, so "no file of any" is no longer true and is no longer held. HELD in its stead: where a thing
// laid for a place bears an `art`, its address is the site's own picture of the land that place shows (the row
// `picture.<code>` read below) and that file lies under public/; and one place at least bears one. How many
// bear a file, on which screens and which files, is printed, not held.
// The file the LAYOUT names is the composing's own cache (`art/cache/<code>[_<width>].webp`), which is not on
// the site: its px are UNKNOWN to this tree but the width its name marks. THE PICTURE OF A LAND THE SITE HOLDS
// is the row `picture.<code>`, looked for in the menus' pack and then in the kit's committed register, as the
// card's file reads it (PICK, mine, rule 24: that order, the kit's builder's own words of the page). Every size
// of picture the tree holds is measured in EVERY place, the land it shows aside: the figure asked is what a
// picture of that cut is drawn at there.
// THE FIT is the place's own word, `cover` where it has none (research/round7/compose/SCHEMA.md, Pictures:
// "`cover` (default: fills the box, keeps its shape, crops), `contain` (whole, keeps its shape)"), by the same
// two lines of arithmetic as the card's file. A place with a `crop` ("`[x, y, w, h]` in px of the picture: only
// this piece is used") is measured by its piece: the crop is in px of the cache's picture, so it is carried to a
// held picture by the cache's width, which is the mark of the name where it has one. Where it has none: PICK
// (mine): twice the crop's left and its width, the crop lying in the middle across, which is HELD below of every
// crop whose name does bear a mark and is STATED, not held, of the others. Which spot stays in view (`anchor`)
// moves no px and is not measured.
//
// WHAT IS HELD (green; no threshold and no expected fail: the row asks figures): the places lie in the row's
// five screens and no other; each screen holds one in every family at every Text size its files hold; for each
// the composer lays one plain thing or nothing, and a file it tells is the site's picture of the place's land; a laid box is the file's box; a marked crop lies
// in the middle across; every figure is finite. WHAT IS NOT HELD: the look; the built page and its painter;
// whether the app's road reaches a screen on this tree (a binder of each stands in src/ui/binders, printed);
// what the page will read there when a painting is cut (the World Map's and the Mount won's are not the kit's
// row); the layouts of the packs' screen (src/packs/layouts), which the walk of the carried files does not
// reach; windows other than the four judged.
//
// O2803'S MEASURE, THE LAST CLAUSE (the lead's row of Dec 10, 2026, 1:42 PM MT, sm42): "first say where the
// layouts name them, file and line. Then a table from your places: per screen and window the px at which a lands
// picture is drawn there, how many are held at once, and the bytes loaded (w x h x 4) if each were cut at that px
// from the 1672 x 941 originals, none over the datas shipped_picture_side_max_px ... No look judged, no picture
// cut by you." WHERE: the carried layouts, src/ui/layouts/<screen>/<file>.json, each place's own line printed for
// the first file of each screen (src/data/ui holds none of them). THE ORIGINAL is the largest picture of a land
// this tree holds, read from its row, not typed. TWO CUTS are counted, PICK (mine, rule 24; the row says "cut at
// that px" and not which): THE WHOLE PICTURE made as small as the largest place of that land on the screen draws
// it (the page's fit then cuts it as now; one file serves every place of the land that draws it no larger), and
// THE BOX ALONE (what is seen, a cut of that window and place alone). Either is brought under the data's largest
// side with its shape kept. HELD AT ONCE is counted in one carried file, the fullest of the screen in that
// window: its places, the lands they show, and one picture a land (the whole) or a place (the box). The carried
// files are samples: the bound page shows the ride's own lands in the same places (NOT held here). A place drawn
// LARGER than the original holds is said so; the cut is then of more px than the original has.
//
// No number of the game is typed: lands, rows, sizes, boxes, crops, marks, windows and Text sizes are read. No
// file of the kit's or of src is touched by this file.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { each } from '../../../src/ui/bind';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { composedOf, FAMILIES } from '../../ui/binders/g2-kit';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/** The time the walk of every carried file and the composing, twice, of each place may take, in ms. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
const ROW = 'O2616 (in part, the other names; KIT 134)';
/** The five screens the row names. */
const SCREENS = ['codex_bestiary', 'land_rules', 'land_view', 'mount_won', 'world_map'];
/** The saved run's card, the other file's place (tests/lands/look/land-card-pictures-px.test.ts `PLACE`). */
const CARD = /^(?:tile )?(?:saved run|Resume card) picture, /;
/** A land's picture as a layout names it: the composing's cache, the land's code, and the width its name may mark. */
const CACHED = 'art/cache/';
const MARK = /_(\d+)\.\w+$/;
/** What every name of a foe's or a land's tile ends with, the name before it changing from file to file. */
const TAILS = [' picture painting', ' painting picture'];
/** Where the site's files lie from the repo's root: an address the composer tells is a path under it. */
const SITE = 'public/';
const PICTURES_AT = 'public/assets/pictures/';
const KIT_AT = 'public/assets/ui/';
const NAMED = 'picture.';
const BINDERS_AT = 'src/ui/binders/';
/** The carried layouts, from the repo's root, and the data's largest side of a shipped picture (addendum 028), read by name. */
const LAYOUTS_AT = 'src/ui/layouts/';
const SIDE_MAX = 'shipped_picture_side_max_px';
/** The bytes of one px of a decoded picture (red, green, blue and its alpha), and of a mebibyte for the print. */
const RGBA = 4;
const MIB = 1024 * 1024;
const COVER = 'cover';
const CONTAIN = 'contain';
const NONE = 0;
const ONE = 1;
const TWO = 2;
/** How far two px figures of one box may lie apart and be one (the files write a box to the tenth of a point). */
const HAIR = 0.5;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);

const LANDS: string[] = levels.flatMap((land) => (land.code !== undefined ? [land.code] : []));

interface Place { screen: string; name: string; family: Family; text: number; el: string; kind: string; picture: string; mark: number | null; fit: string; crop: number[] | null; width: number; height: number; laid: boolean; cut: boolean }
interface Held { land: string; from: string; file: string; width: number; height: number }
interface Borne { at: string; screen: string; land: string; address: string }
interface Read { places: Place[]; held: Held[]; lacking: string[]; lost: string[]; apart: string[]; files: Borne[] }

/** What the composer lays for one element alone: the items of the file that are not there with that element taken out. */
function laidFor(file: LayoutFile, name: string): Item[] {
  const bare = structuredClone(file.elements).filter((el) => el.name !== name);
  for (const el of each(bare)) if (el.children !== undefined) el.children = el.children.filter((kid) => kid.name !== name);
  const kit = { cut: (part: string): boolean => COMMITTED.parts[part] !== undefined };
  const without = new Map<string, number>();
  for (const item of composedOf(file, bare, kit).items) { const key = JSON.stringify(item); without.set(key, (without.get(key) ?? NONE) + ONE); }
  return composedOf(file, file.elements, kit).items.filter((item) => { const key = JSON.stringify(item); const left = without.get(key) ?? NONE; if (left > NONE) { without.set(key, left - ONE); return false; } return true; });
}

/** A place's name with what changes from file to file taken out. */
function kindOf(name: string): string {
  const tail = TAILS.find((end) => name.endsWith(end));
  if (tail !== undefined) return `<its name>${tail}`;
  return LANDS.reduce((said, land) => said.replaceAll(land, '<land>'), name).replace(/\d+/g, '<n>');
}

let made: Read | null = null;
function read(): Read {
  if (made !== null) return made;
  const places: Place[] = [];
  const [lost, apart]: [string[], string[]] = [[], []];
  const files: Borne[] = [];
  const ofALand = (el: LayoutElement): boolean => el.picture !== undefined && el.picture.startsWith(CACHED) && LANDS.some((land) => el.picture!.slice(CACHED.length).startsWith(land));
  for (const held of screenFolders().flatMap((folder) => layoutsOf(folder))) {
    if (!Array.isArray(held.file.elements)) continue;
    const family = held.file.shape as Family;
    for (const el of each(held.file.elements)) {
      if (!ofALand(el) || CARD.test(el.name)) continue;
      const at = `${held.screen}/${held.name}: "${el.name}"`;
      const laid = laidFor(held.file, el.name);
      const [, , wide, high] = el.box as number[];
      const pt = referenceSize(family).pxPerPt;
      const own = { width: wide! * pt, height: high! * pt };
      const plate = laid[NONE];
      if (laid.length > ONE || (plate !== undefined && plate.kind === 'text')) { lost.push(`${at}: ${laid.length} things are laid`); continue; }
      if (plate !== undefined) {
        if (plate.art !== undefined) files.push({ at, screen: held.screen, land: LANDS.find((land) => el.picture!.slice(CACHED.length).startsWith(land))!, address: plate.art.address });
        if (Math.abs(plate.rect.width - own.width) > HAIR || Math.abs(plate.rect.height - own.height) > HAIR) apart.push(`${at}: laid ${plate.rect.width} x ${plate.rect.height}, the file's ${own.width} x ${own.height}`);
      }
      const box = plate !== undefined ? plate.rect : own;
      const mark = MARK.exec(el.picture!)?.[ONE];
      places.push({ screen: held.screen, name: held.name, family, text: held.file.text_scale ?? ONE, el: el.name, kind: kindOf(el.name), picture: el.picture!, mark: mark === undefined ? null : Number(mark), fit: el.fit ?? COVER, crop: el.crop ?? null, width: box.width, height: box.height, laid: plate !== undefined, cut: plate?.clip !== undefined });
    }
  }
  const pack = JSON.parse(readFileSync(here(`${PICTURES_AT}pack.json`), 'utf8')) as { sheets: { file: string; name: string; width: number; height: number }[] };
  const held: Held[] = [];
  const lacking: string[] = [];
  for (const land of LANDS) {
    const sheet = pack.sheets.find((one) => one.name === `${NAMED}${land}`);
    const part = COMMITTED.parts[`${NAMED}${land}`];
    if (sheet !== undefined) held.push({ land, from: 'the menus\' pack', file: `${PICTURES_AT}${sheet.file}`, width: sheet.width, height: sheet.height });
    else if (part !== undefined) held.push({ land, from: 'the kit\'s register', file: `${KIT_AT}${part.file}`, width: part.size[NONE]!, height: part.size[ONE]! });
    else lacking.push(land);
  }
  made = { places, held, lacking, lost, apart, files };
  return made;
}

/** The width of the cache's picture a crop is written in: the mark of the name, else (the PICK of the header) the crop taken as lying in the middle across. */
const cacheWide = (p: Place): number => p.mark ?? TWO * p.crop![NONE]! + p.crop![TWO]!;

/** How a picture of `pw` by `ph` px is drawn in a place: the px it is drawn at for each of its own, the px of the whole picture so drawn, and the share of it the box leaves out, across and down. */
function drawn(p: Place, pw: number, ph: number): { scale: number; width: number; height: number; across: number; down: number } {
  // The piece that is fitted: the whole picture, or the crop carried from the cache's px to this picture's.
  const [, , cw, ch] = p.crop ?? [NONE, NONE, pw, ph];
  const carry = p.crop === null ? ONE : pw / cacheWide(p);
  const [sx, sy] = [p.width / (cw! * carry), p.height / (ch! * carry)];
  const scale = p.fit === CONTAIN ? Math.min(sx, sy) : Math.max(sx, sy);
  const [width, height] = [pw * scale, ph * scale];
  return { scale, width, height, across: Math.max(NONE, ONE - p.width / width), down: Math.max(NONE, ONE - p.height / height) };
}

const px = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const share = (n: number): string => n.toFixed(3);
const pct = (n: number): string => `${(n * 100).toFixed(1)} %`;
const told = <T,>(all: T[]): string => [...new Set(all)].join(', ');

describe(`${ROW}: a land's picture where a carried file names it and it is not the saved run's card, the px it is drawn at against the px it holds`, () => {
  it('finds the places in the row\'s five screens and no other, each screen in every family at every Text size its files hold, each with a box and one of the two fits', () => {
    const r = read();
    expect(r.lost).toEqual([]);
    expect([...new Set(r.places.map((p) => p.screen))].sort()).toEqual([...SCREENS].sort());
    const texts = [...new Set(r.places.map((p) => p.text))];
    for (const screen of SCREENS) for (const family of FAMILIES) for (const text of texts) expect(r.places.some((p) => p.screen === screen && p.family === family && p.text === text), `${screen} on the ${family} at Text ${text}`).toBe(true);
    for (const p of r.places) {
      expect([COVER, CONTAIN], `${p.screen}/${p.name}`).toContain(p.fit);
      expect(p.width).toBeGreaterThan(NONE);
      expect(p.height).toBeGreaterThan(NONE);
    }
  }, WALK_MS);

  it('the composer lays one plain thing or nothing for each; a file it tells for one is the site\'s picture of the land that place shows, and it tells one somewhere; a laid box is the file\'s own box in the window\'s px; a crop whose picture bears a mark lies in the middle across', () => {
    const r = read();
    const astray = r.files.filter((b) => { const h = r.held.find((one) => one.land === b.land); return h === undefined || h.file !== `${SITE}${b.address}` || !existsSync(here(h.file)); });
    expect(astray.map((b) => `${b.at}: ${b.address}`)).toEqual([]);
    expect(r.files.length).toBeGreaterThan(NONE);
    expect(r.apart).toEqual([]);
    const marked = r.places.filter((p) => p.crop !== null && p.mark !== null);
    expect(marked.length).toBeGreaterThan(NONE);
    for (const p of marked) expect(Math.abs(TWO * p.crop![NONE]! + p.crop![TWO]! - p.mark!), `${p.screen}/${p.name}: "${p.el}"`).toBeLessThanOrEqual(ONE);
  }, WALK_MS);

  it('prints the figures the row owes: by screen and name what the layout names and what is laid, and by window and Text size the box and, for each size of picture the tree holds, the px it is drawn at there, the share of its own px, and what the fit leaves out', () => {
    const r = read();
    const sizes = new Map<string, Held[]>();
    for (const h of r.held) { const key = `${h.width} x ${h.height}`; sizes.set(key, [...(sizes.get(key) ?? []), h]); }
    const lines: string[] = [
      `the pictures of the lands this tree holds: ${[...sizes].map(([key, hs]) => `${hs.map((h) => h.land).join(', ')} at ${key} px (${told(hs.map((h) => h.from))}: ${hs[NONE]!.file}${hs.length > ONE ? ` to ${hs[hs.length - ONE]!.file}` : ''})`).join('; ')}; lands with no row here: ${r.lacking.length === NONE ? 'none' : r.lacking.join(', ')}`,
      `the file a place reads on this tree: the thing laid bears a file in ${r.files.length} of the ${r.places.length} places${r.files.length === NONE ? '' : ` (${[...new Set(r.files.map((b) => b.screen))].map((screen) => `${screen} ${r.files.filter((b) => b.screen === screen).length}`).join(', ')}: ${told(r.files.map((b) => b.address))}, of ${SITE})`}, the others none; the layouts name ${told(r.places.map((p) => p.picture.slice(CACHED.length).replace(LANDS.find((land) => p.picture.slice(CACHED.length).startsWith(land))!, '<land>')))} of ${CACHED} (the composing's cache, not on the site; px UNKNOWN but the width so marked)`,
    ];
    const over = new Map<string, number>();
    for (const screen of SCREENS) {
      const on = r.places.filter((p) => p.screen === screen);
      const plates = on.filter((p) => p.laid).length;
      lines.push(`${screen}: ${on.length} places; the composer lays a plain plate for ${plates} and nothing for ${on.length - plates}; a binder ${existsSync(here(`${BINDERS_AT}${screen}.ts`)) ? 'stands' : 'does not stand'} at ${BINDERS_AT}${screen}.ts`);
      for (const kind of [...new Set(on.map((p) => p.kind))]) {
        const ofKind = on.filter((p) => p.kind === kind);
        const crops = ofKind.filter((p) => p.crop !== null);
        lines.push(`  "${kind}": ${ofKind.length} places, laid as a plate ${ofKind.filter((p) => p.laid).length} (${ofKind.filter((p) => p.cut).length} of them cut by a window of their own), nothing laid ${ofKind.filter((p) => !p.laid).length}; fit ${told(ofKind.map((p) => p.fit))}; lands ${told(ofKind.map((p) => LANDS.find((land) => p.picture.slice(CACHED.length).startsWith(land))!))}; with a crop ${crops.length}${crops.length === NONE ? '' : ` (the cache's width by the name's mark in ${crops.filter((p) => p.mark !== null).length}, by the crop in the middle, STATED, in ${crops.filter((p) => p.mark === null).length}: ${told(crops.filter((p) => p.mark === null).map((p) => px(cacheWide(p))))} px)`}`);
        for (const family of FAMILIES) {
          const ref = referenceSize(family);
          // One line for each run of Text sizes that say the same.
          const said = new Map<string, number[]>();
          for (const text of [...new Set(ofKind.map((p) => p.text))].sort((a, b) => a - b)) {
            const mine = ofKind.filter((p) => p.family === family && p.text === text).sort((a, b) => a.width * a.height - b.width * b.height);
            if (mine.length === NONE) continue;
            const [least, most] = [mine[NONE]!, mine[mine.length - ONE]!];
            const parts: string[] = [`box ${least.width === most.width && least.height === most.height ? `${px(most.width)} x ${px(most.height)} px` : `from ${px(least.width)} x ${px(least.height)} to ${px(most.width)} x ${px(most.height)} px`}`];
            for (const [key, hs] of sizes) {
              const all = mine.map((p) => ({ p, d: drawn(p, hs[NONE]!.width, hs[NONE]!.height) })).sort((a, b) => a.d.scale - b.d.scale);
              const [lo, hi] = [all[NONE]!, all[all.length - ONE]!];
              const larger = all.filter((one) => one.d.scale > ONE).length;
              over.set(key, (over.get(key) ?? NONE) + larger);
              for (const one of all) expect(Number.isFinite(one.d.scale) && one.d.scale > NONE).toBe(true);
              const one = (x: (typeof all)[number]): string => `${px(x.d.width)} x ${px(x.d.height)} px, ${share(x.d.scale)} of its own, left out ${pct(x.d.across)} across and ${pct(x.d.down)} down`;
              parts.push(`a ${key}: the most ${one(hi)}${lo.d.scale === hi.d.scale ? '' : `; the least ${one(lo)}`}; larger than cut in ${larger} of ${all.length}`);
            }
            const line = parts.join(' | ');
            said.set(line, [...(said.get(line) ?? []), Math.round(text * 100)]);
          }
          for (const [line, texts] of said) lines.push(`    ${family}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px, Text ${texts.join(', ')}: ${line}`);
        }
      }
    }
    console.log(`${ROW}, MEASURED (the px of each family's judged window; ${r.places.length} places; drawn larger than the picture holds: ${[...over].map(([key, n]) => `a ${key} in ${n}`).join(', ')}, counted over every window and Text size):\n${lines.join('\n')}`);
    expect(r.held.length).toBeGreaterThan(NONE);
  }, WALK_MS);

  it('O2803\'s measure: prints where the layouts name the pictures and, by screen and window, the px a land\'s picture is drawn at, how many are held at once and the bytes of them cut at that px from the largest picture of a land the tree holds, no side over the data\'s largest side of a shipped picture', () => {
    const r = read();
    const cap = settingNumber(SIDE_MAX);
    const from = [...r.held].sort((a, b) => b.width * b.height - a.width * a.height)[NONE]!;
    const landOf = (p: Place): string => LANDS.find((land) => p.picture.slice(CACHED.length).startsWith(land))!;
    /** A cut of w by h px in whole px, brought under the cap with its shape kept. */
    const under = (w: number, h: number): { w: number; h: number; capped: boolean } => {
      const f = Math.min(ONE, cap / Math.max(w, h));
      return { w: Math.max(ONE, Math.round(w * f)), h: Math.max(ONE, Math.round(h * f)), capped: f < ONE };
    };
    const bytes = (cut: { w: number; h: number }): number => cut.w * cut.h * RGBA;
    const told2 = (n: number): string => `${n.toLocaleString('en-US')} bytes (${(n / MIB).toFixed(1)} MiB)`;
    const lines: string[] = [];
    // WHERE THE LAYOUTS NAME THEM: the first carried file of each screen, each place's own line.
    for (const screen of SCREENS) {
      const on = r.places.filter((p) => p.screen === screen);
      const files = [...new Set(on.map((p) => p.name))].sort();
      const first = files[NONE]!;
      const text = readFileSync(here(`${LAYOUTS_AT}${screen}/${first}`), 'utf8').split('\n');
      const at = text.flatMap((line, i) => (line.includes(`"${CACHED}`) && LANDS.some((land) => line.includes(`"${CACHED}${land}`)) ? [`l.${i + ONE} ${line.trim().replace(/,$/, '')}`] : []));
      expect(at.length, `${screen}/${first}`).toBeGreaterThan(NONE);
      lines.push(`WHERE, ${screen}: ${files.length} files of ${LAYOUTS_AT}${screen}/ name ${on.length} places; the first, ${LAYOUTS_AT}${screen}/${first}: ${at.join('; ')}`);
    }
    lines.push(`THE TABLE (the original: ${from.land}, ${from.width} x ${from.height} px, ${from.file}; no side over ${SIDE_MAX}, ${cap} px; bytes are width x height x ${RGBA}):`);
    let most = NONE;
    for (const screen of SCREENS) for (const family of FAMILIES) {
      const ref = referenceSize(family);
      const on = r.places.filter((p) => p.screen === screen && p.family === family);
      const all = on.map((p) => ({ p, d: drawn(p, from.width, from.height) })).sort((a, b) => a.d.scale - b.d.scale);
      const [lo, hi] = [all[NONE]!, all[all.length - ONE]!];
      for (const one of all) expect(Number.isFinite(one.d.scale) && one.d.scale > NONE, `${screen}/${one.p.name}`).toBe(true);
      // One carried file is one screen as it stands at once.
      const files = [...new Set(on.map((p) => p.name))].map((name) => {
        const mine = all.filter((one) => one.p.name === name);
        const lands = [...new Set(mine.map((one) => landOf(one.p)))];
        const whole = lands.map((land) => { const big = mine.filter((one) => landOf(one.p) === land).at(-ONE)!; return bytes(under(big.d.width, big.d.height)); }).reduce((sum, n) => sum + n, NONE);
        const boxes = [...new Set(mine.map((one) => { const cut = under(one.p.width, one.p.height); return `${landOf(one.p)}|${cut.w}|${cut.h}`; }))].map((key) => { const [, w, h] = key.split('|'); return bytes({ w: Number(w), h: Number(h) }); }).reduce((sum, n) => sum + n, NONE);
        return { name, places: mine.length, lands: lands.length, whole, boxes };
      }).sort((a, b) => a.whole - b.whole || a.boxes - b.boxes);
      const full = files.at(-ONE)!;
      const cutHi = under(hi.d.width, hi.d.height);
      const boxHi = [...on].sort((a, b) => a.width * a.height - b.width * b.height).at(-ONE)!;
      const cutBox = under(boxHi.width, boxHi.height);
      for (const cut of [cutHi, cutBox]) expect(Math.max(cut.w, cut.h), `${screen} on the ${family}`).toBeLessThanOrEqual(cap);
      most = Math.max(most, full.whole);
      const larger = all.filter((one) => one.d.scale > ONE).length;
      lines.push(`${screen} | ${family}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px | the whole picture drawn at the most ${px(hi.d.width)} x ${px(hi.d.height)} px (${share(hi.d.scale)} of the original's px${hi.d.scale > ONE ? ', LARGER than it holds' : ''}), the least ${px(lo.d.width)} x ${px(lo.d.height)} px; larger than the original in ${larger} of ${all.length} places | cut at the most: ${cutHi.w} x ${cutHi.h} px${cutHi.capped ? ' (brought under the largest side)' : ''}, ${told2(bytes(cutHi))} | the largest box alone ${cutBox.w} x ${cutBox.h} px, ${told2(bytes(cutBox))} | held at once in the fullest file (${full.name}): ${full.places} places of ${full.lands} lands; whole pictures ${told2(full.whole)}; boxes alone ${told2(full.boxes)}`);
    }
    expect(most).toBeGreaterThan(NONE);
    console.log(`O2803 (the measure; the lead's sm42), MEASURED on the carried layouts, no picture cut and no look judged:\n${lines.join('\n')}`);
  }, WALK_MS);
});
