// HOW LARGE THE GAME DRAWS EACH PICTURE OF THE KIT, MEASURED BY THE GAME'S OWN COMPOSER (the lead's ask of Dec 5,
// 2026, 1:53 AM MT: "a picture's cut may not go under the widest size it is drawn at in ANY window the game is
// shown or recorded in, and those are more than the four: the stores' captures are real runs at 2752 by 2064 px
// and 1290 by 2796 px (game-plan/STORES.md section 9, never a scaled picture), and the film's window is
// Brandon's to pick before the final render and his standing preference is 4K, the wide layout doubled ...
// one more column in BASE-TABLE.md for every file, the widest draw in px over the four windows, the stores'
// sizes of section 9 and a wide window of 3840 by 2160, and beside it the px the file has over that; MEASURED
// from the layouts, the script's --check holding it").
//
// Read by pipeline/art/ui_kit.base_table.mjs. Nothing is written here and nothing of the kit changes.
//
// THE MEASURE. Every carried layout is composed by the game's own code (src/ui/compose.ts `compose`, loaded
// through vite as the kit's stills tool loads the page) in every window of its family, and every picture the
// composed page holds is laid by the game's own rule (src/ui/kit-register.ts `lay`, `floorOf`, `wellShape`;
// src/ui/beside.ts `iconWidth`) on the kit's register as built here. What is kept for a file is the largest
// SCALE it is drawn at: px of the screen for one px of the file. A whole picture: its drawn width over its own.
// A frame or a plate (cut in slices, its middle stretched by design): the scale of its corners and caps. A
// floor (laid at its own scale and cropped): that scale, and beside it how much of the file is ever shown.
// "The widest draw" of a file is its own width times that scale; a scale under 1 means the file holds more px
// than any window shows of it.
// WHERE THE PAGE DRAWS NO PICTURE YET, the same rule lays the picture in the box it will stand in, and the draw
// says so (`HOW`): a picture a carried layout holds only as a stand-in (ui_kit.mjs OFFERED: the chest seen from
// the front, the divider's arm and star) in the stand-in's own box; a part the record's composer draws for an
// element's role with no part named (ui_kit.mjs ROLED; research/round7/compose/compose.py l.1307 to l.1319: the
// toggle's track on the element's box, the slider's groove as high as the family's `sizes.slider.groove`, the
// knob a square of the family's `sizes.<role>.knob`, src/data/ui/rules.json). A picture no carried layout
// draws or stands in for has no scale and says so.
//
// THE WINDOWS. The four judged windows (config/showcase.json `windows`). The stores' captures, read from the
// plan's own sentences (game-plan/STORES.md, `STORES_PHONES`, `STORES_IPAD`): the phones' with the pt the plan
// gives; PICKS: the iPad's capture at the iPad family's own px a pt, and each store window with the system's
// insets of the family's reference window (the plan names none). The film's wide window: the computer's
// reference window times `FILM_TIMES` (the lead's "a wide window of 3840 by 2160 ... the wide layout doubled").
// A layout is composed in the windows the window rule (src/ui/window-rule.ts `layoutWindow`) gives its family.
// Reads no clock and no random number.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { LAYOUTS, OFFERED, PLACED, placedAt, roledOf } from './ui_kit.mjs';

const SHOWCASE = 'config/showcase.json';
const STORES = 'game-plan/STORES.md';
const RULES = 'src/data/ui/rules.json';
/** The knob the record's composer lays on a slider and on a toggle (compose.py l.1311, l.1319). */
const KNOB = 'knob.round';
/** What tests/world/kit/stills.mjs `--as` takes from an element it answers as a part (its `BY_CODE`). */
const AS_BY_CODE = ['fill', 'stroke', 'stroke_w', 'cut'];
/** How a draw was measured, the surest first: one of the surer kind is kept before a larger of a less sure. */
export const HOW = ['composed', 'stand-in', 'role'];
/** The plan's sentence of the phones' two captures, and of the iPad's (game-plan/STORES.md section 9). */
const STORES_PHONES = /captured twice, each a real run: at (\d+) by (\d+) px on a (\d+) by (\d+) pt window and at (\d+) by (\d+) px on a (\d+) by (\d+) pt window/;
const STORES_IPAD = /The iPad's are captured sideways, at (\d+) by (\d+) px/;
/** The film's wide window: the computer's reference window this many times (the lead, Dec 5, 2026, 1:53 AM MT). */
const FILM_TIMES = 2;
/** The four judged windows are of this kind; the others are named by where they come from. */
export const KINDS = ['judged', 'stores', 'film'];
/** The word of a place that is a line of words with the icon beside it (the line's box, not the icon's). */
export const WORDS = 'words';
/**
 * A PLATE DRAWN WITH NO RUN LEFT (the lead's yes of Dec 5, 2026, 5:12 AM MT: "the test that lists every place
 * where a plate of the kit is drawn with no run left"). The painter's rule (src/ui/kit-register.ts `lay`: "A box
 * smaller than its corners draws them smaller, so no corner lies over another") gives a plate the scale of its
 * box's height, and a smaller one where the box is narrower than its two caps at that scale: then the caps are
 * squeezed and meet, the last column of the left against the first of the right, with nothing of the run between
 * (found on the sheet of the enlarged pictures: a step in the gold band of the plain dark pill). `NONE`: the run
 * left in px of the picture under which there is none (the sum is of floats; no size of the game).
 */
const NONE = 1e-6;

/** The windows the game is shown or recorded in, each as the window rule lays it. */
export function windowsOf(root, W) {
  const out = [];
  const add = (name, kind, spec) => { const lay = W.layoutWindow(spec); out.push({ name, kind, spec, lay, family: lay.family }); };
  const judged = JSON.parse(readFileSync(join(root, SHOWCASE), 'utf8')).windows;
  for (const [key, w] of Object.entries(judged)) if (w !== null && typeof w === 'object') add(`${w.width} x ${w.height}`, KINDS[0], W.referenceWindow(key, { width: w.width, height: w.height }));
  const plan = readFileSync(join(root, STORES), 'utf8');
  const phones = STORES_PHONES.exec(plan), ipad = STORES_IPAD.exec(plan);
  if (!phones || !ipad) throw new Error(`${STORES} no longer holds the sentences of the stores' captures this script reads`);
  /** A touch window: the family the rule gives it with that family's own reference insets. */
  const touch = (width, height, deviceScale) => {
    for (const family of W.TOUCH_FAMILIES) {
      const spec = { name: null, width, height, deviceScale: deviceScale ?? W.referenceSize(family).pxPerPt, touch: true, insets: W.referenceInsets(family) };
      if (Number.isInteger(width / spec.deviceScale) && W.layoutWindow(spec).family === family) return spec;
    }
    throw new Error(`the window ${width} x ${height} is laid as no touch family with that family's own insets`);
  };
  const seen = new Set(out.map((w) => w.name));
  for (const [w, h, pw] of [[phones[1], phones[2], phones[3]], [phones[5], phones[6], phones[7]]].map((r) => r.map(Number))) {
    if (!seen.has(`${w} x ${h}`)) add(`${w} x ${h}`, KINDS[1], touch(w, h, w / pw));
  }
  add(`${Number(ipad[1])} x ${Number(ipad[2])}`, KINDS[1], touch(Number(ipad[1]), Number(ipad[2]), undefined));
  const ref = W.referenceSize('computer');
  add(`${ref.width * ref.pxPerPt * FILM_TIMES} x ${ref.height * ref.pxPerPt * FILM_TIMES}`, KINDS[2], { name: null, width: ref.width * ref.pxPerPt * FILM_TIMES, height: ref.height * ref.pxPerPt * FILM_TIMES, deviceScale: ref.pxPerPt, touch: false, insets: W.referenceInsets('computer') });
  return out;
}

/**
 * @returns {Promise<{ windows: { name: string, kind: string, family: string, pxPerUnit: number, width: number, height: number }[], draws: Map<string, { judged: Draw | null, all: Draw | null, shown?: [number, number] }> }>}
 * where a Draw is { scale, window, layout, how, rect? }: the largest scale of the file in the judged windows, and in all
 * (of the surest kind of measure there is for it, HOW); `windows` holds the same for each window by its name,
 * `rect` is the box of the element that draws it there, in px of the window, where the page gives it a place, and
 * `places` every layout that gives it a place (its largest there), by the window's name and the layout's.
 * `layouts`: every layout that draws it in any window, place or none, to the surest kind of measure there (KIT 107).
 * `plates`: every place a composed page draws a plate not turned ({ part, window, kind, layout, rect, scale: a px of the picture drawn as so many of the window, run: the px of the picture left between its caps }).
 * `noRun`: every place a composed page draws a plate with no run left between its caps ({ part, file, window, kind, layout, rect: the element's box in px of the window }).
 */
export async function drawsOf(root, made) {
  const server = await createServer({ configFile: join(root, 'vite.config.ts'), root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const loaded = [];
    for (const m of ['compose', 'kit-register', 'window-rule', 'words', 'beside']) loaded.push(await server.ssrLoadModule(`/src/ui/${m}.ts`));
    const [C, K, W, Wd, B] = loaded;
    // The table of the faces' widths comes before a page is laid, as the game waits on it (src/ui/own-words.ts `widths`).
    await (await server.ssrLoadModule('/src/ui/own-words.ts')).widths();
    const read = K.readRegister(JSON.parse(JSON.stringify(made.register)));
    // (A row's word of its window is a fault to a reader older than the word: it reads the row without it, which changes no size.)
    const register = read.register;
    const windows = windowsOf(root, W);
    const fileOf = (address) => address.slice(K.PACK.length);
    const draws = new Map();
    // (Every place a composed page draws a plate with no run left: NONE above. A turned plate is not read: none is drawn so.)
    const noRun = [];
    const plates = [];
    const sizes = JSON.parse(readFileSync(join(root, RULES), 'utf8')).shapes;
    let how = HOW[0];
    const keep = (file, scale, win, layout, shown, rect, words = false) => {
      if (!(scale > 0)) return;
      const d = draws.get(file) ?? { judged: null, all: null, windows: {} };
      // (`rect`: the box of the element that draws it, in px of the window, where the page gives it one: a proof finds the picture on a still by it.)
      // (`in: 'words'`: an icon beside a line of words: the box is the line's, the icon stands somewhere in it.)
      const at = { scale, window: win.name, layout, how, ...(rect ? { rect: [rect.x, rect.y, rect.width, rect.height] } : {}), ...(rect && words ? { in: WORDS } : {}) };
      const more = (was) => was === null || HOW.indexOf(how) < HOW.indexOf(was.how) || (how === was.how && scale > was.scale);
      if (win.kind === KINDS[0] && more(d.judged)) d.judged = at;
      if (more(d.all)) d.all = at;
      if (more(d.windows[win.name] ?? null)) d.windows[win.name] = at;
      // Every layout that gives it a place, by window: the largest of each.
      if (rect) { const key = `${win.name}\n${layout}`; const was = (d.places ??= {})[key]; if (was === undefined || scale > was.scale) d.places[key] = at; }
      // KIT 107: every layout that draws it at all, with the surest kind of measure there (a place or none): read by the base table's
      // line that no ride's screen draws a picture the ride has let go.
      { const was = (d.layouts ??= {})[layout]; if (was === undefined || HOW.indexOf(how) < HOW.indexOf(was)) d.layouts[layout] = how; }
      if (shown) d.shown = [Math.max(d.shown?.[0] ?? 0, shown[0]), Math.max(d.shown?.[1] ?? 0, shown[1])];
      draws.set(file, d);
    };
    /** The scale of a floor's tiles and how far into the file they reach. */
    const tiled = (address, tiles, win, layout, rect) => {
      if (tiles.length === 0) return;
      const t = tiles[0];
      keep(fileOf(address), t.rect.width / t.source.width, win, layout, [Math.max(...tiles.map((x) => x.source.x + x.source.width)), Math.max(...tiles.map((x) => x.source.y + x.source.height))], rect);
    };
    // (`place`: the box a proof finds the picture by; null where the page gives it none; `words`: the box is a line of words' and the icon stands in it.)
    const laid = (piece, rect, win, layout, place = rect, words = false) => {
      const l = K.lay(register, piece, rect);
      const box = place ?? undefined;
      if (l.kind === 'slices') keep(fileOf(l.address), l.scale, win, layout, undefined, box, words);
      if (l.kind === 'slices' && how === HOW[0] && register.parts[l.part].kind === 'plate' && register.parts[l.part].turned !== true) plates.push({ part: l.part, window: win.name, kind: win.kind, layout, rect: [rect.x, rect.y, rect.width, rect.height], scale: l.scale, run: l.width - l.cut.left - l.cut.right });
      if (l.kind === 'slices' && how === HOW[0] && register.parts[l.part].kind === 'plate' && register.parts[l.part].turned !== true && !(l.width - l.cut.left - l.cut.right > NONE)) noRun.push({ part: l.part, file: fileOf(l.address), window: win.name, kind: win.kind, layout, rect: [rect.x, rect.y, rect.width, rect.height] });
      else if (l.kind === 'whole') { const row = register.parts[l.part]; const [w, h] = row.turned === true ? [row.size[1], row.size[0]] : row.size; keep(fileOf(l.address), Math.max(l.width / w, l.height / h), win, layout, undefined, box, words); }
      else if (l.kind === 'tiles') tiled(l.address, l.tiles, win, layout, box);
      const floor = K.floorOf(register, piece, rect);
      if (floor !== null && floor.address !== null) tiled(floor.address, floor.tiles, win, layout, box);
    };
    const offered = Object.entries(OFFERED);
    const placed = Object.entries(PLACED);
    for (const d of readdirSync(join(root, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      for (const f of readdirSync(join(root, LAYOUTS, d.name)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json').sort()) {
        const file = JSON.parse(readFileSync(join(root, LAYOUTS, d.name, f), 'utf8'));
        const layout = `${d.name}/${f.slice(0, -'.json'.length)}`;
        for (const win of windows.filter((w) => w.family === file.shape)) {
          const options = { overScene: false, words: Wd.words, nameOf: Wd.nameOf, deviceScale: win.spec.deviceScale, cut: (p) => register.parts[p] !== undefined, well: (piece, rect) => K.wellOf(register, piece, rect), iconWidth: (piece, h) => B.iconWidth(register, piece, h) };
          how = HOW[0];
          const page = C.compose(file, win.lay, options);
          for (const item of page.items) {
            if (item.kind === 'text') {
              if (item.icon !== undefined) laid(item.icon.piece, { x: 0, y: 0, width: B.iconWidth(register, item.icon.piece, item.icon.h), height: item.icon.h }, win, layout, item.rect, true);
              continue;
            }
            if (item.piece !== undefined) laid(item.piece, item.rect, win, layout);
            // A well's shape, and the rim of a track that has one (the painter lays the rim as the track is laid: `rimOf`).
            if (item.well !== undefined) for (const shape of [K.wellShape(register, item.well.piece, item.well.rect), K.rimOf(register, item.well.piece, item.well.rect)]) { if (shape !== null && shape.kind === 'slices') keep(fileOf(shape.address), shape.scale, win, layout); else if (shape !== null) { const row = register.parts[shape.part]; keep(fileOf(shape.address), shape.width / row.size[0], win, layout); } }
          }
          // A picture the layout holds only as a stand-in (OFFERED): laid in the stand-in's own box.
          const k = win.lay.pxPerUnit;
          const pt = k * W.unitsPerPt(win.family);
          const box = (w, h) => ({ x: 0, y: 0, width: w * k, height: h * k });
          const walk = (e) => {
            how = HOW[1];
            if (typeof e.note === 'string' && Array.isArray(e.box)) for (const [name, notes] of offered) if (register.parts[name] !== undefined && notes.some((n) => e.note.startsWith(n))) laid({ part: name, pt }, box(e.box[2], e.box[3]), win, layout, null);
            // A picture of a rider's or a mount's place (PLACED): the body whole in the element's box as a piece is laid, the
            // portrait to cover it (the layouts' `fit: cover`: the larger of the two scales, cut at the box's edge).
            if (typeof e.picture === 'string' && Array.isArray(e.box)) for (const [name, mark] of placed) {
              const row = register.parts[name];
              if (row === undefined || !placedAt(e, mark, d.name)) continue;
              const b = box(e.box[2], e.box[3]);
              if (mark.crop === true) keep(fileOf(K.lay(register, { part: name, pt }, b).address), Math.max(b.width / row.size[0], b.height / row.size[1]), win, layout);
              else laid({ part: name, pt }, b, win, layout, null);
            }
            // A part the record's composer draws for the element's role (ROLED) and its knob.
            how = HOW[2];
            const roled = Array.isArray(e.box) ? roledOf(e) : null;
            if (roled !== null) {
              const of = sizes[win.family].sizes[e.role];
              for (const state of roled.states) {
                const name = state === undefined ? roled.part : register.parts[roled.part]?.states?.[state] ?? roled.part;
                if (register.parts[name] !== undefined) laid({ part: name, pt }, box(e.box[2], of.groove ?? e.box[3]), win, layout, null);
              }
              if (of.knob !== undefined && register.parts[KNOB] !== undefined) laid({ part: KNOB, pt }, box(of.knob, of.knob), win, layout, null);
            }
            for (const c of e.children ?? []) walk(c);
          };
          for (const e of file.elements ?? []) walk(e);
          // WHERE A STAND-IN'S PICTURE WOULD STAND (for a proof alone; no measure reads it): the same layout with
          // each stand-in of ONE picture answered as that picture, as tests/world/kit/stills.mjs `--as` answers
          // it (the element's fill and line by code gone, its `part` named), composed again: the place of the
          // piece is the place the game's painter gives it in that trial.
          const as = JSON.parse(JSON.stringify(file));
          const stood = new Set();
          const answer = (e) => {
            if (typeof e.note === 'string' && Array.isArray(e.box)) {
              const of = offered.filter(([name, notes]) => register.parts[name] !== undefined && notes.some((n) => e.note.startsWith(n)));
              if (of.length === 1) { for (const key of AS_BY_CODE) delete e[key]; e.part = of[0][0]; stood.add(of[0][0]); }
            }
            for (const c of e.children ?? []) answer(c);
          };
          for (const e of as.elements ?? []) answer(e);
          if (stood.size > 0) {
            for (const item of C.compose(as, win.lay, options).items) {
              if (item.kind === 'text' || item.piece === undefined || !stood.has(item.piece.part)) continue;
              const l = K.lay(register, item.piece, item.rect);
              const row = register.parts[item.piece.part];
              const scale = l.kind === 'slices' ? l.scale : l.kind === 'whole' ? Math.max(l.width / row.size[0], l.height / row.size[1]) : null;
              const d = draws.get(row.file);
              if (scale === null || d === undefined) continue;
              const key = `${win.name}\n${layout}`;
              if ((d.places ??= {})[key] === undefined || scale > d.places[key].scale) d.places[key] = { scale, window: win.name, layout, how: HOW[1], rect: [item.rect.x, item.rect.y, item.rect.width, item.rect.height] };
            }
          }
        }
      }
    }
    return { windows: windows.map((w) => ({ name: w.name, kind: w.kind, family: w.family, pxPerUnit: w.lay.pxPerUnit, width: w.spec.width, height: w.spec.height })), draws, noRun, plates };
  } finally {
    await server.close();
  }
}
