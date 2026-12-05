// The judging of "the pictures marked over are let go by the kit when the ride begins" in the played check
// (tests/doorways/picture-memory-check.mjs). tests/doorways/over-let-go.test.ts holds it on made counts.
//
// THE FIRST FORM (Dec 4, 2026, until T45): none held when the wait ended, and the wait ended before the
// canvas library's idle time had passed since the showing of the screens over a ride BEGAN. That hung on the
// machine's speed: a showing drawn slowly outlasts the idle time, and the clause was red with nothing held
// (the lead's trial of T45, Dec 5, 2026: 0 held in every window, the showing 80,522 ms on the iPad, 69,805
// and 69,675 ms on the phones, of the library's 60,000; green alone on a machine 1.9 times as fast).
// THIS FORM (the lead's ruling of Dec 5, 2026, 2:16 AM MT: "the showing whole, each picture of over judged by
// its own clock (given back younger than the library's idle time since its own last draw = the kit's), red if
// any is held, red if none can be told, the line naming how many of how many were told"): the page's count
// (src/app/doorways/picture-memory.mjs, `gone`) notes of every texture given back how long before that the
// page last bound it. The library frees no picture before its idle time has passed since the picture's last
// draw, and it marks a draw no later than the page binds the texture for it less one frame's time; so a
// picture given back YOUNG, under a named share of the idle time since its last binding, cannot be the
// library's: it is the kit's, however long the showing took. A picture given back older is not told: the
// page may have drawn it since without binding it anew, or the library may have freed it.
// The lead's two conditions of the same mail: "the line says the share told in each window and a window where
// under half are told is said as a NOTE in the last lines, so a slow machine is seen and not hidden".

/**
 * The clock the check hands the page's count (src/app/doorways/picture-memory.mjs, TALLY_SCRIPT, at `door`,
 * its CLOCK_DOOR): the page's own time in ms. A script for the browser, run before the count's.
 */
export function clockScript(door) {
  return `window[${JSON.stringify(door)}] = () => performance.now();`;
}

/** A picture is young while less than the idle time over this has passed since the page last bound it: a frame's time of the slowest machine is far under the other half. */
export const YOUNG_SHARE = 2;
/** The short showing before the ride closes itself when the idle time over this has passed since it began. */
export const SHORT_SHARE = 4;
/** A window is said in a NOTE where fewer than the pictures that stood over this were told. */
export const SEEN_SHARE = 2;

/** The age under which a picture given back is young, for a library's idle time. */
export function youngUnder(idleMs) {
  if (!(idleMs > 0)) throw new Error(`The library's idle time is no time: ${idleMs}`);
  return idleMs / YOUNG_SHARE;
}

/** How long the short showing before the ride may last, for a library's idle time. */
export function shortShowing(idleMs) {
  if (!(idleMs > 0)) throw new Error(`The library's idle time is no time: ${idleMs}`);
  return idleMs / SHORT_SHARE;
}

/**
 * The textures given back, of the sizes `own` (all sizes where `own` is not given), by their age.
 * `gone` is the page's count of them: of each size ("width x height") a list of [the ms since the page last
 * bound the texture, or null where it never bound it; the texture's bytes]. `young` are those under
 * `youngUnder(idleMs)`, `old` the others (the never bound among them): textures and bytes of each.
 */
export function givenBack(gone, idleMs, own) {
  if (gone === null || typeof gone !== 'object') throw new Error('The page\'s count holds no list of the textures given back (`gone`).');
  const under = youngUnder(idleMs);
  const out = { young: { textures: 0, bytes: 0 }, old: { textures: 0, bytes: 0 } };
  for (const [size, list] of Object.entries(gone)) {
    if (own !== undefined && !own.includes(size)) continue;
    for (const [age, bytes] of list) {
      const of = age !== null && age < under ? out.young : out.old;
      of.textures += 1;
      of.bytes += bytes;
    }
  }
  return out;
}

/**
 * The clause. `own` are the sizes that are the pictures' of over and no other picture's; `stood`, `first` and
 * `end` the sizes held ("width x height" to their count) when the screens stood before the ride, at the
 * ride's first count and when the wait ended; `gone` the textures given back between `stood` and `end`;
 * `idleMs` the library's idle time. `told` are the pictures of over given back young: the kit's.
 * `ok`: some stood, none is held when the wait ended, and at least one is told. `seen`: at least the
 * pictures that stood over SEEN_SHARE are told (a slow machine tells fewer, and the check says so).
 */
export function overLetGo({ own, stood, first, end, gone, idleMs }) {
  for (const [name, held] of [['stood', stood], ['first', first], ['end', end]]) {
    if (held === null || typeof held !== 'object') throw new Error(`The count named ${name} holds no sizes of the textures held.`);
  }
  const of = (held) => own.reduce((n, size) => n + (held[size] ?? 0), 0);
  const back = givenBack(gone, idleMs, own);
  const told = back.young.textures;
  const counts = { stood: of(stood), first: of(first), end: of(end), back: back.young.textures + back.old.textures, told, untold: back.old.textures, youngMs: youngUnder(idleMs) };
  return { ...counts, ok: counts.stood > 0 && counts.end === 0 && told > 0, seen: told * SEEN_SHARE >= counts.stood };
}
