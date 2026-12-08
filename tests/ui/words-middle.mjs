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
const LETTER = /[A-Za-z0-9]/;
const HANGING = ['Q'];
const HALF = 2;
const SMALL_TIMES = 3;
const ONE_ROW_SHARE = 0.5;
const PICTURE_SHARE = 0.6;
const GROUND_SHARE = 0.5;
const SEEN_ALPHA = 0.2;

const area = (r) => r.width * r.height;
const holds = (r, x, y) => r.x <= x && x <= r.x + r.width && r.y <= y && y <= r.y + r.height;
const meets = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const within = (a, b, e = 1) => a.x >= b.x - e && a.y >= b.y - e && a.x + a.width <= b.x + b.width + e && a.y + a.height <= b.y + b.height + e;
const least = (list) => list.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
const agreed = (list) => (Math.max(...list) < 0 || Math.min(...list) > 0 ? least(list) : 0);

/**
 * The words of one look, judged. `register`: the kit's register's parts; `edges`: the parts of src/ui/part-edges.json.
 * Gives `rows` (one a word or a row of words on a container; `down` the capitals' body from the face's middle, more than
 * 0 too low; `judged` whether the rule judges it down) and `aside` (the counts of what is set aside).
 */
export function judge(look, register, edges, faces = /** @type {Record<string, { caps: number }> | null} */ (null)) {
  // THE BODY OF THE CAPITALS: of a word on one line, no more rows over its line than a capital of its size and weight stands on (src/ui/face-ink.json `caps`, and the row
  // over them that holds their ink too). A stem of a small letter, the flag of a figure and an accent stand over the capitals and are not counted, as a tail under the line is not.
  // A word the composer tells on several lines is a block: its body runs from its first capitals to its last line, as read.
  const capOf = (k, t) => {
    const face = faces?.[String(t.weight)];
    return face === undefined || face === null || (t.told?.length ?? 1) > 1 ? k.cap : Math.max(k.cap, k.base - (Math.round(face.caps * t.sizePx * (t.fit ?? 1)) + 1));
  };
  const { items, inks, w: W, h: H } = look;
  const kindOf = (it) => {
    if (it.piece === undefined || it.piece === null) return (it.fill?.alpha ?? 0) > 0 ? 'shape' : null;
    return register[it.piece.part]?.kind ?? 'piece';
  };
  const partOf = (c) => (c.piece ? c.piece.part + (c.piece.state ? `.${c.piece.state}` : '') : 'filled shape');
  const seen = (c) => c.kind !== 'text' && (c.alpha ?? 1) > 0 && ((c.piece !== undefined && c.piece !== null) || (c.fill?.alpha ?? 0) >= SEEN_ALPHA);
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
      cont = [j, kd]; break;
    }
    const base = cont ? area(items[cont[0]].rect) : HALF * HALF * area(tr);
    // WHAT IS DRAWN OVER THE WORD: a thing as large as its container or larger, drawn after it, that holds the middle of its room or meets its ink (a
    // plate whose edge only reaches into the room hides nothing of the word). A SHADE is a filled shape that is no piece, part seen through, over the
    // whole room: the word under shades alone is read through them (the measure in the page lowers its levels by what the shades leave of the light) and
    // judged as any other; under anything else it is set aside.
    // Where the word stands: its ink as read, and over it the rows up to where a capital of its size and weight begins over its line (what hides the head of a word
    // leaves its ink read from under it: the ink as read does not meet what hides it). A word on several lines, or of a face with no table, by its ink alone.
    const face = faces?.[String(t.weight)];
    const head = k.ink && face !== undefined && face !== null && (t.told?.length ?? 1) <= 1 ? Math.min(k.ink[1], k.base - (Math.round(face.caps * t.sizePx * (t.fit ?? 1)) + 1)) : k.ink?.[1];
    const ir = k.ink ? { x: k.ink[0], y: head, width: k.ink[2] - k.ink[0], height: k.ink[3] - head } : tr;
    const covers = items.slice(n + 1).filter((c) => seen(c) && area(c.rect) >= base && (holds(c.rect, mx, my) || meets(c.rect, ir)));
    const shade = (c) => !c.piece && (c.fill?.alpha ?? 0) * (c.alpha ?? 1) < 1 && within(tr, c.rect);
    if (covers.some((c) => !shade(c))) { lose(cont, t, true); count('under a thing drawn over them'); continue; }
    // What is drawn after a shade lies on the shade, not on the word's container: where it meets the word's ink the word is hidden in part, and set aside.
    const shaded = covers.length > 0 ? items.indexOf(covers[0]) : -1;
    now = shaded >= 0;
    if (shaded >= 0 && items.slice(shaded + 1).some((c) => seen(c) && !shade(c) && meets(c.rect, ir))) { lose(cont, t, true); count('under a thing drawn over them'); continue; }
    if (shaded >= 0 && k.none) { lose(cont, t); count('under a shade, too dim to read'); continue; }
    if (k.none) { lose(cont, t); count('no ink found'); continue; }
    if (t.clip && !within(tr, t.clip)) { count('cut by the window of a list'); continue; }
    if (cont === null || area(items[cont[0]].rect) >= GROUND_SHARE * W * H) { count('bare words'); continue; }
    if (items[cont[0]].turn || t.turn) { count('on a tilted thing'); continue; }
    if (k.edge) { lose(cont, t); count('ink at the edge of where it was looked for'); continue; }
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
    // The rows of the container: words whose inks share their rows.
    const groups = [];
    for (const [k, t, shaded] of [...words].sort((a, b) => a[0].ink[0] - b[0].ink[0])) {
      let g = groups.find((o) => Math.min(k.ink[3], o.y1) - Math.max(k.ink[1], o.y0) > ONE_ROW_SHARE * Math.min(k.ink[3] - k.ink[1], o.y1 - o.y0));
      if (g === undefined) { g = { words: [], y0: k.ink[1], y1: k.ink[3] }; groups.push(g); }
      g.words.push([k, t, shaded]); g.y0 = Math.min(g.y0, k.ink[1]); g.y1 = Math.max(g.y1, k.ink[3]);
    }
    const Y0 = Math.min(...groups.map((g) => g.y0)); const Y1 = Math.max(...groups.map((g) => g.y1));
    // A row whose container holds another row that is set aside is not the whole of what the container carries.
    const partial = groups.length === 1 && (lost.get(j) ?? []).some((r) => Math.min(r.y + r.height, Y1) - Math.max(r.y, Y0) < ONE_ROW_SHARE * Math.min(r.height, Y1 - Y0));
    const small = kd !== 'plate' && groups.length === 1 && cr.height <= SMALL_TIMES * (Y1 - Y0);
    const airDown = (ws, y0, y1) => {
      const Ts = []; const Bs = [];
      for (const [k] of ws) {
        let T = k.ink[1] - k.face[1]; let B = k.face[3] - (k.ink[3] - 1);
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
    if (kd === 'plate' && groups.length > 1) entries.push([groups.flatMap((g) => g.words), Y0, Y1, true]);
    for (const [ws, y0, y1, block] of entries) {
      const x0 = Math.min(...ws.map(([k]) => k.ink[0])); const x1 = Math.max(...ws.map(([k]) => k.ink[2]));
      const dy = (y0 + y1) / HALF - by;
      // A picture over or under the word on the same container (a lock under a number, a seal over a name): the two share it.
      // Under a shade, only what is drawn before the shade: what is drawn after lies on the shade.
      const upto = Math.min(...ws.map(([, , shaded]) => (shaded >= 0 ? shaded : items.length)));
      const stack = block ? [] : items.slice(j + 1, upto).filter((p) => p.kind !== 'text' && (p.alpha ?? 1) > 0 && p.piece && !partOf(p).startsWith('bar.') && area(p.rect) < PICTURE_SHARE * area(cr)
        && p.rect.x < x1 && p.rect.x + p.rect.width > x0 && (p.rect.y >= y1 - OFF_PX || p.rect.y + p.rect.height <= y0 + OFF_PX)
        && cr.y - OFF_PX <= p.rect.y + p.rect.height / HALF && p.rect.y + p.rect.height / HALF <= cr.y + cr.height + OFF_PX && cr.x <= p.rect.x + p.rect.width / HALF && p.rect.x + p.rect.width / HALF <= cr.x + cr.width);
      const overs = stack.map((p) => `${partOf(p)} ${[p.rect.x, p.rect.y, p.rect.width, p.rect.height].join(' ')}`);
      const stacked = stack.length > 0;
      // A plate of the kit beside the word on the container (a banner's lines over its button) makes it a panel of several rows, not a word and a picture.
      const panel = stack.some((p) => kindOf(p) === 'plate');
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
      const cap = Math.min(...ws.filter(([k]) => k.ink[1] - y0 <= OFF_PX).map(([k, t]) => (block ? k.cap : capOf(k, t))));
      const line = Math.max(...ws.filter(([k]) => y1 - k.ink[3] <= OFF_PX).map(([k]) => k.base));
      const shift = (cap + line) / HALF - (y0 + y1) / HALF;
      const down = agreed(downs.map((d) => d + shift));
      const text = ws.map(([, t]) => t.text).join(block ? ' / ' : ' + ');
      const low = !LETTER.test(text) || (block && ws.some(([, t]) => !LETTER.test(t.text)));
      const cls = kd === 'plate' ? 'P' : small ? 'S' : '-';
      // The rows together, where a word of the container is hidden by a thing drawn over it, are not the whole of what it carries.
      const cut = block && hidden.has(j);
      const judged = !low && !partial && !cut && !panel && cls !== '-' && (block || groups.length === 1);
      // Under a shade, counted apart once: a row of a plate whose rows are read together is counted with them, not alone.
      const under = ws.some(([, , shaded]) => shaded >= 0) && (block || kd !== 'plate' || groups.length === 1) ? 1 : 0;
      if (!judged) count(low ? 'no letter or figure' : panel ? 'on a container that holds a plate beside the word' : partial || cut ? 'one row of a container whose other row is set aside' : 'in a box of several rows that is no plate', 1, under);
      rows.push({ text, part, kind: kd, block, stacked, shade: ws.some(([, , shaded]) => shaded >= 0), size: ws[0][1].sizePx, caps: ws[0][1].caps === true, lift: ws[0][1].lift ?? 0, box: [cr.x, cr.y, cr.width, cr.height], over: overs, rooms: ws.map(([, t]) => ({ box: [t.rect.x, t.rect.y, t.rect.width, t.rect.height], valign: t.valign, lines: t.lines, told: t.told?.length ?? 0, caps: t.caps === true, lift: t.lift ?? 0, icon: t.icon?.side ?? null, size: t.sizePx })), ink: [x0, y0, x1, y1], cap, line, readings: downs.map((d) => Math.round((d + shift) * 10) / 10), down: Math.round(down * 10) / 10, judged, off: judged && Math.abs(down) > OFF_PX });
    }
  }
  return { rows, aside, dim };
}

export const OFF = OFF_PX;
