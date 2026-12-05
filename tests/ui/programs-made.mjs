// The parts of the played check of the card's programs (node tests/ui/programs-page-check.mjs) that need no
// page: the recorder laid before the page's first script, the judge of what it kept, the words that name a
// program, the small copy of a window. NO WAIT INSIDE A RIDE (the packs' order): "nothing a ride can show
// while it goes or stands still ... is loaded or made at its first showing". A program of the card is made at
// the first drawing of what needs it, and the page stands still while the card makes it.
// Held by tests/ui/programs-made.test.ts. No number and no word of the game is here.

/** The name the recorder keeps its list under, on the page's window. */
export const KEEP = '__programsMade';

/** The first step of a ride, counted as the rules count their steps: a program made at it or after it is made inside the ride. */
export const FIRST_STEP = 1;

/**
 * Laid into the page before its first script, as its own text (it reads nothing outside itself): every
 * program the page asks the card to link is kept once, at its first link, with the texts of its parts in the
 * order they were attached, and the step, the screen and the ride's end as the rider last told them (`step`,
 * `screen`, `ended` of the kept record: the rider writes them, the recorder reads them).
 */
export function recorder(scope, keep) {
  const seen = { list: [], step: 0, ended: false, screen: null };
  scope[keep] = seen;
  const textOf = new WeakMap();
  const partsOf = new WeakMap();
  const rowOf = new WeakMap();
  for (const name of ['WebGL2RenderingContext', 'WebGLRenderingContext']) {
    const proto = scope[name] && scope[name].prototype;
    if (!proto) continue;
    const source = proto.shaderSource;
    const attach = proto.attachShader;
    const link = proto.linkProgram;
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
