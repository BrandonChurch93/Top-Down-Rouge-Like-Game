// The parts of the played check of the card's programs (node tests/ui/programs-page-check.mjs) that need no
// page: the recorder laid before the page's first script, the judge of what it kept, the words that name a
// program, the small copy of a window. NO WAIT INSIDE A RIDE (the packs' order): "nothing a ride can show
// while it goes or stands still ... is loaded or made at its first showing". A program of the card is made at
// the first drawing of what needs it, and the page stands still while the card makes it.
// REV 2 (the lead's ruling of Dec 5, 2026, 1:47 AM MT): the recorder also keeps every texture the card is sent
// (from a picture file, from a canvas of words, from bytes, empty) and every file the page asks of the net.
// A texture from a picture file sent inside the ride, and a file asked of the net inside the ride, are faults;
// the words of each showing of a screen are told with their bytes and not judged.
// Held by tests/ui/programs-made.test.ts. No number and no word of the game is here.

/** The name the recorder keeps its list under, on the page's window. */
export const KEEP = '__programsMade';

/** The first step of a ride, counted as the rules count their steps: a program made at it or after it is made inside the ride. */
export const FIRST_STEP = 1;

/** What a texture is sent from: a picture file (decoded, an image of the page, or packed), a canvas (the page's words), bytes, nothing. */
export const FILE = 'file';
export const WORDS = 'words';
export const BYTES = 'bytes';
export const EMPTY = 'empty';

/** The bytes of one dot of a texture as the card keeps it where the page names no other form (four parts, a byte each). */
export const DOT_BYTES = 4;

/** The bytes of a megabyte, as the pack's sizes are told. */
export const MEGABYTE = 1024 * 1024;

/**
 * Laid into the page before its first script, as its own text (it reads nothing outside itself): every
 * program the page asks the card to link is kept once, at its first link, with the texts of its parts in the
 * order they were attached, and the step, the screen and the ride's end as the rider last told them (`step`,
 * `screen`, `ended` of the kept record: the rider writes them, the recorder reads them).
 * Every texture the card is sent is kept in `sends` with what it was sent from, its size and the showing the
 * rider told last (`showing`: the rider counts a screen shown again as another). `look()` keeps in `asks`
 * every file the page asked of the net since the look before: the rider looks after every picture.
 */
export function recorder(scope, keep) {
  const seen = { list: [], sends: [], asks: [], firsts: [], step: 0, ended: false, screen: null, showing: 0, look: () => {} };
  scope[keep] = seen;
  // The kinds' names and the bytes of a dot, as the judge has them (the test holds that they agree).
  const kinds = { file: 'file', words: 'words', bytes: 'bytes', empty: 'empty' };
  const dot = 4;
  // More files than the page's list keeps by itself: a page that fills its list keeps no file after it.
  const room = 100000;
  const isA = (thing, name) => typeof scope[name] === 'function' && thing instanceof scope[name];
  const kindOf = (src) => {
    if (src === null || src === undefined) return kinds.empty;
    if (typeof src !== 'object' || ArrayBuffer.isView(src) || src instanceof ArrayBuffer) return kinds.bytes;
    if (isA(src, 'HTMLCanvasElement') || isA(src, 'OffscreenCanvas')) return kinds.words;
    if (isA(src, 'ImageData')) return kinds.bytes;
    return kinds.file;
  };
  const keepSend = (level, src, width, height, packed) => {
    const kind = packed ? kinds.file : kindOf(src);
    const own = kind === kinds.file || kind === kinds.words;
    const w = own && !packed ? Number(src.width) : Number(width);
    const h = own && !packed ? Number(src.height) : Number(height);
    const from = src === null || src === undefined ? 'nothing' : typeof src === 'object' && src.constructor ? src.constructor.name : typeof src;
    seen.sends.push({ step: seen.step, ended: seen.ended, screen: seen.screen, showing: seen.showing, kind, from, width: w, height: h, bytes: packed && src && typeof src.byteLength === 'number' ? src.byteLength : w * h * dot, level: Number(level) });
  };
  const net = scope.performance;
  if (net && typeof net.getEntriesByType === 'function') {
    if (typeof net.setResourceTimingBufferSize === 'function') net.setResourceTimingBufferSize(room);
    let counted = 0;
    seen.look = () => {
      const rows = net.getEntriesByType('resource');
      for (; counted < rows.length; counted += 1) {
        const row = rows[counted];
        seen.asks.push({ step: seen.step, ended: seen.ended, screen: seen.screen, name: String(row.name), how: String(row.initiatorType), bytes: Number(row.decodedBodySize) || 0 });
      }
    };
  }
  // THE FIRSTS OF THE CARD: a test turned on for the first time in its context, a question first asked of it, a
  // store built, a frame made. The names are the card's own, read from the context; the kinds' names are the
  // judge's (the test holds that they agree).
  const firsts = { test: 'test', ask: 'ask', store: 'store', frame: 'frame' };
  // THE QUESTIONS OF THE CARD (G3's row lent to floor reader 10, Dec 10, 2026, 1:12 PM MT): the calls that set how
  // the card tests a dot against the stencil and against the depth, and which bits of the stencil it writes. Each
  // is kept at its first asking in its context with arguments not asked before. Beside each call: how many of its
  // first arguments are words of the card; the rest are numbers of the page's own and are kept as numbers.
  const questions = { stencilFunc: 1, stencilFuncSeparate: 2, stencilOp: 3, stencilOpSeparate: 4, stencilMask: 0, stencilMaskSeparate: 1, clearStencil: 0, depthFunc: 1 };
  const words = ['NEVER', 'LESS', 'EQUAL', 'LEQUAL', 'GREATER', 'NOTEQUAL', 'GEQUAL', 'ALWAYS', 'KEEP', 'ZERO', 'REPLACE', 'INCR', 'INCR_WRAP', 'DECR', 'DECR_WRAP', 'INVERT', 'FRONT', 'BACK', 'FRONT_AND_BACK'];
  const tests = ['BLEND', 'CULL_FACE', 'DEPTH_TEST', 'DITHER', 'POLYGON_OFFSET_FILL', 'RASTERIZER_DISCARD', 'SAMPLE_ALPHA_TO_COVERAGE', 'SAMPLE_COVERAGE', 'SCISSOR_TEST', 'STENCIL_TEST'];
  const forms = ['DEPTH24_STENCIL8', 'DEPTH32F_STENCIL8', 'DEPTH_STENCIL', 'DEPTH_COMPONENT16', 'DEPTH_COMPONENT24', 'DEPTH_COMPONENT32F', 'STENCIL_INDEX8', 'RGBA8', 'RGBA4', 'RGB565', 'RGB5_A1', 'RGB8', 'SRGB8_ALPHA8', 'RGBA16F', 'RGBA32F'];
  const nameIn = (gl, names, value) => names.find((n) => gl[n] === value) || String(value);
  const keepFirst = (kind, what) => { seen.firsts.push({ step: seen.step, ended: seen.ended, screen: seen.screen, kind, what }); };
  const turned = new WeakMap();
  const askedOf = new WeakMap();
  const textOf = new WeakMap();
  const partsOf = new WeakMap();
  const rowOf = new WeakMap();
  for (const name of ['WebGL2RenderingContext', 'WebGLRenderingContext']) {
    const proto = scope[name] && scope[name].prototype;
    if (!proto) continue;
    const source = proto.shaderSource;
    const attach = proto.attachShader;
    const link = proto.linkProgram;
    const enable = proto.enable;
    const store = proto.renderbufferStorage;
    const storeMany = proto.renderbufferStorageMultisample;
    const frame = proto.createFramebuffer;
    if (enable) proto.enable = function (cap) {
      let on = turned.get(this);
      if (!on) { on = new Set(); turned.set(this, on); }
      if (!on.has(cap)) { on.add(cap); keepFirst(firsts.test, nameIn(this, tests, cap)); }
      return enable.call(this, cap);
    };
    for (const call of Object.keys(questions)) {
      const ask = proto[call];
      if (!ask) continue;
      proto[call] = function (...a) {
        let asked = askedOf.get(this);
        if (!asked) { asked = new Set(); askedOf.set(this, asked); }
        const what = `${call}(${a.map((value, at) => (at < questions[call] ? nameIn(this, words, value) : String(value))).join(', ')})`;
        if (!asked.has(what)) { asked.add(what); keepFirst(firsts.ask, what); }
        return ask.apply(this, a);
      };
    }
    if (store) proto.renderbufferStorage = function (...a) {
      keepFirst(firsts.store, `${nameIn(this, forms, a[1])}, ${a[2]} by ${a[3]}`);
      return store.apply(this, a);
    };
    if (storeMany) proto.renderbufferStorageMultisample = function (...a) {
      keepFirst(firsts.store, `${nameIn(this, forms, a[2])}, ${a[3]} by ${a[4]}`);
      return storeMany.apply(this, a);
    };
    if (frame) proto.createFramebuffer = function (...a) {
      keepFirst(firsts.frame, '');
      return frame.apply(this, a);
    };
    proto.shaderSource = function (shader, text) {
      textOf.set(shader, String(text));
      return source.call(this, shader, text);
    };
    proto.attachShader = function (program, shader) {
      const parts = partsOf.get(program) || [];
      parts.push(shader);
      partsOf.set(program, parts);
      return attach.call(this, program, shader);
    };
    // The two forms of each call: with a picture (its size is the picture's) and with a size and bytes.
    const whole = proto.texImage2D;
    const part = proto.texSubImage2D;
    const packed = proto.compressedTexImage2D;
    const packedPart = proto.compressedTexSubImage2D;
    if (whole) proto.texImage2D = function (...a) {
      if (a.length <= 6) keepSend(a[1], a[5], 0, 0, false); else keepSend(a[1], a[8], a[3], a[4], false);
      return whole.apply(this, a);
    };
    if (part) proto.texSubImage2D = function (...a) {
      if (a.length <= 7) keepSend(a[1], a[6], 0, 0, false); else keepSend(a[1], a[8], a[4], a[5], false);
      return part.apply(this, a);
    };
    if (packed) proto.compressedTexImage2D = function (...a) {
      keepSend(a[1], a[6], a[3], a[4], true);
      return packed.apply(this, a);
    };
    if (packedPart) proto.compressedTexSubImage2D = function (...a) {
      keepSend(a[1], a[7], a[4], a[5], true);
      return packedPart.apply(this, a);
    };
    proto.linkProgram = function (program) {
      let row = rowOf.get(program);
      if (!row) {
        row = { step: seen.step, ended: seen.ended, screen: seen.screen, texts: (partsOf.get(program) || []).map((shader) => textOf.get(shader) || ''), links: 0 };
        rowOf.set(program, row);
        seen.list.push(row);
      }
      row.links += 1;
      return link.call(this, program);
    };
  }
}

/**
 * What the recorder kept, sorted: `before` the ride's first step (no fault: the page's start and the land's
 * load are where a program is made), `inside` the ride (each a fault), `after` its end (told, no fault of the
 * ride). `blind`: no program at all was kept before the ride, so the recorder saw nothing of the card and the
 * list proves nothing.
 */
export function judge(list) {
  const before = [];
  const inside = [];
  const after = [];
  for (const p of list) (p.ended ? after : p.step >= FIRST_STEP ? inside : before).push(p);
  return { before, inside, after, blind: before.length === 0 };
}

/**
 * Rows the recorder kept (textures sent, files asked), sorted as the programs are: `before` the ride's first
 * step, `inside` the ride, `after` its end.
 */
export function sortOf(rows) {
  const before = [];
  const inside = [];
  const after = [];
  for (const row of rows) (row.ended ? after : row.step >= FIRST_STEP ? inside : before).push(row);
  return { before, inside, after };
}

/** The kinds of a first of the card: a test of the card turned on, a question of the card first asked, a store built, a frame made. */
export const TEST = 'test';
export const ASK = 'ask';
export const STORE = 'store';
export const FRAME = 'frame';

/** One line that tells a first of the card: its step, its screen and what the card did. */
export function lineOfFirst(row) {
  const did = row.kind === TEST ? `the card's test ${row.what} turned on for the first time` : row.kind === ASK ? `the card asked ${row.what} for the first time` : row.kind === STORE ? `a store of the card built (${row.what})` : 'a frame of the card made';
  return `step ${row.step}, screen ${row.screen}: ${did}`;
}

/** One line that tells the questions first asked in one picture: its step, its screen (the first row's), how many, and each. */
export function lineOfAsks(rows) {
  return `step ${rows[0].step}, screen ${rows[0].screen}: ${rows.length} question${rows.length === 1 ? '' : 's'} of the card asked for the first time: ${rows.map((row) => row.what).join('; ')}`;
}

/**
 * The firsts the recorder kept, sorted: `before` the ride's first step (the page's start and the load: no fault),
 * inside the ride `faults` (a test of the card turned on for the first time, or a question of the card asked for
 * the first time: the first telling mark of a page, the long picture a player meets in mid play; the cause is
 * judged, not the picture's time) and `built` (a store built, a frame made: told, they come with every first
 * showing of a screen), `after` its end (told). `blind`: nothing kept before the ride, the list proves nothing.
 */
export function judgeFirsts(rows) {
  const { before, inside, after } = sortOf(rows);
  const fault = (row) => row.kind === TEST || row.kind === ASK;
  return { before, faults: inside.filter(fault), built: inside.filter((row) => !fault(row)), after, blind: before.length === 0 };
}

/** The folder of the page that holds the packs (the world's ASSETS, src/world/sheets/load.ts, without its leading dot). */
export const ASSETS_DIR = 'assets';

/** The pack's folder of a level, as the world's door names it (src/world/index.ts, packOf): the land's code, what stands before the dot, in small letters. */
export function packOfLevel(level) {
  const dot = level.indexOf('.');
  return (dot < 0 ? level : level.slice(0, dot)).toLowerCase();
}

/**
 * THE FILES FETCHED AHEAD OF THE NEXT LEVEL (the lead's ruling of Dec 10, 2026, 9:53 AM MT: "the files of the next
 * levels groups (levelAfter) are allowed inside a ride"): the sheets of the pack that carry a group the next level
 * shows (`next`) and this level does not (`own`), each by its path under the page (`assets/<pack>/<file>`), as the
 * door asks for them (src/world/index.ts `ahead`; src/world/sheets/load.ts `fetchAhead`). A sheet of no group is the
 * pack's base: never one of them. No level after this one, or a pack with no groups (`next` null): none.
 * A level that loads its pack whole (`own` null) leaves nothing to fetch: none. `own` is the level's groups by its
 * needs alone (groupsOf with no list of bodies shown): the door holds those and, where the scene names bodies
 * shown, more; so the door asks for no file this list leaves out.
 */
export function aheadFiles(pack, sheets, own, next) {
  if (next === null || own === null) return [];
  return sheets.filter((s) => s.group !== undefined && next.includes(s.group) && !own.includes(s.group)).map((s) => `${ASSETS_DIR}/${pack}/${s.file}`);
}

/**
 * The files asked of the net inside the ride, sorted: `ahead` the ones fetched ahead of the next level (told, no
 * fault), `faults` every other. A file is known by its whole path under the page's address, nothing less.
 */
export function aheadOf(rows, allowed) {
  const ahead = [];
  const faults = [];
  for (const row of rows) (allowed.includes(row.name.replace(/^[a-z]+:\/\/[^/]*\//, '')) ? ahead : faults).push(row);
  return { ahead, faults };
}

/** Bytes as megabytes, to two places. */
export function megabytes(bytes) {
  return `${(bytes / MEGABYTE).toFixed(2)} MB`;
}

/** One line that tells a texture the card was sent. */
export function lineOfSend(row) {
  return `step ${row.step}, screen ${row.screen}: a texture of ${row.width} by ${row.height} (${megabytes(row.bytes)}${row.level ? `, its smaller copy ${row.level}` : ''}) sent from ${row.kind === FILE ? 'a picture file' : row.kind === WORDS ? 'a canvas of words' : row.kind} (${row.from})`;
}

/** One line that tells a file the page asked of the net: its name without the page's address. */
export function lineOfAsk(row) {
  const name = row.name.replace(/^[a-z]+:\/\/[^/]*\//, '');
  return `step ${row.step}, screen ${row.screen}: ${name} asked of the net (${row.how}, ${row.bytes} bytes)`;
}

/**
 * The words sent inside the ride, a showing a row (the showing as the rider told it: a screen shown again is
 * another): its screen, its first and last step, how many textures were sent and their bytes. Told, not judged.
 */
export function wordsShown(sends) {
  const out = [];
  for (const row of sortOf(sends).inside) {
    if (row.kind !== WORDS) continue;
    const last = out.at(-1);
    if (last && last.showing === row.showing) {
      last.to = row.step;
      last.sends += 1;
      last.bytes += row.bytes;
    } else out.push({ screen: row.screen, showing: row.showing, from: row.step, to: row.step, sends: 1, bytes: row.bytes });
  }
  return out;
}

/** One line that tells the words of a showing. */
export function lineOfShowing(shown) {
  return `steps ${shown.from} to ${shown.to}, screen ${shown.screen}: its words, ${shown.sends} texture${shown.sends === 1 ? '' : 's'} sent, ${megabytes(shown.bytes)}`;
}

/** The kinds of a console's line that are faults (the browser's own names of them). */
const SAID_FAULTS = ['warning', 'error'];

/** How many letters of a console's line are told. */
export const SAID_LETTERS = 240;

/** A note of the card's driver on its own speed, as the browser words it on the page's console. */
const DRIVER_NOTE = /GL Driver Message \([^)]*\bPerformance\b/;

/** The words by which a card's name tells a software card (the browser's, Mesa's). */
const SOFTWARE_CARDS = /swiftshader|llvmpipe|softpipe|software/i;

/** True for a line the card's driver says of its own speed (a real card's driver, the drive waiting for each picture's end): no fault of the page. */
export function driverNote(row) {
  return DRIVER_NOTE.test(row.text);
}

/** True where a card's name, as the browser says it, names a software card. */
export function softwareCard(name) {
  return typeof name === 'string' && SOFTWARE_CARDS.test(name);
}

/** Of what the page's console said, the warnings and the errors but the driver's notes on its speed: each a fault (a console that warns hides the next warning). */
export function said(rows) {
  return rows.filter((row) => SAID_FAULTS.includes(row.type) && !driverNote(row));
}

/**
 * One line that tells a line of the console: its kind, when it was said (the rider's word), the head it was
 * said under where it had one (`under`: the library says what it warns of there), the start of its text.
 */
export function lineOfSaid(row) {
  const squeezed = (text) => text.replace(/\s+/g, ' ').trim().slice(0, SAID_LETTERS);
  return `the console, ${row.type}, ${row.when}: ${row.under ? `${squeezed(row.under)} | ` : ''}${squeezed(row.text)}`;
}

/** How many pictures before one and how many after it are the pictures around it. */
export const AROUND = 5;

/** The median of a list of numbers: the middle one, the mean of the two middle ones of an even count; 0 of none. */
export function middle(list) {
  if (list.length === 0) return 0;
  const sorted = list.slice().sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

/** The times of the pictures around the one at a place of the list: AROUND before it and AROUND after it, never itself. */
export function aroundOf(times, at) {
  return [...times.slice(Math.max(0, at - AROUND), at), ...times.slice(at + 1, at + 1 + AROUND)].map((row) => row.ms);
}

/**
 * The driven pictures of a ride by screen, in the order of each screen's first picture: how many, their median,
 * the longest with its step, and the median of the pictures around the longest (of whatever screen). A time on
 * a card is told and never judged (the lead's word of Dec 5, 2026, 2:47 AM MT).
 */
export function timesByScreen(times) {
  const rows = new Map();
  times.forEach((row, at) => {
    const of = rows.get(row.screen) ?? { screen: row.screen, all: [], longest: null, at: -1 };
    of.all.push(row.ms);
    if (of.longest === null || row.ms > of.longest.ms) { of.longest = { ms: row.ms, step: row.step }; of.at = at; }
    rows.set(row.screen, of);
  });
  return [...rows.values()].map((of) => ({ screen: of.screen, pictures: of.all.length, median: middle(of.all), longest: of.longest, around: middle(aroundOf(times, of.at)) }));
}

/** The picture drawn at a step, with the median of the pictures around it; null where none was drawn at it. */
export function timeAt(times, step) {
  const at = times.findIndex((row) => row.step === step);
  return at < 0 ? null : { ...times[at], around: middle(aroundOf(times, at)) };
}

/** One line that tells a screen's pictures. */
export function lineOfTimes(row) {
  return `the pictures of ${row.screen}: ${row.pictures}, median ${row.median} ms; the longest ${row.longest.ms} ms at step ${row.longest.step}, against ${row.around} ms, the median of the pictures around it`;
}

/** One line that tells the picture of a step against those around it. */
export function lineOfTimeAt(row) {
  return `the picture of step ${row.step} (${row.screen}): ${row.ms} ms, against ${row.around} ms, the median of the pictures around it`;
}

/** The names in a program's texts, each once, in their order. */
export function wordsOf(texts) {
  const out = [];
  const had = new Set();
  for (const text of texts) {
    for (const word of text.match(/[A-Za-z_][A-Za-z0-9_]*/g) || []) {
      if (had.has(word)) continue;
      had.add(word);
      out.push(word);
    }
  }
  return out;
}

/** The words of the program at `index` that no program made before it holds: what names it. */
export function newWords(list, index) {
  const had = new Set();
  for (let n = 0; n < index; n += 1) for (const word of wordsOf(list[n].texts)) had.add(word);
  return wordsOf(list[index].texts).filter((word) => !had.has(word));
}

/** How many of a program's new words a line tells. */
const WORDS_TOLD = 12;

/** How many letters of the end of a program's last text a line tells. */
export const TAIL_LETTERS = 160;

/** The end of a text, its spaces squeezed: where a program's last part says what it does. */
export function tailOf(text) {
  return text.replace(/\s+/g, ' ').trim().slice(-TAIL_LETTERS);
}

/** One line that tells the program at `index` of the list: where it was made, the length of each of its texts, the words new with it, the end of its last text. */
export function lineOf(list, index) {
  const p = list[index];
  const words = newWords(list, index);
  const lengths = p.texts.map((text) => `${text.length}`).join(' + ');
  const named = words.length === 0
    ? 'no word of its own (told by its lengths alone: a twin of an earlier program in other letters)'
    : `words new with it: ${words.slice(0, WORDS_TOLD).join(', ')}${words.length > WORDS_TOLD ? `, and ${words.length - WORDS_TOLD} more` : ''}`;
  return `step ${p.step}, screen ${p.screen}: a program of ${lengths} letters, linked ${p.links} time${p.links === 1 ? '' : 's'}; ${named}; its last text ends: ${tailOf(p.texts.at(-1) ?? '')}`;
}

/** A window's small copy: its shape, with `side` pixels as its longer side; never larger than the window. */
export function smallOf(win, side) {
  const long = Math.max(win.width, win.height);
  if (long <= side) return { width: win.width, height: win.height };
  return { width: Math.max(1, Math.round((win.width * side) / long)), height: Math.max(1, Math.round((win.height * side) / long)) };
}

/** The longer side of the small copy where the command names none, in pixels: the command's own, no number of the game. */
export const SMALL_SIDE = 240;

/**
 * The smallest copy of a window, in its shape, that the rule names the window's own family (the lead's order of
 * Dec 5, 2026, 2:04 PM MT: "a small copy sized by the rule itself ... no number typed in the check"). `named`
 * is the rule's own answer for a copy, asked of the page at one pixel a point as a player's window is; it may
 * answer later. From `side` up, never larger than the window; null where the rule does not name the window
 * itself. The rule gives a family from a size up (LR515, `ipad_from`), so the least is found by halving: the
 * rule is asked a handful of times.
 */
export async function leastOf(win, side, named) {
  const long = Math.max(win.width, win.height);
  let under = Math.min(side, long);
  if (await named(smallOf(win, under))) return smallOf(win, under);
  if (under === long || !(await named(smallOf(win, long)))) return null;
  let at = long;
  while (at - under > 1) {
    const mid = Math.floor((under + at) / 2);
    if (await named(smallOf(win, mid))) at = mid;
    else under = mid;
  }
  return smallOf(win, at);
}
