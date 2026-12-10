// THE FLASH MADE AT THE DRAW (the lead's order of Dec 4, 2026, 4:17 PM MT; the proof ordered at 1:21 PM MT with the
// scene's builder): a body's flash frame is its key's own shape in white, laid in a colour and at an opacity by its
// painter (regular.ts: the hit's white, the reduced hit's tint, the ice's wash, the rim's lines round an elite). The
// sheets hold it today as a frame beside every key: a second picture of every key's size that holds nothing the key
// does not. This file is THE RULE by which today's flash frame is made from its plain frame, as code, so that the
// draw can make it and the sheets need not hold it; and the list of the flash frames that the draw can NOT make from
// a frame of the sheets. Nothing here draws and nothing here changes a look: the painters ask the same frame names.
//
// THE RULE (derive.py of every part, `flash/<key>.png  the key's own shape in white (its alpha, nothing else)`):
//   every pixel of the flash is white, and as clear as the same pixel of the plain frame; a pixel wholly clear is
//   nothing. The plain frame's colours are not read. The frame's box, its size in L and its anchor are the plain
//   frame's own.
// AT THE DRAW, for a painter's call picture(`<part>/flash-<key>`, ..., tint, alpha): the plain frame `<part>/<key>`
// in the same place, at the same size and turn, about the same anchor, each pixel the colour `tint` at the opacity
// (the plain pixel's own opacity) x alpha. In colours multiplied by their opacity: (tint x a x alpha, a x alpha),
// a the plain pixel's opacity after the sheet's own sampling. The plain frame's colour never shows.
//
// THE FLASH FRAMES THE DRAW CANNOT MAKE: the two layers of a body whose head travels (an elite: `flash-head-<key>`,
// `flash-nohead-<key>`; assets-src/<part>/crest.py). Their plain frames (`head-<key>`, `nohead-<key>`) hold their
// share of the outline pair laid into them (to spare the sheets a frame each), so the plain frame's shape is the
// layer's shape AND its outline: the rule would lay the flash, the wash and the rim over the outline too. They stay
// stored until the lead rules otherwise (tests/world/bodies/flash-made.test.ts holds both halves).

/** The names: a flash frame is `<part>/flash-<what>`; `stored` are the layers whose flash the draw cannot make. */
export const FLASH = {
  prefix: 'flash-',
  stored: ['head-', 'nohead-'],
} as const;

/** A channel at its full: white, and a pixel wholly opaque. No number of the game. */
const FULL = 0xff;
/** The channels of a pixel: red, green, blue, opacity. */
const CHANNELS = 4;

/**
 * The plain frame a flash frame is the white shape of (`<part>/flash-<key>` gives `<part>/<key>`), or null where
 * the draw cannot make it from a frame of the sheets and the sheets keep it (FLASH.stored). A name that is no
 * flash frame's is a fault of the asker.
 */
export function flashFrom(name: string): string | null {
  const cut = name.indexOf('/');
  const part = name.slice(0, cut + 1), frame = name.slice(cut + 1);
  if (cut < 0 || !frame.startsWith(FLASH.prefix)) throw new Error(`${name} is no flash frame (<part>/${FLASH.prefix}<key>)`);
  const of = frame.slice(FLASH.prefix.length);
  return FLASH.stored.some((layer) => of.startsWith(layer)) ? null : `${part}${of}`;
}

/**
 * THE RULE: the flash frame of a plain frame's pixels (red, green, blue, opacity; a byte each, the colours not
 * multiplied by the opacity): every pixel white and as clear as the plain frame's own; a wholly clear pixel nothing.
 */
export function flashOf(plain: Uint8Array | Uint8ClampedArray): Uint8Array {
  if (plain.length % CHANNELS !== 0) throw new Error('a picture is four bytes a pixel');
  const flash = new Uint8Array(plain.length);
  for (let i = 0; i < plain.length; i += CHANNELS) {
    const clear = plain[i + CHANNELS - 1]!;
    if (clear === 0) continue;
    flash[i] = flash[i + 1] = flash[i + 2] = FULL;
    flash[i + CHANNELS - 1] = clear;
  }
  return flash;
}
