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
