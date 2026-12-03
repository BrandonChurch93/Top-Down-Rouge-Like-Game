// Plain capitals drawn pixel by pixel on a picture, for the names under the cells of a contact sheet and a
// frame run (tools/sheet.mjs, tools/seq.mjs). The repo holds no font for its tools and loads none; these
// glyphs are five pixels wide and seven high, made larger by whole steps only. They are the tools' own marks
// and are never part of the game's look (the game's type is src/ui's and config's).
import { blank, paste } from './png.mjs';

export const GLYPH = { width: 5, height: 7, gap: 1 };

const ROWS = {
  0: '.###. #...# #..## #.#.# ##..# #...# .###.',
  1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
  2: '.###. #...# ....# ...#. ..#.. .#... #####',
  3: '.###. #...# ....# ..##. ....# #...# .###.',
  4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  5: '##### #.... ####. ....# ....# #...# .###.',
  6: '..##. .#... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ..#.. .#... .#... .#...',
  8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ...#. .##..',
  A: '.###. #...# #...# ##### #...# #...# #...#',
  B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.###. #...# #.... #.... #.... #...# .###.',
  D: '####. #...# #...# #...# #...# #...# ####.',
  E: '##### #.... #.... ####. #.... #.... #####',
  F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .####',
  H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
  J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
  N: '#...# ##..# #.#.# #..## #...# #...# #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.',
  P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.',
  V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# ##.## #...#',
  X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
  Z: '##### ....# ...#. ..#.. .#... #.... #####',
  ' ': '..... ..... ..... ..... ..... ..... .....',
  '.': '..... ..... ..... ..... ..... .##.. .##..',
  '-': '..... ..... ..... ##### ..... ..... .....',
  _: '..... ..... ..... ..... ..... ..... #####',
  '/': '....# ....# ...#. ..#.. .#... #.... #....',
  ':': '..... .##.. .##.. ..... .##.. .##.. .....',
  ',': '..... ..... ..... ..... .##.. ..#.. .#...',
  '(': '...#. ..#.. .#... .#... .#... ..#.. ...#.',
  ')': '.#... ..#.. ...#. ...#. ...#. ..#.. .#...',
  '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
  '=': '..... ..... ##### ..... ##### ..... .....',
  '#': '.#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.',
};
// A sign this table does not hold is drawn as a box, so that it is seen to be missing and not taken for a space.
const UNKNOWN = '##### #...# #...# #...# #...# #...# #####';

/** The rows of a sign: seven strings of five, `#` where the paint is. A small letter is drawn as its capital. */
export function glyph(sign) {
  return (ROWS[sign] ?? ROWS[String(sign).toUpperCase()] ?? UNKNOWN).split(' ');
}

/** How wide a line of text is, in pixels, at a scale (a whole number from 1 up). */
export function textWidth(text, scale = 1) {
  const n = [...String(text)].length;
  return n === 0 ? 0 : (n * GLYPH.width + (n - 1) * GLYPH.gap) * scale;
}

/** The longest start of a text that fits a width, its end replaced by two dots when it was cut. */
export function fitText(text, width, scale = 1) {
  const signs = [...String(text)];
  if (textWidth(text, scale) <= width) return signs.join('');
  while (signs.length > 0 && textWidth(`${signs.join('')}..`, scale) > width) signs.pop();
  return signs.length === 0 ? '' : `${signs.join('')}..`;
}

/**
 * Draws one line of text on a picture, its top left at x, y.
 * @param {{ width: number, height: number, data: Uint8Array }} onto
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {{ scale?: number, colour?: number[] }} [how]
 */
export function drawText(onto, text, x, y, { scale = 1, colour = [255, 255, 255, 255] } = {}) {
  if (!Number.isInteger(scale) || scale < 1) throw new Error('text is made larger by whole steps only');
  const dot = blank(scale, scale, colour);
  let left = x;
  for (const sign of String(text)) {
    glyph(sign).forEach((row, ry) => {
      for (let rx = 0; rx < GLYPH.width; rx += 1) if (row[rx] === '#') paste(onto, dot, left + rx * scale, y + ry * scale);
    });
    left += (GLYPH.width + GLYPH.gap) * scale;
  }
  return onto;
}
