// THE MENUS' SIDE, PLAYED: which rows of the menus the showing made a picture of, and the most the page held
// through it (the played check, tests/doorways/picture-memory-check.mjs; the ledger's judge of it is
// `menusJudged` of src/app/doorways/picture-memory.mjs). RULED (the lead's mails of Dec 10, 2026, 2:39 PM and
// 2:48 PM MT): the judge of the menus' side is THE BOUND, by window: the most held with every moment of every
// screen shown, plus the bytes of every row of the menus of which the showing never made a picture, against the
// tripwire; "made a picture of" is: asked of the site AND a texture of its own picture on the card; a fetch
// alone does not pass. tests/doorways/menus-shown.test.ts holds these on made counts and a made page.

/** Where the page keeps the telling of LAID_SCRIPT: window[LAID_DOOR], each file's path to the times a texture was laid from its picture. */
export const LAID_DOOR = '__picturesLaid';

/** Why a row was never made a picture of. */
export const NOT_ASKED = 'not asked of the site';
export const NOT_LAID = 'asked of the site, and no texture of its picture was laid on the card';

/**
 * A script for a page, run before the page's own: it tells which FILE's picture a texture is laid from. A file
 * the page fetches (`fetch`), whose bytes it takes (`Response.blob`), of which it makes a bitmap
 * (`createImageBitmap`) and which it then lays on the card (`texImage2D`, `texSubImage2D`) is counted at
 * window[LAID_DOOR] by its path under the site, once a laying. That is the road of the kit's loader
 * (src/ui/paint.ts, `keptIo`: the bytes fetched and kept, a bitmap made of them each time the picture is made
 * again). THE WORKER'S ROAD too: the canvas library's own loader (pixi.js, WorkerManager) posts an address to
 * a worker under an id (`{ data: [address, ...], uuid }`) and the worker answers the bitmap under the same id
 * (`{ data: bitmap, uuid }`); a bitmap so answered is its address's. AND A PICTURE ELEMENT laid as it is, by
 * its own address (`currentSrc`, `src`). A picture made on any other road is told
 * of no file here, and `menusMade` then says it never made: the safe side.
 * It changes no call's answer and never breaks the page: a fault of the telling is swallowed, the call goes on.
 */
export const LAID_SCRIPT = `(() => {
  const laid = {};
  window[${JSON.stringify(LAID_DOOR)}] = laid;
  const from = new WeakMap();
  const pathOf = (address) => decodeURIComponent(new URL(address, window.location.href).pathname).replace(/^\\//, '');
  const know = (thing, path) => { try { if (path !== undefined && thing !== null && typeof thing === 'object') from.set(thing, path); } catch (e) { /* the telling never breaks the page */ } };
  const asked = window.fetch;
  if (typeof asked === 'function') window.fetch = function (...a) {
    return asked.apply(this, a).then((answer) => { try { know(answer, pathOf(answer.url || String(a[0]?.url ?? a[0]))); } catch (e) { /* not told */ } return answer; });
  };
  const R = typeof Response === 'undefined' ? null : Response.prototype;
  if (R && typeof R.blob === 'function') { const bytes = R.blob; R.blob = function (...a) { const path = from.get(this); return bytes.apply(this, a).then((blob) => { know(blob, path); return blob; }); }; }
  const bitmap = window.createImageBitmap;
  if (typeof bitmap === 'function') window.createImageBitmap = function (...a) {
    const path = a[0] !== null && typeof a[0] === 'object' ? from.get(a[0]) : undefined;
    return bitmap.apply(this, a).then((made) => { know(made, path); return made; });
  };
  // THE WORKER'S ROAD. The answer is heard FIRST, by a listener added when the worker is made, before the page
  // can add its own: the page may lay the bitmap on the card in the very turn its own listener hears the answer
  // (MEASURED Dec 10, 2026, 3:43 PM MT: the last of a land's sheets to come was laid before a listener added
  // later heard it). What was asked is kept by worker and by id: an answer is its own worker's.
  const Made = typeof Worker === 'undefined' ? null : Worker;
  if (Made && typeof Made.prototype.postMessage === 'function') {
    const sent = new WeakMap();
    const hear = function (e) {
      try { const d = e.data; const mine = sent.get(this); if (d !== null && typeof d === 'object' && mine && mine.has(d.uuid)) { know(d.data, mine.get(d.uuid)); mine.delete(d.uuid); } } catch (err) { /* not told */ }
    };
    const listen = (worker) => { if (!sent.has(worker)) { sent.set(worker, new Map()); worker.addEventListener('message', hear, true); } return sent.get(worker); };
    window.Worker = new Proxy(Made, { construct(target, args, self) { const worker = Reflect.construct(target, args, self === window.Worker ? target : self); try { listen(worker); } catch (e) { /* the telling never breaks the page */ } return worker; } });
    const post = Made.prototype.postMessage;
    Made.prototype.postMessage = function (...a) {
      try {
        const m = a[0];
        const address = m !== null && typeof m === 'object' && m.uuid !== undefined && Array.isArray(m.data) ? m.data.find((x) => typeof x === 'string') : undefined;
        if (address !== undefined) listen(this).set(m.uuid, pathOf(address));
      } catch (e) { /* the telling never breaks the page */ }
      return post.apply(this, a);
    };
  }
  // A picture element laid as it is names its own file: its address.
  const named = (s) => { const address = typeof s.currentSrc === 'string' && s.currentSrc !== '' ? s.currentSrc : typeof s.src === 'string' && s.src !== '' ? s.src : undefined; return address === undefined ? undefined : pathOf(address); };
  const P = typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext.prototype;
  if (!P) return;
  for (const name of ['texImage2D', 'texSubImage2D']) {
    const real = P[name];
    if (typeof real !== 'function') continue;
    P[name] = function (...a) {
      try { for (const s of a) { const path = s !== null && typeof s === 'object' ? from.get(s) ?? named(s) : undefined; if (path !== undefined) { laid[path] = (laid[path] ?? 0) + 1; break; } } } catch (e) { /* the telling never breaks the page */ }
      return real.apply(this, a);
    };
  }
})();`;

/**
 * The canvas library's own door for tools (pixi.js, utils/global/globalHooks.mjs, READ in 8.23.0): as it makes a
 * renderer it calls `globalThis[LIBRARY_DOOR]?.(renderer, version)`. The game sets nothing there.
 */
export const LIBRARY_DOOR = '__PIXI_RENDERER_INIT__';

/** Where the page keeps the hold of FREEING_SCRIPT: window[FREEING_DOOR], with `stop()`, `go()` and `told()`. */
export const FREEING_DOOR = '__libraryFreeing';

/**
 * A script for a page, run before the page's own: THE LIBRARY'S FREEING, STOPPED AND GIVEN BACK BY ITS OWN SWITCH.
 * WHY (MEASURED Dec 10, 2026, 5:09 to 5:54 PM MT; the lead's ruling of 5:43 PM): the canvas library looks every
 * half minute and frees every picture not drawn for a minute (GCSystem: `gcFrequency`, `gcMaxUnusedTime`), by
 * the clock; a showing of every moment lasts a minute and a half and more, so what the page held at its
 * heaviest moment turned with the speed of the machine (the wide window read 162,205,004 or 161,369,420 bytes
 * as its heaviest moment was drawn a quarter of a second before the third look or after it). A page where the
 * library frees nothing through the showing holds at each moment the most it can hold there, the same on every
 * machine.
 * The script keeps every renderer the library hands to its door (a thing with the switch `gc.enabled`; a door
 * another script holds is still called). `stop()` turns the switch off on each and keeps how it stood; `go()`
 * gives each back as it stood and, where it stands on, runs the library's own look once (`gc.run()`): what it
 * would have freed by now it frees now, so the page goes on as a page whose library was never stopped, or
 * holding less. `told()` says how many renderers were taken and how many stand off. Each of the three answers
 * that telling. The game's files are not touched and the play copy frees as it does: the script is laid by the
 * check on the check's own pages.
 * MEASURED (5:45 to 5:54 PM): the switch reads every moment of the showing to the byte as a page whose clock
 * runs 5 times slower than the wall's does, in the four windows; it costs no page and no minute more.
 */
export const FREEING_SCRIPT = `(() => {
  const renderers = [];
  let stood = null;
  const before = globalThis[${JSON.stringify(LIBRARY_DOOR)}];
  globalThis[${JSON.stringify(LIBRARY_DOOR)}] = function (...a) {
    try { const r = a[0]; if (r !== null && typeof r === 'object' && r.gc !== null && typeof r.gc === 'object' && typeof r.gc.enabled === 'boolean') renderers.push(r); } catch (e) { /* the taking never breaks the page */ }
    return typeof before === 'function' ? before.apply(this, a) : undefined;
  };
  const told = () => ({ renderers: renderers.length, off: renderers.filter((r) => r.gc.enabled === false).length });
  window[${JSON.stringify(FREEING_DOOR)}] = {
    told,
    stop() { if (stood === null) stood = new Map(renderers.map((r) => [r, r.gc.enabled])); for (const r of renderers) r.gc.enabled = false; return told(); },
    go() {
      if (stood === null) return told();
      for (const [r, on] of stood) { r.gc.enabled = on; if (on) r.gc.run(); }
      stood = null;
      return told();
    },
  };
})();`;

/**
 * Was the showing read with the library's freeing stopped? `stopped` is the telling of `stop()` before the
 * showing, `ended` the telling of `told()` after its last moment and before `go()`. It is, where the library
 * handed at least one renderer to its door, every one of them stood off at the beginning and stands off at the
 * end, and none was made meanwhile. Otherwise the row was read on a page that could free by the clock: it is
 * not read, and why is said (a library that calls no door, or names its switch otherwise, comes here: aloud).
 */
export function freeingStopped({ stopped, ended }) {
  const no = (why) => ({ ok: false, why });
  const read = (t) => t !== null && t !== undefined && Number.isFinite(t.renderers) && Number.isFinite(t.off);
  if (!read(stopped)) return no(`the page holds no window.${FREEING_DOOR}: FREEING_SCRIPT did not run on it`);
  if (stopped.renderers === 0) return no(`the canvas library handed no renderer with its switch to its door (globalThis.${LIBRARY_DOOR}): its freeing could not be stopped`);
  if (stopped.off !== stopped.renderers) return no(`${stopped.renderers - stopped.off} of ${stopped.renderers} renderers did not take the switch off`);
  if (!read(ended)) return no('the freeing was not told at the end of the showing');
  if (ended.renderers !== stopped.renderers) return no(`${ended.renderers - stopped.renderers} renderers were made while the showing went: their freeing was not stopped`);
  if (ended.off !== ended.renderers) return no(`${ended.renderers - ended.off} of ${ended.renderers} renderers stood on again at the end of the showing`);
  return { ok: true, why: '' };
}

/**
 * Two readings of the row "held at the most": the same to the byte at the same moment, or apart, and by how
 * many bytes (`now` less `says`). No tenth forgives here: with the library's freeing stopped the row is one
 * number on every machine, so a machine made slower must read it as the record holds it.
 */
export function sameReading(now, says) {
  if (says === null || says === undefined) throw new Error('No row to hold the reading to (`says`).');
  for (const r of [now, says]) if (r === null || r === undefined || !Number.isFinite(r.held)) throw new Error('A reading names no bytes held (`held`).');
  const apart = now.held - says.held;
  return { same: apart === 0 && now.at === says.at, apart };
}

const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Of the rows of the menus of one window, those the showing made a picture of and those it never did.
 * `rows` are the window's rows of the menus (`file`, `bytes`); `asked` the paths the window's pages asked of
 * the site; `laid` the page's telling of LAID_SCRIPT (a path to its layings).
 *  - A row never asked of the site is never made (NOT_ASKED), whatever was laid.
 *  - A row asked and laid by its own file is made.
 *  - A row asked and not laid by its own file is never made (NOT_LAID): a fetch alone does not pass.
 * BY ITS OWN FILE ALONE, never by a texture of its size (MEASURED Dec 10, 2026, 3:37 PM MT: judged by size, a
 * file asked and never laid passed in the wide window by four textures of its size that the page had made
 * itself). So a picture laid on a road LAID_SCRIPT does not see is told "never made": the count errs to that
 * side, whose bytes the bound counts as if held, and no row passes by a screen not shown.
 * A telling without its counts is a throw: a page that was not read is not a page that made every picture.
 */
export function menusMade({ rows, asked, laid }) {
  if (asked === null || asked === undefined || typeof asked[Symbol.iterator] !== 'function') throw new Error('No list of the files asked of the site (`asked`).');
  if (laid === null || typeof laid !== 'object') throw new Error('The page tells no layings by file (`laid`): LAID_SCRIPT did not run on it.');
  for (const r of rows) if (!Number.isFinite(r.bytes)) throw new Error(`The ledger's row of ${r.file} names no bytes.`);
  const was = new Set(asked);
  const made = [];
  const never = [];
  for (const r of rows) {
    if (!was.has(r.file)) never.push({ file: r.file, bytes: r.bytes, why: NOT_ASKED });
    else if ((laid[r.file] ?? 0) > 0) made.push(r.file);
    else never.push({ file: r.file, bytes: r.bytes, why: NOT_LAID });
  }
  return { made: made.sort(byName), never: never.sort((x, y) => byName(x.file, y.file)) };
}

/**
 * The most the page held through a showing. `counts` are the page's count read after each moment drawn, in
 * order (`at` the moment, `peakBytes` the page's own peak since it was loaded, `liveBytes` held then). The most
 * is the peak when the last moment was drawn (a peak between two readings is the page's all the same), and its
 * moment the one at which the peak last rose.
 */
export function mostHeld(counts) {
  if (!Array.isArray(counts) || counts.length === 0) throw new Error('The showing read no moment: the most held is not known.');
  let at = counts[0].at;
  let held = -Infinity;
  for (const c of counts) {
    if (!Number.isFinite(c.peakBytes)) throw new Error(`The page's count at ${c.at} holds no peak (\`peakBytes\`).`);
    if (c.peakBytes > held) { held = c.peakBytes; at = c.at; }
  }
  return { held, at, moments: counts.length };
}
