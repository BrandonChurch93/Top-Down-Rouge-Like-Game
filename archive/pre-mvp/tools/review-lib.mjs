// The pure parts of npm run review: no file is read or written here, so tests/tools/review.test.ts can
// run every one of them. tools/review.mjs gathers the files and writes the page.
import { findAddresses } from './hostcheck.mjs';

/** Text made safe for HTML, in an element or in a quoted attribute. */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A path of the page, relative and encoded piece by piece (file names of the game hold spaces). */
export function href(...pieces) {
  return './' + pieces.map((p) => String(p).split('/').map(encodeURIComponent).join('/')).join('/');
}

/** A file name of the page made from any name: small letters, digits and hyphens. */
export function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** The folder of the kit pieces and the file of their measures. */
export const KIT_PARTS = 'references/kit/parts';
export const KIT_MEASURES = `${KIT_PARTS}/kit_parts_measured.json`;

/**
 * The folders of the repo the page is built from that a sparse clone may leave out, each with the
 * files the page wants from it: the kit pieces, and the approved pictures and contact sheets that
 * the config names. (The typefaces are read from git itself, so they need no folder.)
 * @param {{ keys?: { file?: string }[], paths?: { contactSheet?: string[] } }} cfg
 * @returns {{ folder: string, files: string[] }[]}
 */
export function neededFolders(cfg) {
  const by = new Map();
  const add = (file) => {
    const folder = String(file).split('/').slice(0, -1).join('/');
    by.set(folder, [...(by.get(folder) ?? []), String(file)]);
  };
  add(KIT_MEASURES);
  for (const k of cfg.keys ?? []) if (k.file) add(k.file);
  for (const f of cfg.paths?.contactSheet ?? []) add(f);
  return [...by].map(([folder, files]) => ({ folder, files }));
}

/**
 * The needed folders this clone does not hold: those of which not one wanted file is there.
 * (One file missing from a folder that is held is a note on the page, not a stop.)
 * @param {{ folder: string, files: string[] }[]} needs @param {(file: string) => boolean} exists
 */
export function foldersNotHeld(needs, exists) {
  return needs.filter((n) => !n.files.some((f) => exists(f))).map((n) => n.folder);
}

/**
 * The exact line that adds folders to a sparse checkout: plain folder names in cone mode, else
 * patterns anchored at the top of the repo.
 * @param {string[]} folders @param {boolean} cone
 */
export function sparseLine(folders, cone) {
  return `git sparse-checkout add ${folders.map((f) => (cone ? f : `'/${f}/'`)).join(' ')}`;
}

/**
 * The one line the command stops with in a clone that does not hold what the page is built from.
 * @param {string[]} folders @param {{ sparse: boolean, cone: boolean }} checkout
 */
export function refusal(folders, checkout) {
  const named = folders.map((f) => `${f}/`).join(' and ');
  const mend = checkout.sparse
    ? `The sparse checkout must hold ${folders.length === 1 ? 'it' : 'them'}: ${sparseLine(folders, checkout.cone)}`
    : `This clone is not sparse, so ${folders.length === 1 ? 'it is' : 'they are'} missing from the working tree: git checkout -- ${folders.join(' ')}`;
  return `FAIL. The review page is built from ${named}, and this clone does not hold ${folders.length === 1 ? 'that folder' : 'those folders'}. ${mend} Nothing was written.`;
}

/**
 * The cut of a kit piece, read from one entry of references/kit/parts/kit_parts_measured.json.
 * A plate has end caps along x; a hollow frame has corners and a band; a fixed piece is drawn whole.
 * @param {{ slice_kind: string, stock_caps_or_slices: string, band_depth_px: string, filed_size: string }} m
 */
export function sliceOf(m) {
  const size = String(m.filed_size).match(/^(\d+)x(\d+)$/);
  if (!size) throw new Error(`no size in the measure: ${m.filed_size}`);
  const width = Number(size[1]);
  const height = Number(size[2]);
  const text = String(m.stock_caps_or_slices);
  const caps = text.match(/caps=(\d+)\/(\d+)/);
  if (m.slice_kind === 'plate' && caps) return { kind: 'plate', width, height, left: Number(caps[1]), right: Number(caps[2]) };
  if (m.slice_kind === 'hollow') {
    const corners = [...text.matchAll(/(?:TL|TR|BL|BR):\[(\d+), (\d+)\]/g)].flatMap((c) => [Number(c[1]), Number(c[2])]);
    const band = [...String(m.band_depth_px).matchAll(/[TBLR]=(\d+)/g)].map((b) => Number(b[1]));
    if (corners.length !== 8 || band.length !== 4) throw new Error(`a hollow piece without four corners and four bands: ${text}`);
    return { kind: 'hollow', width, height, corner: Math.max(...corners), band: Math.max(...band) };
  }
  return { kind: 'fixed', width, height };
}

const px = (n) => `${Math.round(n * 100) / 100}px`;

/**
 * The CSS that draws one kit piece on a class of the page.
 * @param {string} selector @param {string} file the copy's path from the page
 * @param {ReturnType<typeof sliceOf>} cut @param {number} copy the scale of the copy against the filed piece
 * @param {number} shown for a plate its height on the page, for a hollow frame the depth of its band, in CSS px
 */
export function kitRule(selector, file, cut, copy, shown) {
  const url = `url("${file}")`;
  if (cut.kind === 'plate') {
    const k = shown / cut.height;
    const l = cut.left * k;
    const r = cut.right * k;
    return `${selector} { box-sizing: border-box; height: ${px(shown)}; min-width: ${px(l + r)}; border-style: solid; border-color: transparent; border-width: 0 ${px(r)} 0 ${px(l)}; border-image: ${url} 0 ${Math.round(cut.right * copy)} 0 ${Math.round(cut.left * copy)} fill / 0 ${px(r)} 0 ${px(l)} stretch; }`;
  }
  if (cut.kind === 'hollow') {
    const k = shown / cut.band;
    return `${selector} { border: ${px(shown)} solid transparent; border-image: ${url} ${Math.round(cut.corner * copy)} / ${px(cut.corner * k)} stretch; background-clip: padding-box; }`;
  }
  return `${selector} { background: ${url} center / contain no-repeat; aspect-ratio: ${cut.width} / ${cut.height}; }`;
}

/** The @font-face lines and the face of the page. With no font file the page falls back to a serif stack. */
export function fontCss(fonts) {
  const lines = [];
  const names = [];
  for (const f of fonts) {
    if (!f.present) continue;
    lines.push(`@font-face { font-family: "${f.family}"; src: url("${f.href}") format("truetype"); font-weight: ${f.weights}; font-style: normal; font-display: swap; }`);
    names.push(`"${f.family}"`);
  }
  lines.push(`:root { --face: ${[...names, 'Georgia', '"Times New Roman"', 'serif'].join(', ')}; }`);
  return lines.join('\n');
}

/** Text with every address taken out that is not one of the allowed ones (the address of a working copy is never written). */
export function withoutAddresses(text, allowed = []) {
  const ok = new Set(allowed.filter(Boolean));
  let out = String(text);
  const found = [...new Set(findAddresses(out).map((f) => f.address))].filter((a) => !ok.has(a));
  found.sort((a, b) => b.length - a.length);
  for (const a of found) out = out.split(a).join('(an address, left out of this page)');
  return { text: out, removed: found.length };
}

/** The states of the play reviews, from the line `- Review: play review 1: not reached. Play review 2: ...` of the progress file. */
export function reviewStates(progressText, stops) {
  const line = String(progressText).split('\n').find((l) => /^- Review:/.test(l)) ?? '';
  return stops.map((stop, i) => {
    const n = Number(String(stop.id).match(/(\d+)$/)?.[1] ?? i + 1);
    const m = line.match(new RegExp(`play review ${n}: ([^.]+)`, 'i'));
    return { ...stop, number: n, state: m ? m[1].trim() : 'not stated in the progress file' };
  });
}

/**
 * The approved pictures of a unit. PICK (config/showcase.json, units.<id>.pictures is a phrase such as
 * `approved`, not a list, and no file maps a unit to its pictures): a unit's pictures are the approved
 * keys whose description names the unit by its name. A unit that no key names gets its phrase only.
 */
export function picturesOfUnit(unit, keys) {
  const name = String(unit.name).toLowerCase();
  return keys.filter((k) => String(k.what).toLowerCase().includes(name));
}

/** Which fixed view of a unit a file is: its record's `view`, else `still1` to `still4` or `clip` in its name. */
export function viewOfFile(fileName, record) {
  const known = ['still1', 'still2', 'still3', 'still4', 'clip'];
  if (record && known.includes(record.view)) return record.view;
  const flat = String(fileName).toLowerCase().replace(/[\s_-]+/g, '');
  return known.find((v) => flat.includes(v)) ?? null;
}

/** The rows of the first Markdown table of a text whose header holds a given word. */
export function markdownTable(text, headerWord) {
  const lines = String(text).split('\n');
  const start = lines.findIndex((l) => l.trim().startsWith('|') && l.includes(headerWord));
  if (start < 0) return null;
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const rows = [];
  for (let i = start + 1; i < lines.length && lines[i].trim().startsWith('|'); i += 1) {
    if (/^\|[\s:|-]+\|?$/.test(lines[i].trim())) continue;
    rows.push(cells(lines[i]));
  }
  return { head: cells(lines[start]), rows, title: start > 0 ? lines[start - 1].trim() : '' };
}

/** A size that fits inside a box, keeping the picture's shape and never growing it. */
export function fitBox(width, height, maxWidth, maxHeight) {
  const k = Math.min(1, maxWidth / width, maxHeight / height);
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

const figure = (p) =>
  `<figure><a href="${esc(p.large ?? p.src)}"><img src="${esc(p.src)}" width="${p.width}" height="${p.height}" loading="lazy" alt="${esc(p.alt)}" /></a><figcaption>${esc(p.caption)}</figcaption></figure>`;

const windowWords = (id, windows) => (windows[id] ? `${windows[id].width}x${windows[id].height}` : 'window not set');

/** Section 1: the game to play. */
export function playSection({ liveAddress, buttonText }) {
  if (!liveAddress) return '<p class="plain">No live address exists yet.</p>';
  return `<a class="kit-button-gold" href="${esc(liveAddress)}">${esc(buttonText)}</a>\n<p class="small">${esc(liveAddress)}</p>`;
}

/** Section 2: the newest status. */
export function statusSection({ source, text, pictures }) {
  if (!text) return '<p class="plain">No status has been written yet.</p>';
  const shots = pictures.length ? `<div class="shots">${pictures.map(figure).join('')}</div>` : '';
  return `<p class="small">Read from <span class="label">${esc(source)}</span></p>\n<pre class="draft">${esc(text)}</pre>\n${shots}`;
}

/** Section 3: the play reviews and their state. */
export function reviewsSection(reviews) {
  const cards = reviews.map((r) => {
    const cls = /approved/i.test(r.state) ? 'done' : /not reached|not stated/i.test(r.state) ? 'none' : '';
    return `<div class="review"><div class="seal">${r.number}</div><div><h3>Play review ${r.number}</h3><p>${esc(r.shows)}</p><p class="small">Comes ${esc(r.at)}. Approved by the line <span class="label">${esc(r.approvalLine)}</span>. Waits: ${esc(r.waits)}.</p><span class="state kit-pill ${cls}">${esc(r.state)}</span></div></div>`;
  });
  return `<div class="reviews">${cards.join('\n')}</div>`;
}

/** Section 4: the units, each with its fixed stills beside its approved pictures. */
export function unitsSection({ units, sheets, windows }) {
  const cards = units.map((u) => {
    const views = Object.entries(u.views ?? {}).map(([id, v]) => {
      const label = id === 'clip' ? 'Clip' : `Still ${id.replace(/\D/g, '')}`;
      if (!v) return `<li class="empty"><span class="label">${label}</span>: the view is not set in the config yet. <span class="none">${id === 'clip' ? 'No clip yet.' : 'No still yet.'}</span></li>`;
      const win = id === 'clip' && !v.window ? '' : ` (${esc(windowWords(v.window, windows))})`;
      const found = u.found?.[id];
      const state = found ? figure(found) : `<span class="none">${id === 'clip' ? 'No clip yet.' : 'No still yet.'}</span>`;
      return `<li class="${found ? '' : 'empty'}"><span class="label">${label}</span>${win}: ${esc(v.shows)}. ${state}</li>`;
    });
    const pics = u.pictures.length
      ? `<div class="thumbs">${u.pictures.map(figure).join('')}</div>`
      : `<p class="small">No approved picture names this unit by its name. The config says of its pictures: <span class="label">${esc(u.picturesPhrase)}</span>. The contact sheets above show every approved picture.</p>`;
    const score = u.row ? `rounds ${u.row.rounds || 'none'}, score ${u.row.score || 'none yet'}` : 'not in the units table of the progress file';
    return `<article class="unit${u.pictures.length > 6 ? ' wide' : ''}" id="unit-${esc(u.id)}"><header><h3>${esc(u.name)}</h3><span class="state kit-pill ${u.row && /done|approved|finished/i.test(u.row.state) ? 'done' : ''}">${esc(u.row?.state ?? 'no state')}</span><span class="meta">unit ${esc(u.id)}, built in Phase ${esc(u.builtInPhase)}, ${esc(score)}</span></header><p class="small">${esc(u.covers)}</p><div class="pair"><div><h4>Fixed stills</h4><ul class="slots">${views.join('')}</ul></div><div><h4>Approved pictures (${u.pictures.length})</h4>${pics}</div></div></article>`;
  });
  const sheetBlock = sheets.length
    ? `<p class="small">Every approved picture, on the six contact sheets:</p><div class="sheets">${sheets.map(figure).join('')}</div>`
    : '';
  return `${sheetBlock}<div class="units">${cards.join('\n')}</div>`;
}

/** Section 5: the automated riders' numbers beside the model's. */
export function ridersSection(table) {
  if (!table) return '<p class="plain">Not run yet.</p>';
  const head = `<tr>${table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`;
  const rows = table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  return `<p class="small">Read from <span class="label">${esc(table.source)}</span>. ${esc(table.title)}</p><div class="scroll"><table class="table"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}

/** Section 6: what is still a stand-in. */
export function standInsSection({ parts, still, partsPath }) {
  if (parts) {
    const rows = parts.rows.map((p) => `<tr><td>${esc(p.id)}</td><td>${esc(p.state)}</td></tr>`).join('');
    return `<p>${parts.standIns} of ${parts.total} parts are stand-ins (${esc(partsPath)}).</p><div class="scroll"><table class="table"><thead><tr><th>Part</th><th>State</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  if (still) return `<p class="small">${esc(partsPath)} does not exist yet. Until it does, this is the test scene's stand-ins view: every stand-in is drawn with its mark.</p><div class="shots one">${figure(still)}</div>`;
  return `<p class="plain">${esc(partsPath)} does not exist yet, and no still of the stand-ins view exists yet.</p>`;
}

/** Section 7: the films. */
export function filmsSection(films) {
  if (!films.length) return '<p class="plain">No film yet.</p>';
  return `<ul class="slots">${films.map((f) => `<li><a href="${esc(f.src)}">${esc(f.name)}</a></li>`).join('')}</ul>`;
}

/** The page: the template with its marks filled. A mark left unfilled is a fault. */
export function fillTemplate(template, values) {
  const out = template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in values)) throw new Error(`the template asks for ${k}, which the page does not have`);
    return values[k];
  });
  return out;
}

/** The sections in their order, each under its heading on a kit strip. */
export function sectionsHtml(sections) {
  return sections
    .map((s) => `      <section id="${esc(s.id)}">\n        <h2 class="kit-strip-gold">${esc(s.title)}</h2>\n        <div class="body kit-frame${s.cls ? ` ${s.cls}` : ''}">\n${s.html}\n        </div>\n      </section>`)
    .join('\n');
}

export const navHtml = (sections) => sections.map((s) => `<a class="kit-button-iron" href="#${esc(s.id)}">${esc(s.short)}</a>`).join('');

/** The order of the sections (kit/05-ARCHITECTURE.md, the review page). */
export const SECTION_ORDER = [
  { id: 'play', title: 'The game to play', short: 'Play' },
  { id: 'status', title: 'The newest status', short: 'Status' },
  { id: 'reviews', title: 'The play reviews', short: 'Reviews' },
  { id: 'units', title: 'The units', short: 'Units' },
  { id: 'riders', title: 'The automated riders', short: 'Riders' },
  { id: 'stand-ins', title: 'Still a stand-in', short: 'Stand-ins' },
  { id: 'films', title: 'The films', short: 'Films' },
];

/**
 * The windows of the tool's two stills, by their names in config/showcase.json (`windows`): the upright phone
 * and the wide screen. Row O3655 (the lead's cap103 (1), (2), as the keeper's m1599 of Dec 15, 2026, 3:00 AM MT
 * holds them): the tool opened its first still at 390 by 844 with one pixel a point, both typed in the tool,
 * and called it a phone held upright; a still that says phone is the phone's picture only where its window
 * was opened by points at the device's own scale.
 * PICK (work/OWED.md, row O3655: cap103 (2) names the fault and its owner, not the way of the cure): the two
 * windows are the game's own, the sizes from the config and the scale from the plan's reference shapes
 * (windowsAsked of tools/lib/game-page.mjs), and each is opened by points at its scale (stillWindows below).
 * RULED so by floor reader 5 (3:10:00 AM MT, Dec 15, 2026) against the other reading, the old window kept and
 * no longer called a phone. To undo: this list and that function, and their use in tools/review.mjs.
 */
export const STILL_WINDOWS = ['phoneUpright', 'wide'];

/**
 * How the browser opens the window of each still, and what the still is called. The points of the window and
 * its scale come from `frame` (frameWindow of tools/playproof.mjs, which refuses a window that is no whole
 * count of points at its scale); the picture is then the window's own pixels, and the still bears them in its
 * name. The page's width is read in points, so a sideways scroll is told against `viewport.width`.
 * @param {{ name: string, width: number, height: number, touch?: boolean, deviceScale?: number }[]} specs
 * @param {(spec: { name: string, width: number, height: number, deviceScale?: number }) => { viewport: { width: number, height: number }, deviceScaleFactor: number }} frame
 */
export function stillWindows(specs, frame) {
  return specs.map((spec) => {
    const { viewport, deviceScaleFactor } = frame(spec);
    return { window: spec.name, touch: spec.touch === true, widthPx: spec.width, heightPx: spec.height, viewport, deviceScaleFactor, name: `review-${spec.width}x${spec.height}` };
  });
}
