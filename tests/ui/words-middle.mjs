// THE VERDICT OF A WORD ON ITS CONTAINER, from one look of the built page as tests/ui/words-middle-inpage.js measures it (the lead's rule of
// Dec 7, 2026, 1:00 PM MT, for Brandon's first point of Dec 5: "every word judged on a container stands with the middle
// of its capitals body within 2 px of the middle of the painted face of its container, up and down and across, in the
// four windows at Text 100 percent; where a plate carries two lines, the lines taken together"; "the measure of a word is
// the body of its CAPITALS ...; a tail or a comma under the line is not counted").
//
// A LOOK is what `__measure` gives: the composed items (the page's own, read through the door of capture mode), and for
// every word its INK (the box of the pixels that differ between the look drawn with its words and without), the rows of
// its capitals' top and of the line it stands on, and the FACE (how far the ground runs from the ink on the picture with
// no word before the paint steps).
//
// THE CONTAINER of a word: the last thing drawn before it that holds the middle of its room and is a plate, a frame or a
// piece of the kit, or a filled shape; no picture. THE READINGS, down: by the paint (the face), by the box (the container
// as composed), and on a plate by the lit flat face of the kit's table (src/ui/part-edges.json); a word that shares its
// container with a picture over or under it is read in the room the picture leaves, by the paint alone. A word is OFF only where every
// reading says so in one direction; its figure is the least of them. Set aside, with their counts: words under a thing
// drawn over them, bare words, words cut by a list's window, tilted things, ink that is no word, and words in a box of
// several rows that is no plate (a panel).
const OFF_PX = 2;
const PICTURES = ['icon.', 'art.', 'item.', 'portrait.'];
/** How the kit names a plate: the first word of its part's name. */
const NAMED_PLATE = 'plate.';
const LETTER = /[A-Za-z0-9]/;
const HANGING = ['Q'];
const HALF = 2;
/** How far the page's walk and the kit's table may tell a face's end apart and be one: each is told in whole pixels of the window. */
const ONE_PX = 1;
/** The reason a word is set aside whose container's own end is hidden: the count's name (row O2522). */
export const CUT_SAID = 'read by the paint alone on a container whose head or foot a thing drawn over it hides';
const SMALL_TIMES = 3;
const ONE_ROW_SHARE = 0.5;
/** The share of a capital's height that the foot of a word's ink stands under its line as read before the line is said to be read at a bar (`lineOf`). */
const THIN_FROM = 0.25;
const PICTURE_SHARE = 0.6;
const GROUND_SHARE = 0.5;
const SEEN_ALPHA = 0.2;
/** A rule (a line a plate draws between its picture and its words) is a filled shape at least so many times as high as it is wide. */
const RULE_SLIM = 8;
/** The least a seat's rule is drawn thick, in px (src/ui/seat.ts `seatIn`'s `hair`, as the painter passes it). */
const RULE_HAIR_PX = 1;

const area = (r) => r.width * r.height;
const holds = (r, x, y) => r.x <= x && x <= r.x + r.width && r.y <= y && y <= r.y + r.height;
const meets = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const within = (a, b, e = 1) => a.x >= b.x - e && a.y >= b.y - e && a.x + a.width <= b.x + b.width + e && a.y + a.height <= b.y + b.height + e;
const least = (list) => list.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
const agreed = (list) => (Math.max(...list) < 0 || Math.min(...list) > 0 ? least(list) : 0);

/**
 * THE FACE OF A FRAME AS THE KIT TELLS IT, up and down, in the window's pixels: its first and its last row (row O2349), or null where the part is no
 * frame laid by slices or the table holds no row of it. `frames`: the parts of src/ui/frame-faces.json (how many rows in from the picture's top and from
 * its foot the face begins, in the picture's own pixels); `register`: the kit's register's parts. As the composer lays it (src/ui/kit-register.ts `lay`:
 * a frame's band is drawn at the scale of its corners, no larger than its box holds; a state the part's row names a picture for is that picture, any
 * other state the part's own; src/ui/strip-words.ts `frameRows`), held to it by tests/ui/words-middle.test.ts.
 */
export function toldFace(piece, rect, register, frames) {
  if (piece === undefined || piece === null || frames === undefined || frames === null) return null;
  const own = register[piece.part];
  const name = own !== undefined && piece.state !== undefined && own.states !== undefined && Object.hasOwn(own.states, piece.state) ? own.states[piece.state] : piece.part;
  const reg = register[name]; const row = frames[name];
  if (row === undefined || reg === undefined || reg.kind !== 'frame' || reg.slice === undefined || reg.slice_pt === undefined) return null;
  let scale = ((piece.slice_pt ?? reg.slice_pt) * (piece.unit ?? piece.pt)) / reg.slice.top;
  const acrossX = reg.slice.left + reg.slice.right; const acrossY = reg.slice.top + reg.slice.bottom;
  if (acrossX > 0) scale = Math.min(scale, rect.width / acrossX);
  if (acrossY > 0) scale = Math.min(scale, rect.height / acrossY);
  if (!(scale > 0)) return null;
  return { top: Math.round(rect.y + row.top * scale), foot: Math.round(rect.y + rect.height - row.foot * scale) - 1 };
}

/**
 * The words of one look, judged. `register`: the kit's register's parts; `edges`: the parts of src/ui/part-edges.json.
 * Gives `rows` (one a word or a row of words on a container; `down` the capitals' body from the face's middle, more than
 * 0 too low; `judged` whether the rule judges it down), `aside` (the counts of what is set aside) and `unread` (the words with no ink that the screen
 * shown between the look's two pictures holds too, `look.between`: not drawn anew, so not read). `grouped`: the parts the table of groups names for the look's screen
 * (src/ui/tail-plates.json `groups`). `together`: the rows of the table of the groups for the look's screen (tests/ui/words-middle-groups.json `groups`: the lines and
 * the picture that are laid as one stack or one pair on one plate, read as one group; a row so read carries `group`, how it is laid and with which parts).
 * `frames`: the parts of src/ui/frame-faces.json (the faces of the frames as the kit's pictures tell them; row O2349).
 */
export function judge(look, register, edges, faces = /** @type {Record<string, { caps: number, hangs?: Record<string, number>, tails?: Record<string, number> }> | null} */ (null), grouped = /** @type {readonly string[]} */ ([]), together = /** @type {readonly { on: string, with: string, as: string }[]} */ ([]), frames = /** @type {Record<string, { top: number, foot: number }> | null} */ (null)) {
  // THE LINE THE LETTERS STAND ON: as read (the last row with the measure's share of the fullest row's ink). A letter with a thin foot under a bar (7) has no row
  // at its foot with that share of its bar's ink, and its line was read at the foot of the bar: the lone "7" of the HUD's dark pill stood 7.5 px high by that
  // reading. Of a word of one line whose FOOT is read (the last row with the share of ink the capitals' top is read by: a few px of another thing under the word
  // are not its foot), the line is the foot less what the face's table says the word's letters hang under the line (src/ui/face-ink.json `hangs`, `tails`), where
  // that stands more than THIN_FROM of a capital's height under the line as read. Nearer than that the line stands as read (a round letter runs a row or two under
  // the line of its word); so does that of a word on several lines, of a face with no table, and of a look measured with no foot.
  const lineOf = (k, t) => {
    const face = faces?.[String(t.weight)];
    if (face === undefined || face === null || face.hangs === undefined || k.foot === undefined || (t.told?.length ?? 1) > 1) return k.base;
    const scale = t.sizePx * (t.fit ?? 1);
    const hang = Math.max(0, ...[...String(t.text)].map((c) => face.hangs[c] ?? face.tails?.[c] ?? 0));
    const told = k.foot - Math.round(hang * scale);
    return told - k.base > THIN_FROM * Math.round(face.caps * scale) ? told : k.base;
  };
  // THE BODY OF THE CAPITALS: of a word on one line, no more rows over its line than a capital of its size and weight stands on (src/ui/face-ink.json `caps`, and the row
  // over them that holds their ink too). A stem of a small letter, the flag of a figure and an accent stand over the capitals and are not counted, as a tail under the line is not.
  // A word the composer tells on several lines is a block: its body runs from its first capitals to its last line, as read.
  const capOf = (k, t) => {
    const face = faces?.[String(t.weight)];
    return face === undefined || face === null || (t.told?.length ?? 1) > 1 ? k.cap : Math.max(k.cap, lineOf(k, t) - (Math.round(face.caps * t.sizePx * (t.fit ?? 1)) + 1));
  };
  const { items, inks, w: W, h: H } = look;
  /** The words of this look that the screen shown between its two pictures holds too (`look.between`: that screen's composed items), and those of them left unread. */
  const kept = new Set(look.between === undefined || look.between === null ? [] : sharedWords(items, look.between));
  const unread = [];
  const NOT_READ = 'not read: the screen shown between holds the same word';
  const TOUCHED = "ink that touches another word's lines outside that word's room";
  /** The kit's seat: the word `seat` of the one row of the register that carries it (the plates it stands on, the icons it is for, its lengths as shares of the plate's height). */
  const seat = Object.values(register).find((row) => row?.seat !== undefined)?.seat;
  const kindOf = (it) => {
    if (it.piece === undefined || it.piece === null) return (it.fill?.alpha ?? 0) > 0 ? 'shape' : null;
    return register[it.piece.part]?.kind ?? 'piece';
  };
  // A FRAME THE KIT NAMES A PLATE (row O2142, the lead's order of Dec 9, 2026, 2:35 AM MT). The register's kind `frame` says how a part is laid (by slices, as wide and
  // as high as a look needs), not what it is to the words on it: a part the kit itself names a plate (`plate.row`, the row of a list; the plate of a lesson, of a
  // notice) is a plate to the words whose container it is, however high the look lays it and however many lines it carries. Every other frame stays a frame: a
  // word on it is judged only where it stands alone on one line in a box a few times its ink high. No table of edges holds such a part, so its word is read by
  // the paint and by the box.
  const named = (c) => c.piece !== undefined && c.piece !== null && register[c.piece.part]?.kind === 'frame' && c.piece.part.startsWith(NAMED_PLATE);
  const partOf = (c) => (c.piece ? c.piece.part + (c.piece.state ? `.${c.piece.state}` : '') : c.art === true ? 'picture of the game' : 'filled shape');
  const seen = (c) => c.kind !== 'text' && (c.alpha ?? 1) > 0 && ((c.piece !== undefined && c.piece !== null) || (c.fill?.alpha ?? 0) >= SEEN_ALPHA);
  /** The pictures over or under ink that runs from `x0` to `x1` on the rows `y0` to `y1`, on the container `cr` (the thing `j` of the look), of what is drawn before `upto`; `bars`: a bar's parts too. */
  // A PICTURE OF THE GAME ON A PLATE OF A GROUP (`grouped`: the parts src/ui/tail-plates.json `groups` names for the look's screen, the mount's plate of Evolution and Fusion,
  // whose pictures and words are one group by the lead's order of Dec 6, 2026, 4:12 PM MT) is a picture of the plate as a piece of the kit is: over the words it ends their
  // room (the ruling (C); the page tells such a picture as `art`). On every other container a picture of the game is none of the word's, as before.
  const onGroup = (j) => items[j].piece !== undefined && items[j].piece !== null && grouped.includes(items[j].piece.part);
  const picturesOver = (j, upto, x0, x1, y0, y1, cr, bars = false) => items.slice(j + 1, upto).filter((p) => p.kind !== 'text' && (p.alpha ?? 1) > 0 && (p.piece || (p.art === true && onGroup(j))) && (bars || !partOf(p).startsWith('bar.')) && area(p.rect) < PICTURE_SHARE * area(cr)
    && p.rect.x < x1 && p.rect.x + p.rect.width > x0 && (p.rect.y >= y1 - OFF_PX || p.rect.y + p.rect.height <= y0 + OFF_PX)
    && cr.y - OFF_PX <= p.rect.y + p.rect.height / HALF && p.rect.y + p.rect.height / HALF <= cr.y + cr.height + OFF_PX && cr.x <= p.rect.x + p.rect.width / HALF && p.rect.x + p.rect.width / HALF <= cr.x + cr.width);
  const aside = {};
  // What is set aside is counted by its reason; of the words under a shade, apart too (`dim`), so that a check may say what it did not judge there.
  const dim = {};
  let now = false;
  const count = (why, n = 1, shaded = now ? n : 0) => { aside[why] = (aside[why] ?? 0) + n; if (shaded > 0) dim[why] = (dim[why] ?? 0) + shaded; };
  const found = new Map();
  /** By container: the rooms of its words that are set aside (a row of it is then not all of its rows). */
  const lost = new Map();
  /** By container: whether a word of it is hidden by a thing drawn over it (what is left is then not the whole of what it carries). */
  const hidden = new Set();
  const lose = (cont, t, under = false) => { if (cont !== null) { lost.set(cont[0], [...(lost.get(cont[0]) ?? []), t.rect]); if (under) hidden.add(cont[0]); } };
  // THE THINGS THAT CARRY A WORD OF THEIR OWN: for every word, the last thing drawn before it that holds the middle of its room (a tooltip's plate under
  // the tooltip's word), as the measure in the page takes the thing a word stands on (tests/ui/words-middle-inpage.js).
  const carriers = new Set();
  items.forEach((w, i) => {
    if (w.kind !== 'text' || (w.alpha ?? 1) <= 0) return;
    for (let q = i - 1; q >= 0; q -= 1) if (seen(items[q]) && holds(items[q].rect, w.rect.x + w.rect.width / HALF, w.rect.y + w.rect.height / HALF)) { carriers.add(q); break; }
  });
  for (const k of inks) {
    const n = k.n; const t = items[n]; const tr = t.rect;
    now = false;
    if (k.out) { count('out of the window'); continue; }
    const mx = tr.x + tr.width / HALF; const my = tr.y + tr.height / HALF;
    let cont = null;
    for (let j = n - 1; j >= 0; j -= 1) {
      const c = items[j];
      if (c.kind === 'text' || (c.alpha ?? 1) <= 0) continue;
      const kd = kindOf(c);
      if (kd === null || !holds(c.rect, mx, my)) continue;
      if (PICTURES.some((p) => partOf(c).startsWith(p))) continue;
      if (kd !== 'plate') {
        // A bar's fill is no second plate: a thing inside a bar's track drawn before it stands for the track.
        let q = -1;
        for (let i = j - 1; i >= 0 && q < 0; i -= 1) if (items[i].kind !== 'text' && kindOf(items[i]) === 'plate' && partOf(items[i]).startsWith('bar.') && holds(items[i].rect, mx, my) && within(c.rect, items[i].rect)) q = i;
        if (q >= 0) { cont = [q, 'plate']; break; }
      }
      cont = [j, named(c) ? 'plate' : kd]; break;
    }
    const base = cont ? area(items[cont[0]].rect) : HALF * HALF * area(tr);
    // WHAT IS DRAWN OVER THE WORD: a thing as large as its container or larger, drawn after it, that holds the middle of its room or meets its ink (a
    // plate whose edge only reaches into the room hides nothing of the word). A SHADE is a filled shape that is no piece, part seen through, over the
    // whole room: the word under shades alone is read through them (the measure in the page lowers its levels by what the shades leave of the light) and
    // judged as any other; under anything else it is set aside.
    // Where the word stands: its ink as read, and over it the rows up to where a capital of its size and weight begins over its line (what hides the head of a word
    // leaves its ink read from under it: the ink as read does not meet what hides it). A word on several lines, or of a face with no table, by its ink alone.
    const face = faces?.[String(t.weight)];
    const head = k.ink && face !== undefined && face !== null && (t.told?.length ?? 1) <= 1 ? Math.min(k.ink[1], lineOf(k, t) - (Math.round(face.caps * t.sizePx * (t.fit ?? 1)) + 1)) : k.ink?.[1];
    const ir = k.ink ? { x: k.ink[0], y: head, width: k.ink[2] - k.ink[0], height: k.ink[3] - head } : tr;
    const covers = items.slice(n + 1).filter((c) => seen(c) && area(c.rect) >= base && (holds(c.rect, mx, my) || meets(c.rect, ir)));
    const shade = (c) => !c.piece && (c.fill?.alpha ?? 0) * (c.alpha ?? 1) < 1 && within(tr, c.rect);
    if (covers.some((c) => !shade(c))) { lose(cont, t, true); count('under a thing drawn over them'); continue; }
    // A SMALLER THING DRAWN AFTER THE WORD THAT CARRIES A WORD OF ITS OWN (a tooltip over the row it tells of; floor reader 9's measure of Dec 10, 2026: the
    // row "Save status" of Settings' Save read 6.8 px low on the sideways phone as the road shows it, by the ink of the tip "Save code copied." inside the
    // row's room): it is no part of the word's plate. Where it meets the word's ink as read, or the ink ends at its edge, the ink is not the word's alone or
    // the word is hidden in part: set aside. Clear of the ink, in the word's room alone, it hides nothing (the measure leaves the later word's ink out).
    // A thing as large as the word's container or larger is the clause above's, by its own measure (it holds the word's middle or meets its ink), not this one's.
    if (k.ink) {
      const near = { x: ir.x - ONE_PX, y: ir.y - ONE_PX, width: ir.width + HALF * ONE_PX, height: ir.height + HALF * ONE_PX };
      if ([...carriers].some((q) => q > n && area(items[q].rect) < base && !shade(items[q]) && meets(items[q].rect, near))) { lose(cont, t, true); count('under a thing drawn over them'); continue; }
    }
    // What is drawn after a shade lies on the shade, not on the word's container: where it meets the word's ink the word is hidden in part, and set aside.
    const shaded = covers.length > 0 ? items.indexOf(covers[0]) : -1;
    now = shaded >= 0;
    // The word's own picture is one with it: its room as the composer laid it (as wide as the kit draws it at its height, its gap from the letters, about the
    // middle of the word's room up and down). A thing drawn after the shade that holds the middle of it hides the two in part as one that meets the ink
    // does (the picture's paint is read across only: a thing that only reaches into the room of the picture may meet none of its paint).
    const pic = t.icon && (t.icon.alpha ?? 1) > 0 && k.ink ? register[t.icon.piece?.part]?.size : undefined;
    const laid = pic !== undefined ? (t.icon.h * pic[0]) / pic[1] : 0;
    const pr = pic !== undefined ? { x: (t.icon.side ?? 'left') === 'left' ? k.ink[0] - t.icon.gap - laid : k.ink[2] + t.icon.gap, y: tr.y + tr.height / HALF - t.icon.h / HALF, width: laid, height: t.icon.h } : null;
    if (shaded >= 0 && items.slice(shaded + 1).some((c) => seen(c) && !shade(c) && (meets(c.rect, ir) || (pr !== null && holds(c.rect, pr.x + pr.width / HALF, pr.y + pr.height / HALF))))) { lose(cont, t, true); count('under a thing drawn over them'); continue; }
    // A word with no ink that the screen between holds too was not drawn anew: it is not read, whatever stands over it.
    if (k.none && kept.has(n)) { lose(cont, t); count(NOT_READ); unread.push({ text: t.text, rect: t.rect }); continue; }
    if (shaded >= 0 && k.none) { lose(cont, t); count('under a shade, too dim to read'); continue; }
    if (k.none) { lose(cont, t); count('no ink found'); continue; }
    if (t.clip && !within(tr, t.clip)) { count('cut by the window of a list'); continue; }
    if (cont === null || area(items[cont[0]].rect) >= GROUND_SHARE * W * H) { count('bare words'); continue; }
    if (items[cont[0]].turn || t.turn) { count('on a tilted thing'); continue; }
    if (k.edge) { lose(cont, t); count('ink at the edge of where it was looked for'); continue; }
    // Row O2967: its ink touches ink that the measure left to another word's lines outside that word's room; whose ink it is the pictures do not say.
    if (k.touched) { lose(cont, t); count(TOUCHED); continue; }
    if (inks.some((o) => o.n !== n && o.ink !== undefined && o.ink[0] < k.ink[2] && o.ink[2] > k.ink[0] && o.ink[1] < k.ink[3] && o.ink[3] > k.ink[1]
      && (Math.max(o.ink[1], k.ink[1]) < tr.y || Math.min(o.ink[3], k.ink[3]) > tr.y + tr.height || Math.max(o.ink[0], k.ink[0]) < tr.x || Math.min(o.ink[2], k.ink[2]) > tr.x + tr.width))) { count('ink outside its room where another word\'s ink stands'); continue; }
    const high = k.ink[3] - k.ink[1]; const wide = k.ink[2] - k.ink[0];
    if (high > (HALF * SMALL_TIMES) * t.sizePx || high > tr.height + t.sizePx || wide > tr.width + t.sizePx || (high < t.sizePx / (HALF * HALF) && LETTER.test(t.text))) { lose(cont, t); count('ink that is not the word'); continue; }
    // A capital that hangs under its line alone on its container (Q): its tail is the fullest of its rows and reads as its line.
    if (HANGING.includes(t.text.trim())) { count('a lone capital with a tail'); continue; }
    const key = `${cont[0]} ${cont[1]}`;
    if (!found.has(key)) found.set(key, { j: cont[0], kd: cont[1], words: [] });
    found.get(key).words.push([k, t, shaded]);
  }
  now = false;
  const rows = [];
  for (const { j, kd, words } of found.values()) {
    const c = items[j]; const cr = c.rect; const part = partOf(c);
    if ((c.clip && !within(cr, c.clip)) || words.some(([, t]) => t.clip && !within(cr, t.clip))) { count('on a plate cut by the window of a list', words.length, words.filter(([, , shaded]) => shaded >= 0).length); continue; }
    const by = cr.y + cr.height / HALF;
    const from = rows.length;
    // The rows of the container: words whose inks share their rows.
    const groups = [];
    for (const [k, t, shaded] of [...words].sort((a, b) => a[0].ink[0] - b[0].ink[0])) {
      let g = groups.find((o) => Math.min(k.ink[3], o.y1) - Math.max(k.ink[1], o.y0) > ONE_ROW_SHARE * Math.min(k.ink[3] - k.ink[1], o.y1 - o.y0));
      if (g === undefined) { g = { words: [], y0: k.ink[1], y1: k.ink[3] }; groups.push(g); }
      g.words.push([k, t, shaded]); g.y0 = Math.min(g.y0, k.ink[1]); g.y1 = Math.max(g.y1, k.ink[3]);
    }
    // WORDS SIDE BY SIDE OF WHICH ONE STANDS UNDER OR OVER A PICTURE (a row's name at its left, its value under its pips at its right): the picture leaves
    // its room to the word it stands over alone, so the two are not one row: each is read for itself, the one in its room, the other on the face.
    // A WORD BESIDE A PICTURE OVER A WORD (row O2142: a row's name at its left, its price under its pips at its right, where the price stands so far down in the
    // room the pips leave that it shares under half its rows with the name, or none). The picture and its word are one thing standing up; a word with no picture
    // of its own that does not lap them across and shares its rows with the two taken together stands BESIDE them, as it does beside the word alone in the clause
    // below: the two are no two lines of the plate. Each is then read for itself, the one on the face, the other in the room its picture leaves. Words that lap
    // across, words of which none or each has a picture, and a word clear over or under the picture and its word are lines, as before.
    // A PLATE OF THE KIT under or over a word (a slider under its label) is no such picture: a word beside it (the slider's value) stands beside a control, the
    // two rows are rows of a panel, and they are counted as lines, as before.
    const picturesOf = ([k, , shaded]) => picturesOver(j, shaded >= 0 ? shaded : items.length, k.ink[0], k.ink[2], k.ink[1], k.ink[3], cr, true);
    const laid = groups.map((g) => {
      const over = g.words.flatMap(picturesOf);
      return { bare: over.length === 0, control: over.some((p) => kindOf(p) === 'plate'), x0: Math.min(...g.words.map(([k]) => k.ink[0])), x1: Math.max(...g.words.map(([k]) => k.ink[2])), over, g };
    });
    // A PICTURE ON THE BARE WORD'S OWN ROW (row O3288: the Pause's Build, a name over its pips, the rank's word beside the pips; MEASURED by floor reader 9 on the
    // built page of main e6621f0f, Dec 11, 2026, the upright phone at Text 100: the short name "Censer" ends left of the word beside the pips and was read alone,
    // 13.3 px low, its row's other words alone 29 px low, where the row of "Greatsword", the same form with the same readings apart, was read together at 0). A
    // picture that shares its rows with the bare word as the words of one row do (`ONE_ROW_SHARE` of the lower of the two) stands ON THAT WORD'S ROW: it is no
    // picture of the word over or under it, which is then a line over or under that row, and the two are lines of the plate, as they are where the name is longer.
    // What is left to the other word is its own: a picture clear over or under it that shares no row so with the bare word (the pips over a price) is one thing
    // with it standing up, and the bare word stands beside the two as before.
    const onRowOf = (p, g) => Math.min(p.rect.y + p.rect.height, g.y1) - Math.max(p.rect.y, g.y0) > ONE_ROW_SHARE * Math.min(p.rect.height, g.y1 - g.y0);
    const beside = (a, b) => {
      if (!a.bare || b.bare || b.control || !(a.x1 <= b.x0 || b.x1 <= a.x0)) return false;
      const own = b.over.filter((p) => !onRowOf(p, a.g));
      if (own.length === 0) return false;
      const y0 = Math.min(b.g.y0, ...own.map((p) => p.rect.y)); const y1 = Math.max(b.g.y1, ...own.map((p) => p.rect.y + p.rect.height));
      return Math.min(a.g.y1, y1) - Math.max(a.g.y0, y0) > ONE_ROW_SHARE * (a.g.y1 - a.g.y0);
    };
    // The lines of the container: its rows, less each row that stands beside another (counted once, with the row it stands beside).
    const lines = groups.length - laid.filter((a) => laid.some((b) => b !== a && beside(a, b))).length;
    for (let g = groups.length - 1; g >= 0; g -= 1) {
      const row = groups[g];
      if (row.words.length < 2) continue;
      const key = ([k, , shaded]) => picturesOver(j, shaded >= 0 ? shaded : items.length, k.ink[0], k.ink[2], k.ink[1], k.ink[3], cr, true).map((p) => items.indexOf(p)).join(' ');
      const keys = row.words.map(key);
      // Only where a word of the row has no picture over or under it: words that all stand over a thing (a name and its value over a slider's bar) are one row.
      if (new Set(keys).size < 2 || !keys.includes('')) continue;
      const split = [...new Set(keys)].map((one) => { const words = row.words.filter((w, q) => keys[q] === one); return { words, y0: Math.min(...words.map(([k]) => k.ink[1])), y1: Math.max(...words.map(([k]) => k.ink[3])), side: true }; });
      groups.splice(g, 1, ...split);
    }
    const Y0 = Math.min(...groups.map((g) => g.y0)); const Y1 = Math.max(...groups.map((g) => g.y1));
    // A row whose container holds another row that is set aside is not the whole of what the container carries.
    const partial = lines === 1 && (lost.get(j) ?? []).some((r) => Math.min(r.y + r.height, Y1) - Math.max(r.y, Y0) < ONE_ROW_SHARE * Math.min(r.height, Y1 - Y0));
    const small = kd !== 'plate' && lines === 1 && cr.height <= SMALL_TIMES * (Y1 - Y0);
    // THE FACE OF A FRAME THE KIT TELLS (row O2349). The walk finds the face's end where the paint steps; a frame drawn in a state's look that darkens it (a row
    // that cannot be used) steps less at the inner edge of its band than the walk asks, and the walk runs on into the band. MEASURED on the built page of
    // ff0ea0e7, Dec 9, 2026 (upright phone, Settings, Text 125): on the darkened row the face was read 3 px in from the box, on every lit row 8, where the kit's
    // picture tells 8 of both. A walk that ran more than a pixel past the face the kit's table tells is held to it; one that stopped at it or inside it stands.
    const told = toldFace(c.piece, cr, register, frames);
    const airDown = (ws, y0, y1) => {
      const Ts = []; const Bs = [];
      for (const [k] of ws) {
        let [first, last] = [k.face[1], k.face[3]];
        if (told !== null) { if (first < told.top - ONE_PX) first = told.top; if (last > told.foot + ONE_PX) last = told.foot; }
        let T = k.ink[1] - first; let B = last - (k.ink[3] - 1);
        const Tc = k.ink[1] - cr.y; const Bc = cr.y + cr.height - k.ink[3];
        // A walk that stops inside the ink's own rows met a step of the ground itself (the fill of a bar): the container's edges stand for it.
        if ((T < 0 || B < 0) && Tc >= 0 && Bc >= 0) { T = Tc; B = Bc; }
        if (Tc >= 0 && Tc <= T) T = Tc;
        if (Bc >= 0 && Bc <= B) B = Bc;
        if (k.ink[1] - y0 <= OFF_PX) Ts.push(T);
        if (y1 - k.ink[3] <= OFF_PX) Bs.push(B);
      }
      return [Math.min(...Ts), Math.min(...Bs)];
    };
    const entries = groups.map((g) => [g.words, g.y0, g.y1, false]);
    if (kd === 'plate' && lines > 1) entries.push([groups.flatMap((g) => g.words), Y0, Y1, true]);
    for (const [ws, y0, y1, block] of entries) {
      const x0 = Math.min(...ws.map(([k]) => k.ink[0])); const x1 = Math.max(...ws.map(([k]) => k.ink[2]));
      const dy = (y0 + y1) / HALF - by;
      // A picture over or under the word on the same container (a lock under a number, a seal over a name): the two share it.
      // Under a shade, only what is drawn before the shade: what is drawn after lies on the shade.
      const upto = Math.min(...ws.map(([, , shaded]) => (shaded >= 0 ? shaded : items.length)));
      // THE LINES TOGETHER UNDER OR OVER A PICTURE, ON A PLATE (row O2142: a padlock over the two lines of a locked mount's row; row O2278: on every plate, a true
      // plate of the kit as a frame the kit names one): the picture leaves its room to the lines as it does to one word (ruling (C)), and the lines taken
      // together are read in that room.
      const stack = block && kd !== 'plate' ? [] : picturesOver(j, upto, x0, x1, y0, y1, cr);
      const overs = stack.map((p) => `${partOf(p)} ${[p.rect.x, p.rect.y, p.rect.width, p.rect.height].join(' ')}`);
      const stacked = stack.length > 0;
      // A THING DRAWN AFTER THE CONTAINER OVER ITS HEAD OR ITS FOOT (the keeper's row O2522: the frame of a prompt over the foot of the selected row behind it;
      // the price of that row, under its pips, read 5 px low on a look whose prompt is taller, and 0 on the look whose prompt ends clear of the row). A thing
      // as large as the container or larger that is no part of it (it does not lie within it), drawn after it across the word's columns, whose edge lies
      // between the word and the container's own end, hides that end: the paint is then read to the thing, not to the face. A word read by the paint
      // alone (in the room a picture leaves, ruling (C)) has no other reading, and is set aside and counted; a word alone on its face keeps the reading
      // by the container's box, as before.
      const cutBy = stacked ? items.slice(j + 1).find((p) => seen(p) && area(p.rect) >= area(cr) && !within(p.rect, cr) && p.rect.x < x1 && p.rect.x + p.rect.width > x0
        && ((p.rect.y >= y1 && p.rect.y < cr.y + cr.height) || (p.rect.y + p.rect.height <= y0 && p.rect.y + p.rect.height > cr.y))) : undefined;
      // A plate of the kit beside the word on the container (a banner's lines over its button) makes it a panel of several rows, not a word and a picture.
      // THE LINES OF A PLATE THAT HOLDS A PLATE OF THE KIT TOO (row O2278: every plate, a true plate of the kit as a frame the kit names one; row O2142: the row of an achievement, its title and text over its bar; the row of
      // a key, its label over two buttons): such a row is a panel of several things and is laid as one; its lines taken together are not all it carries, and they
      // are set aside and counted as a word over a plate is. A row that carries lines and pictures alone (a name over its pips and price) is judged together.
      // Nor is a line of such a row judged across for itself: it stands in a column of the panel (the reward's name under its picture at the right of the row).
      // ONE LINE OF SUCH A ROW with a plate of the kit clear over or under it and clear of its columns (the label of a key at the left over its button at the
      // right, at a larger Text size) is of a panel too. Beside a plate on its own rows (a label beside its slider) it is the one line of the row, judged on the
      // face; over a plate that crosses its columns (a label over its slider) it is read by the paint in the room the plate leaves, as before.
      const held = kd === 'plate' ? items.slice(j + 1, upto).filter((p) => p.kind !== 'text' && (p.alpha ?? 1) > 0 && kindOf(p) === 'plate' && holds(cr, p.rect.x + p.rect.width / HALF, p.rect.y + p.rect.height / HALF)
        && (lines > 1 || ((p.rect.y >= y1 || p.rect.y + p.rect.height <= y0) && (p.rect.x >= x1 || p.rect.x + p.rect.width <= x0)))) : [];
      const panel = stack.some((p) => kindOf(p) === 'plate') || held.length > 0;
      let [T, B] = airDown(ws, y0, y1);
      for (const { rect: p } of stack) {
        if (p.y >= y1 - OFF_PX) B = Math.min(B, Math.max(0, p.y - y1));
        else T = Math.min(T, Math.max(0, y0 - (p.y + p.height)));
      }
      const fy = (T - B) / HALF;
      const e = c.piece ? edges[c.piece.part] : undefined;
      const flat = e !== undefined && kd === 'plate' ? (e.flat ?? (e.face ? [e.face[1], e.face[3]] : null)) : null;
      // The room a picture leaves is the word's container (the lead's ruling (C) of Dec 7, 2026, 1:05 PM MT): such a word is read by the paint alone.
      const downs = stacked ? [fy] : [fy, dy];
      if (flat !== null && flat !== undefined && !stacked) downs.push(dy - ((flat[0] - flat[1]) / HALF) * (cr.height / e.size[1]));
      // The capitals' body (from the capitals' top to the line the letters stand on) in place of the ink box.
      // ONE READING OF A WORD'S CAPITALS, ALONE OR IN ITS BLOCK: a word of one line begins where a capital of its size and weight begins over its line, in the rows of
      // its plate taken together as alone (`capOf`; a word the composer tells on several lines begins where its ink is read, there as here).
      const cap = Math.min(...ws.filter(([k]) => k.ink[1] - y0 <= OFF_PX).map(([k, t]) => capOf(k, t)));
      // THE LINE is the lowest line the words stand on, whichever word's ink ends lowest (row O2349: beside a larger word, a smaller one with a tail under its
      // line, a bracket or a comma, ended lowest, and its higher line was read as the row's: "a tail or a comma under the line is not counted").
      const line = Math.max(...ws.map(([k, t]) => lineOf(k, t)));
      const shift = (cap + line) / HALF - (y0 + y1) / HALF;
      // THE LINES AND THEIR PICTURE AS ONE GROUP (the lead's ruling of Dec 9, 2026, 6:47 AM MT on QUESTION 1 of row O2142: "The lines and a picture that stands over
      // them, or beside one of them and taller, are ONE GROUP, and the group is what stands in the middle"; "a group is formed only where one binder lays the picture
      // and the lines as one stack or one pair on ONE plate; nearness alone makes no group"). The judge sees a look, not who laid it: a group is formed only of a
      // picture that the table of the groups names for the look's screen and the plate's part (`together`, tests/ui/words-middle-groups.json, each row held to a
      // carried file), and only where it is laid on the plate as the row says: a STACK, clear over or under the lines in their columns; a PAIR, on the rows of ONE
      // line, clear of that line's ink across and of every other line, and taller than the line; its middle on the plate. Every other picture is read as before.
      // THE ONE WAY A GROUP IS READ ("the judge reads every group ONE way"): its body runs from its head (the higher of the first line's capitals' top and the
      // picture's top, by its box as composed) to its foot (the lower of the last line's baseline and the picture's foot); the middle of that body is read against
      // the face as the body of one word's capitals is: by the paint, by the box and, where the kit's table holds the part, by the lit flat face; off only where
      // every reading says so in one direction, its figure the least. By the bodies and not by the rooms the file lays, because the rule measures what is painted.
      // Where a walk from the lines stopped inside the group (at its own picture) the plate's edge stands for the face's. What this reading leaves off is off.
      const namedFor = block && named(c) ? together.filter((g) => g.on === c.piece.part) : [];
      const laidAs = (p, as) => p.piece !== undefined && p.piece !== null && namedFor.some((g) => g.as === as && g.with === p.piece.part);
      const stackOf = stack.filter((p) => laidAs(p, 'stack'));
      const pairOf = namedFor.length === 0 ? [] : items.slice(j + 1, upto).filter((p) => {
        if (p.kind === 'text' || (p.alpha ?? 1) <= 0 || !laidAs(p, 'pair') || !holds(cr, p.rect.x + p.rect.width / HALF, p.rect.y + p.rect.height / HALF)) return false;
        const on = groups.filter((g) => Math.min(p.rect.y + p.rect.height, g.y1) - Math.max(p.rect.y, g.y0) > ONE_ROW_SHARE * (g.y1 - g.y0));
        return on.length === 1 && p.rect.height > on[0].y1 - on[0].y0 && on[0].words.every(([k]) => p.rect.x >= k.ink[2] || p.rect.x + p.rect.width <= k.ink[0])
          && groups.every((g) => g === on[0] || p.rect.y + p.rect.height <= g.y0 + OFF_PX || p.rect.y >= g.y1 - OFF_PX);
      });
      const members = [...stackOf, ...pairOf];
      const group = members.length === 0 ? null : { as: stackOf.length === 0 ? 'pair' : pairOf.length === 0 ? 'stack' : 'stack and pair', with: [...new Set(members.map((p) => p.piece.part))] };
      let readings = downs.map((d) => d + shift);
      if (group !== null) {
        const head = Math.min(cap, ...members.map((p) => p.rect.y)); const foot = Math.max(line, ...members.map((p) => p.rect.y + p.rect.height));
        const body = (head + foot) / HALF;
        const [Tw, Bw] = airDown(ws, y0, y1);
        const top = y0 - Tw <= head ? y0 - Tw : cr.y; const bottom = y1 + Bw >= foot ? y1 + Bw : cr.y + cr.height;
        readings = [body - (top + bottom) / HALF, body - by];
        if (flat !== null && flat !== undefined) readings.push(body - by - ((flat[0] - flat[1]) / HALF) * (cr.height / e.size[1]));
        group.head = head; group.foot = foot;
      }
      const down = agreed(readings);
      // ACROSS. The pictures beside the words on the container (a seal, an icon, a key's cap): pieces of the kit that reach onto its rows, no part of a bar,
      // and the word's own picture (laid with it by the composer). The readings: by the paint (the air left and right of the ink), by the paint no further
      // than the plate's flat ends (its studs stand outside them, src/ui/part-edges.json), by the box; and, beside a picture, the word with the picture
      // against the box, and the word in the room the pictures leave.
      const bx = cr.x + cr.width / HALF; const cx = (x0 + x1) / HALF;
      const beside = block ? [] : items.map((p, q) => [p, q]).filter(([p, q]) => q !== j && q < upto && p.kind !== 'text' && (q > j ? seen(p) : (p.piece !== undefined && p.piece !== null && (p.alpha ?? 1) > 0)) && !partOf(p).startsWith('bar.')
        && Math.min(p.rect.x + p.rect.width, cr.x + cr.width) - Math.max(p.rect.x, cr.x) < PICTURE_SHARE * cr.width
        && p.rect.x < cr.x + cr.width && p.rect.x + p.rect.width > cr.x && p.rect.y < y1 && p.rect.y + p.rect.height > y0
        && p.rect.y + p.rect.height / HALF >= cr.y && p.rect.y + p.rect.height / HALF <= cr.y + cr.height && !holds(p.rect, cx, (y0 + y1) / HALF)).map(([p]) => p);
      const pics = beside.map((p) => p.rect);
      // A rule: a filled shape that is no piece of the kit and no picture of the game, a line standing up (`RULE_SLIM` times as high as it is wide, or more).
      const rules = beside.filter((p) => (p.piece === undefined || p.piece === null) && p.art !== true && p.rect.width * RULE_SLIM <= p.rect.height).map((p) => p.rect);
      // The word's OWN picture (the composer lays the two as one group, src/ui/beside.ts): by its ink where the page read it (`icon`), else by its room.
      const own = [];
      for (const [k, t] of ws) {
        const ic = t.icon;
        const reg = ic && (ic.alpha ?? 1) > 0 ? register[ic.piece?.part] : undefined;
        if (reg?.size === undefined) continue;
        const wd = (ic.h * reg.size[0]) / reg.size[1];
        // The paint the page read reaches no further than the picture laid (O2132): a picture `wd` wide touches no more whole columns than `most`, counted from
        // its end by the word; what the page read beyond them (the rim of the plate, where the picture stands against it) is not the picture's.
        const most = Math.ceil(wd) + 1;
        const paint = k.icon ? ((ic.side ?? 'left') === 'left' ? [Math.max(k.icon[0], k.icon[1] - most), k.icon[1]] : [k.icon[0], Math.min(k.icon[1], k.icon[0] + most)]) : null;
        own.push(paint ? { x: paint[0], y: y0, width: paint[1] - paint[0], height: y1 - y0 }
          : (ic.side ?? 'left') === 'left' ? { x: k.ink[0] - ic.gap - wd, y: y0, width: wd, height: y1 - y0 } : { x: k.ink[2] + ic.gap, y: y0, width: wd, height: y1 - y0 });
      }
      const ends = e !== undefined && kd === 'plate' ? (e.flat_ends ?? (e.face ? [e.face[0], e.face[2]] : null)) : null;
      const sc = ends ? cr.height / e.size[1] : 0;
      const [il, irr] = ends && (ends[0] + ends[1]) * sc < ONE_ROW_SHARE * cr.width ? [cr.x + ends[0] * sc, cr.x + cr.width - ends[1] * sc] : [cr.x, cr.x + cr.width];
      // The room a set of pictures leaves about a place `at`: from the last of them left of it to the first right of it, no further than the flat ends.
      const roomOf = (set, at) => [Math.max(il, ...set.filter((p) => p.x + p.width / HALF < at).map((p) => p.x + p.width)), Math.min(irr, ...set.filter((p) => p.x + p.width / HALF >= at).map((p) => p.x))];
      const all = [...pics, ...own];
      const [roomL, roomR] = roomOf(all, cx);
      const kl = ws.reduce((m, w) => (w[0].ink[0] < m[0].ink[0] ? w : m))[0]; const kr = ws.reduce((m, w) => (w[0].ink[2] > m[0].ink[2] ? w : m))[0];
      let L = kl.ink[0] - kl.face[0]; let R = kr.face[2] - (kr.ink[2] - 1);
      if (x0 - cr.x >= 0 && x0 - cr.x < L) L = x0 - cr.x;
      if (cr.x + cr.width - x1 >= 0 && cr.x + cr.width - x1 < R) R = cr.x + cr.width - x1;
      // THE PAINT ENDS AT A RULE (the lead's order of Dec 8, 2026, 9:26 PM MT, the across of Defeat's plate.stat): the page reads the ground left and right of the ink
      // as the median of its rows (tests/ui/words-middle-inpage.js `face`), and a rule whose ends fade, shorter than a label over its figure, does not stand in most
      // rows of either word: the ground ran on past it to the icon. Where the ground as read runs on past THE WHOLE of a rule beside the word (a filled shape that is
      // no piece of the kit, a line standing up), it ends at the rule's nearer side. Every other picture is read by the paint as before, and so is a word with no rule beside it.
      const [gl, gr] = [x0 - L, x1 + R];
      const [ruleL, ruleR] = [Math.max(-Infinity, ...rules.filter((p) => p.x + p.width / HALF < cx && p.x >= gl).map((p) => p.x + p.width)), Math.min(Infinity, ...rules.filter((p) => p.x + p.width / HALF >= cx && p.x + p.width <= gr).map((p) => p.x))];
      const [pl, pr] = [Math.max(gl, ruleL), Math.min(gr, ruleR)];
      const paint = [cx - (pl + pr) / HALF, cx - (Math.max(pl, il) + Math.min(pr, irr)) / HALF];
      // A word alone on its row: on the middle of the face, by the paint and by the box, where they agree. BESIDE A PICTURE there are places a word may
      // rightly stand: on the middle of the face (`face`, by the box); in the middle of the room the pictures leave (`room`, ruling (C); by the paint, which
      // ends at a picture, and by the pictures' boxes); WITH ITS OWN PICTURE as one on the middle of the face (`pair`) or of the room the other pictures leave
      // (`pairRoom`); with every picture of its row as one on the middle of the face (`row`). It is off only where it stands in none; its figure is the least.
      const span = (set) => (Math.min(x0, ...set.map((p) => p.x)) + Math.max(x1, ...set.map((p) => p.x + p.width))) / HALF;
      let places = all.length === 0 ? { face: agreed([...paint, cx - bx]) } : { face: cx - bx, room: agreed([...paint, cx - (roomL + roomR) / HALF]) };
      if (own.length > 0) {
        places.pair = span(own) - bx;
        if (pics.length > 0) { const [oL, oR] = roomOf(pics, span(own)); places.pairRoom = span(own) - (oL + oR) / HALF; }
      }
      if (pics.length > 0) places.row = span(all) - bx;
      // A WORD THE KIT SEATS (src/ui/seat.ts: one of the seat's icons at its left, on one of the seat's plates; the painter draws a socket and a rule at the
      // plate's left end) THAT THE RULE PUSHES (its own room, as composed, would lay its ink before the rule's gap) has ONE place: the middle of the room between
      // the rule plus the gap and the end of the plate's face (the lead's order of Dec 8, 2026, 12:16 AM MT), which ends at a thing painted on the face in the
      // word's rows where the page reads one (`stud`; his ruling of 1:54 AM MT, (b)). The rule's place is reckoned here from the register's own lengths, as the
      // kit lays a seat (pipeline/art/ui_kit.mjs `seatGrows`); the face's end is the table's. A seated word clear of the gap, on a plate none of whose lines the
      // rule pushes, is judged as any word beside its picture.
      const st = !block && ws.length === 1 ? ws[0][1] : null;
      if (st !== null && seat !== undefined && st.icon && (st.icon.alpha ?? 1) > 0 && (st.icon.side ?? 'left') === 'left' && seat.icons.includes(st.icon.piece?.part) && c.piece && seat.on.includes(c.piece.part)) {
        // A PLATE GROWN FOR A FURTHER LINE UNDER ITS WORD (src/ui/seat.ts `seatTall`; the keeper's row O3220): the seat's lengths along the plate are reckoned from the
        // plate's height less what the lines beyond the first under its word add (from the foot of the first such line to the foot of the last), so the rule and
        // its gap stand where they stand on the same plate without those lines. A line is one of the plate's words with no picture whose middle lies at or under
        // the seated word's foot.
        const feet = groups.flatMap((g) => g.words.map(([, t]) => t)).filter((t) => t !== st && !t.icon && t.rect.y + t.rect.height / HALF >= st.rect.y + st.rect.height).map((t) => t.rect.y + t.rect.height).sort((a, b) => a - b);
        const less = feet.length > 1 && cr.height - (feet[feet.length - 1] - feet[0]) > 0 ? feet[feet.length - 1] - feet[0] : 0;
        const tall = cr.height - less;
        const along = tall * Math.max(1, seat.across_least !== undefined ? (seat.across_least * cr.width) / (seat.across * tall) : 1);
        const after = cr.x + seat.rule_in * along + Math.max(seat.rule_thick * along, RULE_HAIR_PX) / HALF + seat.gap * along;
        // THE LINES OF A SEATED PLATE ARE MOVED TOGETHER (src/ui/seat.ts `lineFrom`, src/ui/paint.ts `stackOn`): a seated word its own room lays clear of the gap, on a
        // plate with a line that has no picture, set in the middle, whose own room would lay ITS ink before the gap (the line under the word, the wider of the two),
        // goes with that line; it stands in the seat's room as a pushed word does and has the same one place.
        const pushes = (rect, wide) => rect.x + rect.width / HALF - wide / HALF < after;
        const led = groups.some((g) => g.words.some(([k, t]) => t !== st && !t.icon && t.align === 'center' && pushes(t.rect, k.ink[2] - k.ink[0])));
        if (pushes(st.rect, x1 - x0) || led) places = { seat: cx - (after + Math.min(irr, ws[0][0].stud ?? irr)) / HALF };
      }
      const acrosses = all.length === 0 ? [...paint, cx - bx] : [...paint, ...Object.values(places)];
      const across = least(Object.values(places));
      const place = Object.keys(places).find((name) => places[name] === across) ?? '';
      // A word set aside on the same rows of the container (too dim to read, out of the window): the row is not the whole of what stands there.
      const halved = !block && (lost.get(j) ?? []).some((r) => r.y < y1 && r.y + r.height > y0 && (r.x + r.width <= x0 || r.x >= x1));
      // THE END OF A BAR'S FILLING IS NOT THE END OF ITS FACE. A filling is what the composer lays in the container as its WELL (`well`: the container's own box); it
      // comes and goes with a ride (a hurt rider's health). Where one ends in the room beside the word, clear of its ink, and the ground as read ends there (within
      // ONE_PX), the page has read the filling's end, not the face's: the word is not judged across in that look (it is in every look where the filling ends under
      // the word or beyond its room; up and down it is judged as ever). MEASURED: the HUD's "21 / 100", the sideways phone, the level 8 ride at step 14400.
      // No tolerance is widened: the look is set aside across, and the count of words judged across falls by it. Such a look was passed before only where the misread ground fell to the far
      // side of the boxes' middle (`agreed`: 0 where the signs disagree), which is no reading of the word; the same word on the same bar is judged in the looks
      // where the filling is whole or ends under it.
      const fillEnds = items.slice(j + 1, upto).filter((p) => p.kind !== 'text' && (p.alpha ?? 1) > 0 && p.well && p.well.rect.x === cr.x && p.well.rect.y === cr.y && p.well.rect.width === cr.width && p.well.rect.height === cr.height
        && p.rect.y < y1 && p.rect.y + p.rect.height > y0).flatMap((p) => [p.rect.x, p.rect.x + p.rect.width]);
      const filled = fillEnds.some((end) => end > roomL + ONE_PX && end < roomR - ONE_PX && (end <= x0 || end >= x1) && Math.min(Math.abs(end - gl), Math.abs(end - gr)) <= ONE_PX);
      const text = ws.map(([, t]) => t.text).join(block ? ' / ' : ' + ');
      const low = !LETTER.test(text) || (block && ws.some(([, t]) => !LETTER.test(t.text)));
      const cls = kd === 'plate' ? 'P' : small ? 'S' : '-';
      // The rows together, where a word of the container is hidden by a thing drawn over it, are not the whole of what it carries.
      const cut = block && hidden.has(j);
      const judged = !low && !partial && !cut && !panel && cutBy === undefined && cls !== '-' && (block || lines === 1);
      // Under a shade, counted apart once: a row of a plate whose rows are read together is counted with them, not alone.
      const under = ws.some(([, , shaded]) => shaded >= 0) && (block || kd !== 'plate' || lines === 1) ? 1 : 0;
      if (!judged) count(low ? 'no letter or figure' : panel ? 'on a container that holds a plate beside the word' : cutBy !== undefined ? CUT_SAID : partial || cut ? 'one row of a container whose other row is set aside' : 'in a box of several rows that is no plate', 1, under);
      rows.push({ text, part, kind: kd, block, stacked, shade: ws.some(([, , shaded]) => shaded >= 0), size: ws[0][1].sizePx, caps: ws[0][1].caps === true, lift: ws[0][1].lift ?? 0, box: [cr.x, cr.y, cr.width, cr.height], over: overs, rooms: ws.map(([, t]) => ({ box: [t.rect.x, t.rect.y, t.rect.width, t.rect.height], valign: t.valign, lines: t.lines, told: t.told?.length ?? 0, caps: t.caps === true, lift: t.lift ?? 0, icon: t.icon?.side ?? null, size: t.sizePx })), ink: [x0, y0, x1, y1], cap, line, group, readings: readings.map((d) => Math.round(d * 10) / 10), down: Math.round(down * 10) / 10, judged, off: judged && Math.abs(down) > OFF_PX, pics: pics.length, own: own.length, places, align: ws.map(([, t]) => t.align).join(' '), readingsAcross: acrosses.map((d) => Math.round(d * 10) / 10), across: Math.round(across * 10) / 10, place,
        judgedAcross: !low && !block && !cut && !panel && !halved && !filled && cls !== '-' && ws.length === 1 && ws[0][1].align === 'center', offAcross: false });
    }
    // THE LINES OF ONE PLATE STAND OVER ONE ANOTHER: a line with no picture of its own, under or over a line of the same container that stands beside
    // pictures, is right where the two share their middle (a fault of that line is told on it, once) (the kit's seat moves a plate's lines together, src/ui/seat.ts `lineFrom`).
    const mine = rows.slice(from).filter((r) => !r.block && r.judgedAcross);
    for (const r of mine) {
      if (Math.abs(r.across) <= OFF_PX || r.pics + r.own > 0) continue;
      const mid = (r.ink[0] + r.ink[2]) / HALF;
      const over = mine.filter((o) => o !== r && o.pics + o.own > 0 && o.place !== 'under').map((o) => mid - (o.ink[0] + o.ink[2]) / HALF);
      if (over.length === 0) continue;
      r.places.under = least(over); r.readingsAcross.push(Math.round(r.places.under * 10) / 10);
      if (Math.abs(r.places.under) < Math.abs(r.across)) { r.across = Math.round(r.places.under * 10) / 10; r.place = 'under'; }
    }
    for (const r of rows.slice(from)) r.offAcross = r.judgedAcross && Math.abs(r.across) > OFF_PX;
  }
  return { rows, aside, dim, unread };
}

export const OFF = OFF_PX;

// WHERE A WORD THAT IS OFF IS MET (the lead's order of Dec 9, 2026, 10:17 AM MT: "your page check says of each off row whether it is off as the road shows it
// or in the fixed look only"). No player meets a fixed look: it is the composed file drawn unbound, shown by the door from outside alone. The kinds:
export const MET = { road: 'road', both: 'both', fixed: 'fixed', absent: 'absent', unshown: 'unshown', noRide: 'noRide' };
/** What the check says of each kind, in plain words. */
export const MET_SAID = {
  [MET.road]: 'OFF AS THE ROAD SHOWS IT',
  [MET.both]: 'off in the fixed look, and AS THE ROAD SHOWS IT TOO',
  [MET.fixed]: 'off IN THE FIXED LOOK ONLY (the road shows the same word in the same moment, judged, in the middle; no player meets a fixed look)',
  [MET.absent]: 'off in a fixed look; the road shows the same moment with NO SUCH WORD JUDGED, so the road says nothing of it',
  [MET.unshown]: 'off in a fixed look; the table holds no look of the road of this moment, so where a player meets it is NOT READ',
  [MET.noRide]: 'off in the file; the door opens this screen with NO RIDE, so this check reads no look of the road of it',
};
/**
 * Where the off word `one` is met. `one` and each of `offs` (the off words of the window, `one` among them): `{ screen, moment, live, across, text, part, box }`,
 * `live` true for a look as the road shows it, `across` true for a word off across and false for one off up and down, `box` the container as [x, y, w, h].
 * `looks`: the looks of the window's table, `{ screen, moment, live }`. `noRide`: the screens the door opens with no ride (tests/ui/words-middle-road.json).
 * `middles`: the words of the looks as the road shows them that are judged and stand in the middle, of the same form as `offs`.
 * A word off in a fixed look is the same word as one OFF on the road where the two are of one screen, one moment and one direction, and of one text, one
 * part or one place (their containers meet): the three are tried because a binder may write another text, another state of the part, or move the row.
 * It is off IN THE FIXED LOOK ONLY where the road shows it judged in the middle, and there the word is the same by BOTH its text and its place; where the
 * road's look of the moment holds no such word judged (the binder wrote another, hid it, or the judge set it aside), the road says nothing of it. So a doubt
 * falls to the road or is said as a doubt, never to the fixed look alone.
 */
export function metWhere(one, offs, looks, noRide, middles = []) {
  if (noRide.includes(one.screen)) return MET.noRide;
  if (one.live === true) return MET.road;
  if (!looks.some((look) => look.live === true && look.screen === one.screen && look.moment === one.moment)) return MET.unshown;
  const rect = (box) => ({ x: box[0], y: box[1], width: box[2], height: box[3] });
  const beside = (o) => o.live === true && o.screen === one.screen && o.moment === one.moment && o.across === one.across;
  if (offs.some((o) => beside(o) && (o.text === one.text || o.part === one.part || meets(rect(o.box), rect(one.box))))) return MET.both;
  return middles.some((o) => beside(o) && o.text === one.text && meets(rect(o.box), rect(one.box))) ? MET.fixed : MET.absent;
}

// A WORD THE SCREEN SHOWN BETWEEN HOLDS TOO. The page's painter keeps a word made for one screen for the next that shows the same word (src/ui/paint.ts
// `wordLabel`: by its text, size, weight, colour and so on, wherever it stands). The measure in the page draws a look with its words and again without; a
// word kept from the screen shown between the two is not drawn anew, so it stands in both pictures and its ink is not read.
/** What two words are one by, to this check: its text, its size in whole px and its weight. Wider than the painter's own label, so that no kept word is missed. */
export const wordKey = (it) => JSON.stringify([it.text, Math.round(it.sizePx), it.weight]);
const isWord = (it) => it.kind === 'text' && typeof it.text === 'string';
/** The words of a look (their places in `items`) that the screen `other` holds too. */
export function sharedWords(items, other) {
  const held = new Set((other ?? []).filter(isWord).map(wordKey));
  return items.flatMap((it, n) => (isWord(it) && held.has(wordKey(it)) ? [n] : []));
}
/** Of the screens that may be shown between, the one that holds the fewest words of the look, the first of equals: its place and the look's words it holds. */
export function pickBetween(items, candidates) {
  let best = null;
  candidates.forEach((other, at) => { const shared = sharedWords(items, other); if (best === null || shared.length < best.shared.length) best = { at, shared }; });
  return best;
}

